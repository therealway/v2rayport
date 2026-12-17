# V2rayPort · v2rayport.com

V2ray / 小火箭（Shadowrocket）免费节点订阅（TXT / YAML）每日更新 + 客户端情报站：自动汇总 V2rayN、v2rayNG、Clash Verge Rev、Hiddify、sing-box、Mihomo 的最新版本、发布时间、安装包大小、下载量与 SHA256 校验值。

## 技术栈

- Cloudflare Workers + Hono（边缘 SSR）
- D1：每日快照（节点数、协议分布、地区分布）、订阅内容、客户端版本信息
- KV：订阅文件热缓存
- Cron Trigger：每天 03:30 UTC 自动采集订阅与 GitHub Releases
- GitHub Actions → wrangler deploy 自动部署

## 页面

- `/`：今日 V2ray / 小火箭免费节点订阅（常青页，每日更新）
- `/clients/`、`/clients/{slug}/`：客户端版本与校验信息
- `/archive/`、`/archive/YYYY-MM/`
- `/guides/` 与 5 篇教程（V2rayN / v2rayNG / 小火箭 / 超时排查 / DNS 泄露）
- `/sub/{YYYY-MM-DD}.txt`、`/sub/latest.txt`、`/sub/latest.yaml`
- `/sitemap.xml`、`/rss.xml`、`/robots.txt`

## 部署

```bash
npm install
npx wrangler d1 execute v2rayport --remote --file=migrations/0001_init.sql
npx wrangler secret put ADMIN_TOKEN
npm run deploy
```

手动采集当天：`GET /api/admin/collect?token=<ADMIN_TOKEN>`（上游为“当前最新”订阅，不支持历史回填）

## 数据源

- 订阅（当前）：`snakem982/proxypool` 每 4 小时更新的 V2ray 订阅与 Clash Meta 配置 — TXT `https://raw.githubusercontent.com/snakem982/proxypool/main/source/v2ray-2.txt`、YAML `https://raw.githubusercontent.com/snakem982/proxypool/main/source/clash-meta-2.yaml`（在 `src/collect.ts` 的 `sourceUrls()` 可调整）。上游只提供“当前最新”订阅，每天只采集当天并写入当日快照；历史归档保留当时采集的数据。
- 客户端：各项目官方 GitHub Releases API（在 `CLIENT_CATALOG` 可增删）

## 定时任务

- Cron `30 3 * * *`（UTC）= 每天 11:30（北京时间）：采集今天及前两天的 TXT/YAML 订阅与客户端 GitHub Releases，随后自动审查当天数据并写入 D1 `audits` 表。
- 审查项：当天快照、节点数量、协议/地区统计、统计一致性、TXT+YAML 订阅文件、环比波动预警、客户端情报新鲜度、首页 title 是否保持稳定（不含每日日期）、description 是否随当天日期与节点数据更新、关键词覆盖（`src/audit.ts`）。
- 手动触发审查：`GET /api/admin/audit?token=<ADMIN_TOKEN>`；历史记录：`GET /api/admin/audit?token=<ADMIN_TOKEN>&history=1`。
