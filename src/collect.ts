import type { Env, Snapshot, ClientInfo, ClientAsset } from './types';

const TZ_OFFSET_MS = 8 * 60 * 60 * 1000;
const UA = 'Mozilla/5.0 (compatible; V2rayPortBot/1.0; +https://v2rayport.com/about/)';

export function shanghaiDay(ts = Date.now()): string {
  return new Date(ts + TZ_OFFSET_MS).toISOString().slice(0, 10);
}
export function shiftDay(day: string, delta: number): string {
  const d = new Date(day + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

const CN_REGIONS: [string[], string][] = [
  [['香港', '港'], '香港'], [['台湾', '台灣', '台北'], '台湾'], [['日本', '东京', '大阪'], '日本'],
  [['新加坡', '狮城'], '新加坡'],
  [['美国', '美國', '洛杉矶', '硅谷', '圣何塞', '西雅图', '纽约', '芝加哥', '达拉斯', '凤凰城', '亚特兰大', '迈阿密', '拉斯维加斯'], '美国'],
  [['韩国', '韓國', '首尔'], '韩国'], [['英国', '英國', '伦敦'], '英国'], [['德国', '德國', '法兰克福'], '德国'],
  [['荷兰', '荷蘭', '阿姆斯特丹'], '荷兰'], [['法国', '法國', '巴黎'], '法国'], [['加拿大', '多伦多', '温哥华'], '加拿大'],
  [['澳大利亚', '澳洲', '悉尼'], '澳大利亚'], [['俄罗斯', '俄羅斯', '莫斯科'], '俄罗斯'], [['印度'], '印度'],
  [['土耳其'], '土耳其'], [['巴西'], '巴西'], [['阿根廷'], '阿根廷'], [['意大利', '義大利', '米兰'], '意大利'],
  [['西班牙', '马德里'], '西班牙'], [['瑞士', '苏黎世'], '瑞士'], [['瑞典'], '瑞典'], [['芬兰'], '芬兰'],
  [['波兰'], '波兰'], [['乌克兰'], '乌克兰'], [['越南'], '越南'], [['泰国'], '泰国'], [['马来'], '马来西亚'],
  [['菲律宾'], '菲律宾'], [['印尼', '印度尼西亚'], '印度尼西亚'], [['阿联酋', '迪拜'], '阿联酋'], [['中国', '回国'], '中国'],
];
const CODE_REGIONS: Record<string, string> = {
  HK: '香港', TW: '台湾', JP: '日本', SG: '新加坡', US: '美国', USA: '美国', KR: '韩国', UK: '英国', GB: '英国',
  DE: '德国', NL: '荷兰', FR: '法国', CA: '加拿大', AU: '澳大利亚', RU: '俄罗斯', IN: '印度', TR: '土耳其',
  BR: '巴西', AR: '阿根廷', IT: '意大利', ES: '西班牙', CH: '瑞士', SE: '瑞典', FI: '芬兰', PL: '波兰',
  UA: '乌克兰', VN: '越南', TH: '泰国', MY: '马来西亚', PH: '菲律宾', ID: '印度尼西亚', AE: '阿联酋', CN: '中国',
};
export function detectRegion(rawName: string): string {
  const name = (rawName || '').trim();
  if (!name) return '其他';
  for (const [keys, region] of CN_REGIONS) for (const k of keys) if (name.includes(k)) return region;
  const tokens = name.toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);
  for (const t of tokens) if (CODE_REGIONS[t]) return CODE_REGIONS[t];
  return '其他';
}

const PROTO_LABEL: Record<string, string> = {
  ss: 'Shadowsocks', ssr: 'SSR', vmess: 'VMess', vless: 'VLESS', trojan: 'Trojan',
  hysteria: 'Hysteria', hysteria2: 'Hysteria2', hy2: 'Hysteria2', tuic: 'TUIC',
  socks: 'SOCKS5', socks5: 'SOCKS5', http: 'HTTP', https: 'HTTP', wireguard: 'WireGuard', wg: 'WireGuard',
  anytls: 'AnyTLS', snell: 'Snell', juicity: 'Juicity',
};

function decodeBase64(input: string): string | null {
  try {
    const cleaned = input.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
    const pad = cleaned.length % 4 === 0 ? '' : '='.repeat(4 - (cleaned.length % 4));
    const bin = atob(cleaned + pad);
    return new TextDecoder('utf-8').decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  } catch { return null; }
}
function safeDecodeURI(s: string): string { try { return decodeURIComponent(s); } catch { return s; } }
function sortRecord(rec: Record<string, number>): Record<string, number> {
  return Object.fromEntries(Object.entries(rec).sort((a, b) => b[1] - a[1]));
}

export function parseSubscriptionTxt(body: string): { count: number; protocols: Record<string, number>; regions: Record<string, number> } {
  let text = body.trim();
  if (!text.includes('://')) { const d = decodeBase64(text); if (d) text = d; }
  const protocols: Record<string, number> = {}, regions: Record<string, number> = {};
  let count = 0;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || !line.includes('://')) continue;
    const sep = line.indexOf('://');
    const scheme = line.slice(0, sep).toLowerCase();
    let name = '';
    if (scheme === 'vmess') {
      const json = decodeBase64(line.slice(sep + 3).split('#')[0]);
      if (json) { try { const o = JSON.parse(json); name = String(o.ps || o.add || ''); } catch { /* ignore */ } }
    } else { const h = line.indexOf('#'); if (h >= 0) name = safeDecodeURI(line.slice(h + 1)); }
    const proto = PROTO_LABEL[scheme] || scheme.toUpperCase();
    protocols[proto] = (protocols[proto] || 0) + 1;
    const rg = detectRegion(name);
    regions[rg] = (regions[rg] || 0) + 1;
    count++;
  }
  return { count, protocols: sortRecord(protocols), regions: sortRecord(regions) };
}

export function sourceUrls(day: string): { txt: string; yaml: string } {
  const y = day.slice(0, 4), m = day.slice(5, 7), compact = day.replace(/-/g, '');
  return { txt: `https://static.v2rayshare.net/${y}/${m}/${compact}.txt`, yaml: `https://static.v2rayshare.net/${y}/${m}/${compact}.yaml` };
}

async function fetchText(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: '*/*' }, signal: AbortSignal.timeout(15000), cf: { cacheTtl: 300, cacheEverything: true } });
    if (!res.ok) return null;
    const text = await res.text();
    return text && text.trim().length > 20 ? text : null;
  } catch { return null; }
}

async function storeDay(env: Env, day: string): Promise<{ day: string; ok: boolean; nodes?: number }> {
  const urls = sourceUrls(day);
  const [txt, yaml] = await Promise.all([fetchText(urls.txt), fetchText(urls.yaml)]);
  if (!txt && !yaml) return { day, ok: false };
  const parsed = parseSubscriptionTxt(txt || '');
  const nowIso = new Date().toISOString();
  const sources: string[] = [];
  if (txt) sources.push(urls.txt);
  if (yaml) sources.push(urls.yaml);
  await env.DB.prepare(
    `INSERT INTO snapshots (day, fetched_at, node_count, protocol_count, region_count, protocols, regions, sources)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
     ON CONFLICT(day) DO UPDATE SET fetched_at=?2, node_count=?3, protocol_count=?4, region_count=?5, protocols=?6, regions=?7, sources=?8`
  ).bind(day, nowIso, parsed.count, Object.keys(parsed.protocols).length, Object.keys(parsed.regions).length, JSON.stringify(parsed.protocols), JSON.stringify(parsed.regions), JSON.stringify(sources)).run();
  for (const [kind, content] of [['txt', txt], ['yaml', yaml]] as const) {
    if (!content) continue;
    await env.DB.prepare(`INSERT INTO subscriptions (day, kind, content, bytes, updated_at) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(day, kind) DO UPDATE SET content=?3, bytes=?4, updated_at=?5`).bind(day, kind, content, content.length, nowIso).run();
    await env.SUB.put(`sub:${day}:${kind}`, content);
  }
  return { day, ok: true, nodes: parsed.count };
}

export async function collectDays(env: Env, opts: { backfill?: number; days?: string[] } = {}) {
  const today = shanghaiDay();
  const results: { day: string; ok: boolean; nodes?: number }[] = [];
  if (opts.days && opts.days.length) { for (const d of opts.days) results.push(await storeDay(env, d)); }
  else if (opts.backfill && opts.backfill > 0) {
    for (let i = 0; i < opts.backfill; i++) { const r = await storeDay(env, shiftDay(today, -i)); results.push(r); if (!r.ok && i >= 3) break; }
  } else { for (const delta of [0, -1, -2]) results.push(await storeDay(env, shiftDay(today, delta))); }
  return { today, results };
}

/* ------------------------------ Clients ------------------------------ */

export const CLIENT_CATALOG: { slug: string; name: string; repo: string; platform: string; description: string }[] = [
  { slug: 'v2rayn', name: 'V2rayN', repo: '2dust/v2rayN', platform: 'Windows', description: 'Windows 平台最经典的 V2ray / Xray 图形客户端，支持 VMess、VLESS、Trojan、Shadowsocks、Hysteria2 等协议与订阅分组。' },
  { slug: 'v2rayng', name: 'v2rayNG', repo: '2dust/v2rayNG', platform: 'Android', description: 'Android 平台使用最广的 V2ray 客户端，由 2dust 维护，支持订阅链接导入、分应用代理与路由设置。' },
  { slug: 'clash-verge-rev', name: 'Clash Verge Rev', repo: 'clash-verge-rev/clash-verge-rev', platform: 'Windows / macOS / Linux', description: '基于 Tauri 与 Mihomo 内核的现代跨平台代理客户端，支持 Clash YAML 订阅、规则分流与 TUN 模式。' },
  { slug: 'hiddify', name: 'Hiddify', repo: 'hiddify/hiddify-app', platform: 'Windows / macOS / Linux / Android / iOS', description: '基于 sing-box 内核的多平台客户端，支持 VLESS、Reality、Hysteria2、TUIC 等新协议，适合多端统一使用。' },
  { slug: 'sing-box', name: 'sing-box', repo: 'SagerNet/sing-box', platform: '全平台内核', description: '通用代理平台内核，支持众多协议与平台，Hiddify、sing-box 官方客户端等均基于此内核。' },
  { slug: 'mihomo', name: 'Mihomo', repo: 'MetaCubeX/mihomo', platform: '全平台内核', description: 'Clash.Meta 的延续版本，兼容 Clash 配置并新增 VLESS、Hysteria2、TUIC、Reality、GEOSITE 等特性。' },
];

export async function collectClients(env: Env): Promise<{ ok: boolean; fetched: number }> {
  let fetched = 0;
  for (const c of CLIENT_CATALOG) {
    try {
      const res = await fetch(`https://api.github.com/repos/${c.repo}/releases/latest`, {
        headers: { 'User-Agent': UA, Accept: 'application/vnd.github+json' },
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) continue;
      const j: any = await res.json();
      const assets: ClientAsset[] = (j.assets || []).map((a: any) => ({
        name: String(a.name || ''), size: Number(a.size || 0), downloads: Number(a.download_count || 0),
        digest: String(a.digest || ''),
      }));
      const total = assets.reduce((s, a) => s + a.downloads, 0);
      const nowIso = new Date().toISOString();
      await env.DB.prepare(
        `INSERT INTO clients (slug, name, repo, platform, description, tag, published_at, html_url, downloads, assets, fetched_at)
         VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11)
         ON CONFLICT(slug) DO UPDATE SET name=?2, repo=?3, platform=?4, description=?5, tag=?6, published_at=?7, html_url=?8, downloads=?9, assets=?10, fetched_at=?11`
      ).bind(c.slug, c.name, c.repo, c.platform, c.description, String(j.tag_name || ''), String(j.published_at || ''), String(j.html_url || ''), total, JSON.stringify(assets), nowIso).run();
      fetched++;
    } catch { /* ignore single repo failure */ }
  }
  return { ok: fetched > 0, fetched };
}

function mapSnap(row: any): Snapshot {
  return {
    day: row.day, fetched_at: row.fetched_at, node_count: row.node_count, protocol_count: row.protocol_count,
    region_count: row.region_count, protocols: JSON.parse(row.protocols || '{}'), regions: JSON.parse(row.regions || '{}'),
    sources: JSON.parse(row.sources || '[]'),
  };
}
export async function getSnapshot(env: Env, day: string): Promise<Snapshot | null> {
  const row = await env.DB.prepare('SELECT * FROM snapshots WHERE day = ?1').bind(day).first<any>();
  return row ? mapSnap(row) : null;
}
export async function listSnapshots(env: Env, limit = 60, offset = 0): Promise<Snapshot[]> {
  const res = await env.DB.prepare('SELECT * FROM snapshots ORDER BY day DESC LIMIT ?1 OFFSET ?2').bind(limit, offset).all<any>();
  return (res.results || []).map(mapSnap);
}
export async function getSubscription(env: Env, day: string, kind: 'txt' | 'yaml'): Promise<string | null> {
  const kv = await env.SUB.get(`sub:${day}:${kind}`);
  if (kv) return kv;
  const row = await env.DB.prepare('SELECT content FROM subscriptions WHERE day=?1 AND kind=?2').bind(day, kind).first<any>();
  return row ? (row.content as string) : null;
}
export async function listClients(env: Env): Promise<ClientInfo[]> {
  const res = await env.DB.prepare('SELECT * FROM clients').all<any>();
  const order = new Map(CLIENT_CATALOG.map((c, i) => [c.slug, i]));
  return (res.results || []).map((r: any) => ({
    slug: r.slug, name: r.name, repo: r.repo, platform: r.platform, description: r.description, tag: r.tag,
    published_at: r.published_at, html_url: r.html_url, downloads: r.downloads, assets: JSON.parse(r.assets || '[]'), fetched_at: r.fetched_at,
  })).sort((a, b) => (order.get(a.slug) ?? 99) - (order.get(b.slug) ?? 99));
}
export async function getClient(env: Env, slug: string): Promise<ClientInfo | null> {
  const r: any = await env.DB.prepare('SELECT * FROM clients WHERE slug=?1').bind(slug).first();
  if (!r) return null;
  return { slug: r.slug, name: r.name, repo: r.repo, platform: r.platform, description: r.description, tag: r.tag, published_at: r.published_at, html_url: r.html_url, downloads: r.downloads, assets: JSON.parse(r.assets || '[]'), fetched_at: r.fetched_at };
}
export function catalogFor(slug: string) { return CLIENT_CATALOG.find((c) => c.slug === slug) || null; }
