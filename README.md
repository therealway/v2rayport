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

手动回填：`GET /api/admin/collect?token=<ADMIN_TOKEN>&backfill=30`

## 数据源

- 订阅：`https://static.v2rayshare.net/{YYYY}/{MM}/{YYYYMMDD}.txt|.yaml`（在 `src/collect.ts` 的 `sourceUrls()` 可调整）
- 客户端：各项目官方 GitHub Releases API（在 `CLIENT_CATALOG` 可增删）
