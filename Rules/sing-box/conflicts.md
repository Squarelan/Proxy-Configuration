# 域名规则交集

本次快照有 20 个域名集合，其中 39 对存在同名条目。由同步脚本自动生成。

同名条目统计两组中的完整域名或后缀文本，忽略大小写，组内去重。共同后缀仅统计双方均为后缀的部分。未计算父子域名、正则、关键词或 IP 的交集。重叠可能来自刻意细分，实际分流取决于规则顺序和自定义名单。

| 集合 A | 集合 B | 同名条目 | 共同后缀 | 示例 |
|---|---|---:|---:|---|
| `anthropic` | `category-ai-!cn` | 21 | 18 | `ant.dev`、`anthropic.com`、`anthropic.team` |
| `anthropic` | `geolocation-!cn` | 20 | 18 | `ant.dev`、`anthropic.com`、`anthropic.team` |
| `apple` | `cn` | 4 | 4 | `aaplimg.com`、`beatsbydre.com`、`me.com` |
| `apple` | `geolocation-!cn` | 1343 | 1343 | `100beatscheap.com`、`12diasdepresentesdeitunes.com`、`12diasderegalosdeitunes.cl` |
| `category-ai-!cn` | `cn` | 6 | 6 | `kimi.ai`、`minimax.io`、`moonshot.ai` |
| `category-ai-!cn` | `geolocation-!cn` | 174 | 164 | `agentclientprotocol.com`、`ai.studio`、`ant.dev` |
| `category-ai-!cn` | `github` | 7 | 1 | `copilot-proxy.githubusercontent.com`、`copilot-telemetry-service.githubusercontent.com`、`copilot-telemetry.githubusercontent.com` |
| `category-ai-!cn` | `github-copilot` | 7 | 1 | `copilot-proxy.githubusercontent.com`、`copilot-telemetry-service.githubusercontent.com`、`copilot-telemetry.githubusercontent.com` |
| `category-ai-!cn` | `google` | 26 | 4 | `ai.google.dev`、`ai.studio`、`aicode.clients.google.com` |
| `category-ai-!cn` | `google-gemini` | 58 | 36 | `ai.google.dev`、`ai.studio`、`aicode.clients.google.com` |
| `category-ai-!cn` | `microsoft` | 9 | 3 | `copilot-proxy.githubusercontent.com`、`copilot-stg.com`、`copilot-telemetry-service.githubusercontent.com` |
| `category-ai-!cn` | `openai` | 29 | 17 | `browser-intake-datadoghq.com`、`chat.com`、`chatgpt.com` |
| `cn` | `geolocation-!cn` | 151 | 151 | `265.com`、`91cy.app`、`99thz.com` |
| `cn` | `google` | 3 | 2 | `265.com`、`gvt2-cn.com`、`qiao-cn.com` |
| `cn` | `microsoft` | 68 | 27 | `azchcdna.com`、`azchcdnb.com`、`azchcdnc.com` |
| `cn` | `private` | 4 | 3 | `leike.cc`、`miwifi.com`、`peiluyou.com` |
| `cn` | `tiktok` | 1 | 1 | `tiktokrow-cdn.com` |
| `geolocation-!cn` | `github` | 34 | 31 | `atom.io`、`copilot-telemetry-service.githubusercontent.com`、`copilot-telemetry.githubusercontent.com` |
| `geolocation-!cn` | `github-copilot` | 3 | 1 | `copilot-telemetry-service.githubusercontent.com`、`copilot-telemetry.githubusercontent.com`、`githubcopilot.com` |
| `geolocation-!cn` | `google` | 848 | 822 | `0emm.com`、`1e100.net`、`1ucrs.com` |
| `geolocation-!cn` | `google-gemini` | 4 | 4 | `ai.studio`、`deepmind.com`、`g.ai` |
| `geolocation-!cn` | `microsoft` | 496 | 486 | `1drv.com`、`a-msedge.net`、`aadrm.com` |
| `geolocation-!cn` | `netflix` | 23 | 23 | `fast.com`、`netflix.ca`、`netflix.com` |
| `geolocation-!cn` | `onedrive` | 6 | 6 | `1drv.com`、`livefilestore.com`、`microsoftpersonalcontent.com` |
| `geolocation-!cn` | `openai` | 22 | 16 | `browser-intake-datadoghq.com`、`chat.com`、`chatgpt.com` |
| `geolocation-!cn` | `paypal` | 232 | 232 | `account-paypal.info`、`account-paypal.net`、`account-paypal.org` |
| `geolocation-!cn` | `private` | 1 | 1 | `ts.net` |
| `geolocation-!cn` | `steam` | 30 | 28 | `a4e8s8k3.map2.ssl.hwcdn.net`、`dota2.com`、`edge.steam-dns.top.comcast.net` |
| `geolocation-!cn` | `steam@cn` | 2 | 2 | `steamserver.net`、`steamusercontent.com` |
| `geolocation-!cn` | `telegram` | 21 | 21 | `cdn-telegram.org`、`comments.app`、`contest.com` |
| `geolocation-!cn` | `tiktok` | 34 | 28 | `bytedapm.com`、`muscdn.com`、`musical.ly` |
| `geolocation-!cn` | `youtube` | 171 | 171 | `ggpht.com`、`googlevideo.com`、`withyoutube.com` |
| `github` | `github-copilot` | 7 | 1 | `copilot-proxy.githubusercontent.com`、`copilot-telemetry-service.githubusercontent.com`、`copilot-telemetry.githubusercontent.com` |
| `github` | `microsoft` | 66 | 33 | `atom.io`、`cafe.github.com`、`collector.github.com` |
| `github-copilot` | `microsoft` | 7 | 1 | `copilot-proxy.githubusercontent.com`、`copilot-telemetry-service.githubusercontent.com`、`copilot-telemetry.githubusercontent.com` |
| `google` | `google-gemini` | 26 | 4 | `ai.google.dev`、`ai.studio`、`aicode.clients.google.com` |
| `google` | `youtube` | 174 | 173 | `ads.youtube.com`、`ggpht.cn`、`ggpht.com` |
| `microsoft` | `onedrive` | 10 | 10 | `1drv.com`、`livefilestore.com`、`microsoftpersonalcontent.com` |
| `steam` | `steam@cn` | 19 | 16 | `alibaba.cdn.steampipe.steamcontent.com`、`client-update.queniuqe.com`、`csgo.com.cn` |
