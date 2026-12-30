import { useEffect, useRef } from 'react';
import { AlertCircle, ArrowLeft, FileVideo, Loader2, Play, RotateCcw, Square } from 'lucide-react';
import type { Draft, DraftTrack, Job, ParsedBDInfo, SourceEntry } from '../../api/types';
import { Button } from '../../components/Button';
import { StatusBadge } from '../../components/StatusBadge';
import { WorkflowHeader } from '../../components/WorkflowHeader';
import { getMessages, type Locale } from '../../i18n';
import { cn } from '../../lib/cn';

type ReviewPageProps = {
  locale?: Locale;
  source?: SourceEntry | null;
  bdinfo?: ParsedBDInfo | null;
  draft?: Draft | null;
  outputFilename?: string;
  outputPath?: string;
  submitting: boolean;
  stoppingJob?: boolean;
  startDisabled: boolean;
  submitError: string | null;
  overwriteConflictPath?: string | null;
  currentJob: Job | null;
  currentLog: string;
  onBack: () => void;
  onStartNextRemux: () => Promise<void> | void;
  onStopCurrentJob?: () => Promise<void> | void;
  onSubmit: () => Promise<void> | void;
  onConfirmOverwrite?: () => Promise<void> | void;
  onCancelOverwrite?: () => void;
};

type TrackRowItem = {
  key: string;
  kind: 'video' | 'audio' | 'subtitle';
  kindLabel: string;
  name: string;
  language?: string;
  isDefault?: boolean;
};

function buildTrackRows(draft: Draft, locale: Locale): TrackRowItem[] {
  const text = getMessages(locale);
  const rows: TrackRowItem[] = [
    {
      key: 'video',
      kind: 'video',
      kindLabel: text.review.video,
      name: draft.video.name,
    },
  ];

  const pushTrack = (track: DraftTrack, kind: 'audio' | 'subtitle', kindLabel: string) => {
    rows.push({
      key: `${kind}-${track.id}`,
      kind,
      kindLabel,
      name: track.name,
      language: track.language,
      isDefault: track.default,
    });
  };

  for (const track of draft.audio) {
    if (track.selected) {
      pushTrack(track, 'audio', text.review.audio);
    }
  }
  for (const track of draft.subtitles) {
    if (track.selected) {
      pushTrack(track, 'subtitle', text.review.subtitle);
    }
  }

  return rows;
}

export function ReviewPage({
  locale = 'zh',
  draft,
  outputFilename,
  outputPath,
  submitting,
  stoppingJob = false,
  startDisabled,
  submitError,
  overwriteConflictPath = null,
  currentJob,
  currentLog,
  onBack,
  onStartNextRemux,
  onStopCurrentJob = () => {},
  onSubmit,
  onConfirmOverwrite = () => {},
  onCancelOverwrite = () => {},
}: ReviewPageProps) {
  const text = getMessages(locale);
  const logRef = useRef<HTMLPreElement | null>(null);
  const trackRows = draft ? buildTrackRows(draft, locale) : [];
  const isRunning = currentJob?.status === 'running';
  const isFinished = currentJob?.status === 'succeeded' || currentJob?.status === 'failed';
  const isSucceeded = currentJob?.status === 'succeeded';
  const showStartButton = Boolean(draft) && (!currentJob || currentJob.status === 'failed');
  const progressPercent =
    currentJob?.status === 'succeeded'
      ? 100
      : Math.max(0, Math.min(100, currentJob?.progressPercent ?? 0));

  useEffect(() => {
    if (!logRef.current) {
      return;
    }
    logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [currentLog, currentJob?.id]);

  return (
    <section className="space-y-4">
      <WorkflowHeader
        step={text.workbench.stepLabel(4)}
        title={text.review.title}
        description={text.workbench.descriptions.review}
      />

      {draft && !currentJob && (outputPath || outputFilename) ? (
        <div className="mac-card p-3.5 sm:p-4 flex items-center gap-3.5">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#0071e3]/10 dark:bg-[#0a84ff]/18 text-[#0066cc] dark:text-[#5ac8fa]">
            <FileVideo size={20} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[11.5px] font-medium text-[#6e6e73] dark:text-[#98989d]">{text.review.path}</p>
            <p className="font-mono text-[13px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7] break-all">
              {outputPath || outputFilename}
            </p>
          </div>
        </div>
      ) : null}

      {draft ? (
        <section className="mac-card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-black/[0.06] dark:border-white/[0.08]">
            <h2 className="text-[14px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
              {text.review.finalTrackList}
            </h2>
            <span className="mac-pill">{trackRows.length}</span>
          </div>
          <ol className="divide-y divide-black/[0.06] dark:divide-white/[0.07]">
            {trackRows.map((row, index) => (
              <li
                key={row.key}
                className="flex flex-wrap items-center gap-2 sm:gap-3 px-4 py-2.5 text-[13px]"
              >
                <span className="w-5 text-xs font-mono text-[#6e6e73] dark:text-[#98989d] tabular-nums">
                  {index + 1}
                </span>
                <span
                  className={cn(
                    'inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold',
                    row.kind === 'video' &&
                      'bg-black/[0.06] text-[#1d1d1f] dark:bg-white/[0.1] dark:text-[#f5f5f7]',
                    row.kind === 'audio' &&
                      'bg-[#0071e3]/10 text-[#0066cc] dark:bg-[#0a84ff]/18 dark:text-[#5ac8fa]',
                    row.kind === 'subtitle' &&
                      'bg-[#5856d6]/10 text-[#4845c7] dark:bg-[#5e5ce6]/18 dark:text-[#a2a0ff]'
                  )}
                >
                  {row.kindLabel}
                </span>
                <span className="font-medium text-[#1d1d1f] dark:text-[#f5f5f7] break-words">{row.name}</span>
                {row.language ? (
                  <span className="rounded-md bg-black/[0.05] dark:bg-white/[0.08] px-1.5 py-0.5 font-mono text-xs text-[#515154] dark:text-[#aeaeb2]">
                    {row.language}
                  </span>
                ) : null}
                {row.isDefault ? (
                  <span className="rounded-full bg-[#1a7f37]/10 dark:bg-[#30d158]/16 px-2 py-0.5 text-[11px] font-semibold text-[#1a7f37] dark:text-[#30d158]">
                    {text.review.defaultFlag}
                  </span>
                ) : null}
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <div className="mac-card px-4 py-3 text-[13px] text-[#515154] dark:text-[#aeaeb2]">
          {text.review.monitorOnlyHint}
        </div>
      )}

      {overwriteConflictPath ? (
        <section
          role="alert"
          className="mac-reveal rounded-2xl border border-[#d70015]/25 dark:border-[#ff453a]/35 bg-[#d70015]/[0.06] dark:bg-[#ff453a]/[0.12] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="space-y-1 min-w-0">
            <strong className="block text-[13.5px] font-semibold text-[#9c000f] dark:text-[#ff8a80]">
              {text.review.overwriteConflictTitle}
            </strong>
            <p className="text-xs text-[#b80012] dark:text-[#ff6961] break-all">
              {text.review.overwriteConflictHint(overwriteConflictPath)}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="danger"
              size="sm"
              onClick={() => void onConfirmOverwrite()}
              disabled={submitting || startDisabled || stoppingJob}
            >
              {text.review.confirmOverwriteButton}
            </Button>
            <Button variant="subtle" size="sm" onClick={onCancelOverwrite} disabled={submitting}>
              {text.review.cancelOverwriteButton}
            </Button>
          </div>
        </section>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        {draft ? (
          <Button variant="subtle" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{text.review.backButton}</span>
          </Button>
        ) : (
          <div />
        )}

        <div className="flex flex-wrap items-center gap-2.5 ml-auto">
          {isRunning ? (
            <Button
              variant="danger"
              onClick={() => void onStopCurrentJob()}
              disabled={submitting || stoppingJob}
            >
              {stoppingJob ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
              ) : (
                <Square className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
              )}
              <span>{stoppingJob ? text.review.stoppingRemuxButton : text.review.stopRemuxButton}</span>
            </Button>
          ) : null}

          {isFinished && !isSucceeded ? (
            <Button
              variant={showStartButton ? 'subtle' : 'primary'}
              onClick={() => void onStartNextRemux()}
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{text.review.startNextRemuxButton}</span>
            </Button>
          ) : null}

          {showStartButton ? (
            <Button
              variant="primary"
              onClick={() => void onSubmit()}
              disabled={submitting || startDisabled || stoppingJob}
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
              )}
              <span>{submitting ? text.review.startingRemuxButton : text.review.startRemuxButton}</span>
            </Button>
          ) : null}

          {isSucceeded ? (
            <Button variant="primary" onClick={() => void onStartNextRemux()}>
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{text.review.startNextRemuxButton}</span>
            </Button>
          ) : null}
        </div>
      </div>

      {submitError ? (
        <div
          role="alert"
          className="mac-reveal flex items-start gap-2.5 rounded-2xl border border-[#d70015]/20 dark:border-[#ff453a]/30 bg-[#d70015]/[0.06] dark:bg-[#ff453a]/[0.12] px-3.5 py-2.5 text-xs text-[#b80012] dark:text-[#ff6961]"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span className="break-words">{submitError}</span>
        </div>
      ) : null}

      {currentJob ? (
        <section className="mac-card mac-reveal p-4 sm:p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-0.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6e6e73] dark:text-[#98989d]">
                {text.review.currentRemux}
              </p>
              <h2 className="text-[15px] sm:text-base font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] break-all">
                {currentJob.outputName}
              </h2>
            </div>
            <StatusBadge status={currentJob.status} locale={locale} />
          </div>

          {currentJob.outputPath ? (
            <div className="rounded-2xl bg-white/50 dark:bg-[#0e121b]/65 border border-white/65 dark:border-white/[0.1] px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2.5 text-xs">
              <span className="font-medium text-[#666c7a] dark:text-[#96a0b4] shrink-0">{text.review.path}</span>
              <span className="font-mono text-[#14171f] dark:text-[#f5f7fc] break-all">{currentJob.outputPath}</span>
            </div>
          ) : null}

          <div className="space-y-2">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-medium text-[#515154] dark:text-[#aeaeb2]">{text.review.progress}</span>
              <strong className="font-mono text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tabular-nums">
                {progressPercent}%
              </strong>
            </div>
            <div
              className="h-2.5 w-full rounded-full bg-black/[0.08] dark:bg-white/[0.1] overflow-hidden"
              role="progressbar"
              aria-label={text.review.progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPercent}
            >
              <div
                className={cn(
                  'h-full rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                  currentJob.status === 'succeeded' && 'bg-[#1a7f37] dark:bg-[#30d158]',
                  currentJob.status === 'failed' && 'bg-[#d70015] dark:bg-[#ff453a]',
                  currentJob.status === 'running' && 'bg-[#0071e3] dark:bg-[#0a84ff] mac-progress-bar__sheen'
                )}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {currentJob.message ? (
            <p className="text-xs text-[#d70015] dark:text-[#ff6961] break-words">{currentJob.message}</p>
          ) : null}

          {currentJob.commandPreview ? (
            <div className="space-y-1.5">
              <h3 className="text-xs font-medium text-[#6e6e73] dark:text-[#98989d]">{text.review.commandPreview}</h3>
              <pre className="rounded-2xl bg-[#121622]/90 dark:bg-[#0a0d15]/85 text-[#dbe3f2] border border-white/[0.1] font-mono text-xs leading-relaxed p-3.5 overflow-auto max-h-40">
                {currentJob.commandPreview}
              </pre>
            </div>
          ) : null}

          <div className="space-y-1.5">
            <h3 className="text-xs font-medium text-[#666c7a] dark:text-[#96a0b4]">{text.review.logOutput}</h3>
            <pre
              ref={logRef}
              className="rounded-2xl bg-[#121622]/90 dark:bg-[#0a0d15]/85 text-[#f2f5fa] border border-white/[0.1] font-mono text-xs leading-relaxed p-3.5 overflow-auto max-h-72 sm:max-h-96"
            >
              {currentLog || text.review.waitingForLogOutput}
            </pre>
          </div>
        </section>
      ) : null}
    </section>
  );
}
