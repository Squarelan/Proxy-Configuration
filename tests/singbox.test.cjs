const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const { mkdtempSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { render } = require('../scripts/render-singbox.cjs');
const { buildMomo } = require('../scripts/build-momo.cjs');
const { buildDNS, chinaAI } = require('../scripts/dns-policy.cjs');
const { localRule, embedRules } = require('../scripts/check-rules.cjs');

const template = name => require('../Rule/Singbox/' + name + '.json');
const node = tag => ({ type: 'socks', tag, server: '192.0.2.1', server_port: 1080 });
const nodes = ['香港', '日本', '新加坡', '台湾', '韩国', '美国'].map(node);

test('四个 AI 快照覆盖常用站点和 API', { skip: !process.env.SING_BOX_BIN }, () => {
  for (const [name, domains] of Object.entries({
    openai: ['api.openai.com', 'chatgpt.com'],
    anthropic: ['api.anthropic.com', 'claude.ai'],
    'google-gemini': ['generativelanguage.googleapis.com', 'aistudio.google.com'],
    'github-copilot': ['api.githubcopilot.com', 'copilot-proxy.githubusercontent.com'],
  })) {
    const file = path.join(__dirname, '../Rules/sing-box/geosite', name + '.srs');
    for (const domain of domains) {
      const result = spawnSync(process.env.SING_BOX_BIN, ['rule-set', 'match', '-f', 'binary', file, domain],
        { encoding: 'utf8', windowsHide: true });
      assert.equal(result.status, 0, result.stderr);
      assert.match(result.stderr + result.stdout, /match rules/, domain);
    }
  }
});

test('Momo 与手机模板同步，Momo 管理与显式代理支持局域网监听', () => {
  const momo = template('sub-momofake');
  assert.deepEqual(buildMomo(), momo);
  for (const tag of ['http-in', 'socks-in']) {
    assert.equal(momo.inbounds.find(i => i.tag === tag).listen, '::');
  }
  assert.equal(momo.experimental.clash_api.external_controller, '0.0.0.0:9095');
  assert.ok(!momo.experimental.clash_api.secret);
  assert.ok(momo.route.rules.some(r => r.inbound === 'dns-in' && r.action === 'hijack-dns'));
  assert.ok(momo.outbounds.filter(o => o.outbounds?.length === 0).length === 14);
  const fake = momo.dns.servers.find(s => s.type === 'fakeip');
  assert.equal(fake.tag, 'fake-ip-dns-server');
  assert.deepEqual([fake.inet4_range, fake.inet6_range], ['28.0.0.1/8', 'fc00::/18']);
  assert.equal(momo.dns.rules.filter(r => r.server === fake.tag).length, 2);
  assert.ok(momo.route.rules.some(r => r.action === 'resolve' && !r.server));
});

for (const name of ['ios', 'phone', 'sub-momofake']) {
  test(name + ' 入站、DNS、分流顺序及节点引用有效', () => {
    const config = render(name, nodes);
    const { route, dns, outbounds } = config;
    assert.deepEqual(dns, buildDNS(name));
    for (const rule of route.rule_set) localRule(rule.url);
    for (const s of dns.servers.filter(s => s.type !== 'local' && s.type !== 'fakeip')) {
      assert.equal(s.type, 'https');
      assert.ok(s.tls.server_name && !s.tls.insecure);
      assert.equal(s.detour, s.tag.startsWith('foreign') ? outbounds[0].tag : undefined);
    }
    const tags = new Set(outbounds.map(o => o.tag));
    assert.equal(tags.size, outbounds.length);
    for (const o of outbounds) {
      assert.ok(!o.filter && o.type !== 'dns');
      if (o.outbounds) {
        assert.ok(o.outbounds.length);
        for (const tag of o.outbounds) assert.ok(tags.has(tag), tag);
      }
    }
    assert.ok(route.rules.some(r => r.action === 'hijack-dns'));
    assert.ok(route.rule_set.every(s => !s.download_detour));
    assert.ok(config.http_clients.some(c => c.tag === route.default_http_client));
    assert.ok(dns.servers.every(s => s.type));
    assert.equal(dns.strategy, 'prefer_ipv4');
    const tun = config.inbounds.find(i => i.type === 'tun');
    assert.ok(Array.isArray(tun.address) && tun.address.some(a => a.includes(':')), name + ' TUN 应包含 IPv6 地址');
    assert.ok(!('independent_cache' in dns));
    assert.equal(dns.rules[0].server, 'lan');
    assert.ok(dns.rules[0].domain_suffix.includes('home.arpa'));
    assert.equal(route.rules.find(r => r.outbound && r.domain_suffix?.includes('lan')).outbound, '🎯 全球直连');
    const china = route.rules.findIndex(r => r.domain_suffix?.includes('kimi.ai'));
    const generic = route.rules.findIndex(r => ['geosite-ai','geosite-chat'].includes(r.rule_set));
    assert.ok(china >= 0 && china < generic);
    assert.deepEqual(route.rules[china].domain_suffix, chinaAI);
    assert.equal(outbounds.find(o => o.tag === route.rules[china].outbound).outbounds[0], '🎯 全球直连');
    for (const [site, group, region] of [
      ['openai', '🤖 OpenAI', '日本'], ['anthropic', '🔶 Claude', '美国'],
      ['google-gemini', '💎 Gemini', '日本'], ['github-copilot', '🐙 GitHub Copilot', '日本'],
    ]) {
      const index = route.rules.findIndex(r => r.rule_set === 'geosite-' + site);
      assert.ok(index > china && index < generic);
      assert.equal(route.rules[index].outbound, group);
      const first = outbounds.find(o => o.tag === group).outbounds[0];
      assert.ok(first.includes(region));
      assert.equal(outbounds.find(o => o.tag === first).type, 'selector');
    }
    if (config.experimental.clash_api) {
      assert.ok(config.experimental.clash_api.secret.length >= 32);
      assert.notEqual(config.experimental.clash_api.secret, render(name, nodes).experimental.clash_api.secret);
    }
  });

  test(name + ' 只提供日本节点时剔除空地区，保留手动和自动选择', () => {
    const cfg = render(name, [node('JP-01')]);
    const groups = cfg.outbounds.filter(o => o.outbounds);
    assert.ok(groups.some(o => o.type === 'urltest' && o.outbounds.includes('JP-01')));
    assert.ok(groups.some(o => o.type === 'selector' && o.outbounds.includes('JP-01')));
    assert.ok(!groups.some(o => o.tag.includes('香港') || o.outbounds.some(t => t.includes('香港'))));
  });

  const overrides = { direct: ['example.com'], proxy: ['api.example.com'] };
  test(name + ' 域名例外同时覆盖 DNS 和路由，子域优先且不影响全局模式', () => {
    const cfg = render(name, nodes, overrides);
    for (const { rules } of [cfg.dns, cfg.route]) {
      const i = rules.findLastIndex(r => r.clash_mode) + 1;
      assert.equal(rules[i].domain_suffix, 'api.example.com');
      assert.equal(rules[i + (rules === cfg.dns.rules ? 4 : 1)].domain_suffix, 'example.com');
    }
    const proxy = cfg.dns.rules.find(r => r.domain_suffix === 'api.example.com');
    assert.equal(proxy.server, 'foreign');
    assert.equal(cfg.dns.rules.findLast(r => r.domain_suffix === 'api.example.com').server, 'foreign-backup');
    assert.equal(cfg.route.rules.find(r => r.domain_suffix === 'example.com').outbound, '🎯 全球直连');
    assert.throws(() => render(name, nodes, { direct: ['example.com'], proxy: ['example.com'] }));
    assert.throws(() => render(name, nodes, { direct: ['https://example.com'] }));
  });

  test(name + ' 通过 sing-box check', { skip: !process.env.SING_BOX_BIN }, t => {
    const dir = mkdtempSync(path.join(tmpdir(), 'proxy-check-'));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    for (const input of [nodes, [node('JP-01')]]) {
      const file = path.join(dir, 'config.json');
      const cfg = render(name, input, input === nodes ? {} : overrides);
      writeFileSync(file, JSON.stringify(cfg));
      execFileSync(process.env.SING_BOX_BIN, ['check', '-c', file], { stdio: 'inherit', cwd: dir });
      if (input === nodes) {
        embedRules(cfg);
        assert.ok(cfg.route.rule_set.every(s => s.type === 'inline' && s.rules.length && !s.url));
        writeFileSync(file, JSON.stringify(cfg));
        execFileSync(process.env.SING_BOX_BIN, ['check', '-c', file], { stdio: 'inherit', cwd: dir });
      }
    }
  });
}

test('拒绝空订阅、重复名称、内置组冲突及无法满足的 AI 地区限制', () => {
  assert.throws(() => render('phone', []));
  assert.throws(() => render('phone', [node('JP'), node('JP')]));
  assert.throws(() => render('phone', [node('🎯 全球直连')]));
  assert.throws(() => render('phone', [node('HK')]), /AI/);
  assert.throws(() => render('phone', [node('免费 日本')]));
});

test('地区缩写不匹配 Plus、其他国家或到期日', () => {
  const samples = ['HK Plus', 'Australia-01', 'Russia-01', '香港-每月15日到期', 'US01', 'JP01'];
  for (const name of ['ios', 'phone', 'sub-momofake']) {
    const cfg = render(name, samples.map(node));
    assert.deepEqual(cfg.outbounds.find(o => o.tag === '🔯 美国自动').outbounds, ['US01']);
    assert.deepEqual(cfg.outbounds.find(o => o.tag === '🔯 日本自动').outbounds, ['JP01']);
  }
  assert.throws(() => render('phone', [node('HK Plus')]), /AI/);
});
