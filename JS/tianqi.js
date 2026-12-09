var params = {};
if (typeof $argument !== 'undefined' && $argument) {
  params = getParams($argument);
}
var cityId = params.cityId || '101020100';
var mode = params.mode || 'panel';
var apiUrl =
  'http://t.weather.sojson.com/api/weather/city/' + encodeURIComponent(cityId);

function doneWithError(message) {
  console.log(message);
  if (mode === 'notify') {
    if (typeof $notification !== 'undefined') {
      $notification.post('今日天气', '获取失败', message);
    }
    $done();
    return;
  }
  $done({
    title: '今日天气',
    content: message,
    icon: 'exclamationmark.triangle.fill',
    'icon-color': '#FF3B30',
  });
}

function requestWeather() {
  $httpClient.get(
    { url: apiUrl, timeout: 8 },
    function (error, response, data) {
      if (error) {
        doneWithError('请求失败：' + (error.message || error));
        return;
      }

      var status =
        response &&
        (response.status != null ? response.status : response.statusCode);
      if (status && Number(status) !== 200) {
        doneWithError('天气接口返回 HTTP ' + status);
        return;
      }

      var weatherData;
      try {
        weatherData = JSON.parse(data);
      } catch (e) {
        doneWithError('天气接口返回格式异常');
        return;
      }

      if (!weatherData || Number(weatherData.status) !== 200) {
        doneWithError(
          '请求失败，状态码：' + (weatherData && weatherData.status),
        );
        return;
      }

      var payload = weatherData.data || {};
      var forecast = Array.isArray(payload.forecast) ? payload.forecast : [];
      var currentWeather = forecast[0];
      var cityInfo = weatherData.cityInfo || {};
      if (!currentWeather) {
        doneWithError('天气数据为空');
        return;
      }

      var cityName = cityInfo.city || cityId;
      var updateTime = cityInfo.updateTime || '';

      if (mode === 'notify') {
        // 通知模式
        var subtitle =
          '🌡︎温度：' +
          currentWeather.low +
          ' / ' +
          currentWeather.high +
          ' | 🌤︎天气：' +
          currentWeather.type;
        var body =
          '💧湿度：' +
          payload.shidu +
          ' | 🌪️风力：' +
          currentWeather.fl +
          ' | 💨空气质量：' +
          payload.quality;

        $notification.post(cityName + '  ·  天气', subtitle, body);
        $done();
      } else {
        // Panel 模式
        var message =
          '📍城市：' +
          cityName +
          '\n🕰︎更新时间：' +
          updateTime +
          ' \n🌤︎天气：' +
          currentWeather.type +
          '\n🌡︎温度：' +
          currentWeather.low +
          '  ' +
          currentWeather.high +
          '\n💧湿度：' +
          payload.shidu +
          '\n💨空气质量：' +
          payload.quality +
          '\n☁️PM2.5：' +
          payload.pm25 +
          '\n☁️PM10：' +
          payload.pm10 +
          '\n🪁风向：' +
          currentWeather.fx +
          '\n🌪️风力：' +
          currentWeather.fl +
          '\n🌅日出时间：' +
          currentWeather.sunrise +
          '\n🌇日落时间：' +
          currentWeather.sunset +
          '\n🏷︎Tips：' +
          currentWeather.notice;

        $done({
          title: '今日天气',
          content: message,
          cityId: cityId,
          icon: params.icon || 'sun.max.fill',
          'icon-color': params.color || '#ffc400',
        });
      }
    },
  );
}

if (typeof $httpClient === 'undefined') {
  doneWithError('当前环境不支持 $httpClient');
} else {
  requestWeather();
}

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
