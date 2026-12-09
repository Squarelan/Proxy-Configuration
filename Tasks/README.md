# Tasks 脚本

本目录存放定时任务和事件脚本，按客户端分子目录。配置方式请以各文件头部注释为准。

| 脚本 | 用途 | 客户端 | 说明 |
|------|------|--------|------|
| `top.js` | 热搜榜单通知 | Surge / Quantumult X / Loon 等 | BoxJS 配置见 `boxjs.json`；支持按星期或手动选择榜单 |
| `Cloudflare-ScriptHub.js` | Cloudflare 优选 IP 通知 | Surge | 基于 DustinWin/BestCF 公开列表，推荐使用 |
| `Cloudflare.js` | 旧版 Cloudflare 优选脚本 | Surge | 第三方混淆代码，内含硬编码 key，不建议继续使用 |
| `Surge/Auto-switch-config.js` | WiFi 自动切换 Surge 出站模式 | Surge | `type=event,event-name=network-changed` |
| `QuantumultX/Auto-switch-config.js` | WiFi 自动切换 Quantumult X 配置 | Quantumult X | `event-network` |

## Cloudflare 优选

推荐使用 `Cloudflare-ScriptHub.js`：

- 数据来源为 [DustinWin/BestCF](https://github.com/DustinWin/BestCF) 的公开列表；
- 脚本可读，不依赖私有 API key；
- 通过 `$notification.post` 输出电信 / 移动 / 联通 / 综合推荐 IP。

`Cloudflare.js` 是旧版第三方脚本经过 `jsjiami` 混淆后的版本，内部硬编码了 `api.uouin.com` 的 key。由于代码不可审计，且服务端 key 轮换后会失效，新配置请不要再使用。

## 自动切换

`Surge/Auto-switch-config.js`：

- 监听 `network-changed` 事件；
- 读取 `wifi_direct_list`（每行一个 SSID）和 `enable_switch` / `show_notification`；
- WiFi 在直连列表时切换到 `direct`，否则切换到 `rule`；
- 蜂窝网络下 SSID 为空，会按“非直连 WiFi”处理。

`QuantumultX/Auto-switch-config.js`：

- 监听 `event-network`；
- 根据当前 SSID 选择 `../Profiles/withOp.conf` 或 `../Profiles/noOp.conf`；
- 将内容写入 `../Profiles/result.conf`；
- 读取失败时只记录日志，不会中断任务。

## 热搜榜单

`top.js` 支持 Surge / Quantumult X / Loon 等环境，文件头部包含各客户端的配置示例。

BoxJS 配置：[`boxjs.json`](boxjs.json)。主要开关：

- `top_debug`：调试模式
- `top_user_select`：固定榜单类型，`0` 表示按星期自动选择
- `top_number_style`：数字样式
