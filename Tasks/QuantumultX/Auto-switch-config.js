// Quantumult X 自动切换配置脚本
// @update 20261219
// @version 1.1.0
// [task_local]
// event-network https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Tasks/QuantumultX/Auto-switch-config.js, tag=自动切换配置, img-url=https://raw.githubusercontent.com/fmz200/wool_scripts/main/icons/apps/Quantumult_X_1.png, enabled=true
// 原思路见 https://www.v2ex.com/t/1062890

(function () {
  const DEFAULT_WIFI_DIRECT_LIST = '钵钵鸡-5G';
  const wifiList = typeof $prefs !== 'undefined' ? $prefs.valueForKey('wifi_direct_list') : null;
  const opSSIDS = (wifiList == null ? DEFAULT_WIFI_DIRECT_LIST : wifiList).split('\n').map(s => s.trim()).filter(Boolean);
  const ssid = typeof $environment !== 'undefined' && $environment.ssid;
  const underOpenwrt = Boolean(ssid) && opSSIDS.includes(ssid);

  const withOpenwrt = '../Profiles/withOp.conf';
  const noOpenwrt = '../Profiles/noOp.conf';
  const resultConfig = '../Profiles/result.conf';
  const filePath = underOpenwrt ? withOpenwrt : noOpenwrt;

  let readBytes;
  try {
    readBytes = $iCloud.readFile(filePath);
  } catch (e) {
    console.log('读取配置文件失败：' + (e.message || e));
    $done();
    return;
  }
  if (!readBytes || readBytes.length === 0) {
    console.log('读取配置文件失败：' + filePath);
    $done();
    return;
  }

  let readContent;
  try {
    readContent = new TextDecoder().decode(readBytes);
  } catch (e) {
    console.log('解码配置文件失败：' + (e.message || e));
    $done();
    return;
  }

  try {
    const writeUint8Array = new TextEncoder().encode(readContent);
    if ($iCloud.writeFile(writeUint8Array, resultConfig)) {
      console.log(
        `iCloud 内容已替换为${underOpenwrt ? '简约模式' : '丰富模式'}`
      );
    } else {
      console.log('iCloud 内容已替换失败');
    }
  } catch (e) {
    console.log('写入配置文件失败：' + (e.message || e));
  }

  $done();
})();
