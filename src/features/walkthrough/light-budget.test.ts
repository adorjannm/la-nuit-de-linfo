import { Group, PerspectiveCamera, PointLight, RectAreaLight, Scene, SpotLight, type Object3D } from 'three';
import { describe, expect, it } from 'vitest';
import { LIGHT_BUDGET, NEIGHBOUR_ROOM, NO_LIGHTS, countLights, growBudget, tallyLights, type LightCounts } from './light-budget';

const camera = new PerspectiveCamera();

/** A room group with `point` point lights, `spot` spotlights (one casting shadows if `shadow`) and `rect` area lights. */
function room({ point = 0, spot = 0, shadow = false, rect = 0 }, neighbour = false) {
  const group = new Group();
  group.userData[NEIGHBOUR_ROOM] = neighbour;
  for (let i = 0; i < point; i++) group.add(new PointLight());
  for (let i = 0; i < spot; i++) group.add(new SpotLight());
  if (shadow) {
    const light = new SpotLight();
    light.castShadow = true;
    group.add(light);
  }
  for (let i = 0; i < rect; i++) group.add(new RectAreaLight());
  return group;
}

const counted = (root: Object3D) => countLights(root, camera);

describe('countLights', () => {
  it('counts lights by the kinds three.js compiles for, skipping hidden branches', () => {
    const group = room({ point: 2, spot: 3, shadow: true, rect: 4 });
    const hidden = room({ point: 5 });
    hidden.visible = false;
    group.add(hidden);
    expect(counted(group)).toEqual({ point: 2, spot: 3, spotShadow: 1, rect: 4 });
  });

  it('counts the root even when it is hidden itself', () => {
    const group = room({ point: 1 });
    group.visible = false;
    expect(counted(group).point).toBe(1);
  });
});

describe('tallyLights', () => {
  function scene(current: Group, ...neighbours: Group[]) {
    const root = new Scene();
    root.add(current, ...neighbours);
    return root;
  }

  it('needs the current room plus its busiest neighbour, kind by kind', () => {
    const next = room({ point: 3, spot: 1 }, true);
    const previous = room({ point: 1, spot: 4, shadow: true }, true);
    next.visible = false;
    previous.visible = false;
    const { shown, needed } = tallyLights(scene(room({ point: 2, spot: 2, rect: 4 }), next, previous), camera, counted);
    expect(shown).toEqual({ point: 2, spot: 2, spotShadow: 0, rect: 4 });
    expect(needed).toEqual({ point: 5, spot: 6, spotShadow: 1, rect: 4 });
  });

  it('needs the same with a neighbour joined, and shows its lights', () => {
    const next = room({ point: 3, spot: 1 }, true);
    const previous = room({ point: 1, spot: 4, shadow: true }, true);
    previous.visible = false;
    const { shown, needed } = tallyLights(scene(room({ point: 2, spot: 2, rect: 4 }), next, previous), camera, counted);
    expect(shown).toEqual({ point: 5, spot: 3, spotShadow: 0, rect: 4 });
    expect(needed).toEqual({ point: 5, spot: 6, spotShadow: 1, rect: 4 });
  });
});

describe('growBudget', () => {
  it('keeps the same budget while it covers what is needed', () => {
    const budget = LIGHT_BUDGET.full;
    expect(growBudget(budget, { ...NO_LIGHTS, point: budget.point })).toBe(budget);
  });

  it('grows only the kinds that run short, and never shrinks', () => {
    const budget: LightCounts = { point: 4, spot: 4, spotShadow: 0, rect: 8 };
    expect(growBudget(budget, { point: 6, spot: 1, spotShadow: 1, rect: 0 })).toEqual({ point: 6, spot: 4, spotShadow: 1, rect: 8 });
  });
});
