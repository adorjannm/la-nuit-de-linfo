import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { explorationInstallations } from './exploration';

const IDS = ['E1', 'E2', 'E3', 'E4'] as const;

function render(id: (typeof IDS)[number]) {
  const Installation = explorationInstallations[id];
  if (!Installation) throw new Error(`No installation for ${id}`);
  return renderToStaticMarkup(createElement(Installation));
}

describe('Exploration installations', () => {
  it('gives every exhibit an installation with real buttons, a live text result and a source', () => {
    for (const id of IDS) {
      const html = render(id);
      expect(html, id).toMatch(/<button type="button"/);
      expect(html, id).toMatch(/aria-live="polite"/);
      expect(html, id).toMatch(/Source: /);
    }
  });

  it('labels illustrative and schematic figures', () => {
    expect(render('E2')).toContain('Schematic, not to scale.');
    expect(render('E3')).toContain('Illustration, not satellite data.');
  });

  it('starts the depth gauge at the surface, with the mapped share of the seafloor', () => {
    const html = render('E4');
    expect(html).toContain('At the surface.');
    expect(html).toContain('27.3%');
  });

  it('shows no 2046 outcomes, weights, scores or elimination controls', () => {
    for (const id of IDS) {
      expect(render(id), id).not.toMatch(/2046|weight|\bscore|eliminat|deprioriti|recommend/i);
    }
  });
});
