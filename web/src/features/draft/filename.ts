import type { Draft, DraftTrack } from '../../api/types';

const letterOrDigitPattern = /^[\p{L}\p{N}]$/u;
const spacePattern = /^\s$/u;

function defaultSelectedAudio(draft: Draft): DraftTrack | undefined {
  return (
    draft.audio.find((track) => track.selected && track.default) ||
    draft.audio.find((track) => track.selected) ||
    draft.audio.find((track) => track.default)
  );
}

type SanitizeOptions = {
  allowAt?: boolean;
  mapUnderscoreToDot?: boolean;
  onlyCollapseDot?: boolean;
  trimPattern: RegExp;
};

function sanitizeSegment(value: string, options: SanitizeOptions): string {
  let out = '';
  let lastDot = false;
  let lastSpace = false;

  for (const ch of value) {
    if (
      letterOrDigitPattern.test(ch) ||
      ch === '(' ||
      ch === ')' ||
      (options.allowAt && ch === '@')
    ) {
      out += ch;
      lastDot = false;
      lastSpace = false;
      continue;
    }
    if (ch === '.' || ch === '+' || ch === '-' || ch === '_') {
      const mapped = options.mapUnderscoreToDot && ch === '_' ? '.' : ch;
      const blockedByDot = options.onlyCollapseDot ? mapped === '.' && lastDot : lastDot;
      if (!blockedByDot && out.length > 0) {
        out += mapped;
        lastDot = mapped === '.';
        lastSpace = false;
      }
      continue;
    }
    if (spacePattern.test(ch)) {
      if (!lastSpace && out.length > 0) {
        out += ' ';
        lastSpace = true;
        lastDot = false;
      }
    }
  }

  return out.replace(options.trimPattern, '');
}

function sanitizeFilename(value: string): string {
  return sanitizeSegment(value, {
    mapUnderscoreToDot: true,
    trimPattern: /^[ .]+|[ .]+$/g,
  });
}

function sanitizeReleaseGroup(value: string): string {
  return sanitizeSegment(value, {
    allowAt: true,
    onlyCollapseDot: true,
    trimPattern: /^[ .-]+|[ .-]+$/g,
  });
}

function buildHDRLabel(hdrType: string | undefined, dvMergeEnabled: boolean | undefined): string {
  let hdrLabel = (hdrType || '').trim();
  if (dvMergeEnabled && !hdrLabel.toUpperCase().includes('DV')) {
    hdrLabel = 'DV.HDR';
  }
  if (hdrLabel.trim().toUpperCase() === 'HDR.DV') {
    hdrLabel = 'DV.HDR';
  }
  return hdrLabel;
}

const uhdSourceNamePattern =
  /(?:^|[^A-Za-z]|4k|2160[pi])(?:ultra[\s._-]*hd|ultra[\s._-]*high[\s._-]*definition|uhd)(?:[\s._-]*(?:bdmv|bdiso|iso|bd|br|blu-?ray|diy|remux|25|50|66|100))?(?=$|[^A-Za-z])/i;

function extractBasename(value: string | undefined): string {
  const trimmed = (value || '').trim();
  if (!trimmed) {
    return '';
  }
  const segments = trimmed.split(/[\\/]+/).filter(Boolean);
  return segments[segments.length - 1] || '';
}

export function hasUHDSourceIndicator(sourceName: string | undefined): boolean {
  if (!sourceName) {
    return false;
  }
  return uhdSourceNamePattern.test(sourceName);
}

export function buildFilenamePreview(
  draft: Draft,
  fallbackTitle: string,
  sourceName?: string
): string {
  const title = (draft.title || fallbackTitle || 'Untitled').trim();
  const resolution = (draft.video.resolution || '').trim();
  const left = [title, resolution].filter(Boolean).join(' - ');
  const resolvedSourceName = (sourceName || '').trim() || extractBasename(draft.sourceId);
  const discFormat = hasUHDSourceIndicator(resolvedSourceName) ? 'UHD.BluRay' : 'BluRay';
  const hdrLabel = buildHDRLabel(draft.video.hdrType, draft.dvMergeEnabled);
  const videoCodec = (draft.video.codec || '').trim();
  const defaultAudio = defaultSelectedAudio(draft);
  const audioLabel = (defaultAudio?.codecLabel || '').trim() || 'UnknownAudio';

  const parts = [left, discFormat, 'Remux', hdrLabel, videoCodec, audioLabel].filter(
    (part) => part.trim().length > 0
  );
  const base = sanitizeFilename(parts.join('.'));
  const releaseGroup = sanitizeReleaseGroup(draft.releaseGroup || '');
  return `${releaseGroup ? `${base}-${releaseGroup}` : base}.mkv`;
}

export type FilenameValidationError = 'empty' | 'missing_extension' | 'invalid_chars';

const invalidFilenameCharPattern = /[/\\\0:*?"<>|]/;

export function validateOutputFilename(value: string): FilenameValidationError | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'empty';
  }
  if (
    trimmed === '.' ||
    trimmed === '..' ||
    invalidFilenameCharPattern.test(trimmed) ||
    trimmed.endsWith('.')
  ) {
    return 'invalid_chars';
  }
  if (!trimmed.toLowerCase().endsWith('.mkv') || trimmed.length <= 4) {
    return 'missing_extension';
  }
  return null;
}
