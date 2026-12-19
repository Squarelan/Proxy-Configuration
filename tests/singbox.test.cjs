const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { mkdtempSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { render } = require('../scripts/render-singbox.cjs');
const { buildMomo } = require('../scripts/build-momo.cjs');

const template = name => require('../Rule/Singbox/' + name + '.json');
const node = tag => ({ type: 'socks', tag, server: '192.0.2.1', server_port: 1080 });
const nodes = ['香港', '日本', '新加坡', '台湾', '韩国', '美国'].map(node);

test('Momo 与手机模板同步，管理与显式代理仅限本机', () => {
  const momo = template('sub-momofake');
  assert.deepEqual(buildMomo(), momo);
  for (const tag of ['http-in', 'socks-in']) {
    assert.equal(momo.inbounds.find(i => i.tag === tag).listen, '127.0.0.1');
  }
  assert.equal(momo.experimental.clash_api.external_controller, '127.0.0.1:9095');
  assert.ok(!momo.experimental.clash_api.secret);
  assert.ok(momo.route.rules.some(r => r.inbound === 'dns-in' && r.action === 'hijack-dns'));
  assert.ok(momo.outbounds.filter(o => o.outbounds?.length === 0).length === 14);
});

for (const name of ['ios', 'phone', 'sub-momofake']) {
  test(name + ' 入站、DNS、分流顺序及节点引用有效', () => {
    const config = render(name, nodes);
    const { route, dns, outbounds } = config;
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
    assert.ok(!('independent_cache' in dns));
    assert.equal(dns.rules[0].server, 'lan');
    assert.ok(dns.rules[0].domain_suffix.includes('home.arpa'));
    assert.equal(route.rules.find(r => r.outbound && r.domain_suffix?.includes('lan')).outbound, '🎯 全球直连');
    const chinaAI = route.rules.findIndex(r => r.domain_suffix?.includes('kimi.ai'));
    assert.ok(chinaAI >= 0 && chinaAI < route.rules.findIndex(r => ['geosite-ai','geosite-chat'].includes(r.rule_set)));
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
      assert.equal(rules[i + 1].domain_suffix, 'example.com');
    }
    const proxy = cfg.dns.rules.find(r => r.domain_suffix === 'api.example.com');
    assert.equal(proxy.server, name === 'ios' ? 'proxyDns' : 'foreign');
    assert.equal(cfg.route.rules.find(r => r.domain_suffix === 'example.com').outbound, '🎯 全球直连');
    assert.throws(() => render(name, nodes, { direct: ['example.com'], proxy: ['example.com'] }));
    assert.throws(() => render(name, nodes, { direct: ['https://example.com'] }));
  });

  test(name + ' 通过 sing-box check', { skip: !process.env.SING_BOX_BIN }, t => {
    const dir = mkdtempSync(path.join(tmpdir(), 'proxy-check-'));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    for (const input of [nodes, [node('JP-01')]]) {
      const file = path.join(dir, 'config.json');
      writeFileSync(file, JSON.stringify(render(name, input, input === nodes ? {} : overrides)));
      execFileSync(process.env.SING_BOX_BIN, ['check', '-c', file], { stdio: 'inherit', cwd: dir });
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
