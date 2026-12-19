// 今日天气 · 2026-12-19
const params = getParams(typeof $argument === 'string' ? $argument : '');
const cityId = (params.cityId || '').trim() || '101020100';
const notify = params.mode === 'notify';
const cacheKey = 'squarelan.weather.v1.' + cityId;
const cacheTTL = 2 * 60 * 60 * 1000;

function text(value) {
  if (typeof value === 'string') return value.trim();
  return Number.isFinite(value) ? String(value) : '';
}

function normalizeWeather(data) {
  const payload = data.data || {};
  const city = data.cityInfo || {};
  const today = (Array.isArray(payload.forecast) && payload.forecast[0]) || {};
  const temperature = [text(today.low), text(today.high)].filter(Boolean).join(' / ');
  if (!text(today.type) && !temperature) throw new Error('天气数据暂不完整');
  return {
    city: text(city.city) || cityId,
    updateTime: text(city.updateTime),
    type: text(today.type),
    temperature,
    humidity: text(payload.shidu),
    quality: text(payload.quality),
    pm25: text(payload.pm25),
    pm10: text(payload.pm10),
    wind: text(today.fx),
    level: text(today.fl),
    sunrise: text(today.sunrise),
    sunset: text(today.sunset),
    notice: text(today.notice),
  };
}

function saveWeather(weather) {
  if (typeof $persistentStore === 'undefined') return;
  try {
    $persistentStore.write(JSON.stringify({ time: Date.now(), weather }), cacheKey);
  } catch {
    // 本地存储不可写时，仍展示本次查询结果。
  }
}

function loadWeather() {
  if (typeof $persistentStore === 'undefined') return null;
  try {
    const saved = JSON.parse($persistentStore.read(cacheKey));
    if (!saved || !Number.isSafeInteger(saved.time) || !saved.weather) return null;
    const now = Date.now();
    const stamp = new Date(saved.time);
    if (saved.time > now || now - saved.time >= cacheTTL ||
        stamp.toDateString() !== new Date(now).toDateString()) {
      $persistentStore.write(null, cacheKey);
      return null;
    }
    if (!text(saved.weather.city) || (!text(saved.weather.type) && !text(saved.weather.temperature))) return null;
    const time = [stamp.getHours(), stamp.getMinutes()].map(n => String(n).padStart(2, '0')).join(':');
    return { weather: saved.weather, time };
  } catch {
    return null;
  }
}

function postNotice(title, subtitle, body) {
  try {
    if (typeof $notification !== 'undefined') $notification.post(title, subtitle, body);
  } finally {
    $done();
  }
}

function render(weather, warning) {
  const field = (label, value) => text(value) ? label + '：' + text(value) : '';
  const temp = field('🌡︎温度', weather.temperature);
  const type = field('🌤︎天气', weather.type);
  const humidity = field('💧湿度', weather.humidity);
  const quality = field('💨空气质量', weather.quality);
  const level = field('🌪️风力', weather.level);
  if (notify) {
    const subtitle = [temp, type].filter(Boolean).join(' | ');
    const body = [humidity, level, quality].filter(Boolean).join(' | ');
    postNotice(weather.city + '  ·  天气', subtitle, [warning, body].filter(Boolean).join('\n'));
    return;
  }
  const lines = [
    warning, field('📍城市', weather.city), field('🕰︎更新时间', weather.updateTime),
    type, temp, humidity, quality, field('☁️PM2.5', weather.pm25), field('☁️PM10', weather.pm10),
    field('🪁风向', weather.wind), level, field('🌅日出时间', weather.sunrise),
    field('🌇日落时间', weather.sunset), field('🏷︎Tips', weather.notice),
  ];
  $done({
    title: '今日天气',
    content: lines.filter(Boolean).join('\n'),
    cityId,
    icon: params.icon || 'sun.max.fill',
    'icon-color': params.color || '#ffc400',
  });
}

function requestWeather() {
  return new Promise((resolve, reject) => {
    const url = 'http://t.weather.sojson.com/api/weather/city/' + encodeURIComponent(cityId);
    const timer = typeof setTimeout === 'function' &&
      setTimeout(() => reject(new Error('天气请求超时')), 10000);
    $httpClient.get({ url, timeout: 8 }, (error, response, body) => {
      if (timer && typeof clearTimeout === 'function') clearTimeout(timer);
      if (error) return reject(new Error('天气请求失败'));
      const status = response && Number(response.status != null ? response.status : response.statusCode);
      if (status && status !== 200) return reject(new Error('天气接口返回 HTTP ' + status));
      resolve(body);
    });
  });
}

async function getWeather() {
  if (typeof $httpClient === 'undefined') throw new Error('当前环境不支持 $httpClient');
  const body = await requestWeather();
  let result;
  try {
    result = JSON.parse(body);
  } catch {
    throw new Error('天气接口返回格式异常');
  }
  if (!result || Number(result.status) !== 200) {
    const status = result && text(result.status);
    throw new Error('天气接口请求失败' + (status ? '，状态码 ' + status : ''));
  }
  return normalizeWeather(result);
}

function renderError(error) {
  const message = (error && error.message) || '天气请求失败';
  const saved = loadWeather();
  if (saved) {
    render(saved.weather, `${message}，显示缓存（${saved.time} 采集）`);
  } else if (notify) {
    postNotice('今日天气', '获取失败', message);
  } else {
    $done({
      title: '今日天气',
      content: message,
      icon: 'exclamationmark.triangle.fill',
      'icon-color': '#FF3B30',
    });
  }
}

getWeather().then(weather => {
  saveWeather(weather);
  render(weather);
}, renderError);

function getParams(param) {
  var result = {};
  var pairs = String(param).split('&');
  for (var i = 0; i < pairs.length; i++) {
    var pair = pairs[i];
    var index = pair.indexOf('=');
    if (index < 0) continue;
    var key = pair.slice(0, index);
    var value = pair.slice(index + 1);
    try {
      result[key] = decodeURIComponent(value);
    } catch (e) {
      result[key] = value;
    }
  }
  return result;
}
