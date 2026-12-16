import type { Env, Guide, ClientInfo } from './types';

export function orgLd(env: Env) {
  return { '@context': 'https://schema.org', '@type': 'Organization', name: env.BRAND, url: env.SITE_URL, email: env.CONTACT_EMAIL, description: env.SITE_DESC };
}
export function websiteLd(env: Env) {
  return { '@context': 'https://schema.org', '@type': 'WebSite', name: env.BRAND, alternateName: env.SITE_NAME, url: env.SITE_URL, description: env.SITE_DESC, inLanguage: 'zh-CN', publisher: { '@type': 'Organization', name: env.BRAND, url: env.SITE_URL } };
}
export function breadcrumbLd(items: { name: string; url: string }[]) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })) };
}
export function faqLd(items: { q: string; a: string }[]) {
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
}
export function articleLd(g: Guide, env: Env) {
  const url = `${env.SITE_URL}/guides/${g.slug}/`;
  return {
    '@context': 'https://schema.org', '@type': 'Article', headline: g.h1, description: g.description,
    datePublished: g.published, dateModified: g.modified, inLanguage: 'zh-CN',
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    author: { '@type': 'Organization', name: `${env.BRAND}编辑部`, url: `${env.SITE_URL}/about/` },
    publisher: { '@type': 'Organization', name: env.BRAND, url: env.SITE_URL },
    articleSection: g.tag,
  };
}
export function collectionPageLd(name: string, description: string, url: string, items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name, description, url, inLanguage: 'zh-CN',
    mainEntity: { '@type': 'ItemList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, url: it.url })) },
  };
}
export function softwareLd(c: ClientInfo, env: Env) {
  return {
    '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: c.name, description: c.description,
    url: `${env.SITE_URL}/clients/${c.slug}/`, applicationCategory: 'UtilitiesApplication',
    operatingSystem: c.platform, softwareVersion: c.tag, datePublished: c.published_at, inLanguage: 'zh-CN',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    sameAs: c.html_url,
  };
}
