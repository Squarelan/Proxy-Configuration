# Proxy-Configuration

![GitHub last commit](https://img.shields.io/github/last-commit/Squarelan/Proxy-Configuration)
![GitHub repo size](https://img.shields.io/github/repo-size/Squarelan/Proxy-Configuration)
![GitHub license](https://img.shields.io/github/license/Squarelan/Proxy-Configuration)

个人自用代理软件配置仓库，主要包含 **Surge / Egern 模块、Task 脚本、Sing-box 配置和广告规则**。

> 模块（`.sgmodule`）均支持 Surge / Egern；`Tasks/` 下的脚本按客户端分目录，请按需选用。

---

## 📦 模块列表

| 模块名称 | 描述 | 支持客户端 | 安装链接 | 参考/提供 |
|----------|------|------------|----------|-----------|
| **订阅流量查询（合并版）** | 直接填写机场订阅链接，最多 5 个订阅显示在同一个面板；未填写项自动隐藏。 | Surge / Egern | [Surge 安装](https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Flowsub.sgmodule) ｜ [Egern 安装](https://egernapp.com/modules/new?name=订阅流量查询&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Flowsub.sgmodule) | 参考：[z-jinke/Panel](https://github.com/z-jinke/Panel) |
| **订阅流量（Sub-Store 版）** | 读取 Sub-Store 本地数据，逐条显示每个订阅的已用/剩余流量与到期时间，不合并；无需填写订阅地址。 | Surge / Egern | [Surge 安装](https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/SubStoreFlow.sgmodule) ｜ [Egern 安装](https://egernapp.com/modules/new?name=订阅流量Sub-Store版&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/SubStoreFlow.sgmodule) | 官方脚本：[Sub-Store PR #688](https://github.com/sub-store-org/Sub-Store/pull/688) |
| **Telegram 跳转 Swiftgram** | 点击 Telegram 链接后跳转到 Swiftgram，支持带 `?start=` 参数的链接。 | Surge / Egern | [Surge 安装](https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Swiftgram.sgmodule) ｜ [Egern 安装](https://egernapp.com/modules/new?name=Swiftgram跳转&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Swiftgram.sgmodule) | 代码提供：[tg@iBL3ND](https://t.me/iBL3ND) |
| **Telegram 跳转 Turrit** | 点击 Telegram 链接后跳转到 Turrit，支持带 `?start=` 参数的链接。 | Surge / Egern | [Surge 安装](https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Turrit.sgmodule) ｜ [Egern 安装](https://egernapp.com/modules/new?name=Turrit跳转&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Turrit.sgmodule) | / |
| **今日天气** | 天气面板 + 定时通知；城市代码可配置，默认上海。 | Surge / Egern | [Surge 安装](https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Tianqi.sgmodule) ｜ [Egern 安装](https://egernapp.com/modules/new?name=今日天气&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Tianqi.sgmodule) | 原模块：[whatshub.top](https://whatshub.top/sgmodule/tianqi.sgmodule)<br/>源代码：tg@이지은 |

---

## 📖 使用说明

### 方式一：一键安装

- 点击上方对应模块的 **Surge 安装** 或 **Egern 安装** 链接。
- 在 Surge / Egern 中导入模块即可。

### 方式二：手动复制添加

直接复制模块链接：

- 订阅流量查询  
  Surge: `https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Flowsub.sgmodule`  
  Egern: `egern:/modules/new?name=订阅流量查询&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Flowsub.sgmodule`

- 订阅流量（Sub-Store 版）  
  Surge: `https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/SubStoreFlow.sgmodule`  
  Egern: `egern:/modules/new?name=订阅流量Sub-Store版&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/SubStoreFlow.sgmodule`

- Swiftgram 跳转  
  Surge: `https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Swiftgram.sgmodule`  
  Egern: `egern:/modules/new?name=Swiftgram跳转&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Swiftgram.sgmodule`

- Turrit 跳转  
  Surge: `https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Turrit.sgmodule`  
  Egern: `egern:/modules/new?name=Turrit跳转&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Turrit.sgmodule`

- 今日天气  
  Surge: `https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Tianqi.sgmodule`  
  Egern: `egern:/modules/new?name=今日天气&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Tianqi.sgmodule`

### 参数说明

- **订阅流量查询（合并版）**：在模块参数中填写 `A名称` / `A地址` / `A重置` 到 `E名称` / `E地址` / `E重置`，只填需要的订阅即可；订阅地址支持带 `&` 查询参数。
- **订阅流量（Sub-Store 版）**：`面板标题`、`预设`（`default` / `compact` / `detail` / `emoji`）、`刷新间隔`（秒）。
- **今日天气**：`城市代码`（默认 `101020100` 上海）、`定时cron`（默认 `0 8 * * *`）、`面板刷新`（秒）。完整城市代码列表见 `Surge/Tianqi.sgmodule` 的参数说明。

### 依赖说明

- **订阅流量（Sub-Store 版）** 依赖 Sub-Store 模块，请先安装 Sub-Store 并添加订阅；面板只读取 Sub-Store 本地数据，不请求 Sub-Store API。
- **订阅流量查询（合并版）** 直接请求机场订阅链接，不依赖 Sub-Store。
- **今日天气** 使用 `t.weather.sojson.com` 接口；接口异常时面板会显示错误信息。

---

## 🧩 Egern 专属配置

`Egern/` 目录下提供了天气的 Egern 原生小组件版本：

- [Tianqi.yaml](https://github.com/Squarelan/Proxy-Configuration/blob/main/Egern/Tianqi.yaml)：小组件配置与环境变量
- [Tianqi_Widget.js](https://github.com/Squarelan/Proxy-Configuration/blob/main/Egern/Tianqi_Widget.js)：小组件渲染脚本

它与上面的 `Surge/Tianqi.sgmodule` 二选一即可；原生版本支持主屏/锁屏尺寸。

---

## ⏰ Tasks 脚本

| 脚本 | 说明 | 客户端 | 使用方式 |
|------|------|--------|----------|
| [top.js](https://github.com/Squarelan/Proxy-Configuration/blob/main/Tasks/top.js) | 热搜榜单通知（微博、知乎、头条、抖音等） | Surge / Quantumult X / Loon 等 | 参考文件头注释；BoxJS 配置见 [boxjs.json](https://github.com/Squarelan/Proxy-Configuration/blob/main/Tasks/boxjs.json) |
| [Cloudflare-ScriptHub.js](https://github.com/Squarelan/Proxy-Configuration/blob/main/Tasks/Cloudflare-ScriptHub.js) | Cloudflare 优选 IP 通知（基于 DustinWin/BestCF 公开列表） | Surge | cron 定时任务 |
| [Cloudflare.js](https://github.com/Squarelan/Proxy-Configuration/blob/main/Tasks/Cloudflare.js) | 旧版 Cloudflare 优选脚本（第三方混淆代码，建议改用 `Cloudflare-ScriptHub.js`） | Surge | 不推荐继续使用 |
| [Surge/Auto-switch-config.js](https://github.com/Squarelan/Proxy-Configuration/blob/main/Tasks/Surge/Auto-switch-config.js) | WiFi 自动切换 Surge 出站模式 | Surge | `type=event,event-name=network-changed` |
| [QuantumultX/Auto-switch-config.js](https://github.com/Squarelan/Proxy-Configuration/blob/main/Tasks/QuantumultX/Auto-switch-config.js) | WiFi 自动切换 Quantumult X 配置 | Quantumult X | `event-network` |

> ⚠️ `Tasks/Cloudflare.js` 是第三方混淆版本，内含硬编码 key 且无法审计；新配置请使用可读的 `Cloudflare-ScriptHub.js`。更多说明见 [Tasks/README.md](https://github.com/Squarelan/Proxy-Configuration/blob/main/Tasks/README.md)。

---

## 🧱 规则与配置

- [Rule/Singbox](https://github.com/Squarelan/Proxy-Configuration/tree/main/Rule/Singbox)：sing-box 完整配置（`ios.json` / `phone.json` / `sub-momofake.json`）
- [Rules/Ads-AWAvenue-Ads-Smartdns.conf](https://github.com/Squarelan/Proxy-Configuration/blob/main/Rules/Ads-AWAvenue-Ads-Smartdns.conf)：SmartDNS 广告过滤规则

---

## 📁 目录结构

```text
Surge/     Surge / Egern 模块（.sgmodule）
Egern/     Egern 原生 YAML 与小组件脚本
JS/        面板脚本（流量查询、天气）
Tasks/     定时任务与事件脚本
Rule/      sing-box 完整配置
Rules/     纯规则文本（SmartDNS 等）
```

---

## 💡 说明

- ✅ 所有 `.sgmodule` 模块均支持 **Surge** 和 **Egern**
- 📦 **订阅流量（Sub-Store 版）** 依赖 Sub-Store 模块，请先安装 Sub-Store 并添加订阅；默认逐条显示，不合并流量
- 🔄 模块会自动更新，无需手动维护
- 📝 参数可在模块界面直接编辑；脚本类配置请参考文件头注释
- ⚠️ 第三方脚本请自行评估风险，尤其是混淆代码

---

## 💬 支持

有问题或建议？

- ✈️ 联系我 [@Squarelan](https://t.me/Squarelan)  
- 📮 提交 Issue  
- 💭 开启讨论区  
- 🔗 提交 Pull Request  
