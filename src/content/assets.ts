import type { AssetCredit } from '@/domain/types';

/**
 * Registry of every third-party media file shipped in `public/assets/`, keyed by stable asset ID.
 *
 * Add an entry only after verifying the exact asset page, author, license version and
 * reuse/modification terms (TECHNICAL_SPEC.md §8). The key must equal `id`. After editing,
 * run `npm run credits` to regenerate ASSET_CREDITS.md; `npm run test` fails while it is stale
 * or while an entry is invalid (see `validateAssetCredit` in ./credits).
 *
 * Original code, interface geometry and SVG drawn by the team are not listed here.
 */
export const assets: Record<string, AssetCredit> = {
  'cormorant-garamond-medium-latin': {
    id: 'cormorant-garamond-medium-latin',
    path: '/assets/fonts/cormorant-garamond-medium-latin.woff2',
    kind: 'font',
    title: 'Cormorant Garamond Medium v4.001',
    author: 'Christian Thalmann (Catharsis Fonts) and the Cormorant Project Authors',
    sourceUrl: 'https://github.com/CatharsisFonts/Cormorant/blob/6d210fd3550b7358ca62d6ba3e354ec1ec940813/fonts/variable/CormorantGaramond%5Bwght%5D.ttf',
    license: 'SIL Open Font License 1.1',
    licenseUrl: 'https://github.com/CatharsisFonts/Cormorant/blob/6d210fd3550b7358ca62d6ba3e354ec1ec940813/OFL.txt',
    modifications: 'Instantiated weight 500, retained the source’s Latin letters, combining marks, and common characters, and converted to WOFF2 using FontTools 4.69.1.',
    alt: '',
  },
  // The Voice of Humanity (Culture gallery): Article 1 of the Universal Declaration of Human
  // Rights read in six languages. Files are byte-identical to Commons except Southern Sotho,
  // which is Commons' own Ogg transcode of the FLAC original. Checked and approved 2026-12-04.
  ...voiceOfHumanity([
    { id: 'culture-voice-arabic', language: 'Arabic (Egyptian)', reader: 'Faris', commonsFile: 'Universal_Declaration_of_Human_Rights_-_arz_-_ef_-_Art1.ogg' },
    { id: 'culture-voice-hindi', language: 'Hindi', reader: 'Bryan Chew', commonsFile: 'Universal_Declaration_of_Human_Rights_-_hin_-_brc_-_Art1.ogg' },
    { id: 'culture-voice-japanese', language: 'Japanese', reader: 'kaseumin', commonsFile: 'Universal_Declaration_of_Human_Rights-jpn-Art1.ogg' },
    { id: 'culture-voice-kapampangan', language: 'Kapampangan', reader: 'Dimuthu', commonsFile: 'Universal_Declaration_of_Human_Rights_-_pmp_-_dm_-_Art1.ogg' },
    { id: 'culture-voice-mandarin', language: 'Mandarin Chinese', reader: 'Christina Zhu', commonsFile: 'Universal_Declaration_of_Human_Rights_-_chn_-_cz_-_Art_1.ogg' },
  ]),
  'culture-voice-southern-sotho': {
    id: 'culture-voice-southern-sotho',
    path: '/assets/audio/culture/culture-voice-southern-sotho.ogg',
    kind: 'audio',
    title: 'Article 1 of the Universal Declaration of Human Rights, read in Southern Sotho',
    author: 'Mpho (Wikimedia Commons user Mpho Wikimania)',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Universal_Declaration_of_Human_Rights_-_sot.flac',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    modifications: 'Wikimedia Commons’ Ogg Vorbis transcode of the FLAC original; renamed. Audio otherwise unchanged.',
    alt: articleOneTranscript('Southern Sotho'),
  },
};

/** Transcript for an Article 1 reading: the language and the UN's English text of Article 1. */
function articleOneTranscript(language: string) {
  return `A reading of Article 1 of the Universal Declaration of Human Rights in ${language}. In English: "All human beings are born free and equal in dignity and rights. They are endowed with reason and conscience and should act towards one another in a spirit of brotherhood."`;
}

/** LibriVox readings imported to Wikimedia Commons, all dedicated to the public domain. */
function voiceOfHumanity(
  readings: { id: string; language: string; reader: string; commonsFile: string }[],
): Record<string, AssetCredit> {
  return Object.fromEntries(
    readings.map(({ id, language, reader, commonsFile }) => [
      id,
      {
        id,
        path: `/assets/audio/culture/${id}.ogg`,
        kind: 'audio',
        title: `Article 1 of the Universal Declaration of Human Rights, read in ${language}`,
        author: `${reader} (LibriVox volunteer reader)`,
        sourceUrl: `https://commons.wikimedia.org/wiki/File:${commonsFile}`,
        license: 'Public domain (Creative Commons Public Domain Dedication)',
        licenseUrl: 'https://creativecommons.org/licenses/publicdomain/',
        modifications: 'Renamed; audio unchanged.',
        alt: articleOneTranscript(language),
      } satisfies AssetCredit,
    ]),
  );
}
