# Proxy-Configuration

![GitHub last commit](https://img.shields.io/github/last-commit/Squarelan/Proxy-Configuration)
![GitHub repo size](https://img.shields.io/github/repo-size/Squarelan/Proxy-Configuration)
![GitHub license](https://img.shields.io/github/license/Squarelan/Proxy-Configuration)

个人自用代理软件配置仓库，主要包含 **Surge / Egern 模块、Task 脚本、Sing-box 配置和广告规则**。

> 模块（`.sgmodule`）均支持 Surge / Egern；`Tasks/` 下的脚本按客户端分目录，请按需选用。

**升级提示**　sing-box 模板面向 1.14，导入前需要填充节点。未合并分支可用 `--offline` 将规则一起打包。Momo 管理端口和 HTTP、SOCKS 端口默认仅供本机使用。详见[生成与迁移说明](Rule/README.md)和[更新记录](CHANGELOG.md)。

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
- **订阅流量查询（合并版）** 直接请求机场订阅链接。未返回有效流量信息时会显示提示，总量未知时仅显示已用量。支持 Web Crypto、TextEncoder 和持久化存储的环境可在查询失败时显示 24 小时内的上次结果及时间。缓存按订阅地址摘要区分，不保存地址原文。其他环境仅实时查询。
  在 Surge 上需要缓存时，可在本地脚本声明中添加 `engine=webview`。详见 [Surge 脚本 API](https://manual.nssurge.com/scripting/api.html)。
- **今日天气** 使用 `t.weather.sojson.com` 接口。天气面板和定时通知会跳过缺失字段，保留数值 0。请求失败时可使用同一城市、当天两小时内的缓存，并标明时间和原因。
- **Telegram 跳转** 请在 Swiftgram 和 Turrit 中选一个启用。支持公开用户名、机器人参数和末尾斜杠，邀请链接、消息链接及常见特殊路径保留原链接。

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
| [Cloudflare.js](Tasks/Cloudflare.js) | 兼容原订阅地址，内容与上方可读版一致 | Surge | 两个版本任选一个 |
| [Surge/Auto-switch-config.js](https://github.com/Squarelan/Proxy-Configuration/blob/main/Tasks/Surge/Auto-switch-config.js) | WiFi 自动切换 Surge 出站模式 | Surge | `type=event,event-name=network-changed` |
| [QuantumultX/Auto-switch-config.js](https://github.com/Squarelan/Proxy-Configuration/blob/main/Tasks/QuantumultX/Auto-switch-config.js) | WiFi 自动切换 Quantumult X 配置 | Quantumult X | `event-network` |

> WiFi 直连名单默认留空。使用前请分别在 Surge、Quantumult X 的 BoxJS 中填写可信网络，每行一个 SSID。已保存的名单会保留。详见 [Tasks 使用说明](Tasks/README.md)。

---

## 🧱 规则与配置

- [sing-box 模板](Rule/README.md)适用于 iOS、手机和 OpenWrt Momo。国内外 DNS 使用独立的 DoH 主备服务，OpenAI、Claude、Gemini、GitHub Copilot 和国内 AI 均有独立分组。
- [规则快照](Rules/sing-box/README.md)按周检查更新，附[域名交集报告](Rules/sing-box/conflicts.md)。可选择从仓库更新，或在本地生成含完整规则的 JSON。
- [SmartDNS 广告过滤](Rules/README.md)使用秋风广告规则标准版，每周检查上游更新并生成可审核的变更。

---

## 📁 目录结构

```text
Surge/     Surge / Egern 模块（.sgmodule）
Egern/     Egern 原生 YAML 与小组件脚本
JS/        面板脚本（流量查询、天气）
Tasks/     定时任务与事件脚本
Rule/      sing-box 订阅模板与部署说明
Rules/     纯规则文本（SmartDNS 等）
scripts/   生成模板、填充节点和检查规则集
tests/     离线测试
```

---

## 💡 说明

- ✅ 所有 `.sgmodule` 模块均支持 **Surge** 和 **Egern**
- 📦 **订阅流量（Sub-Store 版）** 依赖 Sub-Store 模块，请先安装 Sub-Store 并添加订阅；默认逐条显示，不合并流量
- 🔄 远程模块按客户端的刷新设置更新，本地副本需要手动替换
- 📝 参数可在模块界面直接编辑；脚本类配置请参考文件头注释
- ⚠️ 订阅链接、生成后的配置和密钥请留在本地

---

## 💬 支持

有问题或建议？

- ✈️ 联系我 [@Squarelan](https://t.me/Squarelan)  
- 📮 提交 Issue  
- 💭 开启讨论区  
- 🔗 提交 Pull Request  
