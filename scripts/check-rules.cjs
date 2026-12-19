// 仅在可信分支和本地手动运行。检查公开规则的实际内容，不启动代理。
const exec = require('node:util').promisify(require('node:child_process').execFile);
const { mkdtempSync, rmSync, readFileSync } = require('node:fs');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { tmpdir } = require('node:os');
const path = require('node:path');

const bin = process.env.SING_BOX_BIN || 'sing-box';
const base = 'https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Rules/sing-box/';
const manifest = require('../Rules/sing-box/manifest.json');
const revision = process.env.RULES_CHECK_COMMIT;

function localRule(url) {
  const relative = url.slice(base.length);
  if (!url.startsWith(base) || !/^(geosite|geoip)\/[a-z0-9@!-]+\.srs$/.test(relative) ||
      !Object.hasOwn(manifest.files, relative)) throw Error('未登记的规则地址 ' + url);
  const file = path.join(__dirname, '../Rules/sing-box', relative);
  const hash = createHash('sha256').update(readFileSync(file)).digest('hex');
  if (hash !== manifest.files[relative].sha256) throw Error('规则校验失败 ' + relative);
  return file;
}

// 只把规则文件传给外部程序，临时目录不包含用户的节点和管理密钥。
function embedRules(config) {
  const dir = mkdtempSync(path.join(tmpdir(), 'sing-box-inline-'));
  try {
    const output = path.join(dir, 'rule.json');
    config.route.rule_set = config.route.rule_set.map(({ tag, url }) => {
      execFileSync(bin, ['rule-set', 'decompile', localRule(url), '-o', output],
        { timeout: 30000, windowsHide: true });
      const { rules } = JSON.parse(readFileSync(output, 'utf8'));
      return { type: 'inline', tag, rules };
    });
    delete config.route.default_http_client;
    delete config.http_clients;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

async function check(queue, dir) {
  let failures = 0;
  for (const [index, url] of queue) {
    const file = path.join(dir, index + '.srs');
    try {
      const local = localRule(url);
      const remote = revision ? url.replace('/main/Rules/', '/' + revision + '/Rules/') : url;
      await exec('curl', ['--fail', '--silent', '--show-error', '--location', '--proto', '=https',
        '--max-time', '30', '--retry', '2', '--max-filesize', '16777216', '--output', file, remote]);
      if (!readFileSync(file).equals(readFileSync(local))) throw Error('远端与已校验快照不一致');
      await exec(bin, ['rule-set', 'decompile', file], { timeout: 30000 });
    } catch (err) {
      console.error(url, err.message);
      failures++;
    }
  }
  return failures;
}

if (require.main === module) {
  if (revision && !/^[a-f0-9]{40}$/.test(revision)) throw Error('请提供完整提交编号');
  const urls = new Set(['ios', 'phone', 'sub-momofake'].flatMap(profile =>
    require('../Rule/Singbox/' + profile + '.json').route.rule_set.map(rule => rule.url)));
  const dir = mkdtempSync(path.join(tmpdir(), 'rule-check-'));
  const queue = [...urls].entries();
  Promise.all(Array.from({ length: 4 }, () => check(queue, dir))).then(results => {
    const failures = results.reduce((a, b) => a + b, 0);
    console.log('规则链接共 ' + urls.size + ' 个，失败 ' + failures + ' 个');
    if (failures) process.exitCode = 1;
  }).finally(() => rmSync(dir, { recursive: true, force: true }));
}
module.exports = { embedRules, localRule };
