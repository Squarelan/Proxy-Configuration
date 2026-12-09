const args = {};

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

  // 只按已知参数名切分，保留订阅 URL 中的 & 查询参数
  const pattern =
    /(?:^|&)(title|url|resetDay)(\d+)=([\s\S]*?)(?=&(?:title|url|resetDay)\d+=|$)/g;
  let match;
  while ((match = pattern.exec(raw)) !== null) {
    result[`${match[1]}${match[2]}`] = decodeValue(match[3]);
  }
  return result;
}

Object.assign(args, parseArgs(typeof $argument !== 'undefined' ? $argument : ''));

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

function getResponseStatus(response) {
  if (!response) return undefined;
  return response.status != null ? response.status : response.statusCode;
}

function fetchInfo(url, resetDay) {
  return new Promise(resolve => {
    if (typeof $httpClient === 'undefined') {
      resolve('当前环境不支持 $httpClient');
      return;
    }

    $httpClient.get(
      {
        url,
        headers: { 'User-Agent': 'Quantumult X/1.5.2' },
        timeout: 8,
      },
      (err, resp) => {
        const status = getResponseStatus(resp);
        if (err || !resp || Number(status) !== 200) {
          resolve(
            `订阅请求失败，状态码：${status != null ? status : '请求错误'}`,
          );
          return;
        }

        const data = {};
        const headers = resp.headers || {};
        const headerKey = Object.keys(headers).find(
          key => key.toLowerCase() === 'subscription-userinfo',
        );
        if (headerKey && headers[headerKey]) {
          headers[headerKey].split(';').forEach(part => {
            const index = part.indexOf('=');
            if (index < 0) return;
            const key = part.slice(0, index).trim();
            const value = parseInt(part.slice(index + 1).trim(), 10);
            if (key && !Number.isNaN(value)) data[key] = value;
          });
        }

        const used = (data.upload || 0) + (data.download || 0);
        const total = data.total || 0;
        const percent = total > 0 ? Math.round((used / total) * 100) : 0;

        const lines = [
          `已用：${percent}%`,
          `流量：${(used / 1024 / 1024 / 1024).toFixed(2)} GB｜${(
            total /
            1024 /
            1024 /
            1024
          ).toFixed(2)} GB`,
        ];

        if (Number.isFinite(data.expire) && data.expire > 0) {
          const expireDate = new Date(data.expire * 1000);
          lines.push(
            `到期：${expireDate.getFullYear()}年${
              expireDate.getMonth() + 1
            }月${expireDate.getDate()}号`,
          );
        }

        const resetInfo = getResetInfo(resetDay);
        if (resetInfo) lines.push(resetInfo);

        resolve(lines.join('\n'));
      },
    );
  });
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

  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    return false;
  }

  return true;
}

function isValidTitle(title) {
  return Boolean(title && !title.includes('机场名称'));
}

(async () => {
  const entries = [];

  for (let i = 1; i <= 10; i++) {
    const url = args[`url${i}`];
    if (!isValidSubscriptionUrl(url)) {
      continue;
    }
    entries.push({
      title: args[`title${i}`],
      url,
      resetDay: args[`resetDay${i}`]
        ? parseInt(args[`resetDay${i}`], 10)
        : null,
    });
  }

  const contents = await Promise.all(
    entries.map(entry => fetchInfo(entry.url, entry.resetDay)),
  );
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
})().catch(error => {
  const message = error && error.message ? error.message : String(error);
  $done({
    title: '订阅流量',
    content: `脚本错误：${message}`,
    icon: 'exclamationmark.triangle.fill',
    'icon-color': '#FF3B30',
  });
});
