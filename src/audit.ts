import type { Env } from './types';
import { getSnapshot, listSnapshots, getSubscription, listClients, shanghaiDay, shiftDay } from './collect';

export type AuditLevel = 'ok' | 'warn' | 'fail';
export interface AuditCheck { id: string; level: AuditLevel; label: string; detail: string; }
export interface HomeTdk { title: string; description: string; keywords: string[]; }
export interface AuditResult {
  day: string;
  data_day: string;
  checked_at: string;
  status: AuditLevel;
  fresh: boolean;
  metrics: Record<string, number>;
  checks: AuditCheck[];
  tdk: HomeTdk;
  tdk_ok: boolean;
}

interface SnapLite {
  day: string;
  fetched_at: string;
  node_count: number;
  protocol_count: number;
  region_count: number;
  protocols: Record<string, number>;
  regions: Record<string, number>;
  sources: string[];
}

/** Home page TDK is generated from the daily snapshot, so it updates automatically every day. */
export function buildHomeTdk(env: Env, day: string, snap: SnapLite | null): HomeTdk {
  const y = day.slice(0, 4), m = Number(day.slice(5, 7)), d = Number(day.slice(8, 10));
  // 首页 title 保持稳定（核心关键词 + 品牌，不含每日日期）；日期放在 H1 与 description 中，随当天数据更新。
  const title = `V2ray / 小火箭免费节点订阅｜V2rayN / v2rayNG / Shadowrocket 每日更新 - ${env.BRAND}`;
  const description = snap
    ? `${y}年${m}月${d}日 V2ray/小火箭免费节点订阅已更新：共 ${snap.node_count} 个节点，${snap.protocol_count} 种协议、${snap.region_count} 个地区，提供 V2rayN、v2rayNG、Shadowrocket 通用 TXT 订阅与 Clash YAML 订阅，每天更新。`
    : env.SITE_DESC;
  const keywords = ['V2ray节点', '小火箭节点', 'Shadowrocket订阅', 'V2rayN', 'v2rayNG', '免费节点', 'Clash订阅'];
  return { title, description, keywords };
}

async function writeAudit(env: Env, r: AuditResult): Promise<void> {
  const details = JSON.stringify({ data_day: r.data_day, fresh: r.fresh, metrics: r.metrics, checks: r.checks, tdk: r.tdk, tdk_ok: r.tdk_ok });
  await env.DB.prepare(
    `INSERT INTO audits (day, checked_at, status, details) VALUES (?1, ?2, ?3, ?4)
     ON CONFLICT(day) DO UPDATE SET checked_at=?2, status=?3, details=?4`
  ).bind(r.day, r.checked_at, r.status, details).run();
}

/** Daily data audit: freshness, node/protocol/region stats, TXT+YAML files, anomaly, clients, TDK. */
export async function auditLatest(env: Env, opts: { day?: string } = {}): Promise<AuditResult> {
  const targetDay = opts.day && /^\d{4}-\d{2}-\d{2}$/.test(opts.day) ? opts.day : shanghaiDay();
  let snap = await getSnapshot(env, targetDay);
  const fresh = !!snap;
  if (!snap) {
    const latest = await listSnapshots(env, 1);
    if (latest.length) snap = await getSnapshot(env, latest[0].day);
  }
  const dataDay = snap?.day || targetDay;
  const checkedAt = new Date().toISOString();
  const checks: AuditCheck[] = [];
  const add = (id: string, level: AuditLevel, label: string, detail: string) => { checks.push({ id, level, label, detail }); };
  const metrics: Record<string, number> = {};
  const tdk = buildHomeTdk(env, dataDay, snap);
  add('fresh', fresh ? 'ok' : 'fail', '当天数据已更新', fresh ? `${targetDay} 快照已生成` : `${targetDay} 暂无新快照，当前展示 ${dataDay} 的数据`);

  if (!snap) {
    add('snapshot', 'fail', '快照存在', '没有任何历史快照');
    add('tdk_title', 'fail', 'TDK · 标题', `缺少当天数据：${tdk.title}`);
    add('tdk_description', 'fail', 'TDK · 描述', '缺少当天数据，退回站点默认描述');
    add('tdk_keywords', 'warn', 'TDK · 关键词', tdk.keywords.join(' / '));
    const r: AuditResult = { day: targetDay, data_day: dataDay, checked_at: checkedAt, status: 'fail', fresh: false, metrics, checks, tdk, tdk_ok: false };
    await writeAudit(env, r);
    return r;
  }

  const protoCount = Object.keys(snap.protocols || {}).length;
  const regionCount = Object.keys(snap.regions || {}).length;
  metrics.node_count = snap.node_count;
  metrics.protocol_count = protoCount;
  metrics.region_count = regionCount;
  add('snapshot', 'ok', '快照存在', `数据日期 ${snap.day} · 抓取于 ${snap.fetched_at}`);
  add('nodes', snap.node_count > 0 ? 'ok' : 'fail', '节点数量', `${snap.node_count} 个节点`);
  add('protocols', protoCount > 0 ? 'ok' : 'fail', '协议统计', protoCount ? Object.entries(snap.protocols).map(([k, v]) => `${k} ${v}`).join('、') : '协议分布为空');
  add('regions', regionCount > 0 ? 'ok' : 'fail', '地区统计', regionCount ? Object.entries(snap.regions).slice(0, 6).map(([k, v]) => `${k} ${v}`).join('、') : '地区分布为空');
  const psum = Object.values(snap.protocols || {}).reduce((a, b) => a + b, 0);
  const rsum = Object.values(snap.regions || {}).reduce((a, b) => a + b, 0);
  add('consistency', psum === snap.node_count && rsum === snap.node_count ? 'ok' : 'warn', '统计一致性', `协议合计 ${psum} / 地区合计 ${rsum} / 节点总数 ${snap.node_count}`);

  const [txt, yaml] = await Promise.all([getSubscription(env, dataDay, 'txt'), getSubscription(env, dataDay, 'yaml')]);
  const filesOk = !!(txt && txt.length > 20 && yaml && yaml.length > 20 && yaml.includes('proxies:'));
  add('files', filesOk ? 'ok' : 'fail', '订阅文件', `TXT ${txt ? txt.length : 0} 字符 · YAML ${yaml ? yaml.length : 0} 字符`);
  metrics.file_bytes = (txt ? txt.length : 0) + (yaml ? yaml.length : 0);

  const prev = await getSnapshot(env, shiftDay(dataDay, -1));
  const sameSource = !!prev && JSON.stringify(prev.sources || []) === JSON.stringify(snap.sources || []);
  if (prev && !sameSource) {
    add('anomaly', 'ok', '环比波动', '数据源已切换，跳过环比波动判断');
  } else if (prev && prev.node_count > 0) {
    const ratio = snap.node_count / prev.node_count;
    metrics.prev_node_count = prev.node_count;
    const level: AuditLevel = ratio < 0.4 || ratio > 2.5 ? 'warn' : 'ok';
    add('anomaly', level, '环比波动', `较前一日 ${prev.node_count} 个${ratio >= 1 ? '增加' : '减少'} ${Math.abs(Math.round((ratio - 1) * 100))}%`);
  } else {
    add('anomaly', 'ok', '环比波动', '无前一日快照可对比');
  }

  try {
    const clients = await listClients(env);
    metrics.clients_count = clients.length;
    if (!clients.length) {
      add('clients', 'warn', '客户端情报', '暂无客户端版本数据（GitHub Releases 可能限流，下次采集会重试）');
    } else {
      const newest = Math.max(...clients.map((c) => new Date(c.fetched_at || 0).getTime()));
      const ageH = Math.max(0, (Date.now() - newest) / 3600000);
      const missingAssets = clients.filter((c) => !c.tag || !(c.assets || []).length).map((c) => c.name);
      const level: AuditLevel = ageH > 72 || missingAssets.length ? 'warn' : 'ok';
      add('clients', level, '客户端情报', `${clients.length} 个客户端 · 最新抓取 ${Math.round(ageH)} 小时前${missingAssets.length ? ' · 缺少版本信息：' + missingAssets.join('、') : ''}`);
    }
  } catch {
    add('clients', 'warn', '客户端情报', '读取客户端数据失败');
  }

  const dateLabel = `${Number(dataDay.slice(5, 7))}月${Number(dataDay.slice(8, 10))}日`;
  const titleOk = tdk.title.length >= 12 && tdk.title.length <= 75 && !/\d{4}年\d{1,2}月\d{1,2}日/.test(tdk.title) && ['V2ray', '小火箭', 'V2rayN', 'Shadowrocket'].every((k) => tdk.title.includes(k));
  add('tdk_title', titleOk ? 'ok' : 'warn', 'TDK · 标题（稳定）', `${tdk.title}（${tdk.title.length} 字，不含每日日期）`);
  const descOk = tdk.description.length >= 20 && tdk.description.length <= 180 && tdk.description.includes(String(snap.node_count)) && tdk.description.includes(dateLabel);
  add('tdk_description', descOk ? 'ok' : 'warn', 'TDK · 描述', `${tdk.description}（${tdk.description.length} 字）`);
  const allText = `${tdk.title} ${tdk.description}`;
  const missing = ['V2ray', '小火箭', 'V2rayN', 'Shadowrocket'].filter((k) => !allText.includes(k));
  add('tdk_keywords', missing.length ? 'warn' : 'ok', 'TDK · 关键词', missing.length ? `缺少关键词：${missing.join('、')}` : `覆盖关键词：${tdk.keywords.join(' / ')}`);

  const tdkOk = titleOk && descOk && missing.length === 0;
  const status: AuditLevel = checks.some((c) => c.level === 'fail') ? 'fail' : checks.some((c) => c.level === 'warn') ? 'warn' : 'ok';
  const r: AuditResult = { day: targetDay, data_day: dataDay, checked_at: checkedAt, status, fresh, metrics, checks, tdk, tdk_ok: tdkOk };
  await writeAudit(env, r);
  return r;
}
