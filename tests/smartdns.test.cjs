const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { prepareUpdate } = require('../scripts/sync-smartdns.cjs');

function sample(count) {
  return [
    '#Title: AWAvenue Ads Rule',
    `#Total lines: ${count}`,
    '#Version: 1.7.9-release',
    '#Update time: 2026-12-02 11:21:54 UTC+8',
    '#Homepage: https://github.com/TG-Twilight/AWAvenue-Ads-Rule',
    '#License: https://github.com/TG-Twilight/AWAvenue-Ads-Rule/blob/main/LICENSE',
    ...Array.from({ length: count }, (_, i) => `address /${i ? '-.' : ''}ads${i}.example.com/#`),
    '',
  ].join('\n');
}

test('SmartDNS 保留精确和后缀匹配规则，换行符不触发更新', () => {
  assert.equal(prepareUpdate(sample(5), sample(4)), sample(4));
  assert.equal(prepareUpdate(sample(4).replaceAll('\n', '\r\n'), sample(4)), null);
  const current = fs.readFileSync(path.join(__dirname, '../Rules/Ads-AWAvenue-Ads-Smartdns.conf'), 'utf8');
  assert.equal(prepareUpdate(current, current), null);
});

test('SmartDNS 拒绝错误页、越权指令、空规则、重复项和异常缩减', () => {
  const original = sample(5);
  for (const bad of [
    '<html>not found</html>',
    original.replace('address /ads0.example.com/#', 'conf-file /tmp/external.conf'),
    original.replace('ads0.example.com', '.'),
    original.replace('ads0.example.com', 'invalid..example.com'),
    original.replace('ads0.example.com', '-.ads1.example.com'),
    original.replace('#Total lines: 5', '#Total lines: 6'),
    original.replace('#Version', '#Removed'),
    sample(0),
    sample(3),
  ]) assert.throws(() => prepareUpdate(original, bad));
});
