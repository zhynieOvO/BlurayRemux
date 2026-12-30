import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpDown,
  Check,
  Clock,
  HardDrive,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { SourceEntry } from '../../api/types';
import { Button } from '../../components/Button';
import { WorkflowHeader } from '../../components/WorkflowHeader';
import { getMessages, type Locale } from '../../i18n';
import { cn } from '../../lib/cn';

type ScanPageProps = {
  locale?: Locale;
  loading: boolean;
  error?: string | null;
  sources: SourceEntry[];
  selectedSourceId: string | null;
  remuxedSourceIds?: string[];
  deletingSourceId?: string | null;
  onScan: () => Promise<void> | void;
  onSelectSource: (sourceId: string) => void;
  onDeleteSource?: (sourceId: string) => void;
  onNext: () => void;
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

function formatModifiedDate(value: string, locale: Locale): string {
  return new Date(value).toLocaleString(locale === 'zh' ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ScanPage({
  locale = 'zh',
  loading,
  error,
  sources,
  selectedSourceId,
  remuxedSourceIds = [],
  deletingSourceId = null,
  onScan,
  onSelectSource,
  onDeleteSource,
  onNext,
}: ScanPageProps) {
  const text = getMessages(locale);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'modified' | 'name' | 'size'>('modified');

  const visibleSources = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = query
      ? sources.filter(
          (source) =>
            source.name.toLowerCase().includes(query) ||
            source.path.toLowerCase().includes(query)
        )
      : [...sources];

    filtered.sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === 'size') {
        return b.size - a.size || a.name.localeCompare(b.name);
      }
      const timeA = Date.parse(a.modifiedAt);
      const timeB = Date.parse(b.modifiedAt);
      return (Number.isFinite(timeB) ? timeB : 0) - (Number.isFinite(timeA) ? timeA : 0) || a.name.localeCompare(b.name);
    });
    return filtered;
  }, [searchQuery, sortBy, sources]);

  const typeLabel = (type: SourceEntry['type']) => {
    if (type === 'bdmv') {
      return text.scan.typeBDMV;
    }
    if (type === 'iso') {
      return text.scan.typeISO;
    }
    return type;
  };

  return (
    <section className="space-y-3 sm:space-y-4">
      <WorkflowHeader
        step={text.workbench.stepLabel(1)}
        title={text.scan.title}
        description={text.workbench.descriptions.scan}
        detail={sources.length > 0 ? <span className="workbench-tag tabular-nums">{sources.length}</span> : undefined}
        actions={
          <>
            <Button variant={selectedSourceId ? 'subtle' : 'primary'} onClick={() => void onScan()} disabled={loading}>
              <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} aria-hidden="true" />
              <span>{loading ? text.scan.scanningButton : text.scan.scanButton}</span>
            </Button>
            <Button onClick={onNext} disabled={!selectedSourceId || loading}>
              <span>{text.scan.nextButton}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </>
        }
      />

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-red-200 dark:border-red-900/70 bg-red-50/70 dark:bg-red-950/50 px-2.5 sm:px-3.5 py-2 sm:py-2.5 text-xs text-red-700 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span className="break-words">{error}</span>
        </div>
      ) : null}

      {sources.length === 0 ? (
        <div className="source-empty" aria-busy={loading}>
          <div className="source-empty__icon">
            {loading ? <RefreshCw size={25} className="animate-spin" aria-hidden="true" /> : <HardDrive size={25} aria-hidden="true" />}
          </div>
          <h2 className="source-empty__title">{loading ? text.scan.scanningButton : text.scan.empty}</h2>
          {!loading ? (
            <>
              <p className="source-empty__hint">{text.workbench.inputHint}</p>
              <div className="source-empty__formats" aria-hidden="true">
                <span className="workbench-tag">BDMV</span>
                <span className="workbench-tag">ISO</span>
              </div>
            </>
          ) : null}
        </div>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-2.5">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 dark:text-zinc-500"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={text.scan.searchPlaceholder}
                aria-label={text.scan.searchPlaceholder}
                className="w-full h-9 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 pl-9 pr-8 text-base sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 appearance-none focus:border-blue-500 dark:focus:border-blue-400 focus:ring-3 focus:ring-blue-500/15 dark:focus:ring-blue-400/20 focus:outline-none transition"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={text.scan.clearSearch}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>
            <Button
              variant="subtle"
              onClick={() => setSortBy((current) => current === 'modified' ? 'name' : current === 'name' ? 'size' : 'modified')}
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
              <span>{sortBy === 'modified' ? text.scan.sortByModified : sortBy === 'name' ? text.scan.sortByName : text.scan.sortBySize}</span>
            </Button>
          </div>

          {visibleSources.length === 0 ? (
            <div className="rounded-lg border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 sm:px-6 py-8 sm:py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
              {text.scan.noSearchMatches}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 sm:gap-3">
              {visibleSources.map((source) => {
                const isSelected = source.id === selectedSourceId;
                const isRemuxed = remuxedSourceIds.includes(source.id);
                return (
                  <div
                    key={source.id}
                    className={cn(
                      'rounded-lg border transition-all',
                      isSelected
                        ? 'border-blue-600 dark:border-blue-500 bg-blue-50/30 dark:bg-blue-950/35 ring-1 ring-blue-600/20 dark:ring-blue-500/30'
                        : 'border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-700'
                    )}
                  >
                    <label className="group relative flex flex-col gap-1.5 sm:gap-2 p-3 sm:p-4 cursor-pointer">
                      <input
                        type="radio"
                        name="source"
                        className="sr-only"
                        checked={isSelected}
                        onChange={() => onSelectSource(source.id)}
                        aria-label={text.scan.selectSource(source.name)}
                      />
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              'inline-flex items-center rounded-sm px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset',
                              source.type === 'iso'
                                ? 'bg-violet-50 text-violet-700 ring-violet-200/70 dark:bg-violet-950/60 dark:text-violet-300 dark:ring-violet-500/30'
                                : 'bg-sky-50 text-sky-700 ring-sky-200/70 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-500/30'
                            )}
                          >
                            {typeLabel(source.type)}
                          </span>
                          <span className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">{formatBytes(source.size)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {isRemuxed ? (
                            <span className="inline-flex items-center gap-1 rounded-sm bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200/70 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-500/30">
                              <Check className="h-3 w-3" aria-hidden="true" />
                              {text.scan.remuxedBadge}
                            </span>
                          ) : null}
                          <span
                            aria-hidden="true"
                            className={cn(
                              'h-4 w-4 rounded-full border flex items-center justify-center transition-colors shrink-0',
                              isSelected
                                ? 'border-blue-600 bg-blue-600 dark:border-blue-500 dark:bg-blue-500 text-white'
                                : 'border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 group-hover:border-zinc-400 dark:group-hover:border-zinc-500'
                            )}
                          >
                            {isSelected ? <Check className="h-2.5 w-2.5 stroke-[3]" /> : null}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1 min-w-0">
                        <div
                          className="text-sm font-medium text-zinc-900 dark:text-zinc-100 leading-snug line-clamp-2 break-all"
                          title={source.name}
                        >
                          {source.name}
                        </div>
                        <div className="font-mono text-xs text-zinc-400 dark:text-zinc-500 truncate" title={source.path}>
                          {source.path}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 tabular-nums pt-0.5">
                        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>{formatModifiedDate(source.modifiedAt, locale)}</span>
                      </div>
                    </label>
                    {isRemuxed && onDeleteSource ? (
                      <div className="flex justify-end px-3 pb-3 sm:px-4 sm:pb-4">
                        <Button
                          variant="danger"
                          size="sm"
                          disabled={loading || deletingSourceId !== null}
                          aria-label={`${text.scan.deleteSource}: ${source.name}`}
                          onClick={() => {
                            if (window.confirm(text.scan.deleteConfirm(source.name))) {
                              onDeleteSource(source.id);
                            }
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{deletingSourceId === source.id ? text.scan.deletingSource : text.scan.deleteSource}</span>
                        </Button>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}
