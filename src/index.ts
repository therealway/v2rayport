import { Hono } from 'hono';
import type { Env, Guide, ClientInfo } from './types';
import {
  collectDays, collectClients, getSnapshot, listSnapshots, getSubscription, listClients, getClient, catalogFor, shanghaiDay,
} from './collect';
import { esc, fmtDateTime, fmtSize, fmtNum, layout, faqBlock } from './render';
import { buildHomeTdk, auditLatest } from './audit';
import { runSeoReview, getDescriptionOverride, getHotPaths, rankByHot } from './seo-insights';
import { orgLd, websiteLd, breadcrumbLd, faqLd, articleLd, collectionPageLd, softwareLd } from './seo';
import { GUIDES, GUIDE_BY_SLUG, STATIC_PAGES } from './content';

const app = new Hono<{ Bindings: Env }>();
const PAGE_LASTMOD = '2026-12-16';
const HTML_CACHE = 'public, max-age=0, s-maxage=600, stale-while-revalidate=3600';

app.use('*', async (c, next) => {
  const url = new URL(c.req.url);
  if (url.hostname.startsWith('www.')) { url.hostname = url.hostname.slice(4); return c.redirect(url.toString(), 301); }
  const p = url.pathname;
  if (p !== '/' && !p.endsWith('/') && !/\.(txt|xml|svg|yaml|yml|json|ico|png|jpg|jpeg|webp|css|js)$/.test(p) && !p.startsWith('/sub/') && !p.startsWith('/api/')) {
    url.pathname = p + '/';
    return c.redirect(url.toString(), 301);
  }
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  c.header('X-Frame-Options', 'SAMEORIGIN');
});

function site(env: Env) { return env.SITE_URL.replace(/\/+$/, ''); }
function html(c: any, body: string, status: any = 200, cache = HTML_CACHE) {
  c.header('Cache-Control', cache);
  c.header('Content-Type', 'text/html; charset=utf-8');
  return c.body(body, status);
}
function bars(entries: [string, number][], max = 8): string {
  const list = entries.slice(0, max);
  if (!list.length) return '<div class="empty">暂无数据</div>';
  const top = Math.max(1, list[0][1]);
  return `<div class="bars">${list.map(([name, n]) => `<div class="bar"><span class="t" title="${esc(name)}">${esc(name)}</span><div class="track"><div class="fill" style="width:${Math.max(4, Math.round((n / top) * 100))}%"></div></div><span class="n">${n}</span></div>`).join('')}</div>`;
}
function clientIcon(name: string) { return esc(name.slice(0, 1).toUpperCase()); }
function verBadge(tag: string) { return tag ? tag.replace(/^v/i, '') : '—'; }

/* ------------------------------- Home ------------------------------- */
app.get('/', async (c) => {
  const env = c.env, s = site(env), today = shanghaiDay();
  let snap = await getSnapshot(env, today);
  const recent = await listSnapshots(env, 8);
  if (!snap && recent.length) snap = recent[0];
  const last6 = recent.filter((r) => r.day !== snap?.day).slice(0, 6);
  const day = snap?.day || today;
  const y = day.slice(0, 4), m = Number(day.slice(5, 7)), d = Number(day.slice(8, 10));
  const clients = (await listClients(env)).slice(0, 4);
  const subTxt = `${s}/sub/${day}.txt`, subYaml = `${s}/sub/${day}.yaml`;

  const homeFaq = [
    ...(GUIDE_BY_SLUG.get('v2rayn-guide')?.faq || []),
    { q: 'V2rayPort 的免费节点每天几点更新？', a: '每天上午自动更新，订阅链接按日期生成；也可以使用固定地址 /sub/latest.txt 与 /sub/latest.yaml，始终指向最新一天的节点。' },
  ];

  const hero = `<section class="hero">
  <div class="hero-copy">
    <span class="eyebrow"><span class="live-dot" aria-hidden="true"></span>${snap ? '今日已更新' : '数据同步中'} · ${esc(fmtDateTime(snap?.fetched_at || new Date().toISOString()))}</span>
    <h1>${y}年${m}月${d}日<br><span class="h1-accent">V2ray / 小火箭</span>免费节点订阅</h1>
    <p class="hero-sub">${snap ? `今日共整理 <strong>${snap.node_count}</strong> 个免费节点，覆盖 <strong>${snap.region_count}</strong> 个地区，包含 <strong>${snap.protocol_count}</strong> 种协议。提供 V2rayN / v2rayNG / 小火箭通用 TXT 订阅与 Clash YAML 订阅，复制即可导入。` : '每天自动更新 V2ray / 小火箭通用订阅（TXT）与 Clash YAML 订阅。今日数据同步中，稍后刷新即可。'}</p>
    <div class="hero-actions"><a class="btn" href="#subscribe">获取今日订阅</a><a class="btn ghost" href="/clients/">查看客户端版本</a></div>
  </div>
  <aside class="hero-card">
    <div class="hc-head"><span>今日节点</span><span class="hc-date">${esc(day)}</span></div>
    <div class="hc-big">${snap ? snap.node_count : '—'}<small>个免费节点</small></div>
    <div class="hc-grid"><div><span>协议种类</span><b>${snap ? snap.protocol_count : '—'}</b></div><div><span>覆盖地区</span><b>${snap ? snap.region_count : '—'}</b></div></div>
  </aside>
</section>`;

  const subCard = `<section class="sec" id="subscribe">
  <div class="sec-head"><h2>今日免费节点订阅</h2><p>${esc(day)} 更新 · 按客户端选择格式，复制链接后在客户端粘贴并更新</p></div>
  <div class="dl-grid">
    <div class="dl-card primary">
      <div class="dl-top"><span class="dl-icon">TXT</span><div><h3>V2ray / 小火箭通用订阅</h3><p>V2rayN · v2rayNG · Shadowrocket</p></div></div>
      <code class="dl-url">${esc(subTxt)}</code>
      <div class="dl-actions"><button class="btn" type="button" data-copy="${esc(subTxt)}">复制 TXT 订阅</button><a class="btn ghost" href="/sub/${day}.txt" target="_blank" rel="noopener">查看文件</a></div>
    </div>
    <div class="dl-card">
      <div class="dl-top"><span class="dl-icon alt">YAML</span><div><h3>Clash / Mihomo 订阅</h3><p>Clash Verge Rev · Mihomo · OpenClash</p></div></div>
      <code class="dl-url">${esc(subYaml)}</code>
      <div class="dl-actions"><button class="btn" type="button" data-copy="${esc(subYaml)}">复制 YAML 订阅</button><a class="btn ghost" href="/sub/${day}.yaml" target="_blank" rel="noopener">查看文件</a></div>
    </div>
  </div>
  <p class="hint">固定地址：<code>/sub/latest.txt</code>（V2ray / 小火箭）与 <code>/sub/latest.yaml</code>（Clash）。导入教程：<a href="/guides/v2rayn-guide/">V2rayN</a> · <a href="/guides/v2rayng-guide/">v2rayNG</a> · <a href="/guides/shadowrocket-guide/">小火箭</a>。</p>
</section>`;

  const statsGrid = snap ? `<section class="sec">
  <div class="sec-head"><h2>今日节点构成</h2><p>共 ${snap.node_count} 个节点，按协议与地区统计（地区按节点名称标识归类）</p></div>
  <div class="grid2">
    <div class="card stat-card"><h3>协议分布</h3>${bars(Object.entries(snap.protocols), 8)}</div>
    <div class="card stat-card"><h3>地区分布</h3>${bars(Object.entries(snap.regions), 8)}</div>
  </div>
</section>` : '';

  const clientsStrip = clients.length ? `<section class="sec">
  <div class="sec-head row"><div><h2>客户端最新版本</h2><p>版本号、发布时间与下载量来自官方 GitHub Releases，点开可看安装包与 SHA256 校验值</p></div><a class="more" href="/clients/">全部客户端 →</a></div>
  <div class="client-grid">${clients.map((cl) => `<a class="client-card" href="/clients/${cl.slug}/"><span class="client-icon">${clientIcon(cl.name)}</span><div><h2>${esc(cl.name)}</h2><div class="plat">${esc(cl.platform)}</div><div class="ver">最新版本 <b>${esc(verBadge(cl.tag))}</b> · 更新于 ${esc(cl.published_at.slice(0, 10))}</div></div></a>`).join('')}</div>
</section>` : '';

  const trendRows = [snap, ...last6].filter(Boolean).map((x: any) => `<tr><td><a href="/archive/${x.day.slice(0, 7)}/">${esc(x.day)}</a></td><td>${x.node_count}</td><td>${x.protocol_count}</td><td>${x.region_count}</td><td><a href="/sub/${x.day}.txt">TXT</a> · <a href="/sub/${x.day}.yaml">YAML</a></td></tr>`).join('');
  const trend = `<section class="sec">
  <div class="sec-head"><h2>近 7 天节点趋势</h2><p>每日节点数量、协议与地区覆盖变化，完整历史见 <a href="/archive/">历史归档</a></p></div>
  <div class="card table-card"><div class="table-wrap"><table><thead><tr><th>日期</th><th>节点数</th><th>协议数</th><th>地区数</th><th>订阅</th></tr></thead><tbody>${trendRows || '<tr><td colspan="5" class="empty">暂无数据</td></tr>'}</tbody></table></div></div>
</section>`;

  const steps = `<section class="sec">
  <div class="sec-head"><h2>三步用上今天的免费节点</h2><p>第一次使用建议先看对应客户端的图文教程</p></div>
  <div class="steps">
    <div class="step"><span class="step-n">1</span><h3>选客户端</h3><p>Windows 用 <a href="/guides/v2rayn-guide/">V2rayN</a>；Android 用 <a href="/guides/v2rayng-guide/">v2rayNG</a>；iOS 用 <a href="/guides/shadowrocket-guide/">小火箭</a>；Clash 系用 Clash Verge Rev（Mihomo 内核）。</p></div>
    <div class="step"><span class="step-n">2</span><h3>复制订阅链接</h3><p>复制上方 TXT（或 YAML）订阅链接，粘贴到客户端订阅设置中保存。</p></div>
    <div class="step"><span class="step-n">3</span><h3>更新并连接</h3><p>更新订阅后测速，选低延迟节点，开启系统代理 / VPN 即可使用。</p></div>
  </div>
</section>`;

  const faq = `<section class="sec"><div class="sec-head"><h2>常见问题</h2></div><div class="faq-wrap">${faqBlock(homeFaq)}</div></section>`;
  const notice = `<div class="notice">提示：免费节点来源公开分享，可能随时失效，本站每天自动更新。请勿在代理环境下登录网银等敏感账户；详见 <a href="/about/">关于我们</a>。</div>`;

  const body = `${hero}${subCard}${statsGrid}${clientsStrip}${trend}${steps}${faq}${notice}`;
  const tdk = buildHomeTdk(env, day, snap);
  return html(c, layout({
    title: tdk.title, description: tdk.description, canonical: `${s}/`, siteUrl: s, brand: env.BRAND, gaId: env.GA_ID, active: 'home',
    jsonLd: [websiteLd(env), orgLd(env), faqLd(homeFaq), breadcrumbLd([{ name: '首页', url: `${s}/` }])], body,
  }));
});

/* ------------------------------- Clients ------------------------------- */
app.get('/clients/', async (c) => {
  const env = c.env, s = site(env);
  const list = await listClients(env);
  const cards = list.map((cl) => `<a class="client-card" href="/clients/${cl.slug}/"><span class="client-icon">${clientIcon(cl.name)}</span><div><h2>${esc(cl.name)}</h2><div class="plat">${esc(cl.platform)}</div><div class="ver">最新版本 <b>${esc(verBadge(cl.tag))}</b> · 发布于 ${esc(cl.published_at.slice(0, 10))} · 累计下载 ${esc(fmtNum(cl.downloads))}</div></div></a>`).join('');
  const body = `<div class="page-head"><nav class="crumbs"><a href="/">首页</a><span>/</span>客户端</nav><h1>V2ray / 小火箭客户端最新版本与下载校验</h1><p>汇总 V2rayN、v2rayNG、Clash Verge Rev、Hiddify、sing-box、Mihomo 的官方最新版本、发布时间、安装包体积、下载量与 SHA256 校验值，数据来自各项目 GitHub Releases。</p></div>
  <div class="client-grid">${cards || '<div class="empty">客户端数据同步中，请稍后刷新。</div>'}</div>
  <div class="notice">本站只提供官方 GitHub Releases 信息与校验值，不托管安装包。请优先从官方页面下载；iOS 的 Shadowrocket（小火箭）需在 App Store 购买，可参考 <a href="/guides/shadowrocket-guide/">小火箭使用教程</a>。</div>`;
  return html(c, layout({
    title: `V2rayN / v2rayNG / Clash Verge Rev 客户端最新版本与校验值 - ${env.BRAND}`,
    description: 'V2ray / 小火箭客户端大全：V2rayN、v2rayNG、Clash Verge Rev、Hiddify、sing-box、Mihomo 最新版本号、发布时间、安装包体积、下载量与 SHA256 校验值。',
    canonical: `${s}/clients/`, siteUrl: s, brand: env.BRAND, gaId: env.GA_ID, active: 'clients',
    jsonLd: [breadcrumbLd([{ name: '首页', url: `${s}/` }, { name: '客户端', url: `${s}/clients/` }]), collectionPageLd('V2ray / 小火箭客户端', '客户端最新版本与校验信息', `${s}/clients/`, list.map((cl) => ({ name: cl.name, url: `${s}/clients/${cl.slug}/` })))],
    body,
  }));
});

app.get('/clients/:slug/', async (c) => {
  const env = c.env, s = site(env);
  const slug = c.req.param('slug');
  const cl = await getClient(env, slug);
  const cat = catalogFor(slug);
  if (!cl && !cat) return c.notFound();
  const url = `${s}/clients/${slug}/`;
  const name = cl?.name || cat!.name, platform = cl?.platform || cat!.platform, desc = cl?.description || cat!.description;
  const assets = (cl?.assets || []).slice().sort((a, b) => b.downloads - a.downloads || b.size - a.size).slice(0, 30);
  const assetRows = assets.map((a) => `<tr><td class="asset-name">${esc(a.name)}</td><td>${esc(fmtSize(a.size))}</td><td>${esc(fmtNum(a.downloads))}</td><td class="mono">${a.digest ? esc(a.digest.replace(/^sha256:/, '').slice(0, 16)) + '…' : '—'}${a.digest ? ` <button class="btn ghost sm" type="button" data-copy="${esc(a.digest.replace(/^sha256:/, ''))}">复制</button>` : ''}</td></tr>`).join('');
  const relGuide = slug === 'v2rayn' ? 'v2rayn-guide' : slug === 'v2rayng' ? 'v2rayng-guide' : slug === 'clash-verge-rev' ? 'nodes-timeout-fix' : 'nodes-timeout-fix';
  const body = `<div class="product">
  <nav class="crumbs"><a href="/">首页</a><span>/</span><a href="/clients/">客户端</a><span>/</span>${esc(name)}</nav>
  <div class="product-head">
    <span class="client-icon big">${clientIcon(name)}</span>
    <div class="product-info">
      <h1>${esc(name)} 最新版本下载与校验信息</h1>
      <p class="product-desc">${esc(desc)}</p>
      <div class="product-meta"><span class="pill">最新版 ${esc(verBadge(cl?.tag || ''))}</span><span>${esc(platform)}</span><span>更新于 ${esc((cl?.published_at || '').slice(0, 10) || '—')}</span></div>
    </div>
  </div>
  <div class="kv">
    <div><b>${esc(verBadge(cl?.tag || ''))}</b><span>最新版本</span></div>
    <div><b>${esc((cl?.published_at || '').slice(0, 10) || '—')}</b><span>发布时间</span></div>
    <div><b>${esc(cl ? fmtNum(cl.downloads) : '—')}</b><span>累计下载（最新版）</span></div>
    <div><b>${esc(cl ? String(cl.assets.length) : '—')}</b><span>安装包数量</span></div>
  </div>
  <p class="hint">适用平台：${esc(platform)} · 数据来自官方仓库 <a href="https://github.com/${esc(cl?.repo || cat!.repo)}" target="_blank" rel="noopener nofollow">${esc(cl?.repo || cat!.repo)}</a>${cl?.html_url ? ` · <a href="${esc(cl.html_url)}" target="_blank" rel="noopener nofollow">官方发布页</a>` : ''}</p>
  ${assetRows ? `<div class="product-card"><h2>最新版安装包（按下载量排序）</h2><p class="lead">SHA256 校验值来自 GitHub Releases API，可用于核对下载文件是否完整；点击复制完整值后在本地用 <code>shasum -a 256 文件名</code> 校验。</p><div class="table-wrap"><table><thead><tr><th>文件名</th><th>大小</th><th>下载量</th><th>SHA256</th></tr></thead><tbody>${assetRows}</tbody></table></div></div>` : '<div class="notice">最新版本信息正在同步中，请稍后刷新；也可以直接前往官方 GitHub Releases 查看。</div>'}
  <div class="product-card"><h2>相关教程</h2><p class="lead">安装完成后如何导入免费节点订阅？</p><a class="btn" href="/guides/${relGuide}/">查看使用教程</a> <a class="btn ghost" href="/">获取今日免费节点</a></div>
</div>`;
  return html(c, layout({
    title: `${name} 最新版本下载与 SHA256 校验（${verBadge(cl?.tag || '')}）- ${env.BRAND}`,
    description: `${name} 最新版本 ${verBadge(cl?.tag || '')}（${platform}）：查看官方发布时间、安装包大小、下载量与 SHA256 校验值，附使用教程。`,
    canonical: url, siteUrl: s, brand: env.BRAND, gaId: env.GA_ID, active: 'clients', ogType: 'article',
    jsonLd: [breadcrumbLd([{ name: '首页', url: `${s}/` }, { name: '客户端', url: `${s}/clients/` }, { name, url }]), ...(cl ? [softwareLd(cl, env)] : [])],
    body,
  }));
});

/* ------------------------------ Archive ------------------------------ */
app.get('/archive/', async (c) => {
  const env = c.env, s = site(env);
  const res = await env.DB.prepare(`SELECT substr(day,1,7) AS ym, COUNT(*) AS days, MAX(day) AS last_day, SUM(node_count) AS total FROM snapshots GROUP BY ym ORDER BY ym DESC LIMIT 36`).all<any>();
  const rows = (res.results || []).map((mo: any) => `<div class="month-row"><div><a class="m" href="/archive/${mo.ym}/">${esc(mo.ym.replace('-', ' 年 '))} 月</a> <span class="d">· 收录 ${mo.days} 天 · 累计 ${mo.total} 个节点</span></div><div class="tags"><span class="chip">最新 ${esc(mo.last_day)}</span><a class="btn ghost sm" href="/archive/${mo.ym}/">查看月度归档</a></div></div>`).join('');
  const body = `<div class="page-head"><nav class="crumbs"><a href="/">首页</a><span>/</span>历史归档</nav><h1>V2ray / 小火箭免费节点历史归档</h1><p>按月份查看每日免费节点数量与协议分布，并下载对应日期的 TXT / YAML 订阅文件。</p></div><section class="card">${rows || '<div class="empty">归档数据准备中，请稍后访问。</div>'}</section>`;
  return html(c, layout({ title: `V2ray / 小火箭免费节点历史归档 - ${env.BRAND}`, description: 'V2rayPort 每日免费节点订阅归档：按月份查看每天节点数量、协议与地区分布，下载 V2rayN / v2rayNG / 小火箭 TXT 订阅与 Clash YAML 订阅。', canonical: `${s}/archive/`, siteUrl: s, brand: env.BRAND, gaId: env.GA_ID, active: 'archive', jsonLd: [breadcrumbLd([{ name: '首页', url: `${s}/` }, { name: '历史归档', url: `${s}/archive/` }])], body }));
});

app.get('/archive/:ym/', async (c) => {
  const env = c.env, s = site(env);
  const ym = c.req.param('ym');
  if (!/^\d{4}-\d{2}$/.test(ym)) return c.notFound();
  const res = await env.DB.prepare('SELECT * FROM snapshots WHERE day LIKE ?1 ORDER BY day DESC').bind(`${ym}-%`).all<any>();
  const rows = (res.results || []).map((r: any) => {
    const protos = Object.entries(JSON.parse(r.protocols || '{}')).slice(0, 3).map(([k, v]) => `<span class="chip">${esc(k)} ${v}</span>`).join('');
    const regs = Object.keys(JSON.parse(r.regions || '{}')).slice(0, 3).map((k) => `<span class="chip">${esc(k)}</span>`).join('');
    return `<tr><td><strong>${esc(r.day)}</strong></td><td>${r.node_count}</td><td><div class="tags">${protos}</div></td><td><div class="tags">${regs}</div></td><td><a href="/sub/${r.day}.txt">TXT</a> · <a href="/sub/${r.day}.yaml">YAML</a></td></tr>`;
  }).join('');
  if (!rows) return c.notFound();
  const body = `<div class="page-head"><nav class="crumbs"><a href="/">首页</a><span>/</span><a href="/archive/">历史归档</a><span>/</span>${esc(ym)}</nav><h1>${esc(ym)} 免费节点订阅归档</h1><p>以下为 ${esc(ym)} 每天更新的免费节点记录与订阅文件。</p></div><section class="card"><div class="table-wrap"><table><thead><tr><th>日期</th><th>节点数</th><th>主要协议</th><th>主要地区</th><th>订阅文件</th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
  return html(c, layout({ title: `${ym} 免费节点订阅归档 - ${env.BRAND}`, description: `${ym} 每日免费节点订阅归档：查看每天节点数量、主要协议与地区分布，下载当天 V2ray / 小火箭 TXT 与 Clash YAML 订阅。`, canonical: `${s}/archive/${ym}/`, siteUrl: s, brand: env.BRAND, gaId: env.GA_ID, active: 'archive', jsonLd: [breadcrumbLd([{ name: '首页', url: `${s}/` }, { name: '历史归档', url: `${s}/archive/` }, { name: ym, url: `${s}/archive/${ym}/` }])], body }));
});

/* --------------------------- Subscription files --------------------------- */
app.get('/sub/:file', async (c) => {
  const env = c.env, file = c.req.param('file');
  const m = file.match(/^(today|latest|\d{4}-\d{2}-\d{2})\.(txt|yaml)$/);
  if (!m) return c.text('Not Found', 404);
  const kind = m[2] as 'txt' | 'yaml';
  let day = m[1];
  if (day === 'today' || day === 'latest') day = shanghaiDay();
  let content = await getSubscription(env, day, kind);
  let usedDay = day;
  if (!content) {
    const latest = await listSnapshots(env, 1);
    if (!latest.length) return c.text('Not Found', 404);
    usedDay = latest[0].day;
    content = await getSubscription(env, usedDay, kind);
    if (!content) return c.text('Not Found', 404);
  }
  c.header('Cache-Control', 'public, max-age=300, s-maxage=600');
  c.header('Content-Type', kind === 'yaml' ? 'text/yaml; charset=utf-8' : 'text/plain; charset=utf-8');
  c.header('Content-Disposition', `inline; filename="${usedDay}.${kind}"`);
  return c.body(content);
});

/* ------------------------------- Guides ------------------------------- */
function guideCard(g: Guide): string {
  return `<a class="guide-card" href="/guides/${g.slug}/"><span class="tag">${esc(g.tag)}</span><h2>${esc(g.title)}</h2><p>${esc(g.description)}</p></a>`;
}
app.get('/guides/', async (c) => {
  const env = c.env, s = site(env);
  const hotPaths = await getHotPaths(env);
  const list = rankByHot([...GUIDES].sort((a, b) => (a.published < b.published ? 1 : -1)), hotPaths, (g) => `/guides/${g.slug}/`);
  const body = `<div class="page-head"><nav class="crumbs"><a href="/">首页</a><span>/</span>教程</nav><h1>V2ray / 小火箭使用教程与排错指南</h1><p>V2rayN、v2rayNG、Shadowrocket（小火箭）订阅导入教程，节点超时排查与 DNS 泄露修复。</p></div><div class="guide-grid">${list.map(guideCard).join('')}</div>`;
  return html(c, layout({ title: `V2ray / 小火箭使用教程与排错指南 - ${env.BRAND}`, description: 'V2rayN、v2rayNG、Shadowrocket 小火箭订阅导入教程，以及节点全部超时、DNS 泄露等常见问题的排查方法。', canonical: `${s}/guides/`, siteUrl: s, brand: env.BRAND, gaId: env.GA_ID, active: 'guides', jsonLd: [breadcrumbLd([{ name: '首页', url: `${s}/` }, { name: '教程', url: `${s}/guides/` }]), collectionPageLd('V2ray / 小火箭教程', 'V2ray 与 Shadowrocket 使用教程合集', `${s}/guides/`, list.map((g) => ({ name: g.title, url: `${s}/guides/${g.slug}/` })))], body }));
});
app.get('/guides/:slug/', async (c) => {
  const env = c.env, s = site(env);
  const g = GUIDE_BY_SLUG.get(c.req.param('slug'));
  if (!g) return c.notFound();
  const hotPaths = await getHotPaths(env);
  const related = rankByHot(GUIDES.filter((x) => x.slug !== g.slug), hotPaths, (x) => `/guides/${x.slug}/`).slice(0, 2);
  const canonical = `${s}/guides/${g.slug}/`;
  const descOverride = await getDescriptionOverride(env, `/guides/${g.slug}/`);
  const body = `<article class="article"><nav class="crumbs"><a href="/">首页</a><span>/</span><a href="/guides/">教程</a><span>/</span>${esc(g.tag)}</nav><h1>${esc(g.h1)}</h1><div class="meta"><span>${esc(env.BRAND)}编辑部</span><span>更新于 ${esc(g.modified)}</span><span>约 ${g.readingMinutes} 分钟读完</span></div>${g.html}${g.faq ? `<h2>常见问题</h2>${faqBlock(g.faq)}` : ''}<section class="card" style="margin-top:26px"><h2>获取今日免费节点</h2><p class="lead">回到首页复制今天的 V2ray / 小火箭 TXT 或 YAML 订阅链接，每天自动更新。</p><a class="btn" href="/">查看今日免费节点订阅</a> <a class="btn ghost" href="/clients/">客户端最新版本</a></section><h2>相关阅读</h2><div class="guide-grid">${related.map(guideCard).join('')}</div></article>`;
  const lds: object[] = [articleLd(g, env), breadcrumbLd([{ name: '首页', url: `${s}/` }, { name: '教程', url: `${s}/guides/` }, { name: g.title, url: canonical }])];
  if (g.faq) lds.push(faqLd(g.faq));
  return html(c, layout({ title: `${g.title} - ${env.BRAND}`, description: descOverride || g.description, canonical, siteUrl: s, brand: env.BRAND, gaId: env.GA_ID, active: 'guides', ogType: 'article', jsonLd: lds, body }));
});

/* ----------------------------- Static pages ----------------------------- */
for (const key of Object.keys(STATIC_PAGES)) {
  const p = STATIC_PAGES[key];
  app.get(`/${key}/`, (c) => {
    const env = c.env, s = site(env), url = `${s}/${key}/`;
    const body = `<article class="article"><nav class="crumbs"><a href="/">首页</a><span>/</span>${esc(p.h1)}</nav><h1>${esc(p.h1)}</h1>${p.html}</article>`;
    return html(c, layout({
      title: p.title, description: p.description, canonical: url, siteUrl: s, brand: env.BRAND, gaId: env.GA_ID,
      jsonLd: [breadcrumbLd([{ name: '首页', url: `${s}/` }, { name: p.h1, url }]), { '@context': 'https://schema.org', '@type': key === 'about' ? 'AboutPage' : key === 'contact' ? 'ContactPage' : 'WebPage', name: p.h1, description: p.description, url, inLanguage: 'zh-CN' }],
      body,
    }));
  });
}

/* ------------------------------- Feeds ------------------------------- */
app.get('/robots.txt', (c) => {
  const s = site(c.env);
  return c.text(`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${s}/sitemap.xml\n`, 200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
});
app.get('/sitemap.xml', async (c) => {
  const env = c.env, s = site(env);
  const latest = await listSnapshots(env, 1);
  const homeMod = latest[0]?.day || PAGE_LASTMOD;
  const months = await env.DB.prepare('SELECT substr(day,1,7) AS ym, MAX(day) AS last_day FROM snapshots GROUP BY ym ORDER BY ym DESC LIMIT 36').all<any>();
  const clients = await listClients(env);
  const urls: { loc: string; lastmod: string; freq: string; pri: string }[] = [
    { loc: `${s}/`, lastmod: homeMod, freq: 'daily', pri: '1.0' },
    { loc: `${s}/clients/`, lastmod: PAGE_LASTMOD, freq: 'daily', pri: '0.8' },
    { loc: `${s}/archive/`, lastmod: homeMod, freq: 'daily', pri: '0.6' },
    { loc: `${s}/guides/`, lastmod: PAGE_LASTMOD, freq: 'weekly', pri: '0.7' },
  ];
  for (const cl of clients) urls.push({ loc: `${s}/clients/${cl.slug}/`, lastmod: (cl.published_at || PAGE_LASTMOD).slice(0, 10), freq: 'weekly', pri: '0.8' });
  for (const g of GUIDES) urls.push({ loc: `${s}/guides/${g.slug}/`, lastmod: g.modified, freq: 'monthly', pri: '0.7' });
  for (const mo of months.results || []) urls.push({ loc: `${s}/archive/${mo.ym}/`, lastmod: mo.last_day, freq: 'daily', pri: '0.5' });
  urls.push({ loc: `${s}/about/`, lastmod: PAGE_LASTMOD, freq: 'yearly', pri: '0.3' }, { loc: `${s}/contact/`, lastmod: PAGE_LASTMOD, freq: 'yearly', pri: '0.3' }, { loc: `${s}/privacy/`, lastmod: PAGE_LASTMOD, freq: 'yearly', pri: '0.2' });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${esc(u.loc)}</loc><lastmod>${u.lastmod}</lastmod><changefreq>${u.freq}</changefreq><priority>${u.pri}</priority></url>`).join('\n')}\n</urlset>`;
  return c.body(xml, 200, { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=600, s-maxage=1800' });
});
app.get('/rss.xml', (c) => {
  const env = c.env, s = site(env);
  const list = [...GUIDES].sort((a, b) => (a.published < b.published ? 1 : -1));
  const items = list.map((g) => `<item><title>${esc(g.title)}</title><link>${s}/guides/${g.slug}/</link><guid isPermaLink="true">${s}/guides/${g.slug}/</guid><pubDate>${new Date(`${g.published}T09:00:00+08:00`).toUTCString()}</pubDate><description>${esc(g.description)}</description></item>`).join('\n');
  return c.body(`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${esc(env.BRAND)} - V2ray / 小火箭免费节点订阅与教程</title><link>${s}/</link><description>${esc(env.SITE_DESC)}</description><language>zh-CN</language>\n${items}\n</channel></rss>`, 200, { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=600' });
});
app.get('/favicon.svg', (c) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#2563eb"/><rect x="4" y="4" width="56" height="56" rx="13" fill="none" stroke="#ffffff" stroke-opacity=".28" stroke-width="2"/><path d="M18 20h9l6 18 6-18h9L35 47h-8z" fill="#ffffff"/><circle cx="49" cy="17" r="4" fill="#93c5fd"/></svg>`;
  return c.body(svg, 200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' });
});

/* -------------------------------- APIs -------------------------------- */
app.get('/api/today', async (c) => {
  const env = c.env, s = site(env), today = shanghaiDay();
  let snap = await getSnapshot(env, today);
  if (!snap) { const l = await listSnapshots(env, 1); snap = l[0] || null; }
  if (!snap) return c.json({ ok: false, error: 'no data yet' }, 404);
  c.header('Cache-Control', 'public, max-age=60, s-maxage=300');
  return c.json({ ok: true, data: snap, subscribe: { txt: `${s}/sub/${snap.day}.txt`, yaml: `${s}/sub/${snap.day}.yaml` } });
});
app.get('/api/health', (c) => c.json({ ok: true, service: 'v2rayport', time: new Date().toISOString() }));
app.all('/api/admin/collect', async (c) => {
  const env = c.env;
  const token = c.req.query('token') || c.req.header('x-admin-token') || '';
  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) return c.json({ ok: false, error: 'unauthorized' }, 401);
  const day = c.req.query('day'), days = c.req.query('days'), backfill = Number(c.req.query('backfill') || '0'), clientsOnly = c.req.query('clients') === '1';
  if (clientsOnly) return c.json({ ok: true, clients: await collectClients(env) });
  const opts: { backfill?: number; days?: string[] } = {};
  if (day && /^\d{4}-\d{2}-\d{2}$/.test(day)) opts.days = [day];
  else if (days) opts.days = days.split(',').map((d) => d.trim()).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));
  else if (backfill > 0) opts.backfill = Math.min(120, Math.floor(backfill));
  try {
    const subs = await collectDays(env, opts);
    const cls = await collectClients(env);
    return c.json({ ok: true, ...subs, clients: cls });
  } catch (e: any) { return c.json({ ok: false, error: String(e?.message || e) }, 500); }
});
app.all('/api/admin/audit', async (c) => {
  const env = c.env;
  const token = c.req.query('token') || c.req.header('x-admin-token') || '';
  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) return c.json({ ok: false, error: 'unauthorized' }, 401);
  try {
    if (c.req.query('history') === '1') {
      const res = await env.DB.prepare('SELECT day, checked_at, status, details FROM audits ORDER BY day DESC LIMIT 30').all<any>();
      const history = (res.results || []).map((r: any) => ({ day: r.day, checked_at: r.checked_at, status: r.status, ...JSON.parse(r.details || '{}') }));
      return c.json({ ok: true, history });
    }
    const audit = await auditLatest(env, { day: c.req.query('day') || undefined });
    return c.json({ ok: true, audit });
  } catch (e: any) {
    return c.json({ ok: false, error: String(e?.message || e) }, 500);
  }
});

app.all('/api/admin/seo', async (c) => {
  const env = c.env;
  const token = c.req.query('token') || c.req.header('x-admin-token') || '';
  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) return c.json({ ok: false, error: 'unauthorized' }, 401);
  try {
    if (c.req.query('history') === '1') {
      const res = await env.DB.prepare('SELECT day, checked_at, status, error, ga, gsc, actions FROM seo_daily ORDER BY day DESC LIMIT 30').all<any>();
      const history = (res.results || []).map((r: any) => ({ day: r.day, checked_at: r.checked_at, status: r.status, error: r.error, ga: JSON.parse(r.ga || '{}'), gsc: JSON.parse(r.gsc || '{}'), actions: JSON.parse(r.actions || '[]') }));
      return c.json({ ok: true, history });
    }
    const seo = await runSeoReview(env, { day: c.req.query('day') || undefined });
    return c.json({ ok: true, seo });
  } catch (e: any) {
    return c.json({ ok: false, error: String(e?.message || e) }, 500);
  }
});

app.notFound((c) => {
  const env = c.env, s = site(env);
  const body = `<div class="page-head" style="text-align:center;padding:40px 0 10px"><h1>404 · 页面不存在</h1><p>你访问的页面可能已被移除，或者链接输入有误。</p></div><section class="card" style="text-align:center"><p class="lead">回到首页查看今日免费节点订阅，或者查看客户端最新版本。</p><a class="btn" href="/">查看今日免费节点</a> <a class="btn ghost" href="/clients/">客户端</a></section>`;
  return html(c, layout({ title: `页面不存在 - ${env.BRAND}`, description: '页面不存在', canonical: `${s}/404/`, siteUrl: s, brand: env.BRAND, gaId: env.GA_ID, noindex: true, body }), 404, 'no-store');
});
app.onError(() => new Response('服务暂时不可用，请稍后再试。', { status: 500 }));

export default {
  fetch: (req: Request, env: Env, ctx: ExecutionContext) => app.fetch(req, env, ctx),
  scheduled: async (_e: ScheduledEvent, env: Env, ctx: ExecutionContext) => {
    ctx.waitUntil((async () => {
      try { await collectDays(env); } catch { /* collect error */ }
      try { await collectClients(env); } catch { /* clients error */ }
      try { await auditLatest(env); } catch { /* audit error */ }
    })());
  },
};
