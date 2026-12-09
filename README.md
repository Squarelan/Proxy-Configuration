# Proxy-Configuration

![GitHub last commit](https://img.shields.io/github/last-commit/Squarelan/Proxy-Configuration)
![GitHub repo size](https://img.shields.io/github/repo-size/Squarelan/Proxy-Configuration)
![License](https://img.shields.io/github/license/Squarelan/Proxy-Configuration)

个人自用代理软件配置仓库，主要是 **Surge、Loon、Egern、Shadowrocket、Stash、Quantumult X** 等的配置文件。

---

## 📦 模块列表

| 模块名称 | 描述 | 支持客户端 | 安装链接 | 参考/提供 |
|----------|------|------------|----------|-----------|
| **订阅流量查询（合并版）** | 显示机场剩余流量信息，支持最多 5 个订阅。未填写项会自动隐藏以保持面板简洁。 | Surge / Egern | [Surge 安装](https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Flowsub.sgmodule) ｜ [Egern 安装](https://egernapp.com/modules/new?name=订阅流量查询&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Flowsub.sgmodule) | 参考：[z-jinke/Panel](https://github.com/z-jinke/Panel) |
| **订阅流量（Sub-Store 版）** | 直接读取 Sub-Store 本地数据，逐条显示每个订阅的已用/剩余流量与到期时间，无需填写订阅地址；默认显示全部有流量信息的订阅，不做合并。需先安装 Sub-Store 模块。 | Surge / Egern | [Surge 安装](https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/SubStoreFlow.sgmodule) ｜ [Egern 安装](https://egernapp.com/modules/new?name=订阅流量Sub-Store版&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/SubStoreFlow.sgmodule) | 官方脚本：[Sub-Store PR #688](https://github.com/sub-store-org/Sub-Store/pull/688) |
| **Telegram 跳转 Swiftgram** | 点击 Telegram 链接后自动在设备上跳转到 Swiftgram 客户端。 | Surge / Egern | [Surge 安装](https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Swiftgram.sgmodule) ｜ [Egern 安装](https://egernapp.com/modules/new?name=Swiftgram跳转&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Swiftgram.sgmodule) | 代码提供：[tg@iBL3ND](https://t.me/iBL3ND) |
| **今日天气** | 实时天气信息面板与通知，显示当前天气与简要预报，集成到 Surge / Egern 面板中。 | Surge / Egern | [Surge 安装](https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Tianqi.sgmodule) ｜ [Egern 安装](https://egernapp.com/modules/new?name=Swiftgram跳转&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Swiftgram.sgmodule) | 原模块：[whatshub.top](https://whatshub.top/sgmodule/tianqi.sgmodule)<br/>源代码：tg@이지은 |
| **Telegram 跳转 Turrit** | 点击 Telegram 链接后自动在设备上跳转到 Turrit 客户端。 | Surge / Egern | [Surge 安装](https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Turrit.sgmodule) ｜ [Egern 安装](https://egernapp.com/modules/new?name=Turrit跳转&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Turrit.sgmodule) | / |

---

## 📖 使用说明

### 方式一：一键安装
- 点击上方对应模块的 **Surge 安装** 或 **Egern 安装** 链接
- 在 Surge / Egern 中导入模块即可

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

- 今日天气  
  Surge: `https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Tianqi.sgmodule`  
  Egern: `egern:/modules/new?name=今日天气&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Tianqi.sgmodule`

- Turrit 跳转  
  Surge: `https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Turrit.sgmodule`  
  Egern: `egern:/modules/new?name=Turrit跳转&url=https://raw.githubusercontent.com/Squarelan/Proxy-Configuration/main/Surge/Turrit.sgmodule`

---

## 💡 说明
- ✅ 所有模块均支持 **Surge** 和 **Egern**
- 📦 **订阅流量（Sub-Store 版）** 依赖 Sub-Store 模块，请先安装 Sub-Store 并添加订阅；默认逐条显示，不合并流量
- 🔄 模块会自动更新，无需手动维护
- 📝 参数可在模块界面直接编辑

---

## 💬 支持

有问题或建议？

- ✈️ 联系我 [@Squarelan](https://t.me/Squarelan)  
- 📮 提交 Issue  
- 💭 开启讨论区  
- 🔗 提交 Pull Request  
