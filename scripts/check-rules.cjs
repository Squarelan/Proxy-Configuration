// 仅在可信分支和本地手动运行。检查公开规则的实际内容，不启动代理。
const exec = require('node:util').promisify(require('node:child_process').execFile);
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');

const urls = new Set(['ios', 'phone', 'sub-momofake'].flatMap(profile =>
  require('../Rule/Singbox/' + profile + '.json').route.rule_set.map(rule => rule.url)));
const bin = process.env.SING_BOX_BIN || 'sing-box';
const dir = mkdtempSync(path.join(tmpdir(), 'rule-check-'));
const queue = [...urls].entries();
let failures = 0;

async function check() {
  for (const [index, url] of queue) {
    const file = path.join(dir, index + '.srs');
    try {
      if (!url.startsWith('https://')) throw Error('仅允许 HTTPS');
      await exec('curl', ['--fail', '--silent', '--show-error', '--location', '--proto', '=https',
        '--max-time', '30', '--retry', '2', '--max-filesize', '16777216', '--output', file, url]);
      await exec(bin, ['rule-set', 'decompile', file], { timeout: 30000 });
    } catch (err) {
      console.error(url, err.message);
      failures++;
    }
  }
}

Promise.all(Array.from({ length: 4 }, check)).finally(() => {
  rmSync(dir, { recursive: true, force: true });
  console.log('规则链接共 ' + urls.size + ' 个，失败 ' + failures + ' 个');
  if (failures) process.exitCode = 1;
});
