import type { TimelineArchetype, TopicId } from '../contracts';

/**
 * Museum-wide copy: the entrance hologram, the tutorial, the Hall, the shop and the farewell.
 * Draft by the tech lead so the tour runs; the curator of issue "content: sports + museum copy"
 * owns and refines this file. Keep the shape.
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
    'You typed a few words into an obscure AI and woke up in 2046. You saw what humanity had built, and then you were back.',
    'This museum is what you managed to bring home: seven rooms on how we live, from 2006 to today.',
    'At the end of each room, a gate is sealed. It opens when you erase one of the four achievements you just saw.',
    'In the Hall of Tomorrow, the 2046 you witnessed stands beside the 2046 your erasures produce.',
  ],
  tutorial: [
    { title: 'Move', text: 'Select a glowing marker on the floor, or an exhibit, to walk there.' },
    { title: 'Look', text: 'Drag to look around. Arrow keys work too.' },
    { title: 'Decide', text: 'At each gate, erase one of the four achievements to open the way.' },
    { title: 'No mouse?', text: 'Every place is also a button in the “Places” list.' },
  ],
  rule: 'Nothing is erased for free: every achievement holds up something in another room.',
  hall: {
    title: 'Hall of Tomorrow',
    intro: 'Two versions of 2046 stand side by side: the one you saw, and the one you made.',
    witnessedLabel: 'The 2046 you witnessed',
    yoursLabel: 'The 2046 you made',
    disclaimer: 'Both 2046s are fiction. The 2006–2026 exhibits are real.',
  },
  shop: {
    title: 'Gift shop',
    intro: 'Every souvenir here comes from your own 2046.',
    souvenirs: [
      { id: 'postcard', name: 'Postcard from 2046', note: 'Shows the skyline your choices left standing.' },
      { id: 'snow-globe', name: 'Timeline snow globe', note: 'Shake it: the erased things fall like snow.' },
      { id: 'ticket', name: 'Return ticket', note: 'Valid for one more visit, with different choices.' },
    ],
  },
  farewell: {
    title: 'Thank you for visiting',
    text: 'The future you saw is not guaranteed. The one you made is not final either.',
    reviewPrompt: 'How was your visit?',
    restartLabel: 'Visit again with other choices',
  },
  archetypes: {
    echo: { id: 'echo', title: 'The Echo', description: 'Your 2046 is almost the one you witnessed.' },
    brighter: { id: 'brighter', title: 'The Kinder Branch', description: 'Against the odds, your 2046 came out ahead.' },
    planet: { id: 'planet', title: 'The Hot Century', description: 'Your 2046 never got its climate back under control.' },
    society: { id: 'society', title: 'The Divided Decades', description: 'Your 2046 forgot how to live together.' },
    health: { id: 'health', title: 'The Fragile Century', description: 'Your 2046 lives shorter and worries more.' },
    technology: { id: 'technology', title: 'The Analog Detour', description: 'Your 2046 builds slower and by hand.' },
    culture: { id: 'culture', title: 'The Quiet Century', description: 'Your 2046 has fewer stories and fewer voices.' },
    exploration: { id: 'exploration', title: 'The Grounded Age', description: 'Your 2046 stopped looking up.' },
    sports: { id: 'sports', title: 'The Still Life', description: 'Your 2046 moves less and plays less.' },
  },
};
