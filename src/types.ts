export interface Env {
  DB: D1Database;
  SUB: KVNamespace;
  SITE_URL: string;
  BRAND: string;
  SITE_NAME: string;
  SITE_DESC: string;
  CONTACT_EMAIL: string;
  GA_ID?: string;
  GA_PROPERTY_ID?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  GOOGLE_REFRESH_TOKEN?: string;
  ADMIN_TOKEN?: string;
}

export interface Snapshot {
  day: string;
  fetched_at: string;
  node_count: number;
  protocol_count: number;
  region_count: number;
  protocols: Record<string, number>;
  regions: Record<string, number>;
  sources: string[];
}

export interface Guide {
  slug: string;
  title: string;
  description: string;
  h1: string;
  published: string;
  modified: string;
  readingMinutes: number;
  tag: string;
  html: string;
  faq?: { q: string; a: string }[];
}

export interface ClientAsset {
  name: string;
  size: number;
  downloads: number;
  digest: string;
}

export interface ClientInfo {
  slug: string;
  name: string;
  repo: string;
  platform: string;
  description: string;
  tag: string;
  published_at: string;
  html_url: string;
  downloads: number;
  assets: ClientAsset[];
  fetched_at: string;
}
