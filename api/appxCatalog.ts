import fs from 'fs';
import path from 'path';

export interface AppxCatalogEntry {
  id: number;
  slug: string;
  name: string;
  apiDomain: string;
  apiBase: string;
  siteOrigin: string;
  hostType: 'classx' | 'appx' | 'akamai' | 'teachx' | 'other';
  featured: boolean;
}

const CATALOG_FILENAME = 'appx_all_app_names_api_urls__1__bf1d57e9.txt';

const POPULAR_HOSTS = new Set<string>([
  'gyanbinduapi.appx.co.in',
  'dishaonlineclassesapi.classx.co.in',
  'ankushmathematicsapi.appx.co.in',
  'aashapi.appx.co.in',
  'rozgarapinew.teachx.in',
  'exampurappapi.classx.co.in',
  'targetwithankitapi.classx.co.in',
  'winnersinstituteapi.classx.co.in',
  'sciencemagnetapi.classx.co.in',
  'parmaracademyapi.classx.co.in',
  'mdclassesapi.classx.co.in',
  'utkarshclassesapi.classx.co.in',
  'gaganpratapmathsapi.classx.co.in',
  'mathsmastivipinsirapi.classx.co.in',
  'teachingparikshaapi.classx.co.in',
  'rgvikramjeetapi.classx.co.in',
  'adhyayanmantraapi.appx.co.in',
  'theofficersacademyapi.appx.co.in',
  'armathsapi.akamai.net.in',
  'sachinacademyapi.classx.co.in',
  'kalamacademyapi.classx.co.in',
  'sanskritganganewapi.classx.co.in',
  'crazygktrickapi.akamai.net.in',
  'sscmakerexampreparationapi.classx.co.in',
]);

const VALID_HOST_RE = /^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i;

function isSafeCatalogHost(host: string): boolean {
  const clean = host.trim().toLowerCase();
  if (!clean || !VALID_HOST_RE.test(clean)) return false;
  if (
    clean === 'localhost' ||
    clean.startsWith('127.') ||
    clean.startsWith('10.') ||
    clean.startsWith('192.168.') ||
    clean.startsWith('169.254.') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(clean) ||
    clean.includes(':')
  ) {
    return false;
  }
  return true;
}

function detectHostType(host: string): AppxCatalogEntry['hostType'] {
  const lower = host.toLowerCase();
  if (lower.endsWith('.classx.co.in')) return 'classx';
  if (lower.endsWith('.appx.co.in')) return 'appx';
  if (lower.endsWith('.akamai.net.in')) return 'akamai';
  if (lower.endsWith('.teachx.in')) return 'teachx';
  return 'other';
}

function deriveSiteOrigin(apiDomain: string): string {
  const lower = apiDomain.toLowerCase();
  if (lower === 'gyanbinduapi.appx.co.in') return 'https://gyanbindu.classx.co.in';
  if (lower === 'dishaonlineclassesapi.classx.co.in') return 'https://dishaonlineclasses.classx.co.in';
  if (lower.endsWith('api.classx.co.in')) {
    const sub = lower.replace(/api\.classx\.co\.in$/, '');
    return sub ? `https://${sub}.classx.co.in` : `https://${lower}`;
  }
  if (lower.endsWith('api.appx.co.in')) {
    const sub = lower.replace(/api\.appx\.co\.in$/, '');
    return sub ? `https://${sub}.classx.co.in` : `https://${lower}`;
  }
  if (lower.endsWith('api.akamai.net.in')) {
    const sub = lower.replace(/api\.akamai\.net\.in$/, '');
    return sub ? `https://${sub}.classx.co.in` : `https://${lower}`;
  }
  if (lower.endsWith('api.teachx.in')) {
    const sub = lower.replace(/api\.teachx\.in$/, '');
    return sub ? `https://${sub}.teachx.in` : `https://${lower}`;
  }
  return `https://${lower}`;
}

function makeSlug(name: string, apiDomain: string): string {
  const base = `${name}-${apiDomain.split('.')[0]}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
  return base || apiDomain.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

function findCatalogFilePath(): string | null {
  const candidates = [
    path.join(process.cwd(), 'public', 'assets', 'aistudio', CATALOG_FILENAME),
    path.join(process.cwd(), 'dist', 'assets', 'aistudio', CATALOG_FILENAME),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

let cachedList: AppxCatalogEntry[] | null = null;
const byHost = new Map<string, AppxCatalogEntry>();
const bySlug = new Map<string, AppxCatalogEntry>();
let statsCache = { total: 0, classx: 0, appx: 0, akamai: 0, teachx: 0, other: 0 };

function loadCatalog(): AppxCatalogEntry[] {
  if (cachedList) return cachedList;
  const list: AppxCatalogEntry[] = [];
  const filePath = findCatalogFilePath();
  if (filePath) {
    const raw = fs.readFileSync(filePath, 'utf8');
    const lines = raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !/^total apps:/i.test(l));

    const seenHosts = new Set<string>();
    const usedSlugs = new Set<string>();

    for (let i = 0; i < lines.length - 1; i++) {
      const name = lines[i];
      const maybeHost = lines[i + 1].replace(/^https?:\/\//i, '').replace(/\/.*$/, '').trim().toLowerCase();
      if (!isSafeCatalogHost(maybeHost) || !maybeHost.includes('.')) {
        continue;
      }
      // Consume the paired host line
      i++;
      if (seenHosts.has(maybeHost)) continue;
      seenHosts.add(maybeHost);

      let slug = makeSlug(name, maybeHost);
      if (usedSlugs.has(slug)) {
        slug = `${slug}-${list.length + 1}`;
      }
      usedSlugs.add(slug);

      const hostType = detectHostType(maybeHost);
      const entry: AppxCatalogEntry = {
        id: list.length + 1,
        slug,
        name: name.trim(),
        apiDomain: maybeHost,
        apiBase: `https://${maybeHost}`,
        siteOrigin: deriveSiteOrigin(maybeHost),
        hostType,
        featured: POPULAR_HOSTS.has(maybeHost),
      };
      list.push(entry);
      byHost.set(maybeHost, entry);
      bySlug.set(slug, entry);
      statsCache[hostType] = (statsCache[hostType] || 0) + 1;
    }
  }

  // Ensure Gyan Bindu default entry always exists even if catalog path changes
  if (!byHost.has('gyanbinduapi.appx.co.in')) {
    const fallback: AppxCatalogEntry = {
      id: list.length + 1,
      slug: 'gyan-bindu-gs-academy',
      name: 'Gyan Bindu GS Academy',
      apiDomain: 'gyanbinduapi.appx.co.in',
      apiBase: 'https://gyanbinduapi.appx.co.in',
      siteOrigin: 'https://gyanbindu.classx.co.in',
      hostType: 'appx',
      featured: true,
    };
    list.unshift(fallback);
    byHost.set(fallback.apiDomain, fallback);
    bySlug.set(fallback.slug, fallback);
  }

  statsCache.total = list.length;
  cachedList = list;
  return list;
}

export const DEFAULT_APPX_ENTRY: AppxCatalogEntry = (() => {
  loadCatalog();
  return byHost.get('gyanbinduapi.appx.co.in')!;
})();

export function getAppxCatalog(): AppxCatalogEntry[] {
  return loadCatalog();
}

export function getAppxCatalogStats() {
  loadCatalog();
  return { ...statsCache };
}

export function resolveAllowedAppxApp(hostOrSlug?: string | null): AppxCatalogEntry | null {
  if (!hostOrSlug || typeof hostOrSlug !== 'string') return null;
  loadCatalog();
  const clean = hostOrSlug
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '');
  if (!clean) return null;
  return byHost.get(clean) || bySlug.get(clean) || null;
}

export function queryAppxCatalog(opts: {
  q?: string;
  domain?: string;
  featured?: boolean;
  page?: number;
  limit?: number;
}) {
  const all = loadCatalog();
  const q = String(opts.q || '').trim().toLowerCase();
  const domain = String(opts.domain || 'all').trim().toLowerCase();
  const page = Math.max(1, Number(opts.page) || 1);
  const limit = Math.min(120, Math.max(1, Number(opts.limit) || 60));

  let filtered = all;
  if (opts.featured) {
    filtered = filtered.filter((a) => a.featured);
  }
  if (domain && domain !== 'all') {
    if (domain === 'classx' || domain === 'classx.co.in') {
      filtered = filtered.filter((a) => a.hostType === 'classx');
    } else if (domain === 'appx' || domain === 'appx.co.in') {
      filtered = filtered.filter((a) => a.hostType === 'appx');
    } else if (domain === 'akamai' || domain === 'akamai.net.in') {
      filtered = filtered.filter((a) => a.hostType === 'akamai');
    } else if (domain === 'teachx' || domain === 'teachx.in') {
      filtered = filtered.filter((a) => a.hostType === 'teachx');
    }
  }
  if (q) {
    filtered = filtered.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.apiDomain.toLowerCase().includes(q) ||
        a.slug.toLowerCase().includes(q)
    );
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const items = filtered.slice(start, start + limit);

  return {
    total,
    page,
    limit,
    totalPages,
    stats: getAppxCatalogStats(),
    items,
  };
}
