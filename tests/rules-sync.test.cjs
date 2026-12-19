const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { files, source, inspect, conflicts, publish } = require('../scripts/sync-rules.cjs');
const root = path.join(__dirname, '../Rules/sing-box');

test('快照与清单逐项对应，来源固定到同一版本，摘要和字节数正确', () => {
  const manifest = require('../Rules/sing-box/manifest.json');
  assert.match(manifest.revision, /^[a-f0-9]{40}$/);
  assert.deepEqual(Object.keys(manifest.files), files);
  assert.equal(new Set(files).size, files.length);
  for (const folder of ['geoip', 'geosite']) {
    const actual = fs.readdirSync(path.join(root, folder)).filter(f => f.endsWith('.srs'));
    assert.deepEqual(actual.map(f => folder + '/' + f).sort(), files.filter(f => f.startsWith(folder + '/')).sort());
  }
  for (const file of files) {
    const record = manifest.files[file];
    const data = fs.readFileSync(path.join(root, file));
    assert.equal(record.source, source(file, manifest.revision));
    assert.match(record.source, /^https:\/\/raw\.githubusercontent\.com\/MetaCubeX\/meta-rules-dat\//);
    assert.equal(data.toString('ascii', 0, 3), 'SRS');
    assert.equal(record.bytes, data.length);
    assert.ok(record.entries > 0);
    assert.equal(record.sha256, createHash('sha256').update(data).digest('hex'));
  }
  assert.match(manifest.files['geoip/apple.srs'].source, /\/geo-lite\/geoip\/apple\.srs$/);
});

test('拒绝空规则、异常字段、错放的 IP 集合和单个集合超过 20% 的缩减', () => {
  const site = 'geosite/demo.srs';
  const four = { rules: [{ domain_suffix: ['a.test', 'b.test', 'c.test'], domain: 'd.test' }] };
  assert.equal(inspect(site, four, 5).entries, 4);
  assert.throws(() => inspect(site, four, 6), /减少超过/);
  for (const rules of [[], [{}], [{ domain: [] }], [{ domain: '' }], [{ invert: true }], [{ ip_cidr: '192.0.2.0/24' }]]) {
    assert.throws(() => inspect(site, { rules }));
  }
  assert.throws(() => inspect('geoip/demo.srs', four));
});

test('跨集合统计忽略大小写，区分同名文本和共同后缀', () => {
  const a = inspect('geosite/a.srs', { rules: [{ domain: 'A.test', domain_suffix: ['a.test', 'b.test'] }] });
  const b = inspect('geosite/b.srs', { rules: [{ domain: 'a.test', domain_suffix: ['b.test', 'c.test'] }] });
  const c = inspect('geosite/c.srs', { rules: [{ domain: 'sub.a.test', domain_keyword: 'a.test' }] });
  const report = conflicts({ a, b, c });
  assert.match(report, /1 对/);
  assert.ok(report.includes('| `a` | `b` | 2 | 1 |'));
});

test('替换中途失败时恢复旧文件，移除本批新增文件', t => {
  const dir = fs.mkdtempSync(path.join(root, '.test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const stage = path.join(dir, 'stage');
  fs.mkdirSync(stage);
  fs.writeFileSync(path.join(dir, 'one'), 'old');
  fs.writeFileSync(path.join(stage, 'one'), 'new');
  fs.writeFileSync(path.join(stage, 'two'), 'new');
  assert.throws(() => publish(dir, stage, ['one', 'two', 'missing']), { code: 'ENOENT' });
  assert.equal(fs.readFileSync(path.join(dir, 'one'), 'utf8'), 'old');
  assert.equal(fs.existsSync(path.join(dir, 'two')), false);
});
