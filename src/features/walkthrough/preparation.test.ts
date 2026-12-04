import { describe, expect, it } from 'vitest';
import { compiledRoom, mountRoom, startPreparation, updatePreparation } from './preparation';

describe('room preparation', () => {
  it('changes nothing while the room and the walk stay the same', () => {
    const current = startPreparation('society');
    expect(updatePreparation(current, 'society', ['health', 'planet'], null)).toBe(current);
  });

  it('mounts the room beyond a doorway walk at once, not yet compiled', () => {
    const next = updatePreparation(startPreparation('society'), 'society', ['health', 'planet'], 'health');
    expect(next).toEqual({ room: 'society', mounted: ['health'], compiled: [] });
  });

  it('keeps the room just left, compiled, and drops rooms no longer beside the new one', () => {
    let current = startPreparation('society');
    current = mountRoom(current, 'society', 'health');
    current = mountRoom(current, 'society', 'planet');
    current = compiledRoom(compiledRoom(current, 'health'), 'planet');
    // Society → Health: Society stays beside Health; Planet is two rooms away.
    expect(updatePreparation(current, 'health', ['technology', 'society'], null)).toEqual({
      room: 'health',
      mounted: ['society'],
      compiled: ['society'],
    });
  });

  it('records a mount only for the room it was scheduled in', () => {
    const current = startPreparation('health');
    expect(mountRoom(current, 'society', 'planet')).toBe(current);
    expect(mountRoom(mountRoom(current, 'health', 'technology'), 'health', 'technology').mounted).toEqual(['technology']);
  });

  it('ignores a wanted room that is not beside the current one', () => {
    const current = startPreparation('planet');
    expect(updatePreparation(current, 'planet', ['society'], 'health')).toBe(current);
  });
});
