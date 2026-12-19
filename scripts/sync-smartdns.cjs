const fs = require('node:fs');
const path = require('node:path');

const upstream = 'https://raw.githubusercontent.com/TG-Twilight/AWAvenue-Ads-Rule/main/Filters/AWAvenue-Ads-Rule-SmartDNS.conf';
const target = path.join(__dirname, '../Rules/Ads-AWAvenue-Ads-Smartdns.conf');

function prepareUpdate(previous, download) {
  const text = download.replace(/\r\n/g, '\n');
  const lines = text.split('\n');
  if (lines[0] !== '#Title: AWAvenue Ads Rule' ||
      !lines.includes('#Homepage: https://github.com/TG-Twilight/AWAvenue-Ads-Rule') ||
      !lines.includes('#License: https://github.com/TG-Twilight/AWAvenue-Ads-Rule/blob/main/LICENSE') ||
      !/^#Version: \S+$/m.test(text) || !/^#Update time: \d{4}-\d{2}-\d{2} .+$/m.test(text)) {
    throw new Error('上游规则文件头异常');
  }

  // SmartDNS 的 -. 前缀表示精确匹配，必须保留。只接受屏蔽域名的 address 指令。
  const rule = /^address \/(?:-\.)?((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63})\/#$/i;
  const rules = lines.filter(line => line && !line.startsWith('#'));
  if (/[\0\r\\]/.test(text) || rules.some(line => {
    const match = rule.exec(line);
    return !match || match[1].length > 253;
  })) {
    throw new Error('上游包含不支持的 SmartDNS 规则');
  }

  const declared = Number(text.match(/^#Total lines: (\d+)$/m)?.[1]);
  if (!rules.length || rules.length !== declared || new Set(rules).size !== rules.length) {
    throw new Error('上游规则为空、重复或与声明数量不符');
  }
  const oldCount = (previous.match(/^address /gm) || []).length;
  if (rules.length < oldCount * 0.8) {
    throw new Error(`规则减少超过 20%（${oldCount} → ${rules.length}），请人工核对`);
  }
  return previous.replace(/\r\n/g, '\n') === text ? null : text;
}

async function sync() {
  const response = await fetch(upstream, { redirect: 'error', signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`上游请求失败 HTTP ${response.status}`);
  const updated = prepareUpdate(fs.readFileSync(target, 'utf8'), await response.text());
  if (!updated) return console.log('SmartDNS 规则无变化');

  const temp = `${target}.${process.pid}.tmp`;
  fs.writeFileSync(temp, updated, { flag: 'wx' });
  try {
    fs.renameSync(temp, target);
  } finally {
    fs.rmSync(temp, { force: true });
  }
  console.log(`SmartDNS 已更新，共 ${updated.match(/^address /gm).length} 条规则`);
}

if (require.main === module) {
  sync().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = { prepareUpdate };
