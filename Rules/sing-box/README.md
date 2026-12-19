# sing-box 规则快照

本目录保存 [MetaCubeX/meta-rules-dat 的 sing 分支](https://github.com/MetaCubeX/meta-rules-dat/tree/sing)发布的原始二进制文件。上游采用 [GPLv3](https://github.com/MetaCubeX/meta-rules-dat/blob/master/LICENSE)，许可全文见[本仓库 LICENSE](../../LICENSE)。规则来源与各分类的生成方式见[上游说明](https://github.com/MetaCubeX/meta-rules-dat#readme)。

- [manifest.json](manifest.json) 记录上游提交、提交时间、下载地址、有效条目数、字节数和 SHA-256。将固定版本地址末尾的 `.srs` 改成 `.json` 可查阅对应的上游源规则。也可以用 `sing-box rule-set decompile geosite/openai.srs` 在本地还原 JSON。
- [conflicts.md](conflicts.md) 列出各域名集合之间相同的域名、后缀数量和示例。规则有交集时应结合模板的匹配顺序复核。
- 20 个域名集合和 6 个 IP 集合来自同一个提交。Apple IP 使用上游 `geo-lite/geoip/apple.srs`，其余来自 `geo/`。OpenAI、Anthropic、Gemini、GitHub Copilot 各有独立的域名集合。
- 三个模板统一使用 `geoip/cn.srs`。手机与 Momo 原用的 [China-ASN-combined-ip.srs](https://raw.githubusercontent.com/qljsyph/ruleset-icon/main/sing-box/geoip/China-ASN-combined-ip.srs) 来自其他项目，覆盖范围可能不同。该项目未列明再分发许可，因此不包含在快照中。如有需要，可在自己的部署副本中保留原远程规则。

## 同步与复核

在仓库根目录用 Node.js 24 和 [sing-box 1.14.10](https://github.com/SagerNet/sing-box/releases/tag/v1.14.10) 运行。可执行文件需在 PATH 中，或将环境变量 `SING_BOX_BIN` 指向其绝对路径。

```sh
# 离线反编译并核对快照、清单和交集报告
node scripts/sync-rules.cjs --check
node --test tests/rules-sync.test.cjs

# 从上游同步并查看变更
node scripts/sync-rules.cjs
git diff -- Rules/sing-box/manifest.json Rules/sing-box/conflicts.md
```

同步脚本先锁定上游提交，逐个下载到临时目录，检查格式并反编译，再核对每个集合的条目数。下载或解析失败、出现不支持的字段、空集合、单个集合条目减少超过 20% 时，整批更新中止。写入过程中若发生文件操作错误，脚本会尝试恢复本批替换过的文件。所有内容不变时保留原清单的版本和时间，避免每天重复提交。

[同步工作流](../../.github/workflows/sync-rules.yml) 每周一北京时间 11:43 或在默认分支手动触发。变更只写入 `automation/sing-box-*` 审核分支。运行摘要提供比较和创建 PR 的链接，合并后默认分支才会更新。若工作流报告大幅缩减，请先对照上游分类变更和清单，再决定是否调整规则来源或阈值。
