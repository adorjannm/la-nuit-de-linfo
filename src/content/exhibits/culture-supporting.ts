import { CULTURE_REFLECTION } from './culture';

/*
 * The Culture gallery's supporting installations. They frame the four exhibits C1–C4 but are
 * not exhibits themselves: they are never inspected for completion, never offered in the
 * Decision Chamber and carry no effects. Their IDs are room-exhibit IDs, not ExhibitIds.
 */

export type CultureSupportingId = 'memory-core' | 'voice-of-humanity' | 'voices-of-identity';

export interface SupportingInstallation {
  id: CultureSupportingId;
  title: string;
  /** Plain-text plaque: the room's text alternative for the installation. */
  summary: string;
}

/** The question asked at Voices of Identity. */
export const VOICES_OF_IDENTITY_QUESTION =
  'What is one part of your culture you hope future generations will preserve?';

export const cultureSupporting: readonly SupportingInstallation[] = [
  {
    id: 'memory-core',
    title: 'The Memory Core',
    summary:
      'A sphere of warm light hangs at the heart of the archive, wrapped in drifting image fragments and slow rings like sound waves. It stands for humanity\'s shared cultural memory, and it turns its glow toward whichever of the four exhibits you face.',
  },
  {
    id: 'voice-of-humanity',
    title: 'The Voice of Humanity',
    summary:
      'A bronze listening post for what people pass on by voice. It holds the same words in six languages: Article 1 of the Universal Declaration of Human Rights, read in Arabic, Hindi, Japanese, Kapampangan, Mandarin Chinese and Southern Sotho. In English: "All human beings are born free and equal in dignity and rights." Listening is optional, and every recording has a transcript.',
  },
  {
    id: 'voices-of-identity',
    title: 'Voices of Identity',
    summary: `A stone bench by the way out asks: "${VOICES_OF_IDENTITY_QUESTION}" ${CULTURE_REFLECTION}`,
  },
];
