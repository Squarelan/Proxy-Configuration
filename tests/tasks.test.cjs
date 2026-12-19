const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

const source = file => readFileSync(join(__dirname, '../Tasks', file), 'utf8');
const run = (file, globals) => runInNewContext(source(file), {
  console: { log() {} },
  ...globals,
}, { filename: file });
const data = JSON.stringify({ data: [{ title: '首条' }, { title: '次条' }] });

async function hot(day, prefs) {
  let query, message, done = 0;
  await run('top.js', {
    Date: class extends Date { getDay() { return day; } },
    $environment: { 'surge-version': 'test' },
    $persistentStore: { read: key => prefs[key] ?? null },
    $httpClient: { get(req, cb) { query = req; cb(null, { status: 200 }, data); } },
    $notification: { post(...args) { message = args; } },
    $done() { done++; },
  });
  assert.equal(done, 1);
  assert.ok(message, '应生成热搜通知');
  return { query, message };
}

test('热搜按周自动选榜，空配置、0 和无效值均可回退', async () => {
  const expected = ['bilibili', 'weibo', 'douyin', 'toutiao', 'qq-news', 'baidu', 'tieba'];
  for (const [day, platform] of expected.entries()) {
    const { query, message } = await hot(day, { top_user_select: [null, '0', '无效'][day % 3] });
    assert.ok(query.url.endsWith('/' + platform));
    assert.match(message[0], /为你推荐/);
    assert.ok(message[3].url.endsWith('=' + platform));
  }
});

test('周配置覆盖全局，空值回退，贴吧 UA 与 BoxJS 设置一致', async () => {
  const prefs = { top_user_select: '知乎', top_user_select_monday: '百度贴吧',
    top_ua_baidutieba_mode: 'custom', top_ua_baidutieba_custom: 'Test UA' };
  const { query } = await hot(1, prefs);
  assert.ok(query.url.endsWith('/tieba'));
  assert.equal(query.headers['user-agent'], 'Test UA');
  assert.ok((await hot(2, prefs)).query.url.endsWith('/zhihu'));
  assert.ok((await hot(1, { ...prefs, top_user_select_monday: 'null' })).query.url.endsWith('/zhihu'));
});

test('Node 支持全局榜单和条数，缺少可选通知模块仍能正常输出', async () => {
  const logs = [], modules = [];
  const process = { env: { TOP_USER_SELECT: '知乎', TOP_LIMIT: '1' } };
  let requested;
  await run('top.js', {
    process, module: { exports: {} }, AbortSignal,
    console: { log(line) { logs.push(line); } },
    require(name) {
      modules.push(name);
      throw Object.assign(new Error('missing'), { code: 'MODULE_NOT_FOUND' });
    },
    async fetch(url) { requested = url; return { ok: true, text: async () => data }; },
  });
  assert.ok(requested.endsWith('/zhihu'));
  assert.deepEqual(modules, ['./sendNotify']);
  assert.match(logs.join(''), /首条/);
  assert.doesNotMatch(logs.join(''), /次条/);
  assert.equal(process.exitCode ?? 0, 0);
});

test('Node 接口失败时设置失败退出码，跳过通知', async () => {
  const process = { env: {} };
  let requestedNotify = false;
  await run('top.js', {
    process, module: { exports: {} }, AbortSignal,
    require() { requestedNotify = true; },
    async fetch() { return { ok: false, status: 503 }; },
  });
  assert.equal(process.exitCode, 1);
  assert.equal(requestedNotify, false);
});

function network(prefs, ssid, mode, success = true) {
  const calls = [], notices = [];
  let done = 0;
  run('Surge/Auto-switch-config.js', {
    $network: { wifi: { ssid } },
    $persistentStore: {
      read: key => prefs[key] ?? null,
      write: (value, key) => { prefs[key] = value; return true; },
    },
    $httpAPI: mode && ((method, path, body, cb) => {
      assert.equal(method, 'GET');
      assert.equal(path, '/v1/outbound');
      cb({ mode });
    }),
    $surge: { setOutboundMode(next) { calls.push(next); return success; } },
    $notification: { post(...args) { notices.push(args); } },
    $done() { done++; },
  });
  assert.equal(done, 1);
  return { calls, notices };
}

test('Surge 首次蜂窝、同名 WiFi 名单变化和手动切换后按实际状态纠正', () => {
  const prefs = { wifi_direct_list: ' HOME \r\nWORK' };
  assert.deepEqual(network(prefs, '', 'direct').calls, ['rule']);
  assert.deepEqual(network(prefs, 'HOME', 'rule').calls, ['direct']);
  assert.deepEqual(network(prefs, 'HOME', 'direct').calls, []);
  assert.deepEqual(network(prefs, 'HOME', 'rule').calls, ['direct']);
  prefs.wifi_direct_list = '';
  assert.deepEqual(network(prefs, 'HOME', 'direct').calls, ['rule']);
  prefs.enable_switch = 'false';
  assert.deepEqual(network(prefs, 'HOME', 'direct').calls, []);
});

test('Surge 缺少查询接口时仅缓存成功切换的目标，失败后可重试', () => {
  const prefs = {};
  const failed = network(prefs, '', undefined, false);
  assert.deepEqual(failed.calls, ['rule']);
  assert.deepEqual(failed.notices, []);
  assert.deepEqual(network(prefs, '').calls, ['rule']);
  assert.deepEqual(network(prefs, '').calls, []);
  prefs.wifi_direct_list = 'HOME';
  prefs.show_notification = 'false';
  assert.deepEqual(network(prefs, 'HOME'), { calls: ['direct'], notices: [] });
  prefs.wifi_direct_list = '';
  assert.deepEqual(network(prefs, 'HOME').calls, ['rule']);
});

test('Surge 未配置 BoxJS 名单时默认匹配钵钵鸡-5G', () => {
  const prefs = {};
  assert.deepEqual(network(prefs, '钵钵鸡-5G', 'rule').calls, ['direct']);
  assert.deepEqual(network(prefs, '其他WiFi', 'direct').calls, ['rule']);
});

test('Quantumult X 仅为名单内 WiFi 加载软路由配置（未配置时默认匹配钵钵鸡-5G）', () => {
  for (const [ssid, list, expected] of [
    ['HOME', '', 'noOp'],
    ['HOME', 'WORK\nHOME', 'withOp'],
    ['', 'HOME', 'noOp'],
    ['钵钵鸡-5G', null, 'withOp'],
  ]) {
    const paths = [];
    run('QuantumultX/Auto-switch-config.js', {
      TextEncoder, TextDecoder,
      $environment: { ssid },
      $prefs: { valueForKey: key => key === 'wifi_direct_list' ? list : null },
      $iCloud: {
        readFile(path) { paths.push(path); return new TextEncoder().encode('config'); },
        writeFile(bytes, path) { paths.push(path); return true; },
      },
      $done() {},
    });
    assert.deepEqual(paths, ['../Profiles/' + expected + '.conf', '../Profiles/result.conf']);
  }
});

test('Cloudflare 兼容路径始终使用可读版本', () => {
  assert.ok(source('Cloudflare.js') === source('Cloudflare-ScriptHub.js'));
});

test('Cloudflare 单个列表失败时保留其他推荐，过滤非法 IPv4', async () => {
  let message, done = 0;
  await run('Cloudflare-ScriptHub.js', {
    $httpClient: { get({ url }, cb) {
      cb(null, { statusCode: url.endsWith('ctcc-ip.txt') ? 503 : 200 },
        '900.0.0.1\n192.0.2.1#example\n192.0.2.2');
    } },
    $notification: { post(title, subtitle, body) { message = body; } },
    $done() { done++; },
  });
  assert.equal(done, 1);
  assert.match(message, /电信推荐.*503/);
  assert.equal(message.split('192.0.2.1').length - 1, 3);
  assert.doesNotMatch(message, /900\.0|192\.0\.2\.2/);
});
