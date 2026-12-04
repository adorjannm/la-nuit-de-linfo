import type { TimelineArchetype, TopicId } from '../contracts';

/**
 * Museum-wide copy: the entrance hologram, the tutorial, the Hall, the shop and the farewell.
 * Owned by the curator of the "content: sports + museum copy" issue. Keep the shape.
 */
export interface MuseumCopy {
  name: string;
  tagline: string;
  /** The entrance hologram's brief: 3–4 short paragraphs. */
  brief: string[];
  /** The tutorial: how to move and what to do. */
  tutorial: { title: string; text: string }[];
  /** How the erasure works, told before the first gate. */
  rule: string;
  hall: { title: string; intro: string; witnessedLabel: string; yoursLabel: string; disclaimer: string };
  shop: { title: string; intro: string; souvenirs: { id: string; name: string; note: string; topic?: TopicId }[] };
  farewell: { title: string; text: string; reviewPrompt: string; restartLabel: string };
  /** The name of the visitor's timeline. `echo` = barely changed, `brighter` = better overall. */
  archetypes: Record<TopicId | 'echo' | 'brighter', TimelineArchetype>;
}

export const MUSEUM: MuseumCopy = {
  name: 'MUSEUM 2046',
  tagline: 'Twenty years back. Twenty years ahead. One thing you take away.',
  brief: [
    'Welcome to MUSEUM 2046: twenty years of human achievement behind you, twenty more ahead.',
    'Seven rooms. In each, four things people really did between 2006 and today.',
    'Every room ends at a sealed gate. It opens when you erase one of the four from history.',
    'In the Hall of Tomorrow, the 2046 on record stands beside the 2046 your choices leave.',
  ],
  tutorial: [
    { title: 'Move', text: 'Select a glowing marker on the floor, or an exhibit, and you walk there.' },
    { title: 'Look', text: 'Drag to look around. The arrow keys turn your head too.' },
    { title: 'Read', text: 'Stand at an exhibit to read its story, its figures and its source.' },
    { title: 'Decide', text: 'At each gate, choose one achievement to erase. The choice is final.' },
  ],
  rule: 'Nothing is erased for free. Each achievement holds up other things, often in a different room.',
  hall: {
    title: 'Hall of Tomorrow',
    intro: 'Two versions of 2046 stand side by side: the one on record, and the one your erasures made.',
    witnessedLabel: 'The 2046 on record',
    yoursLabel: 'The 2046 you made',
    disclaimer: 'Both 2046s are fiction. The exhibits from 2006 to 2026 are real and sourced.',
  },
  shop: {
    title: 'Gift shop',
    intro: 'Souvenirs from your own 2046. Nothing here is for sale, and all of it is yours to remember.',
    souvenirs: [
      { id: 'postcard', name: 'Postcard from 2046', note: 'The skyline your choices left standing, with a stamp that has no year yet.' },
      { id: 'snow-globe', name: 'Timeline snow globe', note: 'Shake it and the erased things fall like snow.' },
      { id: 'ticket', name: 'Return ticket', note: 'Valid for one more visit, with different choices.' },
      { id: 'seed-packet', name: 'Seed packet', note: 'One seed for the vault. Plant it somewhere that will still be there in 2046.', topic: 'planet' },
      { id: 'phone-case', name: 'Offline pocket card', note: 'A card with the one thing your phone cannot do for you: ask someone nearby.', topic: 'society' },
      { id: 'pocket-lab', name: 'Pocket lab coat badge', note: 'Awarded to anyone who read the source line before believing the headline.', topic: 'health' },
      { id: 'circuit-bookmark', name: 'Circuit bookmark', note: 'A printed circuit that marks your page and asks nothing in return.', topic: 'technology' },
      { id: 'stopwatch', name: 'Stopwatch at 9.58', note: 'It stops at 9.58 s and refuses to go faster. Neither will you.', topic: 'sports' },
    ],
  },
  farewell: {
    title: 'Thank you for visiting',
    text: 'The future on record is not guaranteed, and the one you made is not final either. Whatever you remember, tell someone.',
    reviewPrompt: 'Tell us how the visit went. One line is enough.',
    restartLabel: 'Visit again, with other choices',
  },
  archetypes: {
    echo: {
      id: 'echo',
      title: 'The Echo',
      description: 'Your 2046 is almost the one on record. History absorbed your erasures and kept its course.',
    },
    brighter: {
      id: 'brighter',
      title: 'The Kinder Branch',
      description: 'Against the odds, your 2046 came out ahead. What you let go of turned out to be what held us back.',
    },
    planet: {
      id: 'planet',
      title: 'The Hot Century',
      description: 'In your 2046 the climate never came back under control, and every other plan is made around the weather.',
    },
    society: {
      id: 'society',
      title: 'The Divided Decades',
      description: 'In your 2046 people have fewer ways to meet, to be heard and to trust each other.',
    },
    health: {
      id: 'health',
      title: 'The Fragile Century',
      description: 'In your 2046 illness arrives sooner and cures arrive later, and care is a privilege.',
    },
    technology: {
      id: 'technology',
      title: 'The Analog Detour',
      description: 'In your 2046 the machines are fewer, slower and mostly made by hand.',
    },
    culture: {
      id: 'culture',
      title: 'The Quiet Century',
      description: 'In your 2046 there are fewer stories, fewer voices and fewer places to hear them.',
    },
    exploration: {
      id: 'exploration',
      title: 'The Grounded Age',
      description: 'In your 2046 nobody looks up for long, and the sky is somebody else\'s problem.',
    },
    sports: {
      id: 'sports',
      title: 'The Still Life',
      description: 'In your 2046 fewer people play, fewer people watch together, and the start line is not open to everyone.',
    },
  },
};
