# Proxy-Configuration

![GitHub last commit](https://img.shields.io/github/last-commit/Squarelan/Proxy-Configuration)
![GitHub repo size](https://img.shields.io/github/repo-size/Squarelan/Proxy-Configuration)
![GitHub license](https://img.shields.io/github/license/Squarelan/Proxy-Configuration)

个人自用代理软件配置仓库，包含 **Surge / Egern 模块、Task 脚本、sing-box 1.14 模板与规则快照**。

> [!NOTE]
> - 所有 `.sgmodule` 模块均同时支持 **Surge** 与 **Egern**；`Tasks/` 下的脚本按客户端分目录，请按需选用。
> - **sing-box 模板**面向 **1.14.x**，已启用双栈 IPv6（`prefer_ipv4`）与国内外 DoH 主备；Momo 模板默认开放局域网监听（`::` / `0.0.0.0:9095`），导入前需填充节点（支持 `--offline` 离线内嵌规则）。详见 [生成与迁移说明](Rule/README.md) 与 [更新记录](CHANGELOG.md)。

---

## 📦 模块列表

> 以下模块均支持 **Surge / Egern**，点击对应链接即可一键导入。

| 模块 | 功能说明 | 一键安装 | 来源 / 致谢 |
| :--- | :--- | :---: | :--- |
| **订阅流量查询**<br><sub>合并版</sub> | 直填机场订阅链接，最多 5 个订阅合并展示在同一面板；未填项自动隐藏，支持 24h 容灾缓存。 | [Surge](https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Flowsub.sgmodule) · [Egern](https://egernapp.com/modules/new?name=订阅流量查询&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Flowsub.sgmodule) | [z-jinke/Panel](https://github.com/z-jinke/Panel) |
| **订阅流量查询**<br><sub>Sub-Store 版</sub> | 读取 Sub-Store 本地数据，逐条展示各订阅已用/剩余流量与到期日，无需填写订阅地址。 | [Surge](https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/SubStoreFlow.sgmodule) · [Egern](https://egernapp.com/modules/new?name=订阅流量Sub-Store版&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/SubStoreFlow.sgmodule) | [Sub-Store #688](https://github.com/sub-store-org/Sub-Store/pull/688) |
| **Telegram 跳转**<br><sub>Swiftgram</sub> | 公开用户名与 Bot 链接（含 `?start=`）自动跳转至 Swiftgram，放行邀请与消息等特殊链接。 | [Surge](https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Swiftgram.sgmodule) · [Egern](https://egernapp.com/modules/new?name=Swiftgram跳转&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Swiftgram.sgmodule) | [tg@iBL3ND](https://t.me/iBL3ND) |
| **Telegram 跳转**<br><sub>Turrit</sub> | 公开用户名与 Bot 链接（含 `?start=`）自动跳转至 Turrit，放行邀请与消息等特殊链接。 | [Surge](https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Turrit.sgmodule) · [Egern](https://egernapp.com/modules/new?name=Turrit跳转&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Turrit.sgmodule) | — |
| **今日天气**<br><sub>面板 + 通知</sub> | 实时天气面板与定时通知；支持自定义城市代码（默认上海），失败自动回退 2h 同城缓存。 | [Surge](https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Tianqi.sgmodule) · [Egern](https://egernapp.com/modules/new?name=今日天气&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Tianqi.sgmodule) | [whatshub.top](https://whatshub.top/sgmodule/tianqi.sgmodule)<br><sub>源码：tg@이지은</sub> |

<details>
<summary>📋 手动复制模块链接（Surge / Egern）</summary>

- **订阅流量查询（合并版）**
  - Surge：`https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Flowsub.sgmodule`
  - Egern：`egern:/modules/new?name=订阅流量查询&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Flowsub.sgmodule`
- **订阅流量（Sub-Store 版）**
  - Surge：`https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/SubStoreFlow.sgmodule`
  - Egern：`egern:/modules/new?name=订阅流量Sub-Store版&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/SubStoreFlow.sgmodule`
- **Telegram 跳转 Swiftgram**
  - Surge：`https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Swiftgram.sgmodule`
  - Egern：`egern:/modules/new?name=Swiftgram跳转&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Swiftgram.sgmodule`
- **Telegram 跳转 Turrit**
  - Surge：`https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Turrit.sgmodule`
  - Egern：`egern:/modules/new?name=Turrit跳转&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Turrit.sgmodule`
- **今日天气**
  - Surge：`https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Tianqi.sgmodule`
  - Egern：`egern:/modules/new?name=今日天气&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Tianqi.sgmodule`

</details>

### ⚙️ 参数与依赖说明

- **订阅流量查询（合并版）**：在模块参数中填写 `A名称` / `A地址` / `A重置` 到 `E名称` / `E地址` / `E重置`（未填项自动隐藏，支持带 `&` 参数链接）。支持 Web Crypto 与本地存储的环境在查询失败时展示 24h 缓存（仅存 URL 摘要与数值，不存原文）；Surge 如需启用缓存可在脚本声明中加 `engine=webview`（详见 [Surge 脚本 API](https://manual.nssurge.com/scripting/api.html)）。
- **订阅流量（Sub-Store 版）**：依赖 Sub-Store 模块，仅读取本地存储不请求 API；参数支持 `面板标题`、`预设`（`default` / `compact` / `detail` / `emoji`）、`刷新间隔`。
- **今日天气**：使用 `t.weather.sojson.com` 接口，保留 `0℃` 数值并跳过缺失字段，面板与通知共享 2h 同城缓存；参数为 `城市代码`（默认 `101020100` 上海）、`定时cron`（默认 `0 8 * * *`）、`面板刷新`（完整城市代码见 `Surge/Tianqi.sgmodule`）。
- **Telegram 跳转**：Swiftgram 与 Turrit 二选一启用即可，已自动放行 `joinchat`、`addstickers`、消息、支付、分享等特殊路径。

---

## 🧩 Egern 原生小组件

`Egern/` 目录提供天气的 Egern 原生小组件（支持主屏 / 锁屏，与上方 `Surge/Tianqi.sgmodule` 二选一）：

- [Egern/Tianqi.yaml](Egern/Tianqi.yaml) — 小组件配置与环境变量
- [Egern/Tianqi_Widget.js](Egern/Tianqi_Widget.js) — 小组件渲染脚本

---

## ⏰ Tasks 脚本

| 脚本 | 说明 | 支持客户端 | 触发 / 配置方式 |
| :--- | :--- | :---: | :--- |
| [**热搜榜单**](Tasks/top.js)<br><sub>top.js</sub> | 微博、知乎、头条、抖音、百度、贴吧、B 站每日热榜推送 | Surge / QX / Loon / Node | 定时任务 · [BoxJS 配置](Tasks/boxjs.json) |
| [**CF 优选 IP**](Tasks/Cloudflare-ScriptHub.js)<br><sub>Cloudflare-ScriptHub.js</sub> | 从 DustinWin/BestCF 列表推送三网及综合优选 IPv4（兼容旧路径 [Cloudflare.js](Tasks/Cloudflare.js)） | Surge | cron 定时任务（两路径任选其一） |
| [**WiFi 切换（Surge）**](Tasks/Surge/Auto-switch-config.js)<br><sub>Surge/Auto-switch-config.js</sub> | 连接到名单内 WiFi 自动切 `direct`，其他网络切 `rule` | Surge | `type=event,event-name=network-changed` |
| [**WiFi 切换（QX）**](Tasks/QuantumultX/Auto-switch-config.js)<br><sub>QuantumultX/Auto-switch-config.js</sub> | 连接到名单内 WiFi 自动切换软路由配置（`withOp` / `noOp`） | Quantumult X | `event-network` |

> [!TIP]
> WiFi 直连名单默认值为 `钵钵鸡-5G`，可在 Surge / Quantumult X 的 [BoxJS 订阅](Tasks/boxjs.json) 中按需增删（每行一个 SSID，留空则全部走规则模式）。详见 [Tasks 使用说明](Tasks/README.md)。

---

## 🧱 sing-box 模板与规则

| 目录 / 文档 | 说明 |
| :--- | :--- |
| [sing-box 1.14 模板](Rule/README.md) | 覆盖 iOS（真 IP）、手机 TUN（FakeIP）与 OpenWrt Momo（FakeIP + 局域网监听）；双栈 IPv6、国内外 DoH 主备切换，OpenAI / Claude / Gemini / GitHub Copilot / 国内 AI 独立分流。 |
| [sing-box 规则快照](Rules/sing-box/README.md) | 26 份 `.srs` 规则本地化托管 + SHA-256 校验清单 + [域名交集报告](Rules/sing-box/conflicts.md)，每周自动检查上游并开审核分支。 |
| [SmartDNS 广告过滤](Rules/README.md) | 秋风广告规则标准版（`Ads-AWAvenue-Ads-Smartdns.conf`），每周自动校验同步。 |

---

## 📁 目录结构

```text
Surge/     Surge / Egern 模块（.sgmodule）
Egern/     Egern 原生 YAML 与小组件脚本
JS/        面板脚本（流量查询、天气）
Tasks/     定时任务、事件脚本与 BoxJS 订阅
Rule/      sing-box 1.14 订阅模板与部署说明
Rules/     sing-box .srs 规则快照与 SmartDNS 广告规则
scripts/   模板生成、节点填充、规则同步与校验工具
tests/     离线回归与 sing-box 内核测试
```

---

## 💬 反馈与支持

- ✈️ Telegram：[@Squarelan](https://t.me/Squarelan)
- 📮 [提交 Issue](https://github.com/Squarelan/Proxy-Configuration/issues) · 🔗 [提交 Pull Request](https://github.com/Squarelan/Proxy-Configuration/pulls)
