# loon-plugins

自用 Loon 插件仓库。

## 插件列表

| 插件 | 说明 | 导入链接 |
| --- | --- | --- |
| NB助手去广告 | 拦截 NB助手 内置众简广告 SDK（8ziben.com）及广告落地页域名；带「拦截广告」开关，签名需要看激励广告时关闭开关放行 | `https://raw.githubusercontent.com/YuanNBB/loon-plugins/main/plugin/NBAssistant-AdBlock.plugin` |
| 节点质量查询 | 自用优化版（原版：Roddy-D/Loon_plugins）；长按节点查询出口 IP 纯净度（7 个数据源汇总）；优化：HTTPS 双接口竞速查出口 IP、全部数据源并行、单请求超时、10 分钟缓存、投票制综合评级 | `https://raw.githubusercontent.com/YuanNBB/loon-plugins/main/plugin/IPTest.plugin` |
| 京东每日签到 | 自用修改版（原版：Crack22/loon-plugins，作者許諾）；放宽 Cookie 抓取正则，任意 `api.m.jd.com/client.action` 请求即可抓取，解决原版只认 `functionId=signBean` 抓不到的问题；每天 1:15 自动签到 | `https://raw.githubusercontent.com/YuanNBB/loon-plugins/main/plugin/JDCheckin.plugin` |

## 导入方式

Loon → 配置 → 插件 → 右上角 + → 从链接导入，粘贴上表链接。

## 说明

- 规则基于实际抓包的请求域名/路径分析，不包含任何账号信息。
- NB助手去广告需要 MITM 解密 `*.8ziben.com` 与 `static.fliduo.cn`，请确保 Loon MITM 证书已安装并信任。
- 插件更新后在 Loon 插件列表里手动更新即可，参数开关在插件设置页。
