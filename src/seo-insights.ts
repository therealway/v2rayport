import type { Env } from './types';
import { shanghaiDay, shiftDay } from './collect';
import { GUIDES } from './content';

export type SeoActionLevel = 'ok' | 'info' | 'warn' | 'opportunity';
export interface SeoAction {
  type: string;
  level: SeoActionLevel;
  target?: string;
  message: string;
  auto?: boolean;
}

export interface GaSummary {
  ok: true;
  property_id: string;
  range: { start: string; end: string };
  prev_range: { start: string; end: string };
  users: number;
  sessions: number;
  views: number;
  prev_users: number;
  prev_sessions: number;
  prev_views: number;
  top_pages: { path: string; views: number; users: number }[];
  channels: { name: string; sessions: number }[];
}
export interface GscSummary {
  ok: true;
  site: string;
  range: { start: string; end: string };
  prev_range: { start: string; end: string };
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
  prev_clicks: number;
  prev_impressions: number;
  prev_ctr: number;
  prev_position: number;
  top_queries: { query: string; clicks: number; impressions: number; ctr: number; position: number }[];
  top_pages: { path: string; clicks: number; impressions: number; ctr: number; position: number }[];
  page_queries: { path: string; query: string; clicks: number; impressions: number; position: number }[];
}
export interface SeoReviewResult {
  day: string;
  checked_at: string;
  status: 'ok' | 'warn' | 'fail';
  error?: string;
  ga: GaSummary | { ok: false; error: string };
  gsc: GscSummary | { ok: false; error: string };
  actions: SeoAction[];
  auto_applied: number;
}

const TOKEN_KEY = 'seo:gtoken';

async function accessToken(env: Env): Promise<string> {
  const cached = await env.SUB.get(TOKEN_KEY);
  if (cached) return cached;
  const cid = env.GOOGLE_CLIENT_ID, csec = env.GOOGLE_CLIENT_SECRET, rt = env.GOOGLE_REFRESH_TOKEN;
  if (!cid || !csec || !rt) throw new Error('未配置 Google OAuth 凭证');
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: cid, client_secret: csec, refresh_token: rt, grant_type: 'refresh_token' }),
    signal: AbortSignal.timeout(15000),
  });
  const j: any = await res.json().catch(() => null);
  if (!res.ok || !j?.access_token) {
    const code = j?.error || res.status;
    throw new Error(code === 'invalid_grant' ? 'Google OAuth 刷新令牌已失效，请重新授权' : `OAuth 刷新失败（${code}）`);
  }
  const ttl = Math.max(300, Math.min(3000, Number(j.expires_in || 3600) - 300));
  await env.SUB.put(TOKEN_KEY, j.access_token, { expirationTtl: ttl });
  return j.access_token;
}

async function apiJson(url: string, token: string, body?: any): Promise<any> {
  const res = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + token, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20000),
  });
  let j: any = null;
  try { j = await res.json(); } catch { /* ignore */ }
  if (!res.ok) throw new Error(String(j?.error?.message || `HTTP ${res.status}`).slice(0, 240));
  return j;
}

function toPath(u: string): string {
  try { return new URL(u).pathname; } catch { return u; }
}

async function fetchGa(env: Env, token: string, today: string): Promise<GaSummary> {
  const pid = String(env.GA_PROPERTY_ID || '').replace(/^properties\//, '');
  if (!pid) throw new Error('未配置 GA_PROPERTY_ID');
  const start = shiftDay(today, -7), end = shiftDay(today, -1);
  const prevStart = shiftDay(today, -14), prevEnd = shiftDay(today, -8);
  const url = `https://analyticsdata.googleapis.com/v1beta/properties/${pid}:runReport`;
  const dr = (s: string, e: string) => ({ dateRanges: [{ startDate: s, endDate: e }] });
  const [cur, prev, pages, channels] = await Promise.all([
    apiJson(url, token, { ...dr(start, end), metrics: [{ name: 'activeUsers' }, { name: 'sessions' }, { name: 'screenPageViews' }] }),
    apiJson(url, token, { ...dr(prevStart, prevEnd), metrics: [{ name: 'activeUsers' }, { name: 'sessions' }, { name: 'screenPageViews' }] }),
    apiJson(url, token, { ...dr(start, end), dimensions: [{ name: 'pagePath' }], metrics: [{ name: 'screenPageViews' }, { name: 'activeUsers' }], limit: 12, orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }] }),
    apiJson(url, token, { ...dr(start, end), dimensions: [{ name: 'sessionDefaultChannelGroup' }], metrics: [{ name: 'sessions' }], limit: 8, orderBys: [{ metric: { metricName: 'sessions' }, desc: true }] }),
  ]);
  const num = (r: any, i: number) => Number(r?.rows?.[0]?.metricValues?.[i]?.value || 0);
  return {
    ok: true, property_id: pid, range: { start, end }, prev_range: { start: prevStart, end: prevEnd },
    users: num(cur, 0), sessions: num(cur, 1), views: num(cur, 2),
    prev_users: num(prev, 0), prev_sessions: num(prev, 1), prev_views: num(prev, 2),
    top_pages: ((pages.rows || []) as any[]).map((r) => ({ path: String(r.dimensionValues?.[0]?.value || '/'), views: Number(r.metricValues?.[0]?.value || 0), users: Number(r.metricValues?.[1]?.value || 0) })),
    channels: ((channels.rows || []) as any[]).map((r) => ({ name: String(r.dimensionValues?.[0]?.value || ''), sessions: Number(r.metricValues?.[0]?.value || 0) })),
  };
}

async function fetchGsc(env: Env, token: string, today: string): Promise<GscSummary> {
  const host = new URL(env.SITE_URL).hostname;
  const site = `sc-domain:${host}`;
  const start = shiftDay(today, -9), end = shiftDay(today, -3);
  const prevStart = shiftDay(today, -16), prevEnd = shiftDay(today, -10);
  const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`;
  const q = (body: any) => apiJson(url, token, body);
  const [curRes, prevRes, qRes, pRes, pqRes] = await Promise.all([
    q({ startDate: start, endDate: end }),
    q({ startDate: prevStart, endDate: prevEnd }),
    q({ startDate: start, endDate: end, dimensions: ['query'], rowLimit: 20 }),
    q({ startDate: start, endDate: end, dimensions: ['page'], rowLimit: 20 }),
    q({ startDate: start, endDate: end, dimensions: ['page', 'query'], rowLimit: 100 }),
  ]);
  const curRows = curRes?.rows || [], prevRows = prevRes?.rows || [], qRows = qRes?.rows || [], pRows = pRes?.rows || [], pqRows = pqRes?.rows || [];
  const tot = (rows: any) => { const r = rows[0] || {}; return { clicks: Number(r.clicks || 0), impressions: Number(r.impressions || 0), ctr: Number(r.ctr || 0), position: Number(r.position || 0) }; };
  const cur = tot(curRows), prev = tot(prevRows);
  return {
    ok: true, site, range: { start, end }, prev_range: { start: prevStart, end: prevEnd },
    ...cur, prev_clicks: prev.clicks, prev_impressions: prev.impressions, prev_ctr: prev.ctr, prev_position: prev.position,
    top_queries: ((qRows || []) as any[]).map((r) => ({ query: String(r.keys?.[0] || ''), clicks: Number(r.clicks || 0), impressions: Number(r.impressions || 0), ctr: Number(r.ctr || 0), position: Number(r.position || 0) })),
    top_pages: ((pRows || []) as any[]).map((r) => ({ path: toPath(String(r.keys?.[0] || '')), clicks: Number(r.clicks || 0), impressions: Number(r.impressions || 0), ctr: Number(r.ctr || 0), position: Number(r.position || 0) })),
    page_queries: ((pqRows || []) as any[]).map((r) => ({ path: toPath(String(r.keys?.[0] || '')), query: String(r.keys?.[1] || ''), clicks: Number(r.clicks || 0), impressions: Number(r.impressions || 0), position: Number(r.position || 0) })),
  };
}

function pctChange(cur: number, prev: number): number | null {
  if (!prev) return null;
  return Math.round(((cur - prev) / prev) * 100);
}

function buildCatalog(): Record<string, { title: string; description: string }> {
  const c: Record<string, { title: string; description: string }> = {};
  for (const g of GUIDES) c[`/guides/${g.slug}/`] = { title: g.title, description: g.description };
  return c;
}

function buildActions(ga: GaSummary | null, gsc: GscSummary | null): SeoAction[] {
  const acts: SeoAction[] = [];
  if (gsc) {
    const c = pctChange(gsc.clicks, gsc.prev_clicks);
    if (gsc.prev_clicks >= 5 && gsc.clicks < gsc.prev_clicks * 0.7) {
      acts.push({ type: 'gsc_drop', level: 'warn', message: `GSC 点击环比下降 ${Math.abs(c ?? 0)}%（${gsc.prev_clicks} → ${gsc.clicks}），建议检查排名下滑页面与收录状态` });
    } else if (gsc.prev_clicks >= 5 && gsc.clicks >= gsc.prev_clicks * 1.5) {
      acts.push({ type: 'gsc_grow', level: 'info', message: `GSC 点击环比增长 ${c}%（${gsc.prev_clicks} → ${gsc.clicks}）` });
    }
    const striking = gsc.top_queries.filter((q) => q.impressions >= 10 && q.position > 3 && q.position <= 15).sort((a, b) => b.impressions - a.impressions).slice(0, 3);
    for (const q of striking) {
      acts.push({ type: 'ranking', level: 'opportunity', target: q.query, message: `查询「${q.query}」平均排名第 ${q.position.toFixed(1)}、展示 ${q.impressions} 次、点击 ${q.clicks} 次，接近首页前 3，建议补充对应内容与内链` });
    }
    const wins = gsc.top_pages.filter((p) => p.impressions >= 30 && p.ctr >= 0.05).sort((a, b) => b.clicks - a.clicks).slice(0, 2);
    for (const p of wins) {
      acts.push({ type: 'ctr_win', level: 'info', target: p.path, message: `页面 ${p.path} CTR ${(p.ctr * 100).toFixed(1)}%（展示 ${p.impressions}、点击 ${p.clicks}），表现较好，已提升内链优先级` });
    }
  }
  if (ga) {
    const u = pctChange(ga.users, ga.prev_users);
    if (ga.prev_users >= 10 && ga.users < ga.prev_users * 0.7) {
      acts.push({ type: 'ga_drop', level: 'warn', message: `GA 活跃用户环比下降 ${Math.abs(u ?? 0)}%（${ga.prev_users} → ${ga.users}），建议结合渠道数据检查来源变化` });
    }
  }
  return acts;
}

async function applyOptimizations(env: Env, ga: GaSummary | null, gsc: GscSummary | null, catalog: Record<string, { title: string; description: string }>): Promise<SeoAction[]> {
  const actions: SeoAction[] = [];
  if (!gsc) return actions;
  const pqs = new Map<string, { query: string; impressions: number }[]>();
  for (const row of gsc.page_queries || []) {
    if (!catalog[row.path]) continue;
    if (!row.query || row.query.length < 2 || row.query.length > 24) continue;
    const arr = pqs.get(row.path) || [];
    arr.push({ query: row.query, impressions: row.impressions });
    pqs.set(row.path, arr);
  }
  for (const p of gsc.top_pages) {
    const base = catalog[p.path];
    if (!base) continue;
    const key = 'seo:desc:' + p.path;
    let existing: any = null;
    try { const raw = await env.SUB.get(key); if (raw) existing = JSON.parse(raw); } catch { /* ignore */ }
    if (existing && p.impressions >= 50 && p.ctr >= 0.04) {
      await env.SUB.delete(key);
      actions.push({ type: 'description', level: 'info', auto: true, target: p.path, message: `页面 ${p.path} CTR 已回升至 ${(p.ctr * 100).toFixed(1)}%（展示 ${p.impressions}），恢复默认描述` });
      continue;
    }
    if (p.impressions < 20 || p.ctr >= 0.025 || p.position <= 0 || p.position > 20) continue;
    const best = (pqs.get(p.path) || []).filter((q) => !base.description.includes(q.query)).sort((a, b) => b.impressions - a.impressions)[0];
    if (!best) continue;
    if (existing && existing.query === best.query && Date.now() - new Date(existing.applied_at).getTime() < 14 * 86400000) continue;
    const desc = (`【${best.query}】` + base.description).slice(0, 160);
    await env.SUB.put(key, JSON.stringify({ description: desc, query: best.query, impressions: p.impressions, ctr: p.ctr, position: p.position, applied_at: new Date().toISOString() }));
    actions.push({ type: 'description', level: 'opportunity', auto: true, target: p.path, message: `低 CTR 页面 ${p.path}（展示 ${p.impressions}、点击 ${p.clicks}、CTR ${(p.ctr * 100).toFixed(2)}%、均位 ${p.position.toFixed(1)}）自动优化描述，前置查询词「${best.query}」` });
  }
  const scores = new Map<string, number>();
  for (const p of gsc.top_pages) {
    if (!catalog[p.path]) continue;
    scores.set(p.path, (scores.get(p.path) || 0) + p.clicks * 3 + p.impressions * 0.05 + (p.position > 0 && p.position <= 10 ? 2 : 0));
  }
  if (ga) {
    for (const p of ga.top_pages) {
      if (!catalog[p.path]) continue;
      scores.set(p.path, (scores.get(p.path) || 0) + p.views * 0.6 + p.users * 0.4);
    }
  }
  if (scores.size) {
    const hot = [...scores.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([path]) => path);
    let prevPaths: string[] = [];
    try { const raw = await env.SUB.get('seo:hot'); if (raw) prevPaths = JSON.parse(raw).paths || []; } catch { /* ignore */ }
    if (JSON.stringify(prevPaths) !== JSON.stringify(hot)) {
      await env.SUB.put('seo:hot', JSON.stringify({ updated_at: new Date().toISOString(), paths: hot }));
      actions.push({ type: 'hot_pages', level: 'info', auto: true, message: `已按 GA/GSC 数据更新热门内容排序：${hot.join('、')}` });
    }
  }
  return actions;
}

async function writeSeoDaily(env: Env, r: SeoReviewResult): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO seo_daily (day, checked_at, status, error, ga, gsc, actions) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
     ON CONFLICT(day) DO UPDATE SET checked_at=?2, status=?3, error=?4, ga=?5, gsc=?6, actions=?7`
  ).bind(r.day, r.checked_at, r.status, r.error || '', JSON.stringify(r.ga || {}), JSON.stringify(r.gsc || {}), JSON.stringify(r.actions || [])).run();
}

export async function runSeoReview(env: Env, opts: { day?: string } = {}): Promise<SeoReviewResult> {
  const day = opts.day && /^\d{4}-\d{2}-\d{2}$/.test(opts.day) ? opts.day : shanghaiDay();
  const checkedAt = new Date().toISOString();
  const catalog = buildCatalog();
  let ga: GaSummary | { ok: false; error: string } = { ok: false, error: '' };
  let gsc: GscSummary | { ok: false; error: string } = { ok: false, error: '' };
  let actions: SeoAction[] = [];
  let status: 'ok' | 'warn' | 'fail' = 'ok';
  let error = '';
  try {
    const token = await accessToken(env);
    const [gaR, gscR] = await Promise.allSettled([fetchGa(env, token, day), fetchGsc(env, token, day)]);
    if (gaR.status === 'fulfilled') ga = gaR.value; else ga = { ok: false, error: String((gaR.reason as any)?.message || gaR.reason) };
    if (gscR.status === 'fulfilled') gsc = gscR.value; else gsc = { ok: false, error: String((gscR.reason as any)?.message || gscR.reason) };
    if (!ga.ok || !gsc.ok) {
      status = 'warn';
      error = [!ga.ok ? 'GA: ' + ga.error : '', !gsc.ok ? 'GSC: ' + gsc.error : ''].filter(Boolean).join('；');
    }
    if (ga.ok || gsc.ok) {
      actions = [...buildActions(ga.ok ? ga : null, gsc.ok ? gsc : null), ...(await applyOptimizations(env, ga.ok ? ga : null, gsc.ok ? gsc : null, catalog))];
    }
    if (!ga.ok && !gsc.ok) actions.push({ type: 'api', level: 'warn', message: 'GA/GSC 数据获取失败：' + error });
  } catch (e: any) {
    status = 'warn';
    error = String(e?.message || e);
    ga = { ok: false, error };
    gsc = { ok: false, error };
    actions = [{ type: 'api', level: 'warn', message: 'GA/GSC 尚未就绪：' + error }];
  }
  const result: SeoReviewResult = { day, checked_at: checkedAt, status, error: error || undefined, ga, gsc, actions, auto_applied: actions.filter((a) => a.auto).length };
  try { await writeSeoDaily(env, result); } catch { /* table may not exist yet */ }
  return result;
}

export async function getDescriptionOverride(env: Env, path: string): Promise<string | null> {
  try {
    const raw = await env.SUB.get('seo:desc:' + path);
    if (!raw) return null;
    const j = JSON.parse(raw);
    return typeof j.description === 'string' ? j.description : null;
  } catch { return null; }
}

export async function getHotPaths(env: Env): Promise<string[]> {
  try {
    const raw = await env.SUB.get('seo:hot');
    if (!raw) return [];
    const j = JSON.parse(raw);
    return Array.isArray(j.paths) ? j.paths.filter((x: unknown) => typeof x === 'string') : [];
  } catch { return []; }
}

export function rankByHot<T>(items: T[], hot: string[], pathOf: (item: T) => string): T[] {
  if (!hot.length) return items;
  const idx = new Map(hot.map((p, i) => [p, i]));
  return items.map((x, i) => ({ x, i })).sort((a, b) => {
    const ai = idx.get(pathOf(a.x)), bi = idx.get(pathOf(b.x));
    if (ai !== undefined && bi !== undefined) return ai - bi;
    if (ai !== undefined) return -1;
    if (bi !== undefined) return 1;
    return a.i - b.i;
  }).map((o) => o.x);
}
