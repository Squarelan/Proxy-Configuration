const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

const read = path => readFileSync(join(__dirname, '..', path), 'utf8');
for (const [name, scheme] of [['Swiftgram', 'sg'], ['Turrit', 'turrit']]) {
  const rules = read(`Surge/${name}.sgmodule`).split(/\r?\n/)
    .filter(line => line.startsWith('^'))
    .map(line => {
      const [pattern, target, status] = line.split(/\s+/);
      assert.equal(status, '302');
      return [new RegExp(pattern), target];
    });
  const rewrite = url => {
    const rule = rules.find(([pattern]) => pattern.test(url));
    return rule ? url.replace(...rule) : url;
  };
  test(`${name} 保留用户名、末尾斜杠后的机器人参数和原始编码`, () => {
    const expected = `${scheme}://resolve?domain=Sample_Bot`;
    for (const prefix of ['https://', 'http://', '']) {
      for (const end of ['', '/']) {
        const link = `${prefix}t.me/Sample_Bot${end}`;
        assert.equal(rewrite(link), expected);
        assert.equal(rewrite(link + '?start=a%26b&ref=2'), expected + '&start=a%26b&ref=2');
      }
    }
    assert.equal(rewrite('https://t.me/John'), `${scheme}://resolve?domain=John`);
  });
  test(`${name} 放行邀请、电话、保留路径、消息和非用户名链接`, () => {
    for (const path of [
      '+ExampleCode', '+ExampleCode?x=1', '+1234567890', 'joinchat/ExampleCode',
      'SampleBot/42', 'proxy?server=example.invalid', 'share?url=demo', 'login?code=demo',
      's/channel', 'bad-name', 'a'.repeat(33), '_invalid', 'abc/', 'hello.world',
    ]) {
      const link = 'https://t.me/' + path;
      assert.equal(rewrite(link), link);
    }
  });
}

const source = read('JS/tianqi.js');
test('Egern 原生组件保留零度，并容忍缺失的后续预报', async () => {
  const code = read('Egern/Tianqi_Widget.js');
  const { default: render } = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
  const widget = await render({
    widgetFamily: 'systemLarge',
    http: { get: async () => ({ json: async () => ({
      status: 200, data: { wendu: 0, shidu: 0, forecast: [{ type: '晴', low: 0, high: 4 }, null] },
    }) }) },
  });
  const json = JSON.stringify(widget);
  assert.match(json, /0°C/);
  assert.match(json, /0° \/ 4°/);
  assert.doesNotMatch(json, /undefined|天气加载失败/);
});
const shanghai = '101020100';
const beijing = '101010100';
const now = new Date(2026, 11, 19, 9, 5).getTime();
const live = {
  status: 200,
  cityInfo: { city: '上海', updateTime: '09:00' },
  data: {
    shidu: '40%', pm25: 0, pm10: 12, quality: '优',
    forecast: [{ type: '晴', low: '低温 0℃', high: '高温 8℃', fl: '2级' }],
  },
};

function store() {
  const map = new Map();
  return {
    read: key => map.get(key) ?? null,
    write: (value, key) => value === null ? map.delete(key) : map.set(key, value),
  };
}

async function weather({ mode = 'panel', city = shanghai, body = live, status = 200,
  storage, time = now, client, overrides = {} } = {}) {
  const done = [];
  const notices = [];
  await runInNewContext(source, {
    $argument: `cityId=${city}&mode=${mode}&icon=cloud&color=%23abcdef`,
    $persistentStore: storage,
    $httpClient: client || {
      get(options, cb) {
        cb(null, { statusCode: status }, typeof body === 'string' ? body : JSON.stringify(body));
      },
    },
    Date: class extends Date { static now() { return time; } },
    $notification: { post: (...args) => notices.push(args) },
    $done: value => done.push(value),
    ...overrides,
  });
  assert.equal(done.length, 1);
  assert.equal(notices.length, mode === 'notify' ? 1 : 0);
  const text = mode === 'notify' ? notices[0].join('\n') : done[0].content;
  assert.doesNotMatch(text, /undefined|null|NaN|\[object Object\]/);
  return { text, panel: done[0] };
}

test('天气面板保留零值、图标与颜色，通知和面板仅显示可用字段', async () => {
  const { text, panel } = await weather();
  assert.match(text, /PM2.5：0/);
  assert.equal(panel.icon, 'cloud');
  assert.equal(panel['icon-color'], '#abcdef');
  assert.equal(panel.cityId, shanghai);
  for (const mode of ['panel', 'notify']) {
    const result = await weather({
      mode, body: { status: 200, data: { forecast: [{ type: '晴' }], shidu: 0 } },
    });
    assert.match(result.text, /晴/);
    assert.match(result.text, /湿度：0/);
    assert.doesNotMatch(result.text, /温度|PM2.5|风力|空气质量/);
  }
});

test('天气缓存跨面板和通知共享，按城市隔离，2 小时后失效', async () => {
  const storage = store();
  await weather({ storage });
  const offline = { storage, status: 503, time: now + 60 * 60000 };
  for (const mode of ['notify', 'panel']) {
    const { text } = await weather({ ...offline, mode });
    assert.match(text, /503/);
    assert.match(text, /缓存.*09:05/);
    assert.match(text, /上海/);
    assert.match(text, /晴/);
  }
  const other = await weather({ ...offline, city: beijing });
  assert.doesNotMatch(other.text, /上海|晴|缓存/);
  const stale = await weather({ ...offline, time: now + 120 * 60000 });
  assert.doesNotMatch(stale.text, /上海|晴|缓存/);
});

test('天气缓存不跨本地日期，不使用未来或损坏的数据', async () => {
  const storage = store();
  const time = new Date(2026, 11, 19, 23, 45).getTime();
  for (const offset of [20, -1]) {
    await weather({ storage, time });
    const result = await weather({ storage, time: time + offset * 60000, body: 'bad' });
    assert.doesNotMatch(result.text, /上海|晴|缓存/);
  }
  const broken = { read() { return '{'; }, write() { throw Error('full'); } };
  assert.match((await weather({ storage: broken })).text, /晴/);
  assert.match((await weather({ storage: broken, body: 'bad' })).text, /格式异常/);
});

test('天气数据不完整时明确失败，不能覆盖可用缓存', async () => {
  const storage = store();
  await weather({ storage });
  for (const body of [{ status: 200 }, { status: 200, data: { forecast: [{}] } }, 'bad']) {
    const { text } = await weather({ storage, body });
    assert.match(text, /天气数据|格式异常/);
    assert.match(text, /缓存.*09:05/);
  }
  assert.match((await weather({ mode: 'notify', body: { status: 500 } })).text, /获取失败\n.*500/);
});

test('天气客户端超时后只回调一次，通知显示失败提示', async () => {
  let lateReply;
  let timeout;
  const result = await weather({
    mode: 'notify',
    client: { get(options, cb) { lateReply = cb; } },
    overrides: { setTimeout(callback, delay) {
      timeout = delay;
      queueMicrotask(() => {
        callback();
        lateReply(null, { status: 200 }, JSON.stringify(live));
      });
    } },
  });
  assert.ok(timeout > 8000 && timeout < 20000);
  assert.match(result.text, /超时/);
  assert.doesNotMatch(result.text, /晴/);
});
