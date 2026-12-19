const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const { webcrypto } = require('node:crypto');

const source = readFileSync(join(__dirname, '../JS/Flowquery.js'), 'utf8');
const url = 'https://example.invalid/sub?token=a%26b%2Bc%23d&flag=1';
const args = `title1=演示&url1=${url}&resetDay1=20`;
const response = value => ({
  statusCode: 200,
  headers: { 'Subscription-UserInfo': value },
});
const success = response('upload=0; download=1073741824; total=2147483648');

async function panel(argument, reply, storage, options = {}) {
  const requests = [];
  const panels = [];
  await runInNewContext(source, {
    $argument: argument,
    $persistentStore: storage,
    crypto: webcrypto,
    TextEncoder,
    $httpClient: {
      get({ url }, callback) {
        requests.push(url);
        const result = typeof reply === 'function' ? reply(url) : reply;
        callback(result ? null : new Error('timeout'), result);
      },
    },
    $done: result => panels.push(result),
    ...options,
  });
  assert.equal(panels.length, 1);
  return { requests, ...panels[0] };
}

function store() {
  const items = new Map();
  return {
    items,
    read: key => items.get(key) ?? null,
    write: (value, key) => value === null ? items.delete(key) : items.set(key, value),
  };
}

test('保留原始 URL 和查询参数，也接受整体编码一次的 URL', async () => {
  for (const value of [url, encodeURIComponent(url)]) {
    const result = await panel(args.replace(url, value), success);
    assert.deepEqual(result.requests, [url]);
    assert.match(result.content, /已用：50%\n流量：1\.00 GB｜2\.00 GB/);
    assert.match(result.content, /重置：\d+天/);
  }
});

test('按模块中的重置参数切分，订阅内部的编号查询参数不会变成面板参数', async () => {
  const raw = url + '&title2=reserved&url3=https://ignored.invalid&resetDay1=9&test=on';
  const result = await panel(args.replace(url, raw) + '&title2=B&url2=https://b.invalid&resetDay2=', success);
  assert.deepEqual(result.requests, [raw, 'https://b.invalid']);
});

test('缺失或异常的流量头不显示虚假的 0% 和 0 GB', async () => {
  for (const reply of [{ status: 200 }, response('upload=0; download=9x'), response('total=50'), response({})]) {
    const result = await panel(args, reply);
    assert.match(result.content, /未返回.*流量信息/);
    assert.doesNotMatch(result.content, /0%|0\.00 GB/);
  }
  const partial = await panel(args, response('download=1073741824; total=0'));
  assert.match(partial.content, /1\.00 GB/);
  assert.match(partial.content, /总量未知/);
  assert.doesNotMatch(partial.content, /%|0\.00 GB/);
  assert.match((await panel(args, response('download=0;total=20'))).content, /已用：0%/);
});

test('缓存只保留流量与校验所需字段，按完整 URL 隔离，24 小时后不再使用', async () => {
  const storage = store();
  const time = Date.UTC(2026, 11, 19, 1);
  const run = (argument, reply, hours) => panel(argument, reply, storage, {
    Date: class extends Date { static now() { return time + hours * 3600000; } },
  });
  await run(args, response('download=1073741824; total=2147483648; token=secret'), 0);
  assert.equal(storage.items.size, 1);
  assert.doesNotMatch(JSON.stringify([...storage.items]), /invalid|token|a%26b|演示|secret/);
  const offline = await run(args, null, 1);
  assert.match(offline.content, /缓存.*\d{1,2}:\d{2}/);
  assert.match(offline.content, /已用：50%/);
  const missing = await run(args, { status: 200 }, 2);
  assert.match(missing.content, /未返回有效流量信息\n缓存/);
  assert.match(missing.content, /已用：50%/);
  assert.doesNotMatch((await run(args.replace('flag=1', 'flag=2'), null, 2)).content, /缓存|50%/);
  assert.doesNotMatch((await run(args, null, 24)).content, /50%/);
});

test('查询被拒绝后不再展示先前的缓存', async () => {
  const storage = store();
  await panel(args, success, storage);
  const rejected = await panel(args, { status: 403 }, storage);
  assert.match(rejected.content, /403/);
  assert.doesNotMatch(rejected.content, /50%/);
  assert.doesNotMatch((await panel(args, null, storage)).content, /50%/);
});

test('请求未回调时在模块总超时前展示缓存', async () => {
  const storage = store();
  await panel(args, success, storage);
  let timeout;
  const result = await panel(args, null, storage, {
    $httpClient: { get() {} },
    setTimeout(callback, delay) {
      timeout = delay;
      queueMicrotask(callback);
    },
  });
  assert.ok(timeout > 8000 && timeout < 30000);
  assert.match(result.content, /缓存/);
});

test('客户端缺少摘要或存储能力时，实时结果仍可用', async () => {
  const storage = store();
  const result = await panel(args, success, storage, { crypto: undefined });
  assert.match(result.content, /50%/);
  assert.equal(storage.items.size, 0);
  const broken = { read() { throw Error('read'); }, write() { throw Error('write'); } };
  assert.match((await panel(args, success, broken)).content, /50%/);
  assert.match((await panel(args, null, broken)).content, /请求失败/);
});

test('单项异常不会中断其他订阅，也不会回显含令牌的异常消息', async () => {
  const result = await panel(args + '&title2=B&url2=https://b.invalid&resetDay2=', address => {
    if (address === url) throw Error(address);
    return success;
  });
  assert.match(result.content, /请求失败/);
  assert.match(result.content, /机场：B\n已用：50%/);
  assert.doesNotMatch(result.content, /token|invalid/);
  assert.equal((await panel('url1=第一个机场订阅链接', success)).title, '未配置');
});
