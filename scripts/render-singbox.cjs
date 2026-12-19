// 只读本地节点文件。真实节点与生成后的密钥不应提交到 Git。
const fs = require('node:fs');
const { randomBytes } = require('node:crypto');
const { fallback } = require('./dns-policy.cjs');

function applyOverrides(config, { direct = [], proxy = [] }) {
  if (!Array.isArray(direct) || !Array.isArray(proxy)) throw Error('直连和代理名单必须是数组');
  const suffixes = [...direct, ...proxy];
  if (suffixes.some(d => typeof d !== 'string' || d.length > 253 ||
      !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(d))) {
    throw Error('直连和代理名单应为小写域名后缀数组，不包含协议、端口或路径');
  }
  if (!suffixes.length) return;
  if (new Set(suffixes).size !== suffixes.length) throw Error('自定义名单中存在重复域名');
  const { dns, route } = config;
  const dnsIndex = dns.rules.findLastIndex(r => r.clash_mode) + 1;
  const routeIndex = route.rules.findLastIndex(r => r.clash_mode) + 1;
  const dnsRules = [], routeRules = [];
  // 更具体的后缀优先，例如直连 example.com、代理 api.example.com。
  for (const domain_suffix of suffixes.sort((a, b) => b.length - a.length)) {
    const local = direct.includes(domain_suffix);
    dnsRules.push(...fallback({ domain_suffix }, local ? 'cn' : 'foreign', 'custom-' + routeRules.length));
    routeRules.push({ domain_suffix, outbound: local ? '🎯 全球直连' : config.outbounds[0].tag });
  }
  dns.rules.splice(dnsIndex, 0, ...dnsRules);
  route.rules.splice(routeIndex, 0, ...routeRules);
}

function render(profile, nodes, overrides = {}) {
  if (!['ios', 'phone', 'sub-momofake'].includes(profile)) throw Error('未知模板');
  if (!Array.isArray(nodes) || !nodes.length) throw Error('请提供非空的 sing-box 节点数组');
  const config = structuredClone(require('../Rule/Singbox/' + profile + '.json'));
  applyOverrides(config, overrides);
  const used = new Set(config.outbounds.map(o => o.tag));
  const tags = nodes.map(n => {
    if (!n || typeof n.tag !== 'string' || !n.tag.trim() || used.has(n.tag) ||
        n.tag === '{all}' || !n.type || ['urltest', 'selector', 'direct', 'block', 'dns'].includes(n.type)) {
      throw Error('仅接受有唯一名称的代理节点，请移除策略组、直连和重名项');
    }
    used.add(n.tag);
    return n.tag;
  });

  // Momo 的空数组供订阅工具填充，本地转换复用手机模板的地区过滤器。
  const filters = new Map(require('../Rule/Singbox/phone.json').outbounds.map(o => [o.tag, o.filter]));
  const missing = new Set();
  for (const group of config.outbounds) {
    if (!group.outbounds || (group.outbounds.length && !group.outbounds.includes('{all}'))) continue;
    const rules = group.filter ?? filters.get(group.tag) ?? [];
    let members = tags;
    for (const { action, keywords } of rules) {
      const pattern = new RegExp(keywords.join('|'));
      members = members.filter(t => pattern.test(t) === (action === 'include'));
    }
    group.outbounds = members;
    delete group.filter;
    if (!members.length) missing.add(group.tag);
  }
  config.outbounds = config.outbounds.filter(o => !missing.has(o.tag));
  for (const group of config.outbounds) {
    if (!group.outbounds) continue;
    group.outbounds = group.outbounds.filter(tag => !missing.has(tag));
    if (!group.outbounds.length) throw Error(group.tag + ' 没有符合条件的节点，请检查地区与名称');
  }
  config.outbounds.push(...nodes);
  if (config.experimental.clash_api) {
    config.experimental.clash_api.secret = randomBytes(32).toString('hex');
  }
  return config;
}

if (require.main === module) {
  try {
    const [profile, input, output, flag, ...rest] = process.argv.slice(2);
    if (!output || rest.length || (flag && flag !== '--offline')) {
      throw Error('用法：node scripts/render-singbox.cjs <ios|phone|sub-momofake> <节点.json> <新配置.json> [--offline]');
    }
    const data = JSON.parse(fs.readFileSync(input, 'utf8').replace(/^\uFEFF/, ''));
    const config = render(profile, Array.isArray(data) ? data : data.outbounds, data.overrides);
    if (flag === '--offline') require('./check-rules.cjs').embedRules(config);
    fs.writeFileSync(output, JSON.stringify(config, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
    console.log('已生成本地配置，请勿公开。导入前请用 sing-box check 校验。');
  } catch (e) {
    console.error(e instanceof SyntaxError ? '节点 JSON 格式错误' : e.message);
    process.exitCode = 1;
  }
}
module.exports = { render };
