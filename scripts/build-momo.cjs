// 共享手机模板的 DNS、分流与策略组，保留 Momo 所需的入站及文件路径。
const fs = require('node:fs');
const path = require('node:path');

function buildMomo() {
  const config = structuredClone(require('../Rule/Singbox/phone.json'));
  for (const group of config.outbounds) {
    if (group.outbounds?.includes('{all}')) {
      group.outbounds = [];
      delete group.filter;
    }
  }
  const { route, experimental } = config;
  delete route.auto_detect_interface;
  const hijack = route.rules.findIndex(r => r.action === 'hijack-dns');
  const geoip = route.rules.findIndex(r => r.rule_set === 'geoip-google');
  if (hijack < 0 || geoip < 0) throw Error('无法确定 Momo 的 DNS 或 GeoIP 规则位置');
  route.rules[hijack] = { inbound: 'dns-in', action: 'hijack-dns' };
  // 内部查询指定真实 DNS，避免解析结果再次进入 FakeIP。
  route.rules.splice(geoip, 0, { action: 'resolve', server: 'foreign' });
  config.inbounds = [
    { tag: 'dns-in', type: 'direct', listen: '::', listen_port: 7874 },
    { tag: 'http-in', type: 'http', listen: '127.0.0.1', listen_port: 8080 },
    { tag: 'socks-in', type: 'socks', listen: '127.0.0.1', listen_port: 1080 },
    { tag: 'redirect-in', type: 'redirect', listen: '::', listen_port: 7890 },
    { tag: 'tproxy-in', type: 'tproxy', listen: '::', listen_port: 7891 },
    {
      tag: 'tun-in', type: 'tun', interface_name: 'momo',
      address: ['172.31.0.1/30', 'fdfe:dcba:9876::1/126'],
      auto_route: false, auto_redirect: false,
    },
  ];
  experimental.cache_file.path = '/etc/momo/run/cache.db';
  experimental.clash_api.external_ui = '/etc/momo/run/ui';
  experimental.clash_api.external_ui_download_url =
    'https://gh-proxy.com/https://github.com/Zephyruso/zashboard/archive/refs/heads/gh-pages.zip';
  experimental.clash_api.external_ui_download_detour = '🎯 全球直连';
  return config;
}

if (require.main === module) {
  const file = path.join(__dirname, '../Rule/Singbox/sub-momofake.json');
  const json = JSON.stringify(buildMomo(), null, 2);
  fs.writeFileSync(file, json + '\n');
}
module.exports = { buildMomo };
