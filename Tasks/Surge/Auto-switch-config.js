// Surge 自动切换出站模式脚本
// @update 20261219
// @version 1.1.0
// [Script]
// 自动切换出站模式 = type=event,event-name=network-changed,script-path=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Tasks/Surge/Auto-switch-config.js

const LAST_MODE = 'squarelan_last_outbound_mode';
const DEFAULT_WIFI_DIRECT_LIST = '钵钵鸡-5G';
const rawWifiList = $persistentStore.read('wifi_direct_list');
const directList = (rawWifiList == null ? DEFAULT_WIFI_DIRECT_LIST : rawWifiList)
  .split('\n').map(s => s.trim()).filter(Boolean);
const ssid = (typeof $network !== 'undefined' && $network.wifi && $network.wifi.ssid) || '';
const target = directList.includes(ssid) ? 'direct' : 'rule';

function applyMode(current) {
  try {
    if (current === target) return;
    if (!$surge.setOutboundMode(target)) {
      console.log('切换出站模式失败，下次网络事件将重试');
      return;
    }
    $persistentStore.write(target, LAST_MODE);
    if ($persistentStore.read('show_notification') !== 'false') {
      $notification.post(
        'Surge 出站切换',
        ssid || '移动网络或未知 WiFi',
        `已切换为${target === 'direct' ? '直连' : '规则'}模式`
      );
    }
  } catch (error) {
    console.log('自动切换出站模式出错：' + error.message);
  } finally {
    $done();
  }
}

if ($persistentStore.read('enable_switch') === 'false') {
  $done();
} else if (typeof $httpAPI === 'function') {
  try {
    $httpAPI('GET', '/v1/outbound', {}, result => applyMode(result && result.mode));
  } catch (error) {
    applyMode($persistentStore.read(LAST_MODE));
  }
} else {
  // 旧客户端无法查询当前模式时，仅根据上次成功设置的模式去重。
  applyMode($persistentStore.read(LAST_MODE));
}
