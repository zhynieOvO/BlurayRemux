import { useRef, useState } from 'react';
import type { DragEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  GripVertical,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { Draft, DraftTrack, ResolveWarning } from '../../api/types';
import { Button } from '../../components/Button';
import { WorkflowHeader } from '../../components/WorkflowHeader';
import { Switch } from '../../components/Switch';
import { formatResolveWarning, getMessages, type Locale } from '../../i18n';
import { cn } from '../../lib/cn';
import { validateOutputFilename } from './filename';
import { formatVideoSourceAttributes } from './videoAttributes';
import {
  applyRecommendedTrackSelection,
  moveTrackRow,
  setAllTracksSelected,
  setExclusiveDefault,
  toggleTrackForced,
  toggleTrackSelected,
} from './trackTable';

const commonTrackLanguages = [
  'eng',
  'chi',
  'zh-Hans',
  'zh-Hant',
  'zh-HK',
  'zh-TW',
  'jpn',
  'kor',
  'fre',
  'ger',
  'spa',
  'ita',
  'rus',
  'por',
  'dut',
  'und',
];

type TrackEditorPageProps = {
  locale?: Locale;
  draft: Draft;
  warnings?: ResolveWarning[];
  filenamePreview?: string;
  outputFilename?: string;
  filenameEdited?: boolean;
  onFilenameChange?: (value: string) => void;
  onResetFilename?: () => void;
  onChange: (next: Draft) => void;
  onBack?: () => void;
  onNext?: () => void;
};

type TrackGroup = 'audio' | 'subtitles';

const inputBaseClass = 'mac-input h-9 px-3 text-base sm:text-[13px]';

function moveTrackByOffset(tracks: DraftTrack[], trackId: string, offset: -1 | 1): DraftTrack[] {
  const index = tracks.findIndex((track) => track.id === trackId);
  const nextIndex = index + offset;
  if (index < 0 || nextIndex < 0 || nextIndex >= tracks.length) {
    return tracks;
  }
  const next = [...tracks];
  const [moved] = next.splice(index, 1);
  next.splice(nextIndex, 0, moved);
  return next;
}

export function TrackEditorPage({
  locale = 'zh',
  draft,
  warnings = [],
  filenamePreview,
  outputFilename,
  filenameEdited = false,
  onFilenameChange,
  onResetFilename,
  onChange,
  onBack,
  onNext,
}: TrackEditorPageProps) {
  const text = getMessages(locale);
  const dragRef = useRef<{ group: TrackGroup; trackId: string } | null>(null);
  const [dropTarget, setDropTarget] = useState<{ group: TrackGroup; trackId: string } | null>(null);
  const filenameError = onFilenameChange ? validateOutputFilename(outputFilename || '') : null;
  const videoAttributes = formatVideoSourceAttributes(draft.video);

  const updateVideoName = (name: string) => {
    onChange({ ...draft, video: { ...draft.video, name } });
  };

  const updateTitle = (title: string) => {
    onChange({ ...draft, title });
  };

  const updateReleaseGroup = (releaseGroup: string) => {
    onChange({ ...draft, releaseGroup });
  };

  const updateAudio = (audio: DraftTrack[]) => {
    onChange({ ...draft, audio });
  };

  const updateSubtitles = (subtitles: DraftTrack[]) => {
    onChange({ ...draft, subtitles });
  };

  const updateAudioTrack = (trackId: string, updater: (track: DraftTrack) => DraftTrack) => {
    updateAudio(draft.audio.map((track) => (track.id === trackId ? updater(track) : track)));
  };

  const updateSubtitleTrack = (trackId: string, updater: (track: DraftTrack) => DraftTrack) => {
    updateSubtitles(draft.subtitles.map((track) => (track.id === trackId ? updater(track) : track)));
  };

  const handleDragStart = (event: DragEvent<HTMLButtonElement>, group: TrackGroup, trackId: string) => {
    dragRef.current = { group, trackId };
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', trackId);
  };

  const handleDragEnd = () => {
    dragRef.current = null;
    setDropTarget(null);
  };

  const handleDrop = (
    event: DragEvent<HTMLTableRowElement>,
    group: TrackGroup,
    targetTrackId: string
  ) => {
    event.preventDefault();
    const sourceId =
      (dragRef.current?.group === group && dragRef.current.trackId) ||
      event.dataTransfer.getData('text/plain');
    setDropTarget(null);
    if (!sourceId || sourceId === targetTrackId) {
      return;
    }
    if (group === 'audio') {
      updateAudio(moveTrackRow(draft.audio, sourceId, targetTrackId));
      return;
    }
    updateSubtitles(moveTrackRow(draft.subtitles, sourceId, targetTrackId));
  };

  const handleReorderByOffset = (group: TrackGroup, trackId: string, offset: -1 | 1) => {
    if (group === 'audio') {
      updateAudio(moveTrackByOffset(draft.audio, trackId, offset));
      return;
    }
    updateSubtitles(moveTrackByOffset(draft.subtitles, trackId, offset));
  };

  const handleKeyboardReorder = (group: TrackGroup, trackId: string, key: string) => {
    if (key !== 'ArrowUp' && key !== 'ArrowDown') {
      return;
    }
    handleReorderByOffset(group, trackId, key === 'ArrowUp' ? -1 : 1);
  };

  const renderTrackTable = (group: TrackGroup, tracks: DraftTrack[]) => {
    const isAudioTable = group === 'audio';

    return (
      <div className="md:overflow-x-auto">
        <table className="w-full border-collapse text-[13px] max-md:block">
          <colgroup className="max-md:hidden">
            <col className="w-24" />
            <col className="w-14" />
            <col />
            <col className="w-28" />
            {isAudioTable ? <col className="w-44" /> : null}
            <col className="w-16" />
            <col className="w-16" />
            {!isAudioTable ? <col className="w-16" /> : null}
          </colgroup>
          <thead className="max-md:sr-only border-b border-black/[0.06] dark:border-white/[0.08] bg-black/[0.02] dark:bg-white/[0.025]">
            <tr>
              <th scope="col" className="px-3 py-2.5 text-left text-[11px] font-semibold text-[#6e6e73] dark:text-[#98989d]">
                {text.editor.columns.drag}
              </th>
              <th scope="col" className="px-3 py-2.5 text-left text-[11px] font-semibold text-[#6e6e73] dark:text-[#98989d]">
                {text.editor.columns.id}
              </th>
              <th scope="col" className="px-3 py-2.5 text-left text-[11px] font-semibold text-[#6e6e73] dark:text-[#98989d]">
                {text.editor.columns.track}
              </th>
              <th scope="col" className="px-3 py-2.5 text-left text-[11px] font-semibold text-[#6e6e73] dark:text-[#98989d]">
                {text.editor.columns.language}
              </th>
              {isAudioTable ? (
                <th scope="col" className="px-3 py-2.5 text-left text-[11px] font-semibold text-[#6e6e73] dark:text-[#98989d]">
                  {text.editor.columns.audioFormat}
                </th>
              ) : null}
              <th scope="col" className="px-3 py-2.5 text-center text-[11px] font-semibold text-[#6e6e73] dark:text-[#98989d]">
                {text.editor.columns.include}
              </th>
              <th scope="col" className="px-3 py-2.5 text-center text-[11px] font-semibold text-[#6e6e73] dark:text-[#98989d]">
                {text.editor.columns.default}
              </th>
              {!isAudioTable ? (
                <th scope="col" className="px-3 py-2.5 text-center text-[11px] font-semibold text-[#6e6e73] dark:text-[#98989d]">
                  {text.editor.columns.forced}
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.07] max-md:block">
            {tracks.map((track, index) => {
              const isDropTarget = dropTarget?.group === group && dropTarget.trackId === track.id;
              return (
                <tr
                  key={track.id}
                  className={cn(
                    'transition-colors max-md:grid max-md:grid-cols-12 max-md:gap-x-2 max-md:gap-y-2 max-md:p-3 max-md:items-center',
                    track.selected
                      ? 'bg-transparent hover:bg-black/[0.015] dark:hover:bg-white/[0.025]'
                      : 'bg-black/[0.02] dark:bg-black/[0.16]',
                    isDropTarget &&
                      'is-drop-target bg-[#0071e3]/[0.07] dark:bg-[#0a84ff]/[0.14] md:[&>td]:border-t-2 md:[&>td]:border-t-[#0071e3] dark:md:[&>td]:border-t-[#0a84ff] max-md:ring-2 max-md:ring-inset max-md:ring-[#0071e3] dark:max-md:ring-[#0a84ff]'
                  )}
                  onDragEnter={() => setDropTarget({ group, trackId: track.id })}
                  onDragLeave={() =>
                    setDropTarget((current) => {
                      if (current?.group === group && current.trackId === track.id) {
                        return null;
                      }
                      return current;
                    })
                  }
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDropTarget({ group, trackId: track.id });
                    if (event.dataTransfer) {
                      event.dataTransfer.dropEffect = 'move';
                    }
                  }}
                  onDrop={(event) => handleDrop(event, group, track.id)}
                >
                  <td
                    className={cn(
                      'md:px-3 md:py-2.5 max-md:order-3 max-md:flex max-md:justify-end',
                      isAudioTable ? 'max-md:col-span-4' : 'max-md:col-span-6'
                    )}
                  >
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={text.editor.dragTrack(track.name)}
                        draggable
                        onDragStart={(event) => handleDragStart(event, group, track.id)}
                        onDragEnd={handleDragEnd}
                        onKeyDown={(event) => handleKeyboardReorder(group, track.id, event.key)}
                        className="hidden md:inline-flex items-center justify-center h-7 w-7 rounded-md text-[#6e6e73] hover:text-[#1d1d1f] hover:bg-black/[0.06] dark:text-[#98989d] dark:hover:text-[#f5f5f7] dark:hover:bg-white/[0.08] cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3]/45"
                      >
                        <GripVertical className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={text.editor.moveUp(track.name)}
                        disabled={index === 0}
                        onClick={() => handleReorderByOffset(group, track.id, -1)}
                        className="inline-flex items-center justify-center h-8 w-8 md:h-7 md:w-7 rounded-md border border-black/10 dark:border-white/12 bg-white dark:bg-[#2c2c30] text-[#515154] dark:text-[#aeaeb2] hover:bg-[#f5f5f7] dark:hover:bg-[#36363b] hover:text-[#1d1d1f] dark:hover:text-[#f5f5f7] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                      >
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={text.editor.moveDown(track.name)}
                        disabled={index === tracks.length - 1}
                        onClick={() => handleReorderByOffset(group, track.id, 1)}
                        className="inline-flex items-center justify-center h-8 w-8 md:h-7 md:w-7 rounded-md border border-black/10 dark:border-white/12 bg-white dark:bg-[#2c2c30] text-[#515154] dark:text-[#aeaeb2] hover:bg-[#f5f5f7] dark:hover:bg-[#36363b] hover:text-[#1d1d1f] dark:hover:text-[#f5f5f7] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                      >
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>

                  <td
                    className={cn(
                      'md:px-3 md:py-2.5 max-md:order-1',
                      isAudioTable ? 'max-md:col-span-2' : 'max-md:col-span-6'
                    )}
                  >
                    <span
                      className={cn(
                        'inline-flex items-center rounded-md bg-black/[0.05] dark:bg-white/[0.08] px-1.5 py-0.5 font-mono text-xs font-medium',
                        track.selected ? 'text-[#1d1d1f] dark:text-[#f5f5f7]' : 'text-[#6e6e73] dark:text-[#8e8e93]'
                      )}
                    >
                      {track.id}
                    </span>
                  </td>

                  <td className="md:px-3 md:py-2.5 max-md:col-span-8 max-md:order-4">
                    <input
                      type="text"
                      aria-label={text.editor.trackName(track.name)}
                      value={track.name}
                      onChange={(event) => {
                        if (group === 'audio') {
                          updateAudioTrack(track.id, (current) => ({ ...current, name: event.target.value }));
                          return;
                        }
                        updateSubtitleTrack(track.id, (current) => ({ ...current, name: event.target.value }));
                      }}
                      className={cn(
                        'mac-input h-8 px-2.5 text-base md:text-[13px]',
                        !track.selected && 'opacity-55'
                      )}
                    />
                  </td>

                  <td className="md:px-3 md:py-2.5 max-md:col-span-4 max-md:order-5">
                    <input
                      type="text"
                      list="common-track-languages"
                      aria-label={text.editor.language(track.name)}
                      value={track.language}
                      onChange={(event) => {
                        if (group === 'audio') {
                          updateAudioTrack(track.id, (current) => ({
                            ...current,
                            language: event.target.value,
                          }));
                          return;
                        }
                        updateSubtitleTrack(track.id, (current) => ({
                          ...current,
                          language: event.target.value,
                        }));
                      }}
                      className={cn(
                        'mac-input h-8 px-2.5 font-mono text-base md:text-[12.5px]',
                        !track.selected && 'opacity-55'
                      )}
                    />
                  </td>

                  {isAudioTable ? (
                    <td className="md:px-3 md:py-2.5 max-md:col-span-6 max-md:order-2 min-w-0">
                      <span
                        className={cn(
                          'block font-mono text-xs truncate',
                          track.selected
                            ? 'text-[#515154] dark:text-[#aeaeb2]'
                            : 'text-[#6e6e73]/70 dark:text-[#98989d]/60'
                        )}
                        title={track.codecLabel || ''}
                      >
                        {track.codecLabel || ''}
                      </span>
                    </td>
                  ) : null}

                  <td
                    className={cn(
                      'md:px-3 md:py-2.5 md:text-center max-md:order-6',
                      isAudioTable
                        ? 'max-md:col-span-6 max-md:flex max-md:items-center max-md:justify-between max-md:rounded-lg max-md:bg-black/[0.03] dark:max-md:bg-white/[0.04] max-md:px-2.5 max-md:py-1.5'
                        : 'max-md:col-span-4 max-md:flex max-md:flex-col max-md:items-center max-md:gap-1 max-md:rounded-lg max-md:bg-black/[0.03] dark:max-md:bg-white/[0.04] max-md:px-2 max-md:py-1.5'
                    )}
                  >
                    <span className="md:hidden text-[11px] font-medium text-[#6e6e73] dark:text-[#98989d]">
                      {text.editor.columns.include}
                    </span>
                    <Switch
                      aria-label={text.editor.include(track.name)}
                      checked={track.selected}
                      onChange={() => {
                        if (group === 'audio') {
                          updateAudio(toggleTrackSelected(draft.audio, track.id));
                          return;
                        }
                        updateSubtitles(toggleTrackSelected(draft.subtitles, track.id));
                      }}
                    />
                  </td>

                  <td
                    className={cn(
                      'md:px-3 md:py-2.5 md:text-center max-md:order-6',
                      isAudioTable
                        ? 'max-md:col-span-6 max-md:flex max-md:items-center max-md:justify-between max-md:rounded-lg max-md:bg-black/[0.03] dark:max-md:bg-white/[0.04] max-md:px-2.5 max-md:py-1.5'
                        : 'max-md:col-span-4 max-md:flex max-md:flex-col max-md:items-center max-md:gap-1 max-md:rounded-lg max-md:bg-black/[0.03] dark:max-md:bg-white/[0.04] max-md:px-2 max-md:py-1.5'
                    )}
                  >
                    <span className="md:hidden text-[11px] font-medium text-[#6e6e73] dark:text-[#98989d]">
                      {text.editor.columns.default}
                    </span>
                    <Switch
                      aria-label={text.editor.default(track.name)}
                      checked={track.default}
                      disabled={!track.selected}
                      onChange={() => {
                        if (group === 'audio') {
                          updateAudio(setExclusiveDefault(draft.audio, track.id));
                          return;
                        }
                        updateSubtitles(setExclusiveDefault(draft.subtitles, track.id));
                      }}
                    />
                  </td>

                  {!isAudioTable ? (
                    <td className="md:px-3 md:py-2.5 md:text-center max-md:order-6 max-md:col-span-4 max-md:flex max-md:flex-col max-md:items-center max-md:gap-1 max-md:rounded-lg max-md:bg-black/[0.03] dark:max-md:bg-white/[0.04] max-md:px-2 max-md:py-1.5">
                      <span className="md:hidden text-[11px] font-medium text-[#6e6e73] dark:text-[#98989d]">
                        {text.editor.columns.forced}
                      </span>
                      <Switch
                        aria-label={text.editor.forced(track.name)}
                        checked={Boolean(track.forced)}
                        disabled={!track.selected}
                        onChange={() => updateSubtitles(toggleTrackForced(draft.subtitles, track.id))}
                      />
                    </td>
                  ) : null}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const selectedAudioCount = draft.audio.filter((track) => track.selected).length;
  const selectedSubtitlesCount = draft.subtitles.filter((track) => track.selected).length;

  return (
    <section className="space-y-4">
      <WorkflowHeader
        step={text.workbench.stepLabel(3)}
        title={text.editor.title}
        description={text.workbench.descriptions.editor}
      />

      <datalist id="common-track-languages">
        {commonTrackLanguages.map((code) => (
          <option key={code} value={code} />
        ))}
      </datalist>

      {warnings.length > 0 ? (
        <section
          role="status"
          className="rounded-2xl border border-[#b25000]/22 dark:border-[#ff9f0a]/30 bg-[#b25000]/[0.07] dark:bg-[#ff9f0a]/[0.12] px-4 py-3 text-xs text-[#8f3f00] dark:text-[#ffd080] space-y-1.5"
        >
          <div className="flex items-center gap-1.5 font-semibold">
            <AlertTriangle className="h-4 w-4 text-[#b25000] dark:text-[#ff9f0a] shrink-0" aria-hidden="true" />
            <h2>{text.editor.warningsHeading}</h2>
          </div>
          <ul className="list-disc pl-5 space-y-1">
            {warnings.map((warning, idx) => (
              <li key={`${warning.code}-${idx}`}>{formatResolveWarning(warning, locale)}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mac-card overflow-hidden">
        <div className="border-b border-black/[0.06] dark:border-white/[0.08] px-4 py-3 bg-black/[0.015] dark:bg-white/[0.02]">
          <h2 className="text-[13px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
            {text.editor.metadataHeading}
          </h2>
        </div>

        <div className="p-3.5 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="min-w-0">
              <label
                htmlFor="draft-title"
                className="block text-xs font-medium text-[#515154] dark:text-[#aeaeb2] mb-1.5"
              >
                {text.editor.titleLabel}
              </label>
              <input
                id="draft-title"
                type="text"
                placeholder={text.editor.titlePlaceholder}
                value={draft.title || ''}
                onChange={(event) => updateTitle(event.target.value)}
                className={inputBaseClass}
              />
            </div>

            <div className="min-w-0">
              <label
                htmlFor="video-track-name"
                className="block text-xs font-medium text-[#515154] dark:text-[#aeaeb2] mb-1.5"
              >
                {text.editor.videoTrackNameLabel}
              </label>
              <input
                id="video-track-name"
                type="text"
                value={draft.video.name}
                onChange={(event) => updateVideoName(event.target.value)}
                className={inputBaseClass}
              />
              {videoAttributes ? (
                <p
                  className="mt-1.5 text-[11.5px] text-[#6e6e73] dark:text-[#98989d] font-mono truncate"
                  title={`${text.editor.videoSourceAttributes}: ${videoAttributes}`}
                >
                  {text.editor.videoSourceAttributes}: {videoAttributes}
                </p>
              ) : null}
            </div>

            <div className="min-w-0">
              <label
                htmlFor="release-group"
                className="block text-xs font-medium text-[#515154] dark:text-[#aeaeb2] mb-1.5"
              >
                {text.editor.releaseGroupLabel}
              </label>
              <input
                id="release-group"
                type="text"
                placeholder={text.editor.releaseGroupPlaceholder}
                value={draft.releaseGroup || ''}
                onChange={(event) => updateReleaseGroup(event.target.value)}
                className={inputBaseClass}
              />
            </div>
          </div>

          {typeof filenamePreview === 'string' ? (
            <div className="pt-3.5 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2">
              {onFilenameChange ? (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="output-filename"
                      className="text-xs font-medium text-[#515154] dark:text-[#aeaeb2]"
                    >
                      {text.editor.outputFilename}
                    </label>
                    {filenameEdited && onResetFilename ? (
                      <Button variant="ghost" size="sm" onClick={onResetFilename} className="h-7 px-2 text-xs">
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        <span>{text.editor.resetFilenameButton}</span>
                      </Button>
                    ) : null}
                  </div>
                  <input
                    id="output-filename"
                    type="text"
                    value={outputFilename || ''}
                    onChange={(event) => onFilenameChange(event.target.value)}
                    className={cn(
                      inputBaseClass,
                      'font-mono text-base sm:text-[12.5px]',
                      filenameError &&
                        'border-[#d70015] dark:border-[#ff453a] focus:border-[#d70015] dark:focus:border-[#ff453a]'
                    )}
                  />
                  {filenameEdited ? (
                    <p className="text-xs text-[#6e6e73] dark:text-[#98989d] font-mono break-all">
                      {text.editor.liveFilenamePreview}: {filenamePreview}
                    </p>
                  ) : null}
                  {filenameError ? (
                    <p className="text-xs text-[#d70015] dark:text-[#ff6961]" role="alert">
                      {text.editor.filenameErrors[filenameError]}
                    </p>
                  ) : null}
                </>
              ) : (
                <div className="space-y-1">
                  <span className="block text-xs font-medium text-[#515154] dark:text-[#aeaeb2]">
                    {text.editor.liveFilenamePreview}
                  </span>
                  <p className="font-mono text-xs text-[#1d1d1f] dark:text-[#f5f5f7] break-all">{filenamePreview}</p>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>

      <section className="mac-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-black/[0.06] dark:border-white/[0.08]">
          <div className="flex items-center gap-2">
            <h2 className="text-[14px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">{text.editor.audioHeading}</h2>
            <span className="mac-pill">
              {selectedAudioCount} / {draft.audio.length}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Button variant="subtle" size="sm" onClick={() => updateAudio(setAllTracksSelected(draft.audio, true))}>
              {text.editor.selectAll}
            </Button>
            <Button variant="subtle" size="sm" onClick={() => updateAudio(setAllTracksSelected(draft.audio, false))}>
              {text.editor.deselectAll}
            </Button>
            <Button
              variant="subtle"
              size="sm"
              aria-label={text.editor.recommendAudio}
              onClick={() => updateAudio(applyRecommendedTrackSelection(draft.audio))}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#0071e3] dark:text-[#0a84ff]" aria-hidden="true" />
              <span>{text.editor.recommendButton}</span>
            </Button>
          </div>
        </div>
        {renderTrackTable('audio', draft.audio)}
      </section>

      <section className="mac-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-black/[0.06] dark:border-white/[0.08]">
          <div className="flex items-center gap-2">
            <h2 className="text-[14px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
              {text.editor.subtitlesHeading}
            </h2>
            <span className="mac-pill">
              {selectedSubtitlesCount} / {draft.subtitles.length}
            </span>
          </div>
          {draft.subtitles.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                variant="subtle"
                size="sm"
                onClick={() => updateSubtitles(setAllTracksSelected(draft.subtitles, true))}
              >
                {text.editor.selectAll}
              </Button>
              <Button
                variant="subtle"
                size="sm"
                onClick={() => updateSubtitles(setAllTracksSelected(draft.subtitles, false))}
              >
                {text.editor.deselectAll}
              </Button>
              <Button
                variant="subtle"
                size="sm"
                aria-label={text.editor.recommendSubtitles}
                onClick={() => updateSubtitles(applyRecommendedTrackSelection(draft.subtitles))}
              >
                <Sparkles className="h-3.5 w-3.5 text-[#0071e3] dark:text-[#0a84ff]" aria-hidden="true" />
                <span>{text.editor.recommendButton}</span>
              </Button>
            </div>
          ) : null}
        </div>
        {draft.subtitles.length === 0 ? (
          <p className="px-4 py-6 text-[13px] text-[#6e6e73] dark:text-[#98989d]">{text.editor.noSubtitles}</p>
        ) : (
          renderTrackTable('subtitles', draft.subtitles)
        )}
      </section>

      {onBack || onNext ? (
        <div className="flex items-center justify-between gap-3 pt-1">
          {onBack ? (
            <Button variant="subtle" onClick={onBack}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{text.editor.backButton}</span>
            </Button>
          ) : (
            <div />
          )}
          {onNext ? (
            <Button onClick={onNext} disabled={filenameError !== null}>
              <span>{text.editor.nextButton}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
