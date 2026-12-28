import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Globe,
  Loader2,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  AppxAppItem,
  fetchAppxCatalog,
  getRecentAppxApps,
} from '../lib/dishaApi';

interface AppSelectorScreenProps {
  logoUrl: string;
  currentApp?: AppxAppItem | null;
  onSelectApp: (app: AppxAppItem) => void;
  onCancel?: () => void;
}

const DOMAIN_FILTERS = [
  { id: 'all', label: 'All Apps' },
  { id: 'classx', label: 'ClassX' },
  { id: 'appx', label: 'AppX' },
  { id: 'akamai', label: 'Akamai' },
  { id: 'teachx', label: 'TeachX' },
];

export const AppSelectorScreen: React.FC<AppSelectorScreenProps> = ({
  logoUrl,
  currentApp,
  onSelectApp,
  onCancel,
}) => {
  const [query, setQuery] = useState('');
  const [domain, setDomain] = useState('all');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<AppxAppItem[]>([]);
  const [featured, setFeatured] = useState<AppxAppItem[]>([]);
  const [recent, setRecent] = useState<AppxAppItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalAll, setTotalAll] = useState(2434);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setRecent(getRecentAppxApps());
    fetchAppxCatalog({ featured: true, limit: 24 })
      .then((res) => {
        setFeatured(res.items || []);
        if (res.stats?.total) setTotalAll(res.stats.total);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      if (page === 1) setLoading(true);
      else setLoadingMore(true);
      setError('');
      try {
        const res = await fetchAppxCatalog({
          q: query,
          domain,
          page,
          limit: 60,
        });
        if (res.stats?.total) setTotalAll(res.stats.total);
        setTotal(res.total || 0);
        setTotalPages(res.totalPages || 1);
        setItems((prev) => (page === 1 ? res.items || [] : [...prev, ...(res.items || [])]));
      } catch (err: any) {
        setError(err?.message || 'Failed to load AppX directory.');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    }, 150);

    return () => window.clearTimeout(timer);
  }, [query, domain, page]);

  const handleQueryChange = (val: string) => {
    setQuery(val);
    setPage(1);
  };

  const handleDomainChange = (next: string) => {
    setDomain(next);
    setPage(1);
  };

  const initials = (name: string) =>
    (name || 'AP')
      .replace(/[^a-zA-Z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() || 'AX';

  const showHighlights = !query.trim() && domain === 'all' && page >= 1;

  return (
    <div
      className="hd-app"
      style={{
        minHeight: '100dvh',
        paddingBottom: '48px',
        background: 'linear-gradient(180deg, #16183d 0%, #f6f4f1 210px, #f6f4f1 100%)',
      }}
    >
      {/* Top Hero */}
      <div className="px-4 pt-5 pb-4 text-white">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={logoUrl}
              alt="AppX All"
              className="h-11 w-11 rounded-2xl object-cover ring-2 ring-white/25"
            />
            <div>
              <div className="text-lg font-extrabold tracking-tight leading-tight">
                AppX All
              </div>
              <div className="text-[11px] font-medium text-indigo-200">
                {totalAll.toLocaleString()} coaching apps ready
              </div>
            </div>
          </div>
          {onCancel && currentApp && (
            <button
              onClick={onCancel}
              className="rounded-xl bg-white/15 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/25"
            >
              Back to App
            </button>
          )}
        </div>

        <h1 className="mt-4 text-xl font-extrabold leading-snug">
          Kon sa app kholna hai?
        </h1>
        <p className="mt-1 text-xs text-indigo-100/85">
          Choose any institute below — every batch, video, live class &amp; PDF will load directly from its own API URL.
        </p>

        {/* Search Box */}
        <div className="relative mt-4">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder={`Search ${totalAll.toLocaleString()} apps (e.g. Gyan Bindu, Disha, Exampur)...`}
            className="w-full rounded-2xl border border-white/20 bg-white py-3 pr-9 pl-10 text-sm font-medium text-slate-900 shadow-lg outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-400"
          />
          {query && (
            <button
              onClick={() => handleQueryChange('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Domain Filter Chips */}
        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
          {DOMAIN_FILTERS.map((f) => {
            const active = domain === f.id;
            return (
              <button
                key={f.id}
                onClick={() => handleDomainChange(f.id)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  active
                    ? 'bg-white text-indigo-900 shadow-sm'
                    : 'bg-white/15 text-indigo-100 hover:bg-white/25'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-5 px-4 pt-2">
        {/* Recently Opened */}
        {showHighlights && recent.length > 0 && (
          <section>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Clock className="h-3.5 w-3.5" />
              Recent Apps
            </div>
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {recent.map((app) => (
                <button
                  key={app.apiDomain}
                  onClick={() => onSelectApp(app)}
                  className="flex min-w-[160px] shrink-0 flex-col rounded-2xl border border-indigo-200 bg-white p-3 text-left shadow-sm transition hover:border-indigo-500"
                >
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-[11px] font-bold text-white">
                      {initials(app.name)}
                    </div>
                    <span className="line-clamp-1 text-xs font-bold text-slate-900">
                      {app.name}
                    </span>
                  </div>
                  <span className="mt-1.5 truncate text-[10px] text-slate-500">
                    {app.apiDomain}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Popular Picks */}
        {showHighlights && featured.length > 0 && (
          <section>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              Popular Coaching Apps
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {featured.slice(0, 12).map((app) => (
                <button
                  key={app.apiDomain}
                  onClick={() => onSelectApp(app)}
                  className={`flex flex-col rounded-2xl border bg-white p-3 text-left shadow-sm transition hover:border-indigo-500 ${
                    currentApp?.apiDomain === app.apiDomain
                      ? 'border-indigo-600 ring-2 ring-indigo-500/20'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-[11px] font-bold text-white">
                      {initials(app.name)}
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  </div>
                  <div className="mt-2 line-clamp-1 text-xs font-bold text-slate-900">
                    {app.name}
                  </div>
                  <div className="mt-0.5 truncate text-[10px] text-slate-500">
                    {app.apiDomain}
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Full Searchable Directory */}
        <section>
          <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
            <span className="flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5" />
              All Apps Directory
            </span>
            <span className="font-mono text-[11px] font-semibold text-indigo-700">
              {total.toLocaleString()} found
            </span>
          </div>

          {error && (
            <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-12 text-indigo-600">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="text-sm font-semibold text-slate-800">No matching app found</p>
              <p className="mt-1 text-xs text-slate-500">
                Try another name or API domain keyword.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {items.map((app) => {
                const isSelected = currentApp?.apiDomain === app.apiDomain;
                return (
                  <button
                    key={app.apiDomain}
                    onClick={() => onSelectApp(app)}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl border bg-white px-3.5 py-3 text-left shadow-xs transition hover:border-indigo-500 ${
                      isSelected
                        ? 'border-indigo-600 ring-2 ring-indigo-500/20'
                        : 'border-slate-200'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-xs font-extrabold text-indigo-700">
                        {initials(app.name)}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-slate-900">
                          {app.name}
                        </div>
                        <div className="truncate font-mono text-[11px] text-slate-500">
                          {app.apiDomain}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-indigo-500" />
                  </button>
                );
              })}

              {page < totalPages && (
                <button
                  disabled={loadingMore}
                  onClick={() => setPage((p) => p + 1)}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-indigo-200 bg-indigo-50 py-3 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-60"
                >
                  {loadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
                  Load More Apps ({(total - items.length).toLocaleString()} remaining)
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
