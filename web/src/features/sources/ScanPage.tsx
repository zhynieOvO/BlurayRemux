import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUp,
  Check,
  Clock,
  Disc3,
  Folder,
  HardDrive,
  LayoutGrid,
  List,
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
import { useSlidingIndicator } from '../../lib/useSlidingIndicator';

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

export type SortKey = 'modified' | 'name' | 'size';
export type SortOrder = 'asc' | 'desc';
export type RemuxFilter = 'all' | 'unremuxed' | 'remuxed';
export type SourceViewMode = 'grid' | 'compact';

export const sourceSortStorageKey = 'mkv-maker-source-sort';
export const sourceFilterStorageKey = 'mkv-maker-source-filter';
export const sourceViewStorageKey = 'mkv-maker-source-view';

const defaultSortOrderByKey: Record<SortKey, SortOrder> = {
  modified: 'desc',
  name: 'asc',
  size: 'desc',
};

function loadStoredSort(): { sortBy: SortKey; sortOrder: SortOrder } {
  const fallback = { sortBy: 'modified' as SortKey, sortOrder: 'desc' as SortOrder };
  if (typeof window === 'undefined') {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(sourceSortStorageKey);
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw) as { sortBy?: unknown; sortOrder?: unknown };
    const sortBy: SortKey =
      parsed.sortBy === 'modified' || parsed.sortBy === 'name' || parsed.sortBy === 'size'
        ? parsed.sortBy
        : fallback.sortBy;
    const sortOrder: SortOrder =
      parsed.sortOrder === 'asc' || parsed.sortOrder === 'desc'
        ? parsed.sortOrder
        : defaultSortOrderByKey[sortBy];
    return { sortBy, sortOrder };
  } catch {
    return fallback;
  }
}

function saveStoredSort(sortBy: SortKey, sortOrder: SortOrder): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(sourceSortStorageKey, JSON.stringify({ sortBy, sortOrder }));
  } catch {
    // Ignore storage quota or privacy-mode restrictions.
  }
}

function loadStoredRemuxFilter(): RemuxFilter {
  if (typeof window === 'undefined') {
    return 'all';
  }
  try {
    const raw = window.localStorage.getItem(sourceFilterStorageKey);
    if (raw === 'all' || raw === 'unremuxed' || raw === 'remuxed') {
      return raw;
    }
    return 'all';
  } catch {
    return 'all';
  }
}

function saveStoredRemuxFilter(filter: RemuxFilter): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(sourceFilterStorageKey, filter);
  } catch {
    // Ignore storage quota or privacy-mode restrictions.
  }
}

function loadStoredViewMode(): SourceViewMode {
  if (typeof window === 'undefined') {
    return 'grid';
  }
  try {
    const raw = window.localStorage.getItem(sourceViewStorageKey);
    return raw === 'compact' ? 'compact' : 'grid';
  } catch {
    return 'grid';
  }
}

function saveStoredViewMode(mode: SourceViewMode): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(sourceViewStorageKey, mode);
  } catch {
    // Ignore storage quota or privacy-mode restrictions.
  }
}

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
  const [remuxFilter, setRemuxFilter] = useState<RemuxFilter>(() => loadStoredRemuxFilter());
  const [viewMode, setViewMode] = useState<SourceViewMode>(() => loadStoredViewMode());
  const [sortState, setSortState] = useState(() => loadStoredSort());
  const { sortBy, sortOrder } = sortState;
  const filterGroupRef = useRef<HTMLDivElement | null>(null);
  const sortGroupRef = useRef<HTMLDivElement | null>(null);
  const viewGroupRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    saveStoredSort(sortBy, sortOrder);
  }, [sortBy, sortOrder]);

  useEffect(() => {
    saveStoredRemuxFilter(remuxFilter);
  }, [remuxFilter]);

  useEffect(() => {
    saveStoredViewMode(viewMode);
  }, [viewMode]);

  const remuxedSet = useMemo(() => new Set(remuxedSourceIds), [remuxedSourceIds]);
  const remuxedCount = useMemo(
    () => sources.reduce((count, source) => count + (remuxedSet.has(source.id) ? 1 : 0), 0),
    [remuxedSet, sources]
  );
  const unremuxedCount = sources.length - remuxedCount;

  const filterIndicator = useSlidingIndicator(filterGroupRef, '[aria-pressed="true"]', [
    remuxFilter,
    sources.length,
    remuxedCount,
    locale,
  ]);
  const sortIndicator = useSlidingIndicator(sortGroupRef, '[aria-pressed="true"]', [
    sortBy,
    sources.length,
    locale,
  ]);
  const viewIndicator = useSlidingIndicator(viewGroupRef, '[aria-pressed="true"]', [
    viewMode,
    sources.length,
    locale,
  ]);

  const handleSelectSortKey = (nextKey: SortKey) => {
    setSortState((current) => {
      if (current.sortBy === nextKey) {
        return {
          sortBy: nextKey,
          sortOrder: current.sortOrder === 'asc' ? 'desc' : 'asc',
        };
      }
      return {
        sortBy: nextKey,
        sortOrder: defaultSortOrderByKey[nextKey],
      };
    });
  };

  const handleToggleSortOrder = () => {
    setSortState((current) => ({
      ...current,
      sortOrder: current.sortOrder === 'asc' ? 'desc' : 'asc',
    }));
  };

  const visibleSources = useMemo(() => {
    const collator = new Intl.Collator(locale === 'zh' ? 'zh-CN' : 'en-US', {
      numeric: true,
      sensitivity: 'base',
    });
    const query = searchQuery.trim().toLowerCase();
    const filtered = sources.filter((source) => {
      if (remuxFilter === 'remuxed' && !remuxedSet.has(source.id)) {
        return false;
      }
      if (remuxFilter === 'unremuxed' && remuxedSet.has(source.id)) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        source.name.toLowerCase().includes(query) ||
        source.path.toLowerCase().includes(query)
      );
    });

    const direction = sortOrder === 'asc' ? 1 : -1;

    filtered.sort((a, b) => {
      let diff = 0;
      if (sortBy === 'name') {
        diff = collator.compare(a.name, b.name);
      } else if (sortBy === 'size') {
        diff = a.size - b.size;
      } else {
        const timeA = Date.parse(a.modifiedAt);
        const timeB = Date.parse(b.modifiedAt);
        diff = (Number.isFinite(timeA) ? timeA : 0) - (Number.isFinite(timeB) ? timeB : 0);
      }
      if (diff !== 0) {
        return diff * direction;
      }
      const nameDiff = collator.compare(a.name, b.name);
      if (nameDiff !== 0) {
        return nameDiff;
      }
      return collator.compare(a.path, b.path);
    });
    return filtered;
  }, [locale, remuxFilter, remuxedSet, searchQuery, sortBy, sortOrder, sources]);

  const typeLabel = (type: SourceEntry['type']) => {
    if (type === 'bdmv') {
      return text.scan.typeBDMV;
    }
    if (type === 'iso') {
      return text.scan.typeISO;
    }
    return type;
  };

  const filterOptions: { key: RemuxFilter; label: string; count: number }[] = [
    { key: 'all', label: text.scan.filterAll, count: sources.length },
    { key: 'unremuxed', label: text.scan.filterUnremuxed, count: unremuxedCount },
    { key: 'remuxed', label: text.scan.filterRemuxed, count: remuxedCount },
  ];

  const sortOptions: { key: SortKey; label: string }[] = [
    { key: 'modified', label: text.scan.sortByModified },
    { key: 'name', label: text.scan.sortByName },
    { key: 'size', label: text.scan.sortBySize },
  ];

  const activeOrderLabel = text.scan.sortOrderLabels[sortBy][sortOrder];
  const isFiltered = remuxFilter !== 'all' || searchQuery.trim().length > 0;

  return (
    <section className="space-y-4">
      <WorkflowHeader
        step={text.workbench.stepLabel(1)}
        title={text.scan.title}
        description={text.workbench.descriptions.scan}
        detail={
          sources.length > 0 ? (
            <span className="mac-pill">
              {visibleSources.length !== sources.length
                ? `${visibleSources.length} / ${sources.length}`
                : sources.length}
            </span>
          ) : undefined
        }
        actions={
          <>
            <Button variant="subtle" onClick={() => void onScan()} disabled={loading}>
              <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} aria-hidden="true" />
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
          className="mac-reveal flex items-start gap-2.5 rounded-2xl border border-[#d70015]/20 dark:border-[#ff453a]/30 bg-[#d70015]/[0.06] dark:bg-[#ff453a]/[0.12] px-3.5 py-2.5 text-xs text-[#b80012] dark:text-[#ff6961]"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span className="break-words">{error}</span>
        </div>
      ) : null}

      {sources.length === 0 ? (
        loading ? (
          <div className="space-y-3" aria-busy="true">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {[0, 1].map((idx) => (
                <div key={idx} className="mac-card p-4 space-y-3 animate-pulse">
                  <div className="flex items-center justify-between">
                    <div className="h-5 w-24 rounded-md bg-black/[0.07] dark:bg-white/[0.08]" />
                    <div className="h-4 w-4 rounded-full bg-black/[0.07] dark:bg-white/[0.08]" />
                  </div>
                  <div className="h-4 w-4/5 rounded bg-black/[0.07] dark:bg-white/[0.08]" />
                  <div className="h-3.5 w-3/5 rounded bg-black/[0.05] dark:bg-white/[0.06]" />
                </div>
              ))}
            </div>
            <p className="text-center text-xs text-[#6e6e73] dark:text-[#98989d]">{text.scan.scanningButton}</p>
          </div>
        ) : (
          <div className="mac-empty">
            <div className="mac-empty__icon">
              <HardDrive size={24} strokeWidth={1.8} aria-hidden="true" />
            </div>
            <h2 className="text-[15px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">{text.scan.empty}</h2>
            <p className="max-w-md text-[13px] text-[#515154] dark:text-[#aeaeb2]">{text.workbench.inputHint}</p>
            <div className="flex items-center gap-2 pt-1" aria-hidden="true">
              <span className="mac-pill">BDMV</span>
              <span className="mac-pill">ISO</span>
            </div>
          </div>
        )
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[13rem]">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6e6e73] dark:text-[#98989d]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={text.scan.searchPlaceholder}
                aria-label={text.scan.searchPlaceholder}
                className="mac-input mac-input--pill h-9 pl-9 pr-8 text-base sm:text-[13px] appearance-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={text.scan.clearSearch}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#98989d] dark:hover:text-[#f5f5f7] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <div
              ref={filterGroupRef}
              className="mac-segmented shrink-0"
              data-sliding={filterIndicator.visible ? 'true' : undefined}
              role="group"
              aria-label={text.scan.statusFilterAriaLabel}
            >
              {filterIndicator.visible ? (
                <span
                  aria-hidden="true"
                  className="mac-segmented__slider"
                  data-animated={filterIndicator.animated ? 'true' : undefined}
                  style={filterIndicator.style}
                />
              ) : null}
              {filterOptions.map((option) => {
                const isActive = remuxFilter === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    className="mac-segmented__btn"
                    aria-pressed={isActive}
                    aria-label={`${option.label} ${option.count}`}
                    onClick={() => setRemuxFilter(option.key)}
                  >
                    <span>{option.label}</span>
                    <span className="mac-segmented__count" aria-hidden="true">
                      {option.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div
                ref={sortGroupRef}
                className="mac-segmented"
                data-sliding={sortIndicator.visible ? 'true' : undefined}
                role="group"
                aria-label={text.scan.sortAriaLabel}
              >
                {sortIndicator.visible ? (
                  <span
                    aria-hidden="true"
                    className="mac-segmented__slider"
                    data-animated={sortIndicator.animated ? 'true' : undefined}
                    style={sortIndicator.style}
                  />
                ) : null}
                {sortOptions.map((option) => {
                  const isActive = sortBy === option.key;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      className="mac-segmented__btn"
                      aria-pressed={isActive}
                      onClick={() => handleSelectSortKey(option.key)}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>

              <Button
                variant="subtle"
                onClick={handleToggleSortOrder}
                aria-label={`${text.scan.sortDirectionToggle}: ${activeOrderLabel}`}
                title={`${text.scan.sortDirectionToggle} (${activeOrderLabel})`}
                className="h-9 px-3 text-xs font-medium min-w-[5.25rem]"
              >
                <ArrowUp
                  data-order={sortOrder}
                  className="h-3.5 w-3.5 text-[#0071e3] dark:text-[#0a84ff] shrink-0 mac-sort-arrow"
                  aria-hidden="true"
                />
                <span>{activeOrderLabel}</span>
              </Button>

              <div
                ref={viewGroupRef}
                className="mac-segmented shrink-0"
                data-sliding={viewIndicator.visible ? 'true' : undefined}
                role="group"
                aria-label={text.scan.viewAriaLabel}
              >
                {viewIndicator.visible ? (
                  <span
                    aria-hidden="true"
                    className="mac-segmented__slider"
                    data-animated={viewIndicator.animated ? 'true' : undefined}
                    style={viewIndicator.style}
                  />
                ) : null}
                <button
                  type="button"
                  className="mac-segmented__btn px-2"
                  aria-pressed={viewMode === 'grid'}
                  aria-label={text.scan.viewGrid}
                  title={text.scan.viewGrid}
                  onClick={() => setViewMode('grid')}
                >
                  <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="mac-segmented__btn px-2"
                  aria-pressed={viewMode === 'compact'}
                  aria-label={text.scan.viewCompact}
                  title={text.scan.viewCompact}
                  onClick={() => setViewMode('compact')}
                >
                  <List className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {visibleSources.length === 0 ? (
            <div className="mac-card mac-reveal px-6 py-10 text-center space-y-3">
              <p className="text-[13px] text-[#6e6e73] dark:text-[#98989d]">{text.scan.noSearchMatches}</p>
              {isFiltered ? (
                <Button
                  variant="subtle"
                  size="sm"
                  onClick={() => {
                    setRemuxFilter('all');
                    setSearchQuery('');
                  }}
                >
                  {text.scan.resetFilters}
                </Button>
              ) : null}
            </div>
          ) : viewMode === 'compact' ? (
            <div
              key="compact"
              data-view="compact"
              className="mac-card mac-view-enter overflow-hidden divide-y divide-black/[0.06] dark:divide-white/[0.07]"
            >
              {visibleSources.map((source) => {
                const isSelected = source.id === selectedSourceId;
                const isRemuxed = remuxedSet.has(source.id);
                return (
                  <div
                    key={source.id}
                    data-selected={isSelected || undefined}
                    className={cn(
                      'flex items-center gap-2.5 px-3.5 py-2.5 transition-[background-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
                      isSelected
                        ? 'bg-[#0071e3]/[0.075] dark:bg-[#0a84ff]/[0.15] shadow-[inset_3px_0_0_#0071e3] dark:shadow-[inset_3px_0_0_#0a84ff]'
                        : 'hover:bg-black/[0.025] dark:hover:bg-white/[0.03]'
                    )}
                  >
                    <label
                      className="group flex flex-1 min-w-0 items-center gap-2.5 cursor-pointer"
                      onDoubleClick={() => {
                        if (!loading) {
                          onSelectSource(source.id);
                          onNext();
                        }
                      }}
                    >
                      <input
                        type="radio"
                        name="source"
                        className="sr-only"
                        checked={isSelected}
                        onChange={() => onSelectSource(source.id)}
                        aria-label={text.scan.selectSource(source.name)}
                      />

                      <span
                        aria-hidden="true"
                        className={cn(
                          'h-4 w-4 rounded-full border flex items-center justify-center transition-colors shrink-0',
                          isSelected
                            ? 'border-[#0071e3] bg-[#0071e3] dark:border-[#0a84ff] dark:bg-[#0a84ff] text-white'
                            : 'border-black/20 dark:border-white/25 bg-white dark:bg-[#1c1c1e] group-hover:border-black/35 dark:group-hover:border-white/40'
                        )}
                      >
                        {isSelected ? <Check className="h-2.5 w-2.5 stroke-[3]" /> : null}
                      </span>

                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10.5px] font-semibold ring-1 ring-inset shrink-0',
                          source.type === 'iso'
                            ? 'bg-[#5856d6]/10 text-[#4845c7] ring-[#5856d6]/20 dark:bg-[#5e5ce6]/18 dark:text-[#a2a0ff] dark:ring-[#5e5ce6]/30'
                            : 'bg-[#0071e3]/10 text-[#0066cc] ring-[#0071e3]/20 dark:bg-[#0a84ff]/18 dark:text-[#5ac8fa] dark:ring-[#0a84ff]/30'
                        )}
                      >
                        {typeLabel(source.type)}
                      </span>

                      <span
                        className="flex-1 min-w-0 text-[13px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7] leading-snug break-all"
                        title={`${source.name}\n${source.path}`}
                      >
                        {source.name}
                      </span>

                      <span className="shrink-0 flex items-center gap-2.5">
                        {isRemuxed ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#1a7f37]/10 px-2 py-0.5 text-[10.5px] font-semibold text-[#1a7f37] ring-1 ring-inset ring-[#1a7f37]/20 dark:bg-[#30d158]/16 dark:text-[#30d158] dark:ring-[#30d158]/30">
                            <Check className="h-2.5 w-2.5" strokeWidth={2.5} aria-hidden="true" />
                            {text.scan.remuxedBadge}
                          </span>
                        ) : null}
                        <span className="text-xs font-medium text-[#515154] dark:text-[#aeaeb2] tabular-nums w-[4.4rem] text-right">
                          {formatBytes(source.size)}
                        </span>
                        <span className="hidden md:inline text-[11.5px] text-[#6e6e73] dark:text-[#98989d] tabular-nums whitespace-nowrap">
                          {formatModifiedDate(source.modifiedAt, locale)}
                        </span>
                      </span>
                    </label>

                    {isRemuxed && onDeleteSource ? (
                      <Button
                        variant="danger"
                        size="sm"
                        disabled={loading || deletingSourceId !== null}
                        aria-label={`${text.scan.deleteSource}: ${source.name}`}
                        className="h-7 px-2 text-xs shrink-0"
                        onClick={() => {
                          if (window.confirm(text.scan.deleteConfirm(source.name))) {
                            onDeleteSource(source.id);
                          }
                        }}
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        <span className="hidden sm:inline">
                          {deletingSourceId === source.id ? text.scan.deletingSource : text.scan.deleteSource}
                        </span>
                      </Button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ) : (
            <div key="grid" data-view="grid" className="mac-view-enter grid grid-cols-1 lg:grid-cols-2 gap-3">
              {visibleSources.map((source) => {
                const isSelected = source.id === selectedSourceId;
                const isRemuxed = remuxedSet.has(source.id);
                return (
                  <div
                    key={source.id}
                    data-selected={isSelected || undefined}
                    className={cn(
                      'mac-card mac-card--interactive overflow-hidden',
                      isSelected
                        ? 'border-[#0071e3] dark:border-[#0a84ff] bg-[#0071e3]/[0.07] dark:bg-[#0a84ff]/[0.15] ring-2 ring-[#0071e3]/22 dark:ring-[#0a84ff]/34'
                        : 'hover:border-white dark:hover:border-white/25'
                    )}
                  >
                    <label
                      className="group relative flex flex-col gap-2.5 p-4 cursor-pointer"
                      onDoubleClick={() => {
                        if (!loading) {
                          onSelectSource(source.id);
                          onNext();
                        }
                      }}
                    >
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
                              'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset',
                              source.type === 'iso'
                                ? 'bg-[#5856d6]/10 text-[#4845c7] ring-[#5856d6]/20 dark:bg-[#5e5ce6]/18 dark:text-[#a2a0ff] dark:ring-[#5e5ce6]/30'
                                : 'bg-[#0071e3]/10 text-[#0066cc] ring-[#0071e3]/20 dark:bg-[#0a84ff]/18 dark:text-[#5ac8fa] dark:ring-[#0a84ff]/30'
                            )}
                          >
                            {source.type === 'iso' ? (
                              <Disc3 className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <Folder className="h-3 w-3" aria-hidden="true" />
                            )}
                            {typeLabel(source.type)}
                          </span>
                          <span className="text-xs font-medium text-[#515154] dark:text-[#aeaeb2] tabular-nums">
                            {formatBytes(source.size)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {isRemuxed ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#1a7f37]/10 px-2 py-0.5 text-[11px] font-semibold text-[#1a7f37] ring-1 ring-inset ring-[#1a7f37]/20 dark:bg-[#30d158]/16 dark:text-[#30d158] dark:ring-[#30d158]/30">
                              <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                              {text.scan.remuxedBadge}
                            </span>
                          ) : null}
                          <span
                            aria-hidden="true"
                            className={cn(
                              'h-[18px] w-[18px] rounded-full border flex items-center justify-center transition-colors shrink-0',
                              isSelected
                                ? 'border-[#0071e3] bg-[#0071e3] dark:border-[#0a84ff] dark:bg-[#0a84ff] text-white'
                                : 'border-black/20 dark:border-white/25 bg-white dark:bg-[#1c1c1e] group-hover:border-black/35 dark:group-hover:border-white/40'
                            )}
                          >
                            {isSelected ? <Check className="h-2.5 w-2.5 stroke-[3]" /> : null}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1 min-w-0">
                        <div
                          className="text-[14px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] leading-snug break-all"
                          title={source.name}
                        >
                          {source.name}
                        </div>
                        <div
                          className="font-mono text-[11.5px] text-[#6e6e73] dark:text-[#98989d] leading-relaxed break-all"
                          title={source.path}
                        >
                          {source.path}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-[11.5px] text-[#6e6e73] dark:text-[#98989d] tabular-nums">
                        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>{formatModifiedDate(source.modifiedAt, locale)}</span>
                      </div>
                    </label>

                    {isRemuxed && onDeleteSource ? (
                      <div className="flex justify-end border-t border-black/[0.06] dark:border-white/[0.08] bg-white/35 dark:bg-white/[0.03] px-4 py-2">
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
                          <span>
                            {deletingSourceId === source.id ? text.scan.deletingSource : text.scan.deleteSource}
                          </span>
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
