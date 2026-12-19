// 只运行绑定回环地址的 DNS 入站。用本机模拟上游替换所有外部 DNS，不加载真实节点和 TUN。
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { createSocket } = require('node:dgram');
const { Resolver } = require('node:dns/promises');
const { localRule } = require('../scripts/check-rules.cjs');
const { render } = require('../scripts/render-singbox.cjs');

const host = '127.0.0.1';
async function bind() {
  const socket = createSocket('udp4');
  socket.bind(0, host);
  await once(socket, 'listening');
  return socket;
}

// 每个上游返回一个不同的文档地址。首个标签控制主服务器的应答或故障。
async function mock(t, tag, queries, lastOctet) {
  const socket = await bind();
  t.after(() => socket.close());
  socket.on('message', (msg, from) => {
    const label = msg.toString('ascii', 13, 13 + msg[12]);
    queries.push(tag);
    const primary = tag === 'cn' || tag === 'foreign';
    if (primary && label === 'slow') return;
    const rcode = primary ? ({ missing: 3, failed: 2 }[label] || 0) : 0;
    let end = 12;
    while (msg[end]) end += msg[end] + 1;
    const question = Buffer.from(msg.subarray(0, end + 5));
    question.writeUInt16BE(0x8180 | rcode, 2);
    question.writeUInt16BE(rcode ? 0 : 1, 6);
    question.fill(0, 8, 12);
    const answer = Buffer.from([192, 12, 0, 1, 0, 1, 0, 0, 0, 30, 0, 4, 192, 0, 2, lastOctet]);
    socket.send(rcode ? question : Buffer.concat([question, answer]), from.port, host);
  });
  return { type: 'udp', tag, server: host, server_port: socket.address().port };
}

for (const name of ['ios', 'phone', 'sub-momofake']) {
  test(name + ' 真实内核验证国内外主备、NXDOMAIN、内网和未匹配域名', {
    skip: !process.env.SING_BOX_BIN, timeout: 20000,
  }, async t => {
    const queries = [];
    const { dns, route } = render(name, [{ type: 'socks', tag: 'JP', server: '192.0.2.1', server_port: 1080 }],
      { direct: ['direct.example.com'], proxy: ['proxy.example.com'] });
    dns.servers = await Promise.all(dns.servers.map((s, i) =>
      s.type === 'fakeip' ? s : mock(t, s.tag, queries, i + 1)));
    for (const r of dns.rules) if (r.action === 'evaluate') r.timeout = '250ms';
    const reservation = await bind();
    const port = reservation.address().port;
    reservation.close();
    const config = {
      dns,
      inbounds: [{ type: 'direct', listen: host, listen_port: port, network: 'udp' }],
      route: {
        default_domain_resolver: route.default_domain_resolver,
        rules: [{ action: 'hijack-dns' }],
        rule_set: route.rule_set.map(({ tag, url }) => ({ type: 'local', format: 'binary', tag, path: localRule(url) })),
      },
    };
    const child = spawn(process.env.SING_BOX_BIN, ['run', '--disable-color', '-c', 'stdin'],
      { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
    t.after(async () => {
      if (child.exitCode === null && child.signalCode === null) {
        const done = once(child, 'exit');
        child.kill();
        await done;
      }
    });
    await new Promise((resolve, reject) => {
      let log = '';
      function capture(chunk) {
        log += chunk;
        if (log.includes('sing-box started')) resolve();
      }
      child.stdout.on('data', capture);
      child.stderr.on('data', capture);
      child.once('error', reject);
      child.once('exit', () => reject(Error(log)));
      child.stdin.end(JSON.stringify(config));
    });
    const resolver = new Resolver({ timeout: 3000, tries: 1 });
    resolver.setServers([host + ':' + port]);
    async function check(domain, address, expected) {
      queries.length = 0;
      if (address === 'NXDOMAIN') await assert.rejects(resolver.resolve4(domain), { code: 'ENOTFOUND' });
      else assert.match((await resolver.resolve4(domain))[0], address, domain);
      assert.deepEqual([...new Set(queries)], expected, domain);
    }
    await check('nas.lan', /^192\.0\.2\.5$/, ['lan']);
    await check('kimi.ai', /^192\.0\.2\.1$/, ['cn']);
    await check('www.baidu.com', /^192\.0\.2\.1$/, ['cn']);
    await check('failed.direct.example.com', /^192\.0\.2\.2$/, ['cn','cn-backup']);
    await check('valid.proxy.example.com', /^192\.0\.2\.3$/, ['foreign']);
    await check('slow.proxy.example.com', /^192\.0\.2\.4$/, ['foreign','foreign-backup']);
    await check('missing.proxy.example.com', 'NXDOMAIN', ['foreign']);
    for (const domain of ['api.openai.com', 'alibabacloud.com', 'unknown.example.net']) {
      if (name === 'ios') await check(domain, /^192\.0\.2\.3$/, ['foreign']);
      else await check(domain, /^28\./, []);
    }
  });
}
