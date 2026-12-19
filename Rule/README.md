# sing-box 订阅模板

目标内核为 **sing-box 1.14.x**，自动测试使用 [1.14.10](https://github.com/SagerNet/sing-box/releases/tag/v1.14.10)。先确认客户端内核版本，再填充节点并校验生成结果。原模板含占位符或空分组，直接交给原生内核会报错。

| 文件 | 场景 | 模板中的节点 |
|---|---|---|
| [ios.json](Singbox/ios.json) | iOS，真实 IP 和分组选择 | `{all}` 与 `filter` |
| [phone.json](Singbox/phone.json) | 手机 TUN，FakeIP | `{all}` 与 `filter` |
| [sub-momofake.json](Singbox/sub-momofake.json) | OpenWrt Momo，FakeIP | 14 个待填充的地区和通用分组 |

升级前保存可用配置。新版使用 [1.14 共享 HTTP 客户端](https://sing-box.sagernet.org/configuration/shared/http-client/)和 [DNS 应答匹配](https://sing-box.sagernet.org/configuration/dns/rule_action/)。三份模板已移除旧版 DNS 字段。Momo 有自己的运行时覆写，部署前请核对下方说明。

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

默认从本仓库 `main` 分支的 [Rules/sing-box](../Rules/sing-box/README.md) 下载规则，经默认代理组更新。首次部署前请确认规则已发布、所选代理可用。**试用未合并的分支，或无法直连 GitHub 时**，建议改用下方命令。它会在本地将经过摘要校验的规则嵌入一份 JSON，无需另外复制规则目录。请把 sing-box 加入 PATH 或设置 `SING_BOX_BIN`。嵌入模式只影响规则集，面板等其他资源仍可能联网。更新快照后需重新生成配置。

```sh
node scripts/render-singbox.cjs sub-momofake local/nodes.json local/momo-offline.json --offline
sing-box check -c local/momo-offline.json
```

工具会按节点名填充地区组，并删除没有匹配节点的地区及其引用。节点名需要唯一，建议使用 `HK-01`、`JP-01`、`SG-01`、`TW-01`、`KR-01`、`US-01` 等明确的地区标记。手机和 Momo 的 AI 组沿用原有范围，需要至少一个符合条件的日本、新加坡、台湾、韩国或美国节点。只有香港节点或所有候选都被过滤时会停止生成，以免意外改用其他出口。

## DNS 与服务分流

| 场景 | 首选 | 备用 |
|---|---|---|
| 国内域名和直连模式 | 阿里 DoH | DNSPod DoH |
| 境外真实解析及 iOS 未命中域名 | Google DoH，经默认代理组 | Cloudflare DoH，经同一组 |
| 手机和 Momo 的其他 A、AAAA 查询 | FakeIP，保留原有地址池并启用双栈 `prefer_ipv4` 策略 | 内部真实解析跳过 FakeIP，再按上述规则执行 |
| 内网和私有域名 | 系统解析 | 不转发到公网备用服务 |

四个 DoH 上游使用 IP 连接并按服务器域名验证 TLS。主查询超时为 2 秒，备用为 3 秒。主服务器正常应答、返回空记录或 NXDOMAIN 时直接采用结果，传输失败、超时或 SERVFAIL 等错误才会请求同组备用。两个境外上游共用代理出口，代理不可用时不会改走国内 DNS。节点域名引导使用 `route.default_domain_resolver` 指定的阿里 DoH，显式指定解析器的查询不经过上述主备规则。客户端内置 DoH、未接管的流量和系统 DNS 仍需单独检查。

| 优先匹配的服务 | 默认选择 | 例子 |
|---|---|---|
| 国内 AI | 全球直连，可切回 AI | Kimi、通义、MiniMax、Moonshot、Qoder |
| OpenAI | 日本手动，其次美国手动 | ChatGPT、Codex、OpenAI API |
| Claude | 美国手动，其次日本手动 | Claude、Anthropic API |
| Gemini | 日本手动，其次美国手动 | Gemini、AI Studio |
| GitHub Copilot | 日本手动，其次美国手动 | Copilot API、补全服务 |

各组独立选择。没有对应地区时，生成工具从候选列表中删除该地区，保留通用 AI 组。手动组不会根据延迟自动切换。四个境外服务组优先于通用 AI、Google、GitHub 和 Microsoft 规则。国内 AI 使用国内 DNS，手动切换选择组只改变流量出口。若要同时改变解析和出口，可使用自定义名单。

手机和 Momo 的中国 IP 兜底现采用与 iOS 相同的 MetaCubeX `geoip/cn.srs`。与先前的 China-ASN 合集覆盖可能不同，见[规则来源和迁移说明](../Rules/sing-box/README.md)。

- **本地域名**　`lan`、`home.arpa` 在全局和规则模式下均使用系统解析并直连。请确认系统 DNS 能解析内网名称。如果路由器把系统 DNS 转回 Momo，请将 `lan` 服务器换成独立的局域网解析器，避免回环。
- **自定义名单**　规则模式中，私网和本地域名优先，其后依次处理自定义名单、服务分组和通用规则。名单同时影响 DNS 和流量出口。更具体的后缀优先，例如上述配置中 `api.example.com` 走代理，`www.example.com` 直连。相同后缀不能重复出现。

## Momo 和管理接口

Momo 模板使用[官方默认标签](https://github.com/nikkinikki-org/OpenWrt-momo/blob/201584d/momo/files/momo.conf#L14-L19) `fake-ip-dns-server`，以便[防火墙脚本](https://github.com/nikkinikki-org/OpenWrt-momo/blob/201584d/momo/files/ucode/hijack.ut#L52-L60)读取地址池。手机模板仍使用 `fakeip`。两者的 `28.0.0.1/8` 和 `fc00::/18` 均未改动，部署时请留意与现有网络的地址冲突。

在 OpenWrt 上可运行以下只读检查，第一条与第二条应返回相同标签。第三条校验 Momo 生成的实际运行配置。

```sh
uci -q get momo.core.fake_ip_dns_server_tag
jsonfilter -i /etc/momo/run/config.json -e "@['dns']['servers'][*]" | jsonfilter -a -e "@[@['type']='fakeip']" | jsonfilter -e "@['tag']"
sing-box check -c /etc/momo/run/config.json
```

如本机自定义过标签，请同步修改 Momo 设置与 DNS 规则引用。[Momo 覆写脚本](https://github.com/nikkinikki-org/OpenWrt-momo/blob/201584d/momo/files/ucode/mixin.uc#L18-L48)可能重新写入 `independent_cache`、`store_rdrc`，并覆盖管理地址及密钥。若看到这两项弃用警告，请在支持的 Momo 版本里取消相应覆写，并在升级内核前复查运行文件。

- **管理密钥**　手机模板的 Clash API 监听 `127.0.0.1:9095`，Momo 模板监听 `0.0.0.0:9095` 方便局域网访问。本地工具每次生成新密钥。手机查看生成文件中的 `experimental.clash_api.secret`，Momo 以实际覆写设置为准。使用其他转换工具时请自行注入密钥。仓库忽略 `local/`，请勿公开节点、密钥或生成文件。
- **软路由**　Momo 的 HTTP 8080、SOCKS 1080 与 Clash API 9095 默认开启局域网监听（`::` / `0.0.0.0:9095`），DNS 7874、透明代理 7890 和 7891 保留通配监听，请通过路由器防火墙仅放行内网可信来源并为面板设置独立密钥。最终配置以 Momo 运行时生成结果为准。详见 [Clash API](https://sing-box.sagernet.org/configuration/experimental/clash-api/)、[HTTP](https://sing-box.sagernet.org/configuration/inbound/http/) 和 [SOCKS](https://sing-box.sagernet.org/configuration/inbound/socks/)。

## 维护与测试

共享 DNS 主备逻辑在 [dns-policy.cjs](../scripts/dns-policy.cjs)。修改后先运行 `node scripts/dns-policy.cjs` 更新 iOS 和手机模板的 DNS 段，再运行 `node scripts/build-momo.cjs` 更新 Momo。手机与 Momo 共用的出站及分流顺序在 `phone.json` 中维护，Momo 专用入站、缓存和面板设置见[生成脚本](../scripts/build-momo.cjs)。

用 `node --test tests/*.test.cjs` 运行离线回归。把环境变量 `SING_BOX_BIN` 设为 sing-box 可执行文件的绝对路径，可同时校验三份模板的全地区和单地区配置。未设置该变量时会跳过内核测试。运行 `node scripts/check-rules.cjs` 可用 curl 和 sing-box 下载并解析远程规则集。CI 每周三及手动运行时检查外部链接。

SmartDNS 广告规则见 [Rules 使用说明](../Rules/README.md)。
