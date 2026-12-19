# Tasks 脚本

配置示例见脚本头部。热搜和 WiFi 名单可通过 [BoxJS 订阅](https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Tasks/boxjs.json) 设置。

| 脚本 | 用途 | 客户端 | 触发方式 |
|---|---|---|---|
| [top.js](top.js) | 热搜榜单通知 | Surge、Quantumult X、Loon、Node.js 等 | 定时任务 |
| [Cloudflare-ScriptHub.js](Cloudflare-ScriptHub.js) | Cloudflare 优选 IP 通知 | Surge | 定时任务 |
| [Cloudflare.js](Cloudflare.js) | 兼容已有安装链接，内容与可读版相同 | Surge | 定时任务 |
| [Surge/Auto-switch-config.js](Surge/Auto-switch-config.js) | 切换出站模式 | Surge | `type=event,event-name=network-changed` |
| [QuantumultX/Auto-switch-config.js](QuantumultX/Auto-switch-config.js) | 切换配置文件 | Quantumult X | `event-network` |

## 自动切换

在当前客户端的 BoxJS 中打开「Surge 自动切换出站」，设置「直连 WiFi 列表」即 `wifi_direct_list`，每行填写一个 SSID。两个客户端各自保存名单，未配置时默认包含 `钵钵鸡-5G`（手动留空则全部使用规则模式）。升级前已保存的名单会保留，请检查是否还需要其中的条目。仅填写可信网络，SSID 本身不能验证网络身份。

- **Surge** 在每次网络变化时检查当前出站模式。名单内 WiFi 使用 `direct`，其他网络、蜂窝或无法读取 SSID 时使用 `rule`。模式相符时不重复操作。旧版客户端缺少 `$httpAPI` 时按最近一次成功设置的模式去重。编辑名单后可手动运行脚本，或等下次网络事件。开关 `enable_switch` 和 `show_notification` 分别控制自动切换和通知。
- **Quantumult X** 在名单内 WiFi 读取 `../Profiles/withOp.conf`，其他情况读取 `../Profiles/noOp.conf`。请先准备好这两个文件，将 `../Profiles/result.conf` 设为使用中的配置。脚本会覆盖 `result.conf`，请勿直接在该文件中保存修改。源文件读取失败或为空时保留原配置。

## 热搜榜单

选榜时依次使用有效的星期配置、全局配置和默认榜单。全局 `top_user_select` 留空或设为 `0` 时自动选榜。若要固定某一天的榜单，可设置 `top_user_select_monday` 等选项。

| 周一 | 周二 | 周三 | 周四 | 周五 | 周六 | 周日 |
|---|---|---|---|---|---|---|
| 微博 | 抖音 | 今日头条 | 腾讯新闻 | 百度 | 百度贴吧 | 哔哩哔哩 |

支持在 [BoxJS 设置](boxjs.json) 中选择知乎等其他来源。可用 `top_limit` 控制通知条数（默认 10 条，最多 20 条），`top_number_style` 调整序号样式，`top_debug` 开启调试。

在 Node.js 22 或更新版本中可从仓库根目录执行 `node Tasks/top.js`。环境变量使用大写键名，例如 `TOP_USER_SELECT=知乎`、`TOP_LIMIT=5`。默认输出到控制台。如需额外通知，可在脚本同目录提供导出 `sendNotify(title, body)` 的 `sendNotify.js`。

## Cloudflare 优选

[Cloudflare-ScriptHub.js](Cloudflare-ScriptHub.js) 从 [DustinWin/BestCF](https://github.com/DustinWin/BestCF) 的电信、移动、联通和综合列表中分别取首个有效 IPv4，通过 Surge 发送通知。它不会在本机测速。

`Cloudflare.js` 已替换为相同的可读脚本，不再依赖旧版第三方密钥。两个路径只需安装一个。若本地保存的是旧脚本副本，请重新下载。
