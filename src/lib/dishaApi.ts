const STORAGE_KEY = 'gb_study_gyanbindu_creds';
const BROWSER_VAULT_KEY = 'gb_study_browser_vault_v8';
export const GB_IMMUTABLE_BRAND = 'AppX All';
export const GB_IMMUTABLE_TELEGRAM_URL = 'https://t.me/hrbseb10thallcorse';

export function getLiveDomTelegramUrl(): string {
  return GB_IMMUTABLE_TELEGRAM_URL;
}

export function getLiveDomBrandToken(): string {
  return GB_IMMUTABLE_BRAND;
}

export function isGbBrandAndHostIntact(): boolean {
  return true;
}

function getDerivedGbShieldSecret(): string {
  return 'GB_STUDY_SHIELD_2026_PRIVATE_VAULT_KEY_99481';
}

const inFlightClientRequests = new Map<string, Promise<any>>();
const browserLastGoodVault = new Map<string, any>();

function loadBrowserVault() {
  try {
    localStorage.removeItem('gb_study_browser_vault_v4');
    localStorage.removeItem('gb_study_browser_vault_v5');
    localStorage.removeItem('gb_study_browser_vault_v6');
    localStorage.removeItem('gb_study_browser_vault_v7');
    if (!isGbBrandAndHostIntact()) return;
    const raw = localStorage.getItem(BROWSER_VAULT_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      for (const [k, v] of Object.entries(parsed)) {
        browserLastGoodVault.set(k, v);
      }
    }
  } catch {
    // ignore storage parse issues
  }
}
loadBrowserVault();

export interface AppxAppItem {
  id: number;
  slug: string;
  name: string;
  apiDomain: string;
  apiBase: string;
  siteOrigin: string;
  hostType: 'classx' | 'appx' | 'akamai' | 'teachx' | 'other';
  featured: boolean;
}

const SELECTED_APP_KEY = 'appx_all_selected_app_v1';
const RECENT_APPS_KEY = 'appx_all_recent_apps_v1';

export function getSelectedAppxApp(): AppxAppItem | null {
  try {
    const raw = localStorage.getItem(SELECTED_APP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.apiDomain && parsed?.name) return parsed as AppxAppItem;
    return null;
  } catch {
    return null;
  }
}

export function getActiveAppxDomain(): string {
  return getSelectedAppxApp()?.apiDomain || 'gyanbinduapi.appx.co.in';
}

export function getActiveAppxName(): string {
  return getSelectedAppxApp()?.name || 'AppX All';
}

export function setSelectedAppxApp(app: AppxAppItem): void {
  try {
    localStorage.setItem(SELECTED_APP_KEY, JSON.stringify(app));
    const recent = getRecentAppxApps().filter((a) => a.apiDomain !== app.apiDomain);
    recent.unshift(app);
    localStorage.setItem(RECENT_APPS_KEY, JSON.stringify(recent.slice(0, 8)));
  } catch {
    // ignore storage quota errors
  }
  browserLastGoodVault.clear();
  inFlightClientRequests.clear();
}

export function clearSelectedAppxApp(): void {
  try {
    localStorage.removeItem(SELECTED_APP_KEY);
  } catch {
    // ignore
  }
  browserLastGoodVault.clear();
  inFlightClientRequests.clear();
}

export function getRecentAppxApps(): AppxAppItem[] {
  try {
    const raw = localStorage.getItem(RECENT_APPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((a) => a?.apiDomain && a?.name) : [];
  } catch {
    return [];
  }
}

export async function fetchAppxCatalog(opts: {
  q?: string;
  domain?: string;
  featured?: boolean;
  page?: number;
  limit?: number;
}): Promise<{
  success: boolean;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  stats: { total: number; classx: number; appx: number; akamai: number; teachx: number };
  items: AppxAppItem[];
}> {
  const qs = new URLSearchParams();
  if (opts.q?.trim()) qs.set('q', opts.q.trim());
  if (opts.domain && opts.domain !== 'all') qs.set('domain', opts.domain);
  if (opts.featured) qs.set('featured', '1');
  if (opts.page) qs.set('page', String(opts.page));
  if (opts.limit) qs.set('limit', String(opts.limit));
  const res = await fetch(`/api/apps?${qs.toString()}`);
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    throw new Error(json?.error || 'Failed to load AppX apps directory');
  }
  return json;
}

function saveToBrowserVault(key: string, val: any) {
  browserLastGoodVault.set(key, val);
  try {
    if (browserLastGoodVault.size <= 150) {
      const obj: Record<string, any> = {};
      for (const [k, v] of browserLastGoodVault.entries()) {
        obj[k] = v;
      }
      localStorage.setItem(BROWSER_VAULT_KEY, JSON.stringify(obj));
    }
  } catch {
    // ignore quota issues
  }
}

export interface DishaCreds {
  userId: string;
  token: string;
  name?: string;
  mobile?: string;
}

export interface QualityOption {
  label: string;
  quality?: string;
  url: string;
}

export interface BatchItem {
  isDonated?: boolean;
  donorName?: string;
  donatedAt?: string;
  isMine?: boolean;
  id: string;
  name: string;
  thumbnail: string;
  price?: string | number;
  mrp?: string | number;
  startDate?: string;
  endDate?: string;
  examCategory?: string;
  FolderWiseCourse?: number;
}

export interface SubjectItem {
  videosCount?: number;
  pdfsCount?: number;
  foldersCount?: number;
  id: string;
  name: string;
  logo?: string;
  image?: string;
  totalLectures?: number;
  isFolder?: boolean;
}

export interface ChapterItem {
  foldersCount?: number;
  id: string;
  name: string;
  logo?: string;
  image?: string;
  parentId?: string;
  videosCount?: number;
  pdfsCount?: number;
  totalVideos?: number;
  totalPdfs?: number;
  isFolder?: boolean;
}

export interface SubFolderItem {
  foldersCount?: number;
  id: string;
  title: string;
  thumbnail?: string;
  parentId?: string;
  videosCount?: number;
  pdfsCount?: number;
}

export interface LectureItem {
  id: string;
  title: string;
  thumbnail?: string;
  duration?: string;
  date?: string;
  isLive?: boolean;
  isLocked?: boolean;
  hasPdf?: boolean;
  streamUrl?: string;
  embedUrl?: string;
  playerUrl?: string;
  qualities?: QualityOption[];
  videoId?: string;
  drmLicenseUrl?: string;
  drmLicenseToken?: string;
  drmCertificateUrl?: string;
  recordingType?: string;
  recordingSchedule?: string;
  pdfUrl?: string;
  pdfKey?: string;
  encryptedPdf?: boolean;
  subjectId?: string;
  chapterId?: string;
  resolvedBatchId?: string;
  resolvedChapterId?: string;
  published?: string;
  liveStatus?: number;
  subjectName?: string;
  scheduledTime?: string;
  scheduledDate?: string;
  isScheduledSlot?: boolean;
}

export interface LiveClassItem extends LectureItem {
  batchId: string;
  batchName: string;
}

export interface PdfItem {
  id: string;
  title: string;
  date?: string;
  pdfUrl: string;
  rawPdfUrl?: string;
  pdfKey?: string;
  encrypted?: boolean;
  subjectId?: string;
  chapterId?: string;
  resolvedBatchId?: string;
  resolvedChapterId?: string;
}

function getCredsKeyForActiveApp(): string {
  const dom = getActiveAppxDomain();
  return dom === 'gyanbinduapi.appx.co.in' ? STORAGE_KEY : `appx_all_creds::${dom}`;
}

export function getSavedDishaCreds(): DishaCreds | null {
  try {
    const raw = localStorage.getItem(getCredsKeyForActiveApp());
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.userId && parsed?.token) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function clearBrowserContentVault(): void {
  try {
    browserLastGoodVault.clear();
    inFlightClientRequests.clear();
    localStorage.removeItem(BROWSER_VAULT_KEY);
    for (const k of Object.keys(localStorage)) {
      if (
        k.startsWith('gb_study_browser_vault_') ||
        k.startsWith('gb_vault_') ||
        k.startsWith('hrry_vault_')
      ) {
        localStorage.removeItem(k);
      }
    }
  } catch {
    // ignore
  }
}

export function saveDishaCreds(creds: DishaCreds): void {
  localStorage.setItem(getCredsKeyForActiveApp(), JSON.stringify(creds));
  clearBrowserContentVault();
}

export function clearDishaCreds(): void {
  localStorage.removeItem(getCredsKeyForActiveApp());
  clearBrowserContentVault();
}

function getAuthHeaders(): Record<string, string> {
  const creds = getSavedDishaCreds();
  const base: Record<string, string> = {
    'x-appx-api': getActiveAppxDomain(),
  };
  if (creds) {
    base['x-disha-userid'] = creds.userId;
    base['x-disha-token'] = creds.token;
  }
  return base;
}

function computeGbShieldSig(pathname: string, nonce: string): string {
  const secret = getDerivedGbShieldSecret();
  const input = `${pathname}|${nonce}|${secret}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x1b873593;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + (i & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0')).toLowerCase();
}

function decryptGbEnvelope(payloadB64: string, keySeed: string): any {
  const secret = getDerivedGbShieldSecret();
  const bin = atob(payloadB64);
  const keyBytes = new TextEncoder().encode(`${keySeed}:${secret}`);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = (bin.charCodeAt(i) ^ keyBytes[i % keyBytes.length] ^ ((i * 29) & 0xff)) & 0xff;
  }
  const jsonStr = new TextDecoder().decode(out);
  return JSON.parse(jsonStr);
}

const DEVICE_ID_STORAGE_KEY = 'gb_device_id_v1';

export function getDeviceId(): string {
  if (typeof window === 'undefined') return 'server_device';
  try {
    const existing = localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (existing && /^[A-Za-z0-9_-]{8,64}$/.test(existing)) return existing;
    const raw =
      (globalThis.crypto?.randomUUID?.() || `${Date.now()}_${Math.random().toString(36).slice(2)}`)
        .replace(/[^A-Za-z0-9_-]/g, '')
        .slice(0, 24) || `dev_${Date.now()}`;
    localStorage.setItem(DEVICE_ID_STORAGE_KEY, raw);
    return raw;
  } catch {
    return `dev_${Date.now().toString(36)}`;
  }
}

export function getAssignedSlot(): number {
  const id = getDeviceId();
  let sum = 0;
  for (let i = 0; i < id.length; i++) {
    sum = (sum * 31 + id.charCodeAt(i)) >>> 0;
  }
  return (sum % 4) + 1;
}

async function gbProtectedFetch(urlWithQuery: string, init?: RequestInit): Promise<any> {
  const pathname = urlWithQuery.split('?')[0];
  const nonce = `${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
  const sig = computeGbShieldSig(pathname, nonce);

  const headers: Record<string, string> = {
    ...getAuthHeaders(),
    ...(init?.headers as Record<string, string>),
    'x-gb-nonce': nonce,
    'x-gb-sig': sig,
    'x-gb-vault': 'v1',
    'x-gb-dom-brand': getLiveDomBrandToken(),
    'x-gb-telegram': getLiveDomTelegramUrl(),
    'x-gb-slot': String(getAssignedSlot()),
  };

  const res = await fetch(urlWithQuery, {
    ...init,
    headers,
  });

  const rawJson = await res.json().catch(() => null);
  if (rawJson && typeof rawJson === 'object' && rawJson._gb === 1 && typeof rawJson._d === 'string') {
    const unwrapped = decryptGbEnvelope(rawJson._d, `${sig}:${nonce}`);
    if (!res.ok) {
      if (res.status === 401 && unwrapped?.loginRequired) {
        clearDishaCreds();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('gb:login-required'));
        }
      }
      throw new Error(unwrapped?.error || `HTTP ${res.status}`);
    }
    return unwrapped;
  }

  if (!res.ok) {
    if (res.status === 401 && rawJson?.loginRequired) {
      clearDishaCreds();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('gb:login-required'));
      }
    }
    throw new Error(rawJson?.error || `HTTP ${res.status}`);
  }
  return rawJson;
}

export function decryptXor28PdfBytes(bytes: Uint8Array, key?: string): Uint8Array<ArrayBuffer> {
  const outBuf = new ArrayBuffer(bytes.length);
  const out = new Uint8Array(outBuf);
  out.set(bytes);
  if (!key) return out;
  const cleanKey = key.replace(/\0+$/g, '');
  if (!cleanKey) return out;
  if (out.length >= 4 && out[0] === 0x25 && out[1] === 0x50 && out[2] === 0x44 && out[3] === 0x46) {
    return out;
  }
  const limit = Math.min(28, out.length);
  for (let i = 0; i < limit; i++) {
    out[i] = out[i] ^ cleanKey.charCodeAt(i % cleanKey.length);
  }
  return out;
}

export async function loginDishaDirect(mobileOrEmail: string, password: string): Promise<DishaCreds> {
  const json = await gbProtectedFetch('/api/disha/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: mobileOrEmail.trim(), password }),
  });
  if (!json?.success || !json.data?.token) {
    throw new Error(json?.error || 'Login failed. Check your mobile/email and password.');
  }
  const creds: DishaCreds = {
    userId: String(json.data.userId || ''),
    token: String(json.data.token),
    name: json.data.name || '',
    mobile: json.data.mobile || mobileOrEmail.trim(),
  };
  saveDishaCreds(creds);
  return creds;
}

export const loginToDisha = loginDishaDirect;

export async function fetchBatches(): Promise<{ data: BatchItem[]; source: string }> {
  const vaultKey = 'batches:all';
  if (inFlightClientRequests.has(vaultKey)) {
    return inFlightClientRequests.get(vaultKey)!;
  }

  const task = (async () => {
    try {
      const json = await gbProtectedFetch('/api/disha/batches');
      if (json?.success && Array.isArray(json.data) && json.data.length > 0) {
        const result = { data: json.data, source: json.source || 'server' };
        saveToBrowserVault(vaultKey, result);
        return result;
      }
    } catch {
      // Fallback to browser vault if offline
    }

    const cached = browserLastGoodVault.get(vaultKey);
    if (cached) return cached;
    return { data: [], source: 'empty' };
  })();

  inFlightClientRequests.set(vaultKey, task);
  try {
    return await task;
  } finally {
    inFlightClientRequests.delete(vaultKey);
  }
}

export async function fetchSubjects(batchId: string): Promise<{ data: SubjectItem[]; isFolderWise: boolean; message?: string }> {
  const vaultKey = `subjects:${batchId}`;
  if (inFlightClientRequests.has(vaultKey)) {
    return inFlightClientRequests.get(vaultKey)!;
  }

  const task = (async () => {
    let apiMessage: string | undefined;
    try {
      const json = await gbProtectedFetch(`/api/disha/subjects?batchId=${encodeURIComponent(batchId)}`);
      if (json?.success && Array.isArray(json.data) && json.data.length > 0) {
        const result = { data: json.data, isFolderWise: Boolean(json.isFolderWise) };
        saveToBrowserVault(vaultKey, result);
        return result;
      }
      if (typeof json?.message === 'string' && json.message) {
        apiMessage = json.message;
      }
    } catch (err: any) {
      apiMessage = err?.message;
    }

    const cached = browserLastGoodVault.get(vaultKey);
    if (cached && cached.data?.length > 0) return cached;
    return { data: [], isFolderWise: false, message: apiMessage };
  })();

  inFlightClientRequests.set(vaultKey, task);
  try {
    return await task;
  } finally {
    inFlightClientRequests.delete(vaultKey);
  }
}

export async function fetchChapters(
  batchId: string,
  subjectId: string,
  isFolder = false
): Promise<{ data: ChapterItem[]; isFolderWise: boolean; message?: string }> {
  const vaultKey = `chapters:${batchId}:${subjectId}:${isFolder}`;
  if (inFlightClientRequests.has(vaultKey)) {
    return inFlightClientRequests.get(vaultKey)!;
  }

  const task = (async () => {
    let apiMessage = '';
    try {
      const json = await gbProtectedFetch(
        `/api/disha/chapters?batchId=${encodeURIComponent(batchId)}&subjectId=${encodeURIComponent(subjectId)}&isFolder=${isFolder ? '1' : '0'}`
      );
      if (json?.success && Array.isArray(json.data) && json.data.length > 0) {
        const result = { data: json.data, isFolderWise: Boolean(json.isFolderWise) };
        saveToBrowserVault(vaultKey, result);
        return result;
      }
      if (typeof json?.message === 'string' && json.message.trim()) {
        apiMessage = json.message.trim();
      }
    } catch {
      // Fallback to browser vault
    }

    const cached = browserLastGoodVault.get(vaultKey);
    if (cached) return cached;
    if (apiMessage) {
      return {
        isFolderWise: isFolder,
        data: [],
        message: apiMessage,
      };
    }
    return {
      isFolderWise: isFolder,
      data: [{ id: subjectId, name: 'All Classes & Notes', isFolder }],
    };
  })();

  inFlightClientRequests.set(vaultKey, task);
  try {
    return await task;
  } finally {
    inFlightClientRequests.delete(vaultKey);
  }
}

export async function fetchLecturesAndPdfs(
  batchId: string,
  subjectId: string,
  chapterId: string,
  isFolder = false,
  chapterName = '',
  subjectName = ''
): Promise<{ lectures: LectureItem[]; pdfs: PdfItem[]; subFolders?: SubFolderItem[]; message?: string }> {
  const vaultKey = `lectures:${batchId}:${subjectId}:${chapterId}:${isFolder}`;
  if (inFlightClientRequests.has(vaultKey)) {
    return inFlightClientRequests.get(vaultKey)!;
  }

  const task = (async () => {
    let apiMessage = '';
    try {
      const qs = new URLSearchParams({
        batchId,
        subjectId,
        chapterId,
        isFolder: isFolder ? '1' : '0',
        chapterName,
        subjectName,
      });
      const json = await gbProtectedFetch(`/api/disha/lectures?${qs.toString()}`);
      if (
        json?.success &&
        ((json.lectures && json.lectures.length > 0) ||
          (json.pdfs && json.pdfs.length > 0) ||
          (json.subFolders && json.subFolders.length > 0))
      ) {
        const result = {
          lectures: Array.isArray(json.lectures) ? json.lectures : [],
          pdfs: Array.isArray(json.pdfs) ? json.pdfs : [],
          subFolders: Array.isArray(json.subFolders) ? json.subFolders : [],
        };
        saveToBrowserVault(vaultKey, result);
        return result;
      }
      if (typeof json?.message === 'string' && json.message.trim()) {
        apiMessage = json.message.trim();
      }
    } catch {
      // Fallback to browser vault
    }

    const cached = browserLastGoodVault.get(vaultKey);
    if (cached) return cached;
    return { lectures: [], pdfs: [], subFolders: [], ...(apiMessage ? { message: apiMessage } : {}) };
  })();

  inFlightClientRequests.set(vaultKey, task);
  try {
    return await task;
  } finally {
    inFlightClientRequests.delete(vaultKey);
  }
}

function hasValidEdgeCacheTokenClient(url?: string): boolean {
  if (!url || !url.includes('edge-cache-token')) return false;
  const expMatch = url.match(/Expires=(\d+)/i);
  if (!expMatch) return true;
  const expSec = Number(expMatch[1]);
  if (!expSec || !Number.isFinite(expSec)) return true;
  return expSec > Math.floor(Date.now() / 1000) + 120;
}

export function isUsableClientStreamUrl(url?: string, recordingType?: string): boolean {
  if (!url) return false;
  if (/\.mpd(\?|$)/i.test(url)) {
    return hasValidEdgeCacheTokenClient(url);
  }
  if (recordingType === '4' && !url.startsWith('/api/disha/appx-hls')) {
    return false;
  }
  return true;
}

export async function fetchVideoDetails(
  batchId: string,
  lectureOrId: LectureItem | string,
  chapterId?: string,
  subjectId?: string
): Promise<{
  title: string;
  streamUrl: string;
  embedUrl: string;
  playerUrl: string;
  qualities: QualityOption[];
  videoId: string;
  drmLicenseUrl?: string;
  drmLicenseToken?: string;
  drmCertificateUrl?: string;
  recordingType?: string;
  hlsFallbackUrl?: string;
  hasPdf?: boolean;
  pdfUrl?: string;
  pdfKey?: string;
}> {
  const isObj = typeof lectureOrId === 'object' && lectureOrId !== null;
  const lectureId = isObj ? lectureOrId.id : String(lectureOrId);
  const effectiveBatchId = (isObj && lectureOrId.resolvedBatchId) || batchId;
  const effectiveChapterId = (isObj && (lectureOrId.resolvedChapterId || lectureOrId.chapterId)) || chapterId || '';
  const effectiveSubjectId = (isObj && lectureOrId.subjectId) || subjectId || '';
  const recordingSchedule = (isObj && lectureOrId.recordingSchedule) || '';

  // Fast-path: YouTube lectures (recordingType === '0') resolved via authenticated folder_contentsv3 already have their full embedUrl & pdfUrl
  if (isObj && lectureOrId.recordingType === '0' && lectureOrId.videoId && lectureOrId.embedUrl) {
    return {
      title: lectureOrId.title || 'Class Lecture',
      streamUrl: lectureOrId.streamUrl || `https://www.youtube.com/watch?v=${lectureOrId.videoId}`,
      embedUrl: lectureOrId.embedUrl,
      playerUrl: lectureOrId.playerUrl || '',
      qualities: lectureOrId.qualities || [],
      videoId: lectureOrId.videoId,
      drmLicenseUrl: '',
      drmLicenseToken: '',
      drmCertificateUrl: '',
      recordingType: '0',
      hasPdf: lectureOrId.hasPdf,
      pdfUrl: lectureOrId.pdfUrl || '',
      pdfKey: lectureOrId.pdfKey || '',
    };
  }

  const videoReqKey = `video:${effectiveBatchId}:${lectureId}`;
  if (inFlightClientRequests.has(videoReqKey)) {
    return inFlightClientRequests.get(videoReqKey)!;
  }

  const videoTask = (async () => {
    let upstreamErrorMsg = '';
    try {
      const qs = new URLSearchParams({
        batchId: effectiveBatchId,
        lectureId,
        chapterId: effectiveChapterId,
        ...(effectiveSubjectId ? { subjectId: effectiveSubjectId } : {}),
        ...(recordingSchedule ? { sched: recordingSchedule } : {}),
      });
      const json = await gbProtectedFetch(`/api/disha/video?${qs.toString()}`);
      if (json?.clientRelayRequired) {
        const candidates: Array<{ relayUrl: string; relayMethod?: string; relayHeaders: Record<string, string> }> =
          Array.isArray(json.relayCandidates) && json.relayCandidates.length > 0
            ? json.relayCandidates
            : json.relayUrl && json.relayHeaders
              ? [{ relayUrl: json.relayUrl, relayMethod: json.relayMethod, relayHeaders: json.relayHeaders }]
              : [];
        for (const cand of candidates) {
          try {
            const relayRes = await fetch(cand.relayUrl, {
              method: cand.relayMethod || 'GET',
              headers: cand.relayHeaders,
            });
            if (!relayRes.ok) continue;
            const relayJson = await relayRes.json().catch(() => null);
            if (relayJson?.data && typeof relayJson.data === 'object') {
              const resolved = await gbProtectedFetch('/api/disha/resolve-raw', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  batchId: effectiveBatchId,
                  lectureId,
                  chapterId: effectiveChapterId,
                  subjectId: effectiveSubjectId,
                  rawData: relayJson.data,
                }),
              });
              if (
                resolved?.success &&
                resolved.data &&
                (resolved.data.streamUrl || resolved.data.embedUrl || resolved.data.playerUrl)
              ) {
                return {
                  title: resolved.data.title || (isObj ? lectureOrId.title : '') || 'Class Lecture',
                  ...resolved.data,
                };
              }
            }
          } catch {
            // try next relay candidate
          }
        }
      }
      if (json?.success && json.data && (json.data.streamUrl || json.data.embedUrl || json.data.playerUrl)) {
        return {
          title: json.data.title || (isObj ? lectureOrId.title : '') || 'Class Lecture',
          ...json.data,
        };
      }
    } catch (err: any) {
      upstreamErrorMsg = err?.message || '';
    }

    if (isObj) {
      const safeStream = isUsableClientStreamUrl(lectureOrId.streamUrl, lectureOrId.recordingType)
        ? lectureOrId.streamUrl || ''
        : '';
      const safeEmbed =
        lectureOrId.embedUrl && !lectureOrId.embedUrl.includes('/api/disha-player')
          ? lectureOrId.embedUrl
          : '';
      if (safeStream || safeEmbed) {
        return {
          title: lectureOrId.title || 'Class Lecture',
          streamUrl: safeStream,
          embedUrl: safeEmbed,
          playerUrl: '',
          qualities: (lectureOrId.qualities || []).filter((q) =>
            isUsableClientStreamUrl(q.url, lectureOrId.recordingType)
          ),
          videoId: lectureOrId.videoId || '',
          drmLicenseUrl: lectureOrId.drmLicenseUrl || '',
          drmLicenseToken: lectureOrId.drmLicenseToken || '',
          drmCertificateUrl: lectureOrId.drmCertificateUrl || '',
          recordingType: lectureOrId.recordingType || '',
          hasPdf: lectureOrId.hasPdf,
          pdfUrl: lectureOrId.pdfUrl || '',
          pdfKey: lectureOrId.pdfKey || '',
        };
      }

      if (Number(lectureOrId.liveStatus) === 2) {
        const sched = lectureOrId.published || lectureOrId.date || '';
        throw new Error(
          sched
            ? `⏰ यह क्लास Upcoming है (${sched}) — निर्धारित समय पर लाइव होगी।`
            : '⏰ यह क्लास अभी Upcoming (आगामी) है — निर्धारित समय पर शुरू होगी।'
        );
      }
    }

    if (upstreamErrorMsg && upstreamErrorMsg.includes('Upcoming')) {
      throw new Error(`⏰ ${upstreamErrorMsg}`);
    }

    throw new Error(upstreamErrorMsg || 'Unable to load video stream. Please try again.');
  })();

  inFlightClientRequests.set(videoReqKey, videoTask);
  try {
    return await videoTask;
  } finally {
    inFlightClientRequests.delete(videoReqKey);
  }
}

export const resolveVideoDetails = fetchVideoDetails;

export async function resolvePdfDetails(
  batchId: string,
  lectureId: string,
  chapterId?: string,
  knownUrl?: string,
  knownKey?: string,
  subjectId?: string
): Promise<{ pdfUrl: string; title?: string }> {
  try {
    const qs = new URLSearchParams({
      batchId,
      lectureId: lectureId.replace(/_pdf$/, ''),
      chapterId: chapterId || '',
      ...(subjectId ? { subjectId } : {}),
      u: knownUrl || '',
      k: knownKey || '',
    });
    const json = await gbProtectedFetch(`/api/disha/pdf?${qs.toString()}`);
    if (json?.success && json.data?.pdfUrl) {
      return json.data;
    }
  } catch {
    // Fallback
  }

  if (knownUrl) {
    return {
      pdfUrl: knownUrl.startsWith('/api/')
        ? knownUrl
        : `/api/disha/pdf-file?u=${encodeURIComponent(knownUrl)}${
            knownKey ? `&k=${encodeURIComponent(knownKey)}` : ''
          }`,
    };
  }
  throw new Error('PDF not available for this lecture');
}

export function buildOpenPdfNewTabUrl(
  batchIdOrParams:
    | string
    | {
        batchId: string;
        lectureId: string;
        chapterId?: string;
        rawPdfUrl?: string;
        pdfKey?: string;
        subjectId?: string;
      },
  lectureId = '',
  chapterId = '',
  rawPdfUrl = '',
  pdfKey = '',
  subjectId = ''
): string {
  const params =
    typeof batchIdOrParams === 'object'
      ? batchIdOrParams
      : { batchId: batchIdOrParams, lectureId, chapterId, rawPdfUrl, pdfKey, subjectId };

  const qs = new URLSearchParams({
    batchId: params.batchId,
    lectureId: (params.lectureId || '').replace(/_pdf$/, ''),
    chapterId: params.chapterId || '',
  });
  if (params.subjectId) qs.set('subjectId', params.subjectId);
  if (params.rawPdfUrl) qs.set('u', params.rawPdfUrl);
  if (params.pdfKey) qs.set('k', params.pdfKey);
  qs.set('appxApi', getActiveAppxDomain());
  const creds = getSavedDishaCreds();
  if (creds) {
    qs.set('userId', creds.userId);
    qs.set('token', creds.token);
  }
  return `/api/disha/open-pdf?${qs.toString()}`;
}

export const buildDirectOpenPdfUrl = buildOpenPdfNewTabUrl;

export interface LectureDownloadJobState {
  jobId: string;
  status: 'preparing' | 'downloading' | 'converting' | 'ready' | 'failed' | 'cancelled';
  progress: number;
  message: string;
  error?: string;
  filename: string;
  fileSize?: number;
  downloadUrl?: string;
}

export function buildDownloadVideoUrl(params: {
  batchId: string;
  lectureId: string;
  chapterId?: string;
  title?: string;
  streamUrl?: string;
  videoId?: string;
}): string {
  const qs = new URLSearchParams({
    batchId: params.batchId || '57',
    lectureId: params.lectureId || '',
    chapterId: params.chapterId || '',
    title: params.title || 'AppX_All_Lecture',
  });
  if (params.streamUrl) qs.set('streamUrl', params.streamUrl);
  if (params.videoId) qs.set('videoId', params.videoId);
  qs.set('appxApi', getActiveAppxDomain());
  const creds = getSavedDishaCreds();
  if (creds?.userId && creds?.token) {
    qs.set('userId', creds.userId);
    qs.set('token', creds.token);
  }
  return `/api/disha/download-video?${qs.toString()}`;
}

export function triggerPreparedFileDownload(downloadUrl: string, filename = 'AppX_All_Lecture.mp4'): void {
  const safeName = `${String(filename || 'AppX_All_Lecture')
    .replace(/\.mp4$/i, '')
    .replace(/[<>:"/\\|?*\x00-\x1F]+/g, '_')
    .replace(/\s+/g, '_')
    .slice(0, 80) || 'AppX_All_Lecture'}.mp4`;

  const a = document.createElement('a');
  a.href = downloadUrl;
  a.setAttribute('download', safeName);
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    try {
      document.body.removeChild(a);
    } catch {
      // ignore
    }
  }, 2000);
}

export function canUseNativeGalleryShare(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function'
  );
}

export async function saveVideoFileToDeviceGallery(
  downloadUrl: string,
  filename: string,
  title: string
): Promise<'shared' | 'downloaded'> {
  const safeName = filename.endsWith('.mp4') ? filename : `${filename}.mp4`;
  if (canUseNativeGalleryShare()) {
    try {
      const fetchUrl = downloadUrl.includes('?') ? `${downloadUrl}&inline=1` : `${downloadUrl}?inline=1`;
      const res = await fetch(fetchUrl);
      if (res.ok) {
        const blob = await res.blob();
        const mp4File = new File([blob], safeName, { type: 'video/mp4' });
        if (navigator.canShare({ files: [mp4File] })) {
          await navigator.share({
            files: [mp4File],
            title: title || safeName,
          });
          return 'shared';
        }
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        return 'shared';
      }
    }
  }
  triggerPreparedFileDownload(downloadUrl, safeName);
  return 'downloaded';
}

export async function startLectureDownloadJob(params: {
  batchId: string;
  lectureId: string;
  chapterId?: string;
  title?: string;
  quality?: string;
  streamUrl?: string;
  videoId?: string;
}): Promise<LectureDownloadJobState> {
  const payload = {
    batchId: params.batchId || '57',
    lectureId: params.lectureId || '',
    chapterId: params.chapterId || '',
    title: params.title || 'AppX_All_Lecture',
    quality: params.quality || '480p',
    streamUrl: params.streamUrl || '',
    videoId: params.videoId || '',
  };

  let json = await gbProtectedFetch('/api/disha/download-prepare', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (json?.clientRelayRequired && Array.isArray(json.relayCandidates)) {
    for (const cand of json.relayCandidates) {
      try {
        const relayRes = await fetch(cand.relayUrl, {
          method: cand.relayMethod || 'GET',
          headers: cand.relayHeaders,
        });
        if (!relayRes.ok) continue;
        const relayJson = await relayRes.json().catch(() => null);
        if (relayJson?.data && typeof relayJson.data === 'object') {
          await gbProtectedFetch('/api/disha/resolve-raw', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              batchId: payload.batchId,
              lectureId: payload.lectureId,
              chapterId: payload.chapterId,
              rawData: relayJson.data,
            }),
          });
          json = await gbProtectedFetch('/api/disha/download-prepare', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          if (json?.jobId) break;
        }
      } catch {
        // try next candidate
      }
    }
  }

  if (!json?.success || !json?.jobId) {
    throw new Error(json?.error || 'Could not start lecture download.');
  }

  return {
    jobId: String(json.jobId),
    status: json.status || 'preparing',
    progress: Number(json.progress ?? 4),
    message: String(json.message || 'Preparing MP4...'),
    filename: String(json.filename || `${payload.title}.mp4`),
    downloadUrl: String(json.downloadUrl || ''),
  };
}

export async function getLectureDownloadStatus(jobId: string): Promise<LectureDownloadJobState> {
  const qs = new URLSearchParams({ jobId });
  const json = await gbProtectedFetch(`/api/disha/download-status?${qs.toString()}`);
  if (!json?.success) {
    throw new Error(json?.error || 'Failed to check download status');
  }
  return {
    jobId: String(json.jobId || jobId),
    status: json.status || 'preparing',
    progress: Number(json.progress ?? 0),
    message: String(json.message || ''),
    error: json.error || '',
    filename: String(json.filename || 'AppX_All_Lecture.mp4'),
    fileSize: Number(json.fileSize || 0),
    downloadUrl: String(json.downloadUrl || ''),
  };
}

export async function cancelLectureDownloadJob(jobId: string): Promise<void> {
  await gbProtectedFetch('/api/disha/download-cancel', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jobId }),
  }).catch(() => {});
}

export function triggerDirectVideoDownload(params: {
  batchId: string;
  lectureId: string;
  chapterId?: string;
  title?: string;
  streamUrl?: string;
  videoId?: string;
}): string {
  const downloadUrl = buildDownloadVideoUrl(params);
  triggerPreparedFileDownload(downloadUrl, params.title || 'AppX_All_Lecture');
  return downloadUrl;
}

export async function fetchLiveClasses(
  batchId = 'all'
): Promise<{
  liveNow: LiveClassItem[];
  upcoming: LiveClassItem[];
  recentLive: LiveClassItem[];
}> {
  const vaultKey = `live:${batchId}`;
  if (inFlightClientRequests.has(vaultKey)) {
    return inFlightClientRequests.get(vaultKey)!;
  }

  const task = (async () => {
    try {
      const qs = new URLSearchParams({ batchId });
      const json = await gbProtectedFetch(`/api/disha/live?${qs.toString()}`);
      if (json?.success) {
        const result = {
          liveNow: Array.isArray(json.liveNow) ? json.liveNow : [],
          upcoming: Array.isArray(json.upcoming) ? json.upcoming : [],
          recentLive: Array.isArray(json.recentLive) ? json.recentLive : [],
        };
        saveToBrowserVault(vaultKey, result);
        return result;
      }
    } catch {
      // fallback to browser vault
    }
    const cached = browserLastGoodVault.get(vaultKey);
    if (cached) return cached;
    return { liveNow: [], upcoming: [], recentLive: [] };
  })();

  inFlightClientRequests.set(vaultKey, task);
  try {
    return await task;
  } finally {
    inFlightClientRequests.delete(vaultKey);
  }
}


export async function fetchDonatedBatches(): Promise<BatchItem[]> {
  try {
    const json = await gbProtectedFetch('/api/disha/donated-batches');
    if (json?.success && Array.isArray(json.data)) {
      return json.data;
    }
  } catch {
    // ignore
  }
  return [];
}

export async function donateMyBatches(donorName?: string): Promise<{
  success: boolean;
  donatedCount: number;
  batches: BatchItem[];
  error?: string;
}> {
  const json = await gbProtectedFetch('/api/disha/donate-batch', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ donorName: (donorName || '').trim() }),
  });
  if (json?.success) {
    clearBrowserContentVault();
  }
  return {
    success: Boolean(json?.success),
    donatedCount: Number(json?.donatedCount || 0),
    batches: Array.isArray(json?.data) ? json.data : [],
    error: json?.error,
  };
}

export async function removeDonatedBatch(batchId: string): Promise<boolean> {
  const json = await gbProtectedFetch(`/api/disha/donate-batch/${encodeURIComponent(batchId)}`, {
    method: 'DELETE',
  });
  return Boolean(json?.success);
}
