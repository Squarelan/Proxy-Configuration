// 订阅流量查询
// @update 20261219
// @version 1.1.0
const CACHE_TTL = 24 * 60 * 60 * 1000;

function decodeValue(value) {
  try {
    return decodeURIComponent(value);
  } catch (e) {
    return value;
  }
}

function parseArgs(raw) {
  const result = {};
  if (!raw || typeof raw !== 'string') return result;

  // 先按模块固定的同号 resetDay 边界取出原始地址，避免二次解码或误拆 URL 查询项。
  raw = raw.replace(
    /(?:^|&)url(\d+)=\s*(https?:\/\/[\s\S]*?)(?=&resetDay\1=[^&]*(?:&title\d+=|$))/gi,
    (_, index, url) => {
      result['url' + index] = url.trim();
      return '';
    },
  );
  // 兼容手写参数省略 resetDay 的情况。
  const pattern =
    /(?:^|&)(title|url|resetDay)(\d+)=([\s\S]*?)(?=&(?:title|url|resetDay)\d+=|$)/g;
  let match;
  while ((match = pattern.exec(raw)) !== null) {
    const value = match[3].trim();
    result[match[1] + match[2]] =
      match[1] === 'url' && /^https?:\/\//i.test(value) ? value : decodeValue(value);
  }
  return result;
}

function getResetInfo(resetDay) {
  const day = parseInt(resetDay, 10);
  if (!day || day < 1 || day > 31) return '';

  const today = new Date();
  const nowDay = today.getDate();
  const nowMonth = today.getMonth();
  const nowYear = today.getFullYear();
  const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();

  let year = nowYear;
  let month = nowMonth;
  if (nowDay >= Math.min(day, daysInMonth(year, month))) {
    month += 1;
    if (month > 11) {
      month = 0;
      year += 1;
    }
  }

  const resetDate = new Date(
    year,
    month,
    Math.min(day, daysInMonth(year, month)),
  );
  const diff = Math.ceil((resetDate - today) / (1000 * 60 * 60 * 24));
  return `重置：${diff}天`;
}

function parseUsage(headers) {
  const name = Object.keys(headers).find(k => k.toLowerCase() === 'subscription-userinfo');
  if (!name || typeof headers[name] !== 'string') return null;

  const data = {};
  for (const part of headers[name].split(';')) {
    const field = /^(upload|download|total|expire)\s*=\s*(.*)$/i.exec(part.trim());
    if (!field) continue;
    const key = field[1].toLowerCase();
    const value = Number(field[2]);
    if (/^\d+$/.test(field[2]) && Number.isSafeInteger(value)) data[key] = value;
    else if (key === 'upload' || key === 'download') return null;
  }

  if (data.upload == null && data.download == null) return null;
  const used = (data.upload || 0) + (data.download || 0);
  if (!Number.isSafeInteger(used)) return null;
  return { used, total: data.total, expire: data.expire };
}

function formatUsage({ used, total, expire }, resetDay) {
  const gb = bytes => (bytes / 1024 ** 3).toFixed(2) + ' GB';
  const lines = [];
  if (total > 0) {
    lines.push(`已用：${Math.round((used / total) * 100)}%`, `流量：${gb(used)}｜${gb(total)}`);
  } else {
    lines.push(`已用：${gb(used)}｜总量未知`);
  }
  const date = new Date(expire * 1000);
  if (expire > 0 && Number.isFinite(date.getTime())) {
    lines.push(`到期：${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}号`);
  }
  const resetInfo = getResetInfo(resetDay);
  if (resetInfo) lines.push(resetInfo);
  return lines.join('\n');
}

// 每个位置仅保留一份成功结果，用完整地址的摘要防止更换订阅后串用缓存。
async function updateCache({ index, url }, usage, status) {
  if (typeof $persistentStore === 'undefined' || typeof crypto === 'undefined' ||
      !crypto || !crypto.subtle || typeof TextEncoder === 'undefined') return;

  try {
    const key = `squarelan.flow.v1.${index}`;
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(url));
    const id = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
    const now = Date.now();
    if (usage) {
      $persistentStore.write(JSON.stringify({ id, time: now, usage }), key);
      return;
    }

    const saved = JSON.parse($persistentStore.read(key));
    if (!saved || saved.id !== id) return;
    const age = now - saved.time;
    if ([401, 403, 404, 410].includes(status) || !Number.isSafeInteger(saved.time) ||
        age < 0 || age >= CACHE_TTL) {
      $persistentStore.write(null, key);
      return;
    }
    if (saved.usage && Number.isSafeInteger(saved.usage.used) && saved.usage.used >= 0) {
      return saved;
    }
  } catch {
    // 无持久化能力、摘要生成失败或缓存损坏时，只展示本次查询结果。
  }
}

async function fetchInfo(entry) {
  if (typeof $httpClient === 'undefined') return '当前环境不支持 $httpClient';

  const response = await new Promise(resolve => {
    // 即使客户端未回调，也要在面板总超时前返回其他订阅的结果。
    const timer = typeof setTimeout === 'function' && setTimeout(() => resolve(null), 10000);
    $httpClient.get(
      {
        url: entry.url,
        headers: { 'User-Agent': 'Quantumult X/1.5.2' },
        timeout: 8,
      },
      (err, resp) => {
        if (timer && typeof clearTimeout === 'function') clearTimeout(timer);
        if (!resp) return resolve(null);
        const status = Number(resp.status != null ? resp.status : resp.statusCode);
        resolve({ status, headers: err ? null : resp.headers });
      },
    );
  }).catch(() => null);

  const status = response && response.status;
  const usage = status === 200 ? parseUsage(response.headers || {}) : null;
  const saved = await updateCache(entry, usage, status);
  if (usage) return formatUsage(usage, entry.resetDay);

  const reason = status === 200
    ? '未返回有效流量信息'
    : '订阅请求失败' + (status ? `，状态码：${status}` : '');
  if (!saved) return reason;

  const stamp = new Date(saved.time);
  const time = `${stamp.getMonth() + 1}月${stamp.getDate()}日 ${stamp.getHours()}:${String(stamp.getMinutes()).padStart(2, '0')}`;
  return `${reason}\n缓存（${time}，24 小时内有效）\n${formatUsage(saved.usage, entry.resetDay)}`;
}

function isValidSubscriptionUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed === '') return false;

  const invalidPatterns = [
    '机场订阅链接',
    '机场名称',
    '第一个',
    '第二个',
    '第三个',
    '第四个',
    '第五个',
  ];

  for (const pattern of invalidPatterns) {
    if (trimmed.includes(pattern)) return false;
  }

  return /^https?:\/\//i.test(trimmed);
}

function isValidTitle(title) {
  return Boolean(title && !title.includes('机场名称'));
}

(async () => {
  const args = parseArgs(typeof $argument !== 'undefined' ? $argument : '');
  const entries = [];

  for (let i = 1; i <= 10; i++) {
    const url = args[`url${i}`];
    if (!isValidSubscriptionUrl(url)) {
      continue;
    }
    entries.push({
      index: i,
      title: args[`title${i}`],
      url,
      resetDay: args[`resetDay${i}`]
        ? parseInt(args[`resetDay${i}`], 10)
        : null,
    });
  }

  const contents = await Promise.all(entries.map(fetchInfo));
  const panels = contents.map((content, index) =>
    isValidTitle(entries[index].title)
      ? `机场：${entries[index].title}\n${content}`
      : content,
  );

  if (panels.length === 0) {
    $done({
      title: '未配置',
      content: '请在模块参数中填写至少一个订阅地址',
      icon: 'questionmark.circle',
      'icon-color': '#999999',
    });
    return;
  }

  $done({
    title: '订阅流量',
    content: panels.join('\n\n'),
    icon: 'antenna.radiowaves.left.and.right.circle.fill',
    'icon-color': '#00E28F',
  });
})().catch(() => {
  $done({
    title: '订阅流量',
    content: '订阅查询异常，请检查参数或稍后重试',
    icon: 'exclamationmark.triangle.fill',
    'icon-color': '#FF3B30',
  });
});
