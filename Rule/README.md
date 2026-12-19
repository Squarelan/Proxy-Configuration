# sing-box 订阅模板

目标内核为 **sing-box 1.14.x**，自动测试使用 [1.14.10](https://github.com/SagerNet/sing-box/releases/tag/v1.14.10)。先确认客户端内核版本，再填充节点并校验生成结果。原模板含占位符或空分组，直接交给原生内核会报错。

| 文件 | 场景 | 模板中的节点 |
|---|---|---|
| [ios.json](Singbox/ios.json) | iOS，真实 IP 和分组选择 | `{all}` 与 `filter` |
| [phone.json](Singbox/phone.json) | 手机 TUN，FakeIP | `{all}` 与 `filter` |
| [sub-momofake.json](Singbox/sub-momofake.json) | OpenWrt Momo，FakeIP | 14 个待填充的地区和通用分组 |

升级前保存可用配置。新版采用 [1.14 共享 HTTP 客户端](https://sing-box.sagernet.org/configuration/shared/http-client/)更新规则，旧内核请先升级。iOS 使用新 DNS 服务器格式和 `hijack-dns`，移除了旧 DNS 出站。手机与 Momo 不再使用 `independent_cache`。参见[迁移指南](https://sing-box.sagernet.org/migration/)。

## 在本地填充节点

1. 准备 Node.js 24 和 sing-box 1.14.10。在仓库根目录新建 `local` 文件夹。将可信来源导出的 sing-box 原生代理节点保存到 `local/nodes.json`。仅提供节点数组或包含 `outbounds` 的对象，去掉原有策略组、DNS 和直连出站。工具不会请求订阅链接。
2. 下方示例使用保留的文档地址，只能测试转换和校验。实际使用时换成自己的节点。可选的 `overrides` 填写小写域名后缀，不带协议和路径。

```json
{
  "outbounds": [
    { "type": "socks", "tag": "JP-01", "server": "192.0.2.1", "server_port": 1080 }
  ],
  "overrides": {
    "direct": ["example.com"],
    "proxy": ["api.example.com"]
  }
}
```

3. 在仓库根目录运行以下命令。把 `phone` 换成 `ios` 或 `sub-momofake` 可选择其他模板。输出文件必须尚不存在，校验通过后再导入客户端。

```sh
node scripts/render-singbox.cjs phone local/nodes.json local/phone.json
sing-box check -c local/phone.json
```

工具会按节点名填充地区组，并删除没有匹配节点的地区及其引用。节点名需要唯一，建议使用 `HK-01`、`JP-01`、`SG-01`、`TW-01`、`KR-01`、`US-01` 等明确的地区标记。手机和 Momo 的 AI 组沿用原有范围，需要至少一个符合条件的日本、新加坡、台湾、韩国或美国节点。只有香港节点或所有候选都被过滤时会停止生成，以免意外改用其他出口。

## 分流和管理

- **本地域名**　`lan`、`home.arpa` 在全局和规则模式下均使用系统解析并直连。请确认系统 DNS 能解析内网名称。如果路由器把系统 DNS 转回 Momo，请将 `lan` 服务器换成独立的局域网解析器，避免回环。
- **自定义名单**　规则模式中，私网和本地域名优先，其后依次处理自定义名单、服务分组和通用规则。名单同时影响 DNS 和流量出口。更具体的后缀优先，例如上述配置中 `api.example.com` 走代理，`www.example.com` 直连。相同后缀不能重复出现。
- **国内 AI**　`kimi.ai`、`minimax.io`、`moonshot.ai`、`qoder.com`、`qwen.ai`、`qwenlm.ai` 在通用 AI 规则前单独分组，默认仍沿用原 AI 出口和国内 DNS。可在「国内 AI」组选择「全球直连」，或将指定域名加入本地名单。
- **管理密钥**　手机与 Momo 的 Clash API 仅监听 `127.0.0.1:9095`。本地生成工具每次会创建新密钥，面板需要使用生成文件中的 `experimental.clash_api.secret`。使用其他转换工具时请自行注入密钥。仓库忽略 `local/`，请勿公开节点、密钥或生成文件。
- **软路由**　Momo 的 HTTP 8080、SOCKS 1080 默认只监听本机。需要局域网访问时，请在部署副本中绑定指定内网地址，为显式代理设置 `users`，为面板设置独立密钥，并仅放行可信来源。DNS 7874、透明代理 7890 和 7891 仍保留通配监听，请通过防火墙限制访问。最终配置以 Momo 运行时生成结果为准。详见 [Clash API](https://sing-box.sagernet.org/configuration/experimental/clash-api/)、[HTTP](https://sing-box.sagernet.org/configuration/inbound/http/) 和 [SOCKS](https://sing-box.sagernet.org/configuration/inbound/socks/)。

## 维护与测试

修改共享分流或策略组时先编辑 `phone.json`，再运行 `node scripts/build-momo.cjs` 更新 Momo 模板。Momo 专用入站、缓存和面板设置在[生成脚本](../scripts/build-momo.cjs)中维护。iOS 模板单独维护。

用 `node --test tests/*.test.cjs` 运行离线回归。把环境变量 `SING_BOX_BIN` 设为 sing-box 可执行文件的绝对路径，可同时校验三份模板的全地区和单地区配置。未设置该变量时会跳过内核测试。运行 `node scripts/check-rules.cjs` 可用 curl 和 sing-box 下载并解析远程规则集。CI 每周三及手动运行时检查外部链接。

SmartDNS 广告规则见 [Rules 使用说明](../Rules/README.md)。
