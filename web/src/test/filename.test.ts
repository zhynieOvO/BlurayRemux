import { describe, expect, it } from 'vitest';
import {
  buildFilenamePreview,
  hasUHDSourceIndicator,
  validateOutputFilename,
} from '../features/draft/filename';

describe('hasUHDSourceIndicator', () => {
  it.each([
    '002.金刚狼3：殊死一战.SGNB第二部UHD原盘DIY 次世代国语音轨 国语简繁 双语特效四字幕.Logan.2017.ULTRAHD.BluRay.2060p.HEVC.Atmos.TrueHD.7.1-sGnB@CHDBits',
    '001.异形：契约.SGNB首部UHD原盘DIY.Alien.Covenant.2017.ULTRAHD.BluRay.2160p',
    'Logan.2017.UHD.BluRay.2160p.HEVC',
    'Logan.2017.UltraHD.BluRay.2160p',
    'Logan.2017.Ultra.HD.Blu-ray.2160p',
    'Logan 2017 Ultra-HD BluRay',
    'Logan_2017_Ultra_HD_2160p',
    'Logan.2017.Ultra.High.Definition.BluRay',
    'Logan.2017.UHDBD.2160p',
    'Logan.2017.UHD66.2160p',
    'Logan.2017.UHD100.2160p',
    'Logan.2017.4KUHD.BluRay',
    'Logan.2017.2160pUHD.BluRay',
    'Logan.2017.UHDBluRay.2160p',
    '电影名UHD原盘',
    'Logan.2017.uhd',
  ])('detects UHD indicator in %s', (sourceName) => {
    expect(hasUHDSourceIndicator(sourceName)).toBe(true);
  });

  it.each([
    '',
    undefined,
    'Nightcrawler Disc',
    'Logan.2017.2160p.BluRay.HEVC.TrueHD.7.1',
    'Logan.2017.1080p.BluRay.AVC.DTS-HD.MA.7.1',
    'Ghostbusters.1984.4K.Remastered.1080p.BluRay',
    'Muhd.2024.1080p.BluRay',
    'Movie.2024.HD.BluRay.1080p',
  ])('does not detect UHD indicator in %j', (sourceName) => {
    expect(hasUHDSourceIndicator(sourceName)).toBe(false);
  });
});

describe('buildFilenamePreview', () => {
  it('includes HDR and default audio without UHD when source name has no UHD indicator', () => {
    const filename = buildFilenamePreview(
      {
        title: 'Nightcrawler',
        video: {
          name: 'Main Video',
          codec: 'HEVC',
          resolution: '2160p',
          hdrType: 'DV.HDR',
        },
        audio: [
          {
            id: 'A1',
            sourceIndex: 0,
            name: 'English',
            language: 'eng',
            codecLabel: 'TrueHD.7.1.Atmos',
            selected: true,
            default: true,
          },
        ],
        subtitles: [],
      },
      'Nightcrawler',
      'Nightcrawler.2014.2160p.BluRay.HEVC'
    );

    expect(filename).toBe('Nightcrawler - 2160p.BluRay.Remux.DV.HDR.HEVC.TrueHD.7.1.Atmos.mkv');
  });

  it('includes UHD when original source name contains UHD or ULTRAHD indicators', () => {
    const filename = buildFilenamePreview(
      {
        title: 'Logan.2017',
        video: {
          name: 'Main Video',
          codec: 'HEVC',
          resolution: '2160p',
          hdrType: 'HDR',
        },
        audio: [
          {
            id: 'A1',
            sourceIndex: 0,
            name: 'English',
            language: 'eng',
            codecLabel: 'TrueHD.Atmos.7.1',
            selected: true,
            default: true,
          },
        ],
        subtitles: [],
      },
      'Logan.2017',
      '002.金刚狼3：殊死一战.SGNB第二部UHD原盘DIY 次世代国语音轨 国语简繁 双语特效四字幕.Logan.2017.ULTRAHD.BluRay.2060p.HEVC.Atmos.TrueHD.7.1-sGnB@CHDBits'
    );

    expect(filename).toBe('Logan.2017 - 2160p.UHD.BluRay.Remux.HDR.HEVC.TrueHD.Atmos.7.1.mkv');
  });

  it('checks draft.sourceId basename as fallback and ignores parent directory names', () => {
    const fromSourceIdFile = buildFilenamePreview(
      {
        sourceId: 'movies/Logan.2017.UHD.BluRay.iso',
        title: 'Logan.2017',
        video: { name: 'Main Video', codec: 'HEVC', resolution: '2160p', hdrType: 'HDR' },
        audio: [
          {
            id: 'A1',
            sourceIndex: 0,
            name: 'English',
            language: 'eng',
            codecLabel: 'TrueHD.Atmos.7.1',
            selected: true,
            default: true,
          },
        ],
        subtitles: [],
      },
      'Logan.2017'
    );
    expect(fromSourceIdFile).toBe('Logan.2017 - 2160p.UHD.BluRay.Remux.HDR.HEVC.TrueHD.Atmos.7.1.mkv');

    const parentFolderOnly = buildFilenamePreview(
      {
        sourceId: 'UHD_Collection/Logan.2017.1080p.BluRay.iso',
        title: 'Logan.2017',
        video: { name: 'Main Video', codec: 'AVC', resolution: '1080p' },
        audio: [
          {
            id: 'A1',
            sourceIndex: 0,
            name: 'English',
            language: 'eng',
            codecLabel: 'DTS-HD.MA.7.1',
            selected: true,
            default: true,
          },
        ],
        subtitles: [],
      },
      'Logan.2017'
    );
    expect(parentFolderOnly).toBe('Logan.2017 - 1080p.BluRay.Remux.AVC.DTS-HD.MA.7.1.mkv');
  });

  it('uses selected audio when no selected default exists', () => {
    const filename = buildFilenamePreview(
      {
        title: 'Nightcrawler',
        video: {
          name: 'Main Video',
          codec: 'HEVC',
          resolution: '2160p',
          hdrType: 'DV.HDR',
        },
        audio: [
          {
            id: 'A1',
            sourceIndex: 0,
            name: 'English',
            language: 'eng',
            codecLabel: 'DTS-HD.MA.5.1',
            selected: true,
            default: false,
          },
        ],
        subtitles: [],
      },
      'Nightcrawler'
    );

    expect(filename).toBe('Nightcrawler - 2160p.BluRay.Remux.DV.HDR.HEVC.DTS-HD.MA.5.1.mkv');
  });

  it('falls back to unselected default audio when no audio track is selected', () => {
    const filename = buildFilenamePreview(
      {
        title: 'Nightcrawler',
        video: {
          name: 'Main Video',
          codec: 'HEVC',
          resolution: '2160p',
          hdrType: 'HDR',
        },
        audio: [
          {
            id: 'A1',
            sourceIndex: 0,
            name: 'English',
            language: 'eng',
            codecLabel: 'AC3.5.1',
            selected: false,
            default: true,
          },
        ],
        subtitles: [],
      },
      'Nightcrawler'
    );

    expect(filename).toBe('Nightcrawler - 2160p.BluRay.Remux.HDR.HEVC.AC3.5.1.mkv');
  });

  it('does not fall back to a descriptive default-audio display name', () => {
    const filename = buildFilenamePreview(
      {
        title: 'Nightcrawler',
        dvMergeEnabled: true,
        video: {
          name: 'Main Video',
          codec: 'HEVC',
          resolution: '2160p',
          hdrType: 'DV.HDR',
        },
        audio: [
          {
            id: 'A1',
            sourceIndex: 0,
            name: '英文次世代全景声',
            language: 'eng',
            selected: true,
            default: true,
          },
        ],
        subtitles: [],
      },
      'Nightcrawler'
    );

    expect(filename).toBe('Nightcrawler - 2160p.BluRay.Remux.DV.HDR.HEVC.UnknownAudio.mkv');
  });

  it.each([
    {
      name: 'preserves dts hd ma alias separators and rewrites underscores',
      title: 'Alien_(1979)',
      codecLabel: 'DTS_HD.MA.5.1',
      expected: 'Alien.(1979) - 2160p.BluRay.Remux.HDR.HEVC.DTS.HD.MA.5.1.mkv',
    },
    {
      name: 'preserves side annotation exactly as provided',
      title: 'Nightcrawler',
      codecLabel: 'DD.5.1(side)',
      expected: 'Nightcrawler - 2160p.BluRay.Remux.HDR.HEVC.DD.5.1(side).mkv',
    },
    {
      name: 'uses unknown audio when codec label is empty',
      title: 'Nightcrawler',
      codecLabel: '',
      expected: 'Nightcrawler - 2160p.BluRay.Remux.HDR.HEVC.UnknownAudio.mkv',
    },
  ])('$name', ({ title, codecLabel, expected }) => {
    const filename = buildFilenamePreview(
      {
        title,
        video: {
          name: 'Main Video',
          codec: 'HEVC',
          resolution: '2160p',
          hdrType: 'HDR',
        },
        audio: [
          {
            id: 'A1',
            sourceIndex: 0,
            name: 'English',
            language: 'eng',
            codecLabel,
            selected: true,
            default: true,
          },
        ],
        subtitles: [],
      },
      'Nightcrawler'
    );

    expect(filename).toBe(expected);
  });

  it('adds DV.HDR when dvMergeEnabled is true and normalizes HDR.DV', () => {
    const merged = buildFilenamePreview(
      {
        title: 'Nightcrawler',
        dvMergeEnabled: true,
        video: { name: 'Main Video', codec: 'HEVC', resolution: '2160p' },
        audio: [],
        subtitles: [],
      },
      'Nightcrawler'
    );
    expect(merged).toBe('Nightcrawler - 2160p.BluRay.Remux.DV.HDR.HEVC.UnknownAudio.mkv');

    const normalized = buildFilenamePreview(
      {
        title: 'Nightcrawler',
        video: { name: 'Main Video', codec: 'HEVC', resolution: '2160p', hdrType: 'HDR.DV' },
        audio: [],
        subtitles: [],
      },
      'Nightcrawler'
    );
    expect(normalized).toBe('Nightcrawler - 2160p.BluRay.Remux.DV.HDR.HEVC.UnknownAudio.mkv');
  });

  it('ignores dvProfile and formatted video name when building the output filename', () => {
    const fel = buildFilenamePreview(
      {
        title: 'The Amateur',
        dvMergeEnabled: true,
        video: {
          name: 'HEVC / 2160p / DV.HDR (P7 FEL)',
          codec: 'HEVC',
          resolution: '2160p',
          hdrType: 'DV.HDR',
          dvProfile: 'P7 FEL',
        },
        audio: [
          {
            id: 'A1',
            sourceIndex: 0,
            name: 'English',
            language: 'eng',
            codecLabel: 'TrueHD.7.1.Atmos',
            selected: true,
            default: true,
          },
        ],
        subtitles: [],
      },
      'The Amateur'
    );
    expect(fel).toBe('The Amateur - 2160p.BluRay.Remux.DV.HDR.HEVC.TrueHD.7.1.Atmos.mkv');

    const mel = buildFilenamePreview(
      {
        title: 'The Amateur',
        dvMergeEnabled: true,
        video: {
          name: 'HEVC / 2160p / DV.HDR (P7 MEL)',
          codec: 'HEVC',
          resolution: '2160p',
          hdrType: 'DV.HDR',
          dvProfile: 'P7 MEL',
        },
        audio: [],
        subtitles: [],
      },
      'The Amateur'
    );
    expect(mel).toBe('The Amateur - 2160p.BluRay.Remux.DV.HDR.HEVC.UnknownAudio.mkv');
  });

  it('sanitizes illegal characters and handles empty resolution and Chinese titles', () => {
    const sanitized = buildFilenamePreview(
      {
        title: 'Foo<>:"/\\|?*Bar: The Cut',
        video: { name: 'Main Video', codec: 'HEVC', resolution: '2160p', hdrType: 'HDR' },
        audio: [
          {
            id: 'A1',
            sourceIndex: 0,
            name: 'Eng',
            language: 'eng',
            codecLabel: 'DTS-HD.MA.5.1',
            selected: true,
            default: true,
          },
        ],
        subtitles: [],
      },
      'Fallback'
    );
    expect(sanitized).toBe('FooBar The Cut - 2160p.BluRay.Remux.HDR.HEVC.DTS-HD.MA.5.1.mkv');

    const chineseNoRes = buildFilenamePreview(
      {
        title: '流浪地球',
        video: { name: 'Main Video', codec: 'HEVC', resolution: '' },
        audio: [
          {
            id: 'A1',
            sourceIndex: 0,
            name: '国语',
            language: 'chi',
            codecLabel: 'TrueHD.7.1.Atmos',
            selected: true,
            default: true,
          },
        ],
        subtitles: [],
      },
      'Fallback'
    );
    expect(chineseNoRes).toBe('流浪地球.BluRay.Remux.HEVC.TrueHD.7.1.Atmos.mkv');
  });

  it('appends release group suffix before .mkv when provided', () => {
    const filename = buildFilenamePreview(
      {
        title: 'Spider-Man.Brand.New.Day.2026',
        releaseGroup: 'CHD',
        video: {
          name: 'Main Video',
          codec: 'HEVC',
          resolution: '2160p',
          hdrType: 'DV.HDR',
        },
        audio: [
          {
            id: 'A1',
            sourceIndex: 0,
            name: 'English',
            language: 'eng',
            codecLabel: 'TrueHD.Atmos.7.1',
            selected: true,
            default: true,
          },
        ],
        subtitles: [],
      },
      'Fallback',
      'Spider-Man.Brand.New.Day.2026.UHD.BluRay.2160p'
    );

    expect(filename).toBe(
      'Spider-Man.Brand.New.Day.2026 - 2160p.UHD.BluRay.Remux.DV.HDR.HEVC.TrueHD.Atmos.7.1-CHD.mkv'
    );
  });

  it.each([undefined, '', '   ', '---', '/:*?'])(
    'omits release group suffix when releaseGroup is %j',
    (releaseGroup) => {
      const filename = buildFilenamePreview(
        {
          title: 'Nightcrawler',
          releaseGroup,
          video: { name: 'Main Video', codec: 'HEVC', resolution: '2160p', hdrType: 'HDR' },
          audio: [
            {
              id: 'A1',
              sourceIndex: 0,
              name: 'English',
              language: 'eng',
              codecLabel: 'TrueHD.7.1.Atmos',
              selected: true,
              default: true,
            },
          ],
          subtitles: [],
        },
        'Nightcrawler'
      );

      expect(filename).toBe('Nightcrawler - 2160p.BluRay.Remux.HDR.HEVC.TrueHD.7.1.Atmos.mkv');
    }
  );

  it.each([
    { input: '  CHD  ', expectedSuffix: '-CHD.mkv' },
    { input: '-CHD', expectedSuffix: '-CHD.mkv' },
    { input: 'D-Z0N3', expectedSuffix: '-D-Z0N3.mkv' },
    { input: 'user@CHDBits', expectedSuffix: '-user@CHDBits.mkv' },
    { input: 'CHD/Team:1.', expectedSuffix: '-CHDTeam1.mkv' },
  ])('sanitizes release group %j to end with $expectedSuffix', ({ input, expectedSuffix }) => {
    const filename = buildFilenamePreview(
      {
        title: 'Nightcrawler',
        releaseGroup: input,
        video: { name: 'Main Video', codec: 'HEVC', resolution: '2160p', hdrType: 'HDR' },
        audio: [
          {
            id: 'A1',
            sourceIndex: 0,
            name: 'English',
            language: 'eng',
            codecLabel: 'TrueHD.7.1.Atmos',
            selected: true,
            default: true,
          },
        ],
        subtitles: [],
      },
      'Nightcrawler'
    );

    expect(filename).toBe(`Nightcrawler - 2160p.BluRay.Remux.HDR.HEVC.TrueHD.7.1.Atmos${expectedSuffix}`);
  });
});

describe('validateOutputFilename', () => {
  it('accepts valid .mkv filenames and rejects invalid characters or missing extensions', () => {
    expect(validateOutputFilename('Nightcrawler - 2160p.UHD.BluRay.Remux.HEVC.mkv')).toBeNull();
    expect(validateOutputFilename('   ')).toBe('empty');
    expect(validateOutputFilename('Movie:Part1.mkv')).toBe('invalid_chars');
    expect(validateOutputFilename('Movie*2.mkv')).toBe('invalid_chars');
    expect(validateOutputFilename('Movie.')).toBe('invalid_chars');
    expect(validateOutputFilename('Movie.mp4')).toBe('missing_extension');
    expect(validateOutputFilename('.mkv')).toBe('missing_extension');
  });
});
