export function esc(s: unknown): string {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
export function fmtDateTime(iso: string): string {
  try {
    const d = new Date(new Date(iso).getTime() + 8 * 3600 * 1000);
    const p = (n: number) => String(n).padStart(2, '0');
    return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
  } catch { return iso; }
}
export function fmtSize(bytes: number): string {
  if (!bytes) return '-';
  if (bytes >= 1048576) return (bytes / 1048576).toFixed(1) + ' MB';
  if (bytes >= 1024) return (bytes / 1024).toFixed(0) + ' KB';
  return bytes + ' B';
}
export function fmtNum(n: number): string {
  return Number(n || 0).toLocaleString('en-US');
}

const CSS = `
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
:root{--bg:#f5f6fa;--card:#ffffff;--text:#111827;--muted:#6b7280;--line:#e5e7eb;--soft:#f3f4f6;--brand:#d97706;--brand2:#f59e0b;--ink:#ffffff;--navy:#101b3f;--radius:14px;--shadow:0 1px 2px rgba(17,24,39,.05),0 10px 26px -16px rgba(17,24,39,.18);--mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;--sans:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif}
@media (prefers-color-scheme:dark){:root{--bg:#0b0f1c;--card:#121a2e;--text:#e5e7eb;--muted:#9ca3af;--line:#1f2a44;--soft:#172036;--brand:#fbbf24;--brand2:#f59e0b;--ink:#1a1200;--shadow:0 1px 2px rgba(0,0,0,.4),0 12px 30px -16px rgba(0,0,0,.6)}}
body{margin:0;font-family:var(--sans);background:var(--bg);color:var(--text);line-height:1.72;font-size:16px;-webkit-font-smoothing:antialiased}
a{color:#c2410c;text-decoration:none}a:hover{text-decoration:underline}
@media (prefers-color-scheme:dark){a{color:var(--brand)}}
.wrap{max-width:1080px;margin:0 auto;padding:0 20px}
header.site{position:sticky;top:0;z-index:50;background:color-mix(in srgb,var(--card) 90%,transparent);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
.nav{display:flex;align-items:center;gap:20px;height:62px}
.brand{display:inline-flex;align-items:center;gap:9px;font-weight:800;font-size:18px;color:var(--text);letter-spacing:-.01em;white-space:nowrap}
.brand:hover{text-decoration:none}
.logo{width:28px;height:28px;border-radius:8px;background:var(--navy);color:#fbbf24;display:inline-flex;align-items:center;justify-content:center;font-weight:900;font-size:16px;flex:none}
.brand small{font-weight:500;color:var(--muted);font-size:12px;margin-left:2px}
.nav ul{display:flex;gap:4px;list-style:none;margin:0 0 0 auto;padding:0}
.nav ul a{display:block;padding:7px 12px;border-radius:8px;color:var(--muted);font-size:14.5px;font-weight:500}
.nav ul a:hover{background:var(--soft);color:var(--text);text-decoration:none}
.nav ul a.on{color:#b45309;background:color-mix(in srgb,#f59e0b 14%,transparent)}
@media (prefers-color-scheme:dark){.nav ul a.on{color:var(--brand)}}
.menu-btn{display:none;margin-left:auto;background:var(--soft);border:1px solid var(--line);color:var(--text);border-radius:8px;padding:6px 10px;font-size:18px;cursor:pointer}
main{padding:26px 0 56px}
.hero{background:linear-gradient(135deg,#101b3f 0%,#1b2a5e 55%,#283c80 100%);color:#fff;border-radius:20px;padding:28px 28px 24px;position:relative;overflow:hidden;box-shadow:0 18px 40px -20px rgba(16,27,63,.7)}
.hero:before{content:"";position:absolute;right:-70px;bottom:-110px;width:320px;height:320px;border-radius:50%;border:44px solid rgba(251,191,36,.14)}
.hero .kicker{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:700;color:#fde68a;background:rgba(251,191,36,.14);border:1px solid rgba(251,191,36,.3);border-radius:999px;padding:3px 12px;margin-bottom:10px}
.hero h1{margin:0 0 8px;font-size:clamp(23px,3.2vw,32px);line-height:1.3;font-weight:800;letter-spacing:-.01em}
.hero p{margin:0;opacity:.9;max-width:760px;font-size:15px;position:relative;z-index:1}
.hero .stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:18px;position:relative;z-index:1}
.hero .stat{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:10px 13px}
.hero .stat b{display:block;font-size:23px;font-weight:800;line-height:1.2;color:#fde68a;font-variant-numeric:tabular-nums}
.hero .stat span{font-size:12.5px;opacity:.82}
section{margin-top:20px}
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:22px;box-shadow:var(--shadow)}
.card h2{margin:0 0 4px;font-size:18.5px;line-height:1.4}
.card h2 .sub{font-weight:500;color:var(--muted);font-size:13px;margin-left:6px}
.card .lead{color:var(--muted);font-size:14px;margin:0 0 14px}
.grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.sub-row{display:flex;align-items:center;gap:12px;border:1px solid var(--line);background:var(--soft);border-radius:12px;padding:12px 14px;flex-wrap:wrap}
.sub-row + .sub-row{margin-top:10px}
.sub-row .info{flex:1 1 240px;min-width:0}
.sub-row .name{font-weight:700;font-size:14.5px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.sub-row .url{font-family:var(--mono);font-size:12.5px;color:var(--muted);word-break:break-all;display:block;margin-top:2px}
.pill{display:inline-block;font-size:11.5px;font-weight:700;padding:1px 8px;border-radius:6px;background:var(--navy);color:#fde68a}
.pill.light{background:var(--soft);color:var(--text);border:1px solid var(--line)}
.btn{appearance:none;border:0;cursor:pointer;font:inherit;font-weight:700;font-size:13.5px;padding:9px 15px;border-radius:9px;background:var(--brand2);color:#1a1200;transition:transform .06s ease,filter .15s ease;white-space:nowrap}
.btn:hover{filter:brightness(1.05);text-decoration:none}.btn:active{transform:scale(.97)}
.btn.ghost{background:transparent;color:var(--text);border:1px solid var(--line)}
.btn.sm{padding:5px 10px;font-size:12.5px;border-radius:7px}
.hint{font-size:12.5px;color:var(--muted);margin:10px 0 0}
.bars{display:grid;gap:9px;margin-top:6px}
.bar{display:grid;grid-template-columns:104px 1fr 44px;align-items:center;gap:10px;font-size:13.5px}
.bar .t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:500}
.bar .track{height:10px;background:var(--soft);border-radius:999px;overflow:hidden}
.bar .fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#f59e0b,#fbbf24);min-width:4px}
.bar .n{text-align:right;color:var(--muted);font-variant-numeric:tabular-nums;font-size:12.5px}
table{width:100%;border-collapse:collapse;font-size:14px}
th,td{padding:9px 10px;text-align:left;border-bottom:1px solid var(--line);vertical-align:top}
th{color:var(--muted);font-weight:600;font-size:12.5px}
tr:last-child td{border-bottom:0}
.table-wrap{overflow-x:auto}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.step{background:var(--soft);border-radius:12px;padding:14px}
.step b{display:flex;gap:8px;align-items:center;font-size:14.5px}
.step i{font-style:normal;width:22px;height:22px;border-radius:7px;background:var(--navy);color:#fde68a;font-size:12px;display:inline-flex;align-items:center;justify-content:center;font-weight:800;flex:none}
.step p{margin:6px 0 0;font-size:13px;color:var(--muted)}
details.faq{border:1px solid var(--line);border-radius:11px;padding:0 14px;background:var(--card)}
details.faq+details.faq{margin-top:8px}
details.faq summary{cursor:pointer;font-weight:600;padding:12px 0;list-style:none;display:flex;justify-content:space-between;gap:10px}
details.faq summary::-webkit-details-marker{display:none}
details.faq summary:after{content:"+";color:var(--muted);font-weight:400}
details.faq[open] summary:after{content:"–"}
details.faq .a{padding:0 0 12px;color:var(--muted);font-size:14px}
.notice{font-size:13px;color:var(--muted);background:var(--soft);border-radius:11px;padding:12px 14px;margin-top:16px;border:1px solid var(--line)}
.page-head{margin-bottom:18px}
.page-head h1{font-size:clamp(22px,3vw,30px);margin:0 0 6px;line-height:1.35}
.page-head p{margin:0;color:var(--muted);font-size:14.5px}
.crumbs{font-size:13px;color:var(--muted);margin-bottom:12px}
.crumbs a{color:var(--muted)}.crumbs span{opacity:.6;margin:0 5px}
.article{max-width:820px;margin:0 auto}
.article h1{font-size:clamp(23px,3vw,31px);line-height:1.35;margin:0 0 8px}
.article .meta{color:var(--muted);font-size:13px;display:flex;gap:14px;flex-wrap:wrap;margin-bottom:18px}
.article h2{font-size:20px;margin:26px 0 8px;line-height:1.4}
.article h3{font-size:16.5px;margin:18px 0 6px}
.article p,.article li{color:color-mix(in srgb,var(--text) 88%,var(--muted))}
.article ul,.article ol{padding-left:22px}.article li{margin:5px 0}
.article code{font-family:var(--mono);font-size:13px;background:var(--soft);padding:1px 6px;border-radius:6px}
.article pre{background:#101b3f;color:#e0e7ff;padding:14px 16px;border-radius:12px;overflow-x:auto;font-size:13px;line-height:1.6}
.article pre code{background:transparent;padding:0;color:inherit}
.article table{margin:12px 0;display:block;overflow-x:auto}
.article a{text-decoration:underline;text-underline-offset:2px}
.guide-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.guide-card{display:block;background:var(--card);border:1px solid var(--line);border-radius:13px;padding:16px 18px;box-shadow:var(--shadow);color:var(--text)}
.guide-card:hover{text-decoration:none;border-color:var(--brand2)}
.guide-card h2{font-size:16px;margin:8px 0 6px;line-height:1.45}
.guide-card p{margin:0;color:var(--muted);font-size:13.5px}
.guide-card .tag{font-size:11.5px;font-weight:700;color:#b45309;background:color-mix(in srgb,#f59e0b 14%,transparent);padding:1px 8px;border-radius:6px}
@media (prefers-color-scheme:dark){.guide-card .tag{color:var(--brand)}}
.client-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.client-card{display:flex;gap:14px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 18px;box-shadow:var(--shadow);color:var(--text);align-items:flex-start}
.client-card:hover{text-decoration:none;border-color:var(--brand2)}
.client-icon{width:42px;height:42px;border-radius:11px;background:var(--navy);color:#fde68a;font-weight:900;display:inline-flex;align-items:center;justify-content:center;font-size:18px;flex:none}
.client-card h2{margin:0 0 2px;font-size:16px}
.client-card .plat{font-size:12.5px;color:var(--muted)}
.client-card .ver{margin-top:6px;font-size:13px;color:var(--muted)}
.client-card .ver b{color:var(--text);font-family:var(--mono);font-weight:600}
.kv{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:14px 0 0}
.kv div{background:var(--soft);border-radius:11px;padding:10px 12px}
.kv b{display:block;font-size:17px;font-weight:800;font-variant-numeric:tabular-nums}
.kv span{font-size:12px;color:var(--muted)}
.mono{font-family:var(--mono);font-size:12.5px;word-break:break-all}
.asset-name{max-width:260px;word-break:break-all}
footer.site{border-top:1px solid var(--line);padding:26px 0 34px;color:var(--muted);font-size:13.5px;background:var(--card)}
footer .cols{display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap}
footer a{color:var(--muted)}footer .links{display:flex;gap:16px;flex-wrap:wrap}
#toast{position:fixed;left:50%;bottom:28px;transform:translate(-50%,20px);background:#101b3f;color:#fff;padding:9px 16px;border-radius:10px;font-size:14px;opacity:0;pointer-events:none;transition:all .2s ease;z-index:99}
#toast.show{opacity:1;transform:translate(-50%,0)}
.empty{padding:34px 10px;text-align:center;color:var(--muted)}
@media(max-width:760px){
.nav{height:58px;gap:10px}
.nav ul{display:none;position:absolute;left:0;right:0;top:58px;background:var(--card);border-bottom:1px solid var(--line);padding:8px 16px 12px;flex-direction:column}
.nav ul.open{display:flex}.nav ul a{padding:10px 12px}.menu-btn{display:block}
.grid2,.guide-grid,.client-grid,.steps{grid-template-columns:1fr}
.hero{padding:20px 18px}.hero .stats,.kv{grid-template-columns:repeat(2,1fr)}
.card{padding:16px}.bar{grid-template-columns:80px 1fr 40px}
}
`.trim();

const SCRIPT = `(function(){var t=document.getElementById('toast'),h;function tip(m){if(!t)return;t.textContent=m;t.classList.add('show');clearTimeout(h);h=setTimeout(function(){t.classList.remove('show')},1800)}
async function cp(v){try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(v);return true}}catch(e){}try{var ta=document.createElement('textarea');ta.value=v;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();var ok=document.execCommand('copy');document.body.removeChild(ta);return ok}catch(e){return false}}
document.addEventListener('click',async function(e){var b=e.target.closest('[data-copy]');if(b){var v=b.getAttribute('data-copy');var ok=await cp(v);tip(ok?'已复制到剪贴板':'复制失败，请手动复制');return}
var mb=e.target.closest('.menu-btn');if(mb){var ul=document.querySelector('.nav ul');if(ul)ul.classList.toggle('open')}});})();`;

function gaTag(id: string): string {
  const safe = String(id || '').replace(/[^A-Za-z0-9-]/g, '');
  if (!safe) return '';
  return `<link rel="preconnect" href="https://www.googletagmanager.com"><script async src="https://www.googletagmanager.com/gtag/js?id=${safe}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${safe}");</script>`;
}

export interface LayoutOpts {
  title: string; description: string; canonical: string; body: string; siteUrl: string; brand: string;
  active?: string; noindex?: boolean; jsonLd?: object[]; ogType?: string; gaId?: string;
}
export function layout(o: LayoutOpts): string {
  const ld = (o.jsonLd || []).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('');
  const nav = (href: string, label: string, key: string) => `<li><a href="${href}"${o.active === key ? ' class="on" aria-current="page"' : ''}>${label}</a></li>`;
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.description)}">
<meta name="robots" content="${o.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large,max-snippet:-1'}">
<link rel="canonical" href="${esc(o.canonical)}">
<meta property="og:type" content="${esc(o.ogType || 'website')}">
<meta property="og:site_name" content="${esc(o.brand)}">
<meta property="og:locale" content="zh_CN">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.description)}">
<meta property="og:url" content="${esc(o.canonical)}">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#101b3f">
<link rel="alternate" type="application/rss+xml" title="${esc(o.brand)} RSS" href="/rss.xml">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
${gaTag(o.gaId || '')}
<style>${CSS}</style>
${ld}
</head>
<body>
<header class="site"><div class="wrap nav">
<a class="brand" href="/"><span class="logo" aria-hidden="true">V</span>V2rayPort<small>v2rayport.com</small></a>
<button class="menu-btn" type="button" aria-label="打开菜单">☰</button>
<ul>${nav('/', '今日订阅', 'home')}${nav('/clients/', '客户端', 'clients')}${nav('/archive/', '历史归档', 'archive')}${nav('/guides/', '教程', 'guides')}</ul>
</div></header>
<main><div class="wrap">${o.body}</div></main>
<footer class="site"><div class="wrap cols">
<div>© 2026 ${esc(o.brand)} · v2rayport.com<br><span style="opacity:.8">免费节点仅用于学习与测试，请遵守当地法律法规。</span></div>
<div class="links"><a href="/about/">关于我们</a><a href="/privacy/">隐私政策</a><a href="/contact/">联系我们</a><a href="/sitemap.xml">网站地图</a><a href="/rss.xml">RSS</a></div>
</div></footer>
<div id="toast" role="status" aria-live="polite"></div>
<script>${SCRIPT}</script>
</body>
</html>`;
}
export function faqBlock(items: { q: string; a: string }[]): string {
  return items.map((f) => `<details class="faq"><summary>${esc(f.q)}</summary><div class="a">${esc(f.a)}</div></details>`).join('');
}
