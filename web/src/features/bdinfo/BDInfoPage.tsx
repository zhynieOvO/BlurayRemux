import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, Disc3, Folder, Loader2, X } from 'lucide-react';
import type { ParsedBDInfo, SourceEntry } from '../../api/types';
import { Button } from '../../components/Button';
import { WorkflowHeader } from '../../components/WorkflowHeader';
import { getMessages, type Locale } from '../../i18n';
import { sampleBDInfo } from './sampleBDInfo';

type BDInfoPageProps = {
  locale?: Locale;
  source: SourceEntry;
  bdinfoText: string;
  parsed: ParsedBDInfo | null;
  error: string | null;
  loading: boolean;
  onBack: () => void;
  onTextChange: (value: string) => void;
  onSubmit: () => Promise<void> | void;
};

export function BDInfoPage({
  locale = 'zh',
  source,
  bdinfoText,
  error,
  loading,
  onBack,
  onTextChange,
  onSubmit,
}: BDInfoPageProps) {
  const text = getMessages(locale);
  const trimmed = bdinfoText.trim();
  const lineCount = trimmed ? bdinfoText.split(/\r?\n/).length : 0;
  const hasPlaylistReport = /playlist\s+report/i.test(bdinfoText);

  return (
    <section className="space-y-4">
      <WorkflowHeader
        step={text.workbench.stepLabel(2)}
        title={text.bdinfo.title}
        description={text.workbench.descriptions.bdinfo}
      />

      <div className="mac-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] dark:border-white/[0.08] px-4 py-3 bg-black/[0.015] dark:bg-white/[0.02]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#6e6e73] dark:text-[#98989d] shrink-0">
              {text.bdinfo.selectedSourceLabel}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-[#0071e3]/10 dark:bg-[#0a84ff]/18 px-1.5 py-0.5 text-[11px] font-semibold text-[#0066cc] dark:text-[#5ac8fa] shrink-0">
              {source.type === 'iso' ? (
                <Disc3 className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Folder className="h-3 w-3" aria-hidden="true" />
              )}
              {source.type.toUpperCase()}
            </span>
            <span className="text-[13px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7] truncate" title={source.name}>
              {source.name}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {hasPlaylistReport ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#1a7f37]/10 dark:bg-[#30d158]/16 px-2 py-0.5 text-[11px] font-semibold text-[#1a7f37] dark:text-[#30d158]">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                {text.bdinfo.playlistDetected}
              </span>
            ) : null}
            {lineCount > 0 ? (
              <span className="mac-pill">{text.bdinfo.linesCount(lineCount)}</span>
            ) : null}
          </div>
        </div>

        <div className="p-3 sm:p-5 space-y-3.5">
          <div className="relative">
            <textarea
              value={bdinfoText}
              onChange={(event) => onTextChange(event.target.value)}
              rows={14}
              spellCheck={false}
              autoCapitalize="off"
              placeholder={text.bdinfo.placeholder}
              aria-label={text.bdinfo.placeholder}
              className="mac-input min-h-60 sm:min-h-72 bg-[#f5f5f7]/65 dark:bg-[#161618] focus:bg-white dark:focus:bg-[#1c1c1e] p-3 sm:p-3.5 pr-10 font-mono text-base sm:text-[12.5px] leading-relaxed resize-y"
            />
            {bdinfoText && !loading ? (
              <button
                type="button"
                onClick={() => onTextChange('')}
                aria-label={text.bdinfo.clearButton}
                className="absolute top-2.5 right-2.5 rounded-md p-1.5 text-[#6e6e73] hover:text-[#1d1d1f] hover:bg-black/[0.06] dark:text-[#98989d] dark:hover:text-[#f5f5f7] dark:hover:bg-white/[0.1] cursor-pointer transition-colors"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          {loading ? (
            <div
              role="status"
              className="flex items-center gap-2.5 rounded-xl border border-[#0071e3]/20 dark:border-[#0a84ff]/30 bg-[#0071e3]/[0.06] dark:bg-[#0a84ff]/[0.14] px-3.5 py-2.5 text-xs text-[#0055ad] dark:text-[#70c0ff]"
            >
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#0071e3] dark:text-[#0a84ff]" aria-hidden="true" />
              <span>{text.bdinfo.resolvingHint}</span>
            </div>
          ) : null}

          {error ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[#d70015]/20 dark:border-[#ff453a]/30 bg-[#d70015]/[0.06] dark:bg-[#ff453a]/[0.12] px-3.5 py-2.5 text-xs text-[#b80012] dark:text-[#ff6961]"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="break-words">{error}</span>
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-3 pt-0.5">
            <Button variant="subtle" onClick={onBack}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{text.bdinfo.backButton}</span>
            </Button>
            <Button onClick={() => void onSubmit()} disabled={!trimmed || loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              <span>{loading ? text.bdinfo.submittingButton : text.bdinfo.submitButton}</span>
              {!loading ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
            </Button>
          </div>
        </div>
      </div>

      <details className="mac-card group overflow-hidden">
        <summary className="flex items-center gap-2 px-4 py-3 text-xs font-medium text-[#515154] hover:text-[#1d1d1f] dark:text-[#aeaeb2] dark:hover:text-[#f5f5f7] cursor-pointer select-none list-none [&::-webkit-details-marker]:hidden">
          <ChevronRight
            className="h-3.5 w-3.5 transition-transform duration-150 group-open:rotate-90"
            aria-hidden="true"
          />
          <span>{text.bdinfo.sampleTitle}</span>
        </summary>
        <div className="px-3 sm:px-4 pb-3 sm:pb-4">
          <pre className="rounded-xl bg-[#1d1d1f] dark:bg-[#141416] text-[#e5e5ea] border border-white/[0.08] font-mono text-xs leading-relaxed p-3.5 overflow-auto max-h-72">
            {sampleBDInfo}
          </pre>
        </div>
      </details>
    </section>
  );
}
