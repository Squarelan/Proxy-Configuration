// 1.14 的 evaluate 不结束匹配。正常应答（包括空记录）和 NXDOMAIN 都不再发给备用服务器。
function fallback(condition, server, tag) {
  return [
    { ...condition, action: 'evaluate', tag, server, timeout: '2s' },
    { match_response: tag, response_rcode: 'NOERROR', action: 'respond' },
    { match_response: tag, response_rcode: 'NXDOMAIN', action: 'respond' },
    { ...condition, server: server + '-backup', timeout: '3s' },
  ];
}

const chinaAI = ['kimi.ai', 'minimax.io', 'moonshot.ai', 'qoder.com', 'qwen.ai', 'qwenlm.ai'];

function buildDNS(profile) {
  const ios = profile === 'ios';
  const proxy = ios ? '🚀 节点选择' : '🚀 默认代理';
  const fake = profile === 'sub-momofake' ? 'fake-ip-dns-server' : 'fakeip';
  const fakeRule = { query_type: ['A', 'AAAA'], server: fake, rewrite_ttl: 1 };
  function doh(tag, server, server_name, detour) {
    return { tag, type: 'https', server, tls: { server_name }, ...(detour ? { detour } : {}) };
  }

  // 直连名单仅包含国内专属项。与境外或专用代理集合重叠的域名沿用路由优先级。
  const overseas = [
    'geosite-openai', 'geosite-anthropic', 'geosite-google-gemini', 'geosite-github-copilot',
    ios ? 'geosite-chat' : 'geosite-ai', 'geosite-youtube', 'geosite-google', 'geosite-github',
    'geosite-telegram', 'geosite-microsoft', 'geosite-onedrive', 'geosite-netflix', 'geosite-tiktok',
    ...(ios ? ['geosite-geolocation-!cn'] : ['geosite-paypal', 'geosite-steam', 'geosite-!cn']),
  ];
  const domestic = {
    type: 'logical', mode: 'or', rules: [
      { domain_suffix: chinaAI },
      { rule_set: ios ? ['geosite-apple'] : ['geosite-apple', 'geosite-steamcn'] },
      { type: 'logical', mode: 'and', rules: [
        { rule_set: 'geosite-cn' },
        { rule_set: overseas, invert: true },
        { domain_suffix: ['googleapis.cn', 'xn--ngstr-lra8j.com'], invert: true },
      ] },
    ],
  };
  return {
    servers: [
      doh('cn', '223.5.5.5', 'dns.alidns.com'),
      doh('cn-backup', '1.12.12.12', 'doh.pub'),
      doh('foreign', '8.8.8.8', 'dns.google', proxy),
      doh('foreign-backup', '1.1.1.1', 'cloudflare-dns.com', proxy),
      { tag: 'lan', type: 'local' },
      ...(!ios ? [{ tag: fake, type: 'fakeip', inet4_range: '28.0.0.1/8', inet6_range: 'fc00::/18' }] : []),
    ],
    rules: [
      { domain_suffix: ['lan', 'home.arpa', 'local', 'localhost'], server: 'lan' },
      { rule_set: 'geosite-private', server: 'lan' },
      ...fallback({ clash_mode: 'direct' }, 'cn', 'direct-mode'),
      ...(!ios ? [{ clash_mode: 'global', ...fakeRule }] : []),
      ...fallback({ clash_mode: 'global' }, 'foreign', 'global-mode'),
      ...fallback(domestic, 'cn', 'domestic'),
      ...(!ios ? [fakeRule] : []),
      ...fallback({}, 'foreign', 'overseas'),
    ],
    final: 'foreign-backup', strategy: 'prefer_ipv4', reverse_mapping: true,
  };
}

// 仅替换两个手写模板的 DNS 段，先解析并核对整份配置，保留出站列表的紧凑格式。
if (require.main === module) {
  const fs = require('node:fs');
  const path = require('node:path');
  const assert = require('node:assert/strict');
  for (const profile of ['phone', 'ios']) {
    const file = path.join(__dirname, '../Rule/Singbox', profile + '.json');
    const source = fs.readFileSync(file, 'utf8');
    const config = JSON.parse(source);
    config.dns = buildDNS(profile);
    const block = JSON.stringify({ dns: config.dns }, null, 2).slice(2, -2);
    const result = source.replace(/^  "dns": \{[\s\S]*?^  \}(?=,)/m, () =>
      source.includes('\r\n') ? block.replaceAll('\n', '\r\n') : block);
    assert.deepEqual(JSON.parse(result), config, '未能定位模板 DNS 段');
    fs.writeFileSync(file, result);
  }
}

module.exports = { fallback, buildDNS, chinaAI };
