const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');

const root = path.join(__dirname, '../Rules/sing-box');
const upstream = 'https://github.com/MetaCubeX/meta-rules-dat';
const files = [
  ...['anthropic', 'apple', 'category-ai-!cn', 'cn', 'geolocation-!cn', 'github', 'github-copilot',
    'google', 'google-gemini', 'microsoft', 'netflix', 'onedrive', 'openai', 'paypal', 'private',
    'steam', 'steam@cn', 'telegram', 'tiktok', 'youtube'].map(name => `geosite/${name}.srs`),
  ...['apple', 'cn', 'google', 'netflix', 'private', 'telegram'].map(name => `geoip/${name}.srs`),
];
const read = file => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const digest = data => createHash('sha256').update(data).digest('hex');
function source(file, revision) {
  const folder = file === 'geoip/apple.srs' ? 'geo-lite' : 'geo';
  return `https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/${revision}/${folder}/${file}`;
}

async function download(url) {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw Error(`${url} HTTP ${response.status}`);
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > 16 * 1024 * 1024) throw Error(`${url} 超过 16 MiB`);
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function inspect(file, decoded, oldCount = 0) {
  const isSite = file.startsWith('geosite/');
  const allowed = isSite ? ['domain', 'domain_suffix', 'domain_keyword', 'domain_regex'] : ['ip_cidr'];
  const names = new Set(), suffixes = new Set();
  let entries = 0;
  for (const rule of decoded.rules) {
    if (!Object.keys(rule).length) throw Error(`${file} 含空规则`);
    for (const [key, value] of Object.entries(rule)) {
      const items = Array.isArray(value) ? value : [value];
      if (!allowed.includes(key) || !items.length || items.some(x => typeof x !== 'string' || !x.trim())) {
        throw Error(`${file} 规则字段异常 ${key}`);
      }
      entries += items.length;
      if (key === 'domain' || key === 'domain_suffix') {
        for (const name of items) {
          names.add(name.toLowerCase());
          if (key === 'domain_suffix') suffixes.add(name.toLowerCase());
        }
      }
    }
  }
  if (!entries || entries < oldCount * 0.8) throw Error(`${file} 为空或条目减少超过 20%（${oldCount} → ${entries}）`);
  return { entries, names, suffixes };
}

function conflicts(sites) {
  const rows = [];
  const sets = Object.entries(sites);
  for (const [index, [name, a]] of sets.entries()) {
    for (const [other, b] of sets.slice(index + 1)) {
      const [smaller, larger] = a.names.size < b.names.size ? [a, b] : [b, a];
      const shared = [...smaller.names].filter(n => larger.names.has(n)).sort();
      if (!shared.length) continue;
      const suffixCount = shared.filter(n => a.suffixes.has(n) && b.suffixes.has(n)).length;
      const examples = shared.filter(n => /^[a-z0-9._-]+$/.test(n)).slice(0, 3).map(n => '`' + n + '`');
      rows.push(`| \`${name}\` | \`${other}\` | ${shared.length} | ${suffixCount} | ${examples.join('、')} |`);
    }
  }
  return [
    '# 域名规则交集', '',
    `本次快照有 ${sets.length} 个域名集合，其中 ${rows.length} 对存在同名条目。由同步脚本自动生成。`, '',
    '同名条目统计两组中的完整域名或后缀文本，忽略大小写，组内去重。共同后缀仅统计双方均为后缀的部分。未计算父子域名、正则、关键词或 IP 的交集。重叠可能来自刻意细分，实际分流取决于规则顺序和自定义名单。', '',
    '| 集合 A | 集合 B | 同名条目 | 共同后缀 | 示例 |', '|---|---|---:|---:|---|', ...rows, '',
  ].join('\n');
}

// 所有下载和反编译均完成后才写入，最后替换清单。写入出错时按相反顺序恢复。
function publish(dir, stage, changed) {
  const installed = [];
  try {
    for (const file of changed) {
      const dest = path.join(dir, file);
      const next = path.join(stage, file);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      const backup = fs.existsSync(dest) ? next + '.bak' : null;
      if (backup) fs.copyFileSync(dest, backup);
      fs.renameSync(next, dest);
      installed.push({ dest, backup });
    }
  } catch (error) {
    const failures = [];
    for (const { dest, backup } of installed.reverse()) {
      try {
        if (backup) fs.renameSync(backup, dest);
        else fs.unlinkSync(dest);
      } catch (failure) {
        failures.push(failure);
      }
    }
    if (failures.length) throw new AggregateError([error, ...failures], `请从 ${stage} 中的 .bak 文件恢复快照`);
    throw error;
  }
}

async function sync(check) {
  const manifest = path.join(root, 'manifest.json');
  const old = fs.existsSync(manifest) ? JSON.parse(read(manifest)) : null;
  if (!old && (check || files.some(file => fs.existsSync(path.join(root, file))))) {
    throw Error('已有快照缺少清单，请先从版本库恢复 manifest.json');
  }
  const commit = check ? null : JSON.parse(await download('https://api.github.com/repos/MetaCubeX/meta-rules-dat/commits/sing'));
  const revision = check ? old.revision : commit.sha;
  const updatedAt = check ? old.updatedAt : commit.commit.committer.date;
  if (!/^[a-f0-9]{40}$/.test(revision) || !Number.isFinite(Date.parse(updatedAt))) throw Error('上游版本信息异常');
  if (old && Date.parse(updatedAt) < Date.parse(old.updatedAt)) throw Error('上游版本早于现有快照');

  const stage = fs.mkdtempSync(path.join(root, '.sync-'));
  let preserveBackups = false;
  try {
    const sites = {}, records = {}, changed = [];
    for (const dir of ['geoip', 'geosite']) fs.mkdirSync(path.join(stage, dir));
    for (const file of files) {
      const local = path.join(root, file);
      const candidate = path.join(stage, file);
      const data = check ? fs.readFileSync(local) : await download(source(file, revision));
      if (data.toString('ascii', 0, 3) !== 'SRS') throw Error(`${file} 文件头异常`);
      if (!check) fs.writeFileSync(candidate, data);
      const json = candidate + '.json';
      execFileSync(process.env.SING_BOX_BIN || 'sing-box',
        ['rule-set', 'decompile', check ? local : candidate, '-o', json], { timeout: 30000, windowsHide: true });
      const info = inspect(file, JSON.parse(read(json)), old?.files[file]?.entries);
      if (file.startsWith('geosite/')) sites[path.basename(file, '.srs')] = info;
      records[file] = { source: source(file, revision), entries: info.entries, bytes: data.length, sha256: digest(data) };
      if (!check && (!fs.existsSync(local) || !fs.readFileSync(local).equals(data))) changed.push(file);
    }

    // 上游每日发布，即使这些文件没变。沿用上一次内容变更的提交和时间。
    const same = old && files.every(f => records[f].sha256 === old.files[f]?.sha256);
    const current = same ? old.revision : revision;
    if (same) for (const f of files) records[f].source = source(f, current);
    const metadata = { upstream, revision: current, updatedAt: same ? old.updatedAt : updatedAt, files: records };
    for (const [name, text] of [['conflicts.md', conflicts(sites)], ['manifest.json', JSON.stringify(metadata, null, 2) + '\n']]) {
      const local = path.join(root, name);
      if (fs.existsSync(local) && read(local) === text) continue;
      if (check) throw Error(`${name} 与当前快照不符，请检查来源、摘要及规则内容`);
      fs.writeFileSync(path.join(stage, name), text);
      changed.push(name);
    }
    if (!check) {
      try {
        publish(root, stage, changed);
      } catch (error) {
        preserveBackups = error instanceof AggregateError;
        throw error;
      }
    }
    console.log(`已反编译 ${files.length} 个规则集，变更 ${changed.length} 个文件，上游版本 ${current.slice(0, 12)}`);
  } finally {
    if (!preserveBackups) fs.rmSync(stage, { recursive: true, force: true });
  }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 1 || args[0] !== '--check')) throw Error('用法 node scripts/sync-rules.cjs [--check]');
  sync(args[0] === '--check').catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = { files, source, inspect, conflicts, publish };
