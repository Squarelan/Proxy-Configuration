# SmartDNS 广告规则

本目录的 [Ads-AWAvenue-Ads-Smartdns.conf](Ads-AWAvenue-Ads-Smartdns.conf) 同步自秋风广告规则的 [SmartDNS 标准版](https://github.com/TG-Twilight/AWAvenue-Ads-Rule/blob/main/Filters/AWAvenue-Ads-Rule-SmartDNS.conf)，沿用上游 [GPLv3 许可](https://github.com/TG-Twilight/AWAvenue-Ads-Rule/blob/main/LICENSE)。文件头保留上游版本、更新时间、规则数量和许可链接。

在 SmartDNS 配置中用 `conf-file` 加载本地文件。按 [SmartDNS 域名匹配规则](https://pymumu.github.io/smartdns/config/ad-block/)，`address /-.example.com/#` 仅屏蔽指定域名，`address /example.com/#` 同时屏蔽子域名。更新时会保留这两种写法。

## 同步与审核

[同步工作流](../.github/workflows/sync-smartdns.yml) 每周一北京时间 10:23 检查上游，也可在 Actions 中选择默认分支手动运行。发现变更后，工作流仅创建 `automation/smartdns-*` 分支，在运行摘要中给出比较链接。维护者检查差异、创建并合并 PR 后，默认分支上的订阅才会更新。相同内容复用已有分支，合并后可删除审核分支。

本地可在仓库根目录使用 Node.js 24 运行以下命令。

```sh
node scripts/sync-smartdns.cjs
node --test tests/smartdns.test.cjs
git diff -- Rules/Ads-AWAvenue-Ads-Smartdns.conf
```

下载失败、文件头异常、包含其他指令、重复规则、条数不符或比现有规则减少超过 20% 时，同步会中止并保留原文件。若上游有意更换格式或大幅删减，请先复核上游变更，再调整校验及对应测试。
