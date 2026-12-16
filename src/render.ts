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
:root{--bg:#f6f7fb;--card:#ffffff;--text:#0f172a;--muted:#5c6679;--dim:#8b95a7;--line:#e6e9f1;--line2:#d3d9e6;--soft:#f1f4f9;--blue:#2563eb;--blue-dark:#1d4ed8;--blue-soft:#edf3ff;--green:#0f9d6e;--amber:#d97706;--radius:18px;--shadow:0 1px 2px rgba(15,23,42,.04),0 12px 30px -22px rgba(15,23,42,.25);--mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;--sans:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif}
body{margin:0;font-family:var(--sans);background:var(--bg);color:var(--text);line-height:1.72;font-size:16px;-webkit-font-smoothing:antialiased}
a{color:var(--blue);text-decoration:none}
a:hover{text-decoration:underline;text-underline-offset:3px}
img{max-width:100%}
.wrap{max-width:1120px;margin:0 auto;padding:0 22px}
/* header */
header.top{position:sticky;top:0;z-index:50;background:rgba(255,255,255,.9);backdrop-filter:saturate(180%) blur(14px);border-bottom:1px solid var(--line)}
.top-in{display:flex;align-items:center;gap:18px;height:66px}
.brand{display:inline-flex;align-items:center;gap:10px;white-space:nowrap;color:var(--text)}
.brand:hover{text-decoration:none}
.logo{width:32px;height:32px;border-radius:10px;background:var(--blue);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:17px;flex:none}
.brand-name{font-weight:800;font-size:19px;letter-spacing:-.02em;line-height:1}
.brand-name small{display:block;font-weight:500;color:var(--dim);font-size:10.5px;letter-spacing:.02em;margin-top:3px}
.nav{margin-left:auto}
.nav ul{display:flex;gap:4px;list-style:none;margin:0;padding:0}
.nav ul a{display:block;padding:7px 14px;border-radius:999px;color:var(--muted);font-size:14.5px;font-weight:500}
.nav ul a:hover{background:var(--soft);color:var(--text);text-decoration:none}
.nav ul a.on{background:var(--blue-soft);color:var(--blue-dark);font-weight:600}
.menu-btn{display:none;margin-left:auto;background:var(--soft);border:1px solid var(--line);color:var(--text);border-radius:10px;padding:6px 11px;font-size:17px;cursor:pointer}
main{padding:0 0 56px}
/* hero */
.hero{display:grid;grid-template-columns:1.22fr .78fr;gap:44px;align-items:center;padding:34px 0 10px}
.eyebrow{display:inline-flex;align-items:center;gap:8px;background:var(--card);border:1px solid var(--line);border-radius:999px;padding:5px 13px;font-size:12.5px;color:var(--muted);font-weight:500;margin-bottom:18px}
.live-dot{width:7px;height:7px;border-radius:50%;background:#16a34a;box-shadow:0 0 0 3px rgba(22,163,74,.14)}
.hero h1{font-size:clamp(31px,4.4vw,50px);line-height:1.14;letter-spacing:-.035em;font-weight:800;margin:0 0 16px}
.h1-accent{color:var(--blue)}
.hero-sub{margin:0;color:var(--muted);font-size:16px;line-height:1.8;max-width:600px}
.hero-sub strong{color:var(--text)}
.hero-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:22px}
.hero-card{background:var(--blue);background-image:radial-gradient(circle at 100% 0,rgba(255,255,255,.18),transparent 55%);color:#fff;border-radius:24px;padding:22px 24px 20px;box-shadow:0 24px 48px -28px rgba(37,99,235,.65)}
.hc-head{display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:600;opacity:.9}
.hc-date{font-family:var(--mono);font-size:12px;opacity:.8}
.hc-big{font-size:58px;font-weight:800;line-height:1.1;letter-spacing:-.04em;font-variant-numeric:tabular-nums;margin:10px 0 14px}
.hc-big small{font-size:14px;font-weight:500;letter-spacing:0;margin-left:8px;opacity:.85}
.hc-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
.hc-grid div{background:rgba(255,255,255,.14);border-radius:12px;padding:9px 12px;display:flex;justify-content:space-between;align-items:baseline}
.hc-grid span{font-size:12px;opacity:.85}
.hc-grid b{font-size:19px;font-weight:800;font-variant-numeric:tabular-nums}
/* sections */
.sec{margin-top:40px}
.sec-head{margin-bottom:16px}
.sec-head h2{font-size:21px;font-weight:800;letter-spacing:-.02em;margin:0 0 3px;line-height:1.4}
.sec-head p{margin:0;color:var(--muted);font-size:14px}
.sec-head.row{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap}
.more{font-size:14px;font-weight:600;white-space:nowrap}
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:22px;box-shadow:var(--shadow)}
.card h2{font-size:18px;margin:0 0 6px;line-height:1.4}
.card h3{font-size:15px;margin:0 0 14px;color:var(--text)}
.card .lead{color:var(--muted);font-size:14px;margin:0 0 14px}
/* download cards */
.dl-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.dl-card{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:20px 22px;box-shadow:var(--shadow)}
.dl-card.primary{border-color:rgba(37,99,235,.32);box-shadow:0 1px 2px rgba(15,23,42,.04),0 18px 36px -26px rgba(37,99,235,.45)}
.dl-top{display:flex;gap:13px;align-items:center}
.dl-icon{width:46px;height:46px;border-radius:13px;background:var(--blue);color:#fff;font-family:var(--mono);font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;flex:none;letter-spacing:.02em}
.dl-icon.alt{background:#0f172a}
.dl-top h3{margin:0;font-size:16.5px;font-weight:700;line-height:1.35}
.dl-top p{margin:2px 0 0;font-size:12.5px;color:var(--muted)}
.dl-url{display:block;font-family:var(--mono);font-size:12.5px;color:var(--muted);background:var(--soft);border-radius:10px;padding:9px 12px;margin:14px 0;word-break:break-all;line-height:1.55}
.dl-actions{display:flex;gap:8px;flex-wrap:wrap}
.btn{appearance:none;display:inline-block;border:1px solid var(--blue);cursor:pointer;font:inherit;font-weight:600;font-size:13.5px;padding:8px 15px;border-radius:10px;background:var(--blue);color:#fff;white-space:nowrap;line-height:1.5;transition:background .12s ease,transform .06s ease}
.btn:hover{background:var(--blue-dark);border-color:var(--blue-dark);color:#fff;text-decoration:none}
.btn:active{transform:scale(.98)}
.btn.ghost{background:var(--card);color:var(--text);border-color:var(--line2)}
.btn.ghost:hover{border-color:var(--blue);color:var(--blue);background:var(--card)}
.btn.sm{padding:3px 9px;font-size:12px;border-radius:7px}
.hint{font-size:12.5px;color:var(--muted);margin:12px 0 0;line-height:1.8}
.hint code{font-family:var(--mono);font-size:12px;background:var(--soft);border:1px solid var(--line);border-radius:6px;padding:1px 6px}
/* stats */
.grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.bars{display:grid;gap:9px}
.bar{display:grid;grid-template-columns:104px 1fr 42px;gap:10px;align-items:center;font-size:13.5px}
.bar .t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:500}
.bar .track{height:9px;background:var(--soft);border-radius:999px;overflow:hidden}
.bar .fill{height:100%;border-radius:999px;background:var(--blue);min-width:4px}
.bar:nth-child(2) .fill{background:#3b82f6}
.bar:nth-child(3) .fill{background:#60a5fa}
.bar .n{text-align:right;color:var(--muted);font-variant-numeric:tabular-nums;font-size:12.5px}
/* table */
table{width:100%;border-collapse:collapse;font-size:14px}
th,td{padding:10px 12px;text-align:left;border-bottom:1px solid var(--line);vertical-align:top}
th{color:var(--muted);font-weight:600;font-size:12px;letter-spacing:.02em;white-space:nowrap}
tr:last-child td{border-bottom:0}
.table-wrap{overflow-x:auto}
.table-card{padding:6px 10px}
td a{font-weight:500}
/* clients */
.client-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.client-card{display:flex;gap:14px;align-items:flex-start;background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:16px 18px;box-shadow:var(--shadow);color:var(--text);transition:border-color .12s ease,transform .12s ease}
.client-card:hover{text-decoration:none;border-color:rgba(37,99,235,.45);transform:translateY(-1px)}
.client-icon{width:46px;height:46px;border-radius:13px;background:var(--blue);color:#fff;font-weight:800;display:inline-flex;align-items:center;justify-content:center;font-size:19px;flex:none}
.client-card:nth-child(2) .client-icon{background:#4f46e5}
.client-card:nth-child(3) .client-icon{background:#0d9488}
.client-card:nth-child(4) .client-icon{background:#d97706}
.client-card:nth-child(5) .client-icon{background:#7c3aed}
.client-card:nth-child(6) .client-icon{background:#db2777}
.client-icon.big{width:72px;height:72px;border-radius:20px;font-size:30px}
.client-card h2{margin:0 0 2px;font-size:16.5px;font-weight:700;line-height:1.35}
.client-card .plat{font-size:12.5px;color:var(--muted)}
.client-card .ver{margin-top:5px;font-size:13px;color:var(--muted)}
.client-card .ver b{color:var(--blue-dark);font-family:var(--mono);font-weight:600;font-size:12.5px}
/* steps */
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.step{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:18px 20px;box-shadow:var(--shadow)}
.step-n{display:inline-flex;width:28px;height:28px;border-radius:9px;background:var(--blue-soft);color:var(--blue-dark);align-items:center;justify-content:center;font-weight:800;font-size:13.5px;margin-bottom:10px}
.step h3{font-size:15.5px;margin:0 0 5px;font-weight:700}
.step p{margin:0;font-size:13.5px;color:var(--muted);line-height:1.75}
/* faq */
.faq-wrap{display:grid;gap:8px}
details.faq{border:1px solid var(--line);border-radius:14px;padding:0 16px;background:var(--card)}
details.faq summary{cursor:pointer;font-weight:600;padding:13px 0;list-style:none;display:flex;justify-content:space-between;gap:12px;align-items:center;font-size:15px}
details.faq summary::-webkit-details-marker{display:none}
details.faq summary:after{content:"+";color:var(--blue);font-weight:500;font-size:19px;line-height:1}
details.faq[open] summary:after{content:"–"}
details.faq .a{padding:0 0 14px;color:var(--muted);font-size:14px;line-height:1.8}
.notice{font-size:13px;color:var(--muted);background:var(--soft);border-radius:14px;padding:13px 16px;margin-top:22px;line-height:1.8}
.empty{padding:32px 10px;text-align:center;color:var(--muted)}
/* inner pages */
.page-head{margin:32px 0 22px}
.page-head h1{font-size:clamp(25px,3.2vw,36px);letter-spacing:-.03em;margin:8px 0 8px;line-height:1.25;font-weight:800}
.page-head p{margin:0;color:var(--muted);font-size:14.5px;max-width:760px}
.crumbs{font-size:13px;color:var(--dim)}
.crumbs a{color:var(--muted)}
.crumbs span{opacity:.6;margin:0 6px}
.article{max-width:790px;margin:32px auto 0}
.article h1{font-size:clamp(25px,3.2vw,36px);letter-spacing:-.03em;line-height:1.26;margin:10px 0 10px;font-weight:800}
.article .meta{color:var(--muted);font-size:13px;display:flex;gap:14px;flex-wrap:wrap;margin-bottom:22px}
.article h2{font-size:21px;margin:30px 0 8px;line-height:1.4;letter-spacing:-.015em;font-weight:700}
.article h3{font-size:16.5px;margin:20px 0 6px}
.article p,.article li{color:#27324a}
.article ul,.article ol{padding-left:22px}
.article li{margin:5px 0}
.article code{font-family:var(--mono);font-size:13px;background:var(--soft);padding:1px 6px;border-radius:6px}
.article pre{background:#0f172a;color:#dbeafe;padding:15px 17px;border-radius:14px;overflow-x:auto;font-size:13px;line-height:1.65}
.article pre code{background:transparent;padding:0;color:inherit}
.article table{display:block;overflow-x:auto;margin:14px 0}
.article a{text-decoration:underline;text-underline-offset:2px}
.article .btn{text-decoration:none}
.article .card{margin-top:24px}
.article details.faq{margin:6px 0}
.guide-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.guide-card{display:block;background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:18px 20px;box-shadow:var(--shadow);color:var(--text);transition:border-color .12s ease,transform .12s ease}
.guide-card:hover{text-decoration:none;border-color:rgba(37,99,235,.45);transform:translateY(-1px)}
.guide-card .tag{display:inline-block;font-size:11.5px;font-weight:600;color:var(--blue-dark);background:var(--blue-soft);padding:2px 9px;border-radius:999px}
.guide-card h2{font-size:16.5px;font-weight:700;margin:10px 0 6px;line-height:1.45;letter-spacing:-.01em}
.guide-card p{margin:0;color:var(--muted);font-size:13.5px;line-height:1.7}
.month-row{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:14px 0;border-bottom:1px solid var(--line)}
.month-row:last-child{border-bottom:0}
.month-row .m{font-weight:700;font-size:16px;color:var(--text)}
.month-row .d{color:var(--muted);font-size:13px}
.tags{display:flex;gap:6px;flex-wrap:wrap}
.chip{display:inline-block;font-size:12px;background:var(--soft);border-radius:6px;padding:1px 8px;color:var(--muted)}
.asset-name{max-width:260px;word-break:break-all}
.mono{font-family:var(--mono);font-size:12.5px;word-break:break-all}
/* product (client detail) */
.product{max-width:960px;margin:28px auto 0}
.product-head{display:flex;gap:20px;align-items:flex-start;margin:14px 0 20px}
.product-info h1{font-size:clamp(25px,3.2vw,35px);letter-spacing:-.03em;line-height:1.22;margin:0 0 8px;font-weight:800}
.product-desc{margin:0 0 10px;color:var(--muted);font-size:15px;max-width:700px}
.product-meta{display:flex;gap:10px;flex-wrap:wrap;align-items:center;font-size:13px;color:var(--muted)}
.product-meta .pill{font-size:11.5px;font-weight:700;background:var(--blue-soft);color:var(--blue-dark);padding:1px 9px;border-radius:999px;font-family:var(--mono)}
.kv{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.kv div{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px;box-shadow:var(--shadow)}
.kv b{display:block;font-size:19px;font-weight:800;line-height:1.3;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.kv span{font-size:12px;color:var(--muted)}
.product .hint{margin:12px 0 0}
.product-card{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:20px 22px;box-shadow:var(--shadow);margin-top:18px}
.product-card h2{font-size:18px;margin:0 0 6px;font-weight:700}
.product-card .lead{color:var(--muted);font-size:14px;margin:0 0 14px}
.product-card .table-wrap{margin-top:6px}
.product-card code{font-family:var(--mono);font-size:12.5px;background:var(--soft);padding:1px 5px;border-radius:5px}
/* footer */
footer.foot{margin-top:24px;background:var(--card);border-top:1px solid var(--line);padding:26px 0 24px;color:var(--muted);font-size:13px}
.foot-in{display:flex;justify-content:space-between;gap:24px;flex-wrap:wrap;padding-bottom:18px}
.foot-brand{display:flex;gap:10px;align-items:center;max-width:520px}
.foot-brand .logo{width:28px;height:28px;border-radius:9px;font-size:15px}
.foot-brand b{display:block;color:var(--text);font-size:14.5px}
.foot-brand span{font-size:12.5px;color:var(--muted);line-height:1.7}
.foot-links{display:flex;gap:18px;flex-wrap:wrap;align-items:center}
.foot-links a{color:var(--muted)}
.foot-copy{border-top:1px solid var(--line);padding-top:14px;font-size:12px;color:var(--dim)}
#toast{position:fixed;left:50%;bottom:28px;transform:translate(-50%,20px);background:#0f172a;color:#fff;padding:9px 16px;border-radius:10px;font-size:14px;opacity:0;pointer-events:none;transition:all .2s ease;z-index:99}
#toast.show{opacity:1;transform:translate(-50%,0)}
@media(max-width:920px){
.hero{grid-template-columns:1fr;gap:24px;padding-top:24px}
.hero-card{max-width:460px}
}
@media(max-width:760px){
.top-in{height:58px;gap:10px}
.nav{margin-left:0;position:relative}
.nav ul{display:none;position:absolute;right:-6px;top:34px;background:var(--card);border:1px solid var(--line);border-radius:14px;box-shadow:var(--shadow);padding:6px;flex-direction:column;min-width:150px;z-index:60}
.nav ul.open{display:flex}
.menu-btn{display:block;margin-left:auto}
.nav{margin-left:auto}
.grid2,.dl-grid,.client-grid,.steps{grid-template-columns:1fr}
.hero h1{letter-spacing:-.025em}
.sec{margin-top:32px}
.product-head{flex-direction:column;gap:14px}
.kv{grid-template-columns:repeat(2,1fr)}
.article{margin-top:24px}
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
<meta name="twitter:title" content="${esc(o.title)}">
<meta name="twitter:description" content="${esc(o.description)}">
<meta name="theme-color" content="#2563eb">
<link rel="alternate" type="application/rss+xml" title="${esc(o.brand)} RSS" href="/rss.xml">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
${gaTag(o.gaId || '')}
<style>${CSS}</style>
${ld}
</head>
<body>
<header class="top"><div class="wrap top-in">
<a class="brand" href="/"><span class="logo" aria-hidden="true">V</span><span class="brand-name">V2rayPort<small>v2rayport.com</small></span></a>
<button class="menu-btn" type="button" aria-label="打开菜单">☰</button>
<nav class="nav" aria-label="主导航"><ul>${nav('/', '今日订阅', 'home')}${nav('/clients/', '客户端', 'clients')}${nav('/archive/', '历史归档', 'archive')}${nav('/guides/', '教程', 'guides')}</ul></nav>
</div></header>
<main><div class="wrap">${o.body}</div></main>
<footer class="foot">
  <div class="wrap foot-in">
    <div class="foot-brand"><span class="logo" aria-hidden="true">V</span><div><b>V2rayPort</b><span>每天更新的 V2ray / 小火箭免费节点订阅，以及客户端版本、下载量与校验值情报。</span></div></div>
    <div class="foot-links"><a href="/about/">关于我们</a><a href="/privacy/">隐私政策</a><a href="/contact/">联系我们</a><a href="/sitemap.xml">网站地图</a><a href="/rss.xml">RSS</a></div>
  </div>
  <div class="wrap foot-copy">© 2026 V2rayPort · v2rayport.com · 免费节点仅用于学习与测试，请遵守当地法律法规。</div>
</footer>
<div id="toast" role="status" aria-live="polite"></div>
<script>${SCRIPT}</script>
</body>
</html>`;
}
export function faqBlock(items: { q: string; a: string }[]): string {
  return items.map((f) => `<details class="faq"><summary>${esc(f.q)}</summary><div class="a">${esc(f.a)}</div></details>`).join('');
}
