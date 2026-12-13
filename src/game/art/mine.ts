import { BLUE, COPPER, FIRE, GOLD, IRON, Model, TAU, Texture, VIOLET } from './pixels';
import { Frames, U, V, wrap } from './surface';

export const CRYSTAL_W = 40;
export const CRYSTAL_H = 34;

const tools = new Frames();
const crystals = new Frames(CRYSTAL_W, CRYSTAL_H, 20, 24);

const TIERS = [
  { mat: IRON, trim: COPPER, glow: FIRE },
  { mat: BLUE, trim: IRON, glow: BLUE },
  { mat: VIOLET, trim: GOLD, glow: VIOLET },
];

// Carved pillar of three stacked faces. The rune band and eyes burn in the
// mineral's own colour, so the tier reads at a glance.
function totemModel(tier: number) {
  const { mat, trim, glow } = TIERS[tier]!;
  const m = new Model();
  m.drum(22, -1, 5, IRON + 6, IRON + 3, 8);
  m.drum(18.5, 0, 2, trim + 7, trim + 3, 8);
  const slab = (j: number) => {
    const t = new Texture(6, 12, mat + j);
    t.rect(0, 0, 6, 1, mat + j + 3).rect(0, 11, 6, 1, mat + j - 4)
      .rect(0, 1, 1, 10, mat + j - 2).rect(5, 1, 1, 10, mat + j - 3);
    return t;
  };
  const rune = slab(7);
  rune.rect(2, 3, 2, 2, glow + 10).rect(2, 7, 2, 3, glow + 12);
  const stone = slab(7);
  for (let i = 0; i < 8; i++) m.wall(i * TAU / 8, TAU / 8, 14, 12, 12, i % 2 ? rune : stone, 0, 1);
  m.drum(15.5, 12, 2, trim + 9, trim + 4, 16);
  m.drum(8.5, 14, 4, mat + 5, mat + 3, 12);
  m.drum(11, 18, 2, trim + 9, trim + 4, 12);
  // A carved face: bright brow band, two glowing eyes and a dark mouth. The
  // band is what still reads when the totem is shrunk to a 39px menu icon.
  const brow = slab(8);
  brow.rect(0, 2, 6, 2, trim + 12).rect(0, 4, 6, 1, mat + 2);
  const face = slab(8);
  face.rect(0, 2, 2, 3, glow + 13).rect(4, 2, 2, 3, glow + 13)
    .rect(1, 3, 1, 1, 1).rect(5, 3, 1, 1, 1)
    .rect(1, 7, 4, 1, mat + 2).rect(2, 8, 2, 1, mat + 3);
  for (let i = 0; i < 8; i++) m.wall(i * TAU / 8, TAU / 8, 13, 31, 11, i === 2 ? face : brow, 0, 1);
  m.drum(15, 31, 2, trim + 10, trim + 5, 16);
  m.drum(9.5, 33, 3, mat + 9, mat + 5, 12);
  // Winged shoulders facing the camera.
  m.block(U, 11, 18.5, 28, 3, 4.5, trim + 10, trim + 6, trim + 3);
  m.block(V, 11, 18.5, 28, 3, 4.5, trim + 10, trim + 6, trim + 3);
  if (tier === 0) {
    m.cap(0, TAU, 7, 36, 5, 1.5, mat + 9, 0, 8);
    m.drum(4, 36.5, 1.5, trim + 11, trim + 6, 8);
  } else if (tier === 1) {
    m.cap(0, TAU, 5.5, 36, 7, 0.3, BLUE + 13, 0, 6);
    m.drum(6.5, 36, 1.5, trim + 11, trim + 6, 8);
  } else {
    m.drum(3, 36, 1.5, trim + 11, trim + 6, 8);
    m.cap(0, TAU, 4.5, 38.5, 4, 0.3, VIOLET + 14, 0, 6);
    for (let i = 0; i < 4; i++) m.block(i * Math.PI / 2 + Math.PI / 4, 7, 10.5, 37, 2, 2.4, GOLD + 11, GOLD + 6, COPPER + 3);
  }
  return m;
}

function prism(r: number, h: number, tip: number, mat: number, light = 0) {
  const m = new Model();
  const body = new Texture(2, 4, mat + 7);
  body.rect(0, 0, 1, 4, mat + 10).rect(1, 0, 1, 4, mat + 6);
  m.wall(0, TAU, r, h, h, body, light, 6);
  m.cap(0, TAU, r, h, tip, 0.2, mat + 11, light, 6);
  return m;
}

// One mineral growth: a cluster of pointed prisms on a scrap of rubble.
function crystalModel(type: number, stage: number) {
  const mat = [IRON, BLUE, VIOLET][type]!;
  const k = [0.5, 0.75, 1][stage]!;
  const rubble = type === 0 ? COPPER : IRON;
  const m = new Model();
  m.drum(9.5 * k, 0, 2.5, rubble + 4, rubble + 2, 8);
  m.add(prism(4.4 * k, 13 * k, 6.5 * k, mat).shift(0, -1.5, 0));
  m.add(prism(3.3 * k, 8 * k, 4.5 * k, mat, -1).shift(-6.5 * k, 2.5, 0));
  m.add(prism(3.0 * k, 6.5 * k, 4 * k, mat, 1).shift(6 * k, 2, 0));
  if (stage === 2) m.add(prism(2.2, 3.5, 3, mat, -1).shift(1, 7.5, 0));
  return m;
}

function drillBase() {
  const m = new Model();
  m.drum(22, -1, 5, IRON + 6, IRON + 3, 8);
  m.drum(19, 0, 2, IRON + 4, IRON + 2, 8);
  m.drum(9, 1.5, 2.5, 2, IRON + 3, 12);
  // Three-legged derrick with a brass crown block.
  for (let i = 0; i < 3; i++) {
    const a = Math.PI / 6 + i * TAU / 3;
    m.block(a, 12, 15.5, 36, 34, 3.4, IRON + 9, IRON + 5, IRON + 3);
    m.block(a, 13.5, 18, 3, 2, 5, IRON + 7, IRON + 4, IRON + 2);
  }
  m.drum(7, 34, 4, GOLD + 10, GOLD + 5, 12);
  return m;
}

function drillBit() {
  const m = new Model();
  m.drum(2.2, 31, 27, IRON + 12, IRON + 8, 8);
  m.block(U, -3.5, 3.5, 19, 6, 7, IRON + 10, IRON + 6, IRON + 3);
  m.block(V, -3.5, 3.5, 19, 6, 7, IRON + 10, IRON + 6, IRON + 3);
  for (let k = 0; k < 4; k++) {
    m.block(k * TAU / 3, 0.5, 6 - k * 0.6, 5 + k * 2.2, 2.2, 3.2, IRON + 12, IRON + 7, IRON + 3);
  }
  return m;
}

function drillCrown() {
  const m = new Model();
  for (let i = 0; i < 8; i++) m.block(i * TAU / 8, 7, 10.5, 37, 3, 3.6, GOLD + 11, GOLD + 7, COPPER + 3);
  m.drum(7.5, 37, 3, GOLD + 10, GOLD + 5, 16);
  m.drum(3, 38, 2, IRON + 12, IRON + 7, 8);
  return m;
}

const ORE = [
  { top: IRON + 9, hi: IRON + 12, mid: IRON + 7, lo: IRON + 4 },
  { top: BLUE + 9, hi: BLUE + 13, mid: BLUE + 7, lo: BLUE + 4 },
  { top: VIOLET + 10, hi: VIOLET + 14, mid: VIOLET + 7, lo: VIOLET + 4 },
];

// Open-topped cask. The heap inside rises with the stored minerals and takes
// the colour of whichever mineral fills the most.
function barrelModel(fill: number, type: number) {
  const m = new Model();
  const stave = new Texture(4, 8, COPPER + 7);
  stave.rect(0, 0, 1, 8, COPPER + 9).rect(1, 0, 1, 8, COPPER + 7).rect(2, 0, 1, 8, COPPER + 6).rect(3, 0, 1, 8, COPPER + 4);
  m.drum(16, 0, 3, IRON + 5, IRON + 3, 12);
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12;
    m.wall(a, TAU / 12, 13.5, 8, 8, stave, 0, 1);
    m.wall(a, TAU / 12, 16, 15, 7, stave, 0, 1);
    m.wall(a, TAU / 12, 14.5, 21, 6, stave, 0, 1);
  }
  for (const [r, z] of [[14.1, 7], [16.6, 14.5], [15.1, 20.5]] as const) {
    m.wall(0, TAU, r, z + 0.6, 2.2, IRON + 5, 0, 16);
    m.band(0, TAU, r - 1.4, r, z + 0.6, IRON + 10, 0, 16);
  }
  m.band(0, TAU, 11, 14.5, 21, IRON + 8, 0, 16);
  m.band(0, TAU, 0, 11, 19, 1, 0, 16);
  if (fill > 0) {
    const o = ORE[type]!;
    const h = fill * 2.5;
    m.cap(0, TAU, 10.6, 19.5, h, Math.max(1, 9 - h), o.top, 0, 8);
    for (let i = 0; i < fill + 2; i++) {
      const a = i * 2.4 + 0.6, r = 2 + (i % 3) * 2.2;
      m.block(a, r, r + 2.4, 20.5 + h * (1 - r / 11), 2, 2.4, o.hi, o.mid, o.lo);
    }
  }
  return m;
}

export class MineSprites {
  private totems = [0, 1, 2].map(totemModel);
  private dBase = drillBase();
  private dBit = drillBit();
  private dCrown = drillCrown();

  totemFrame(tier: number) {
    return tools.get(`t${tier}`, s => { s.draw(this.totems[tier]!, 0); });
  }

  crystalFrame(type: number, stage: number) {
    return crystals.get(`c${type}_${stage}`, s => { s.draw(crystalModel(type, stage), 0); });
  }

  drillFrame(angle: number) {
    const bit = wrap(Math.round(angle * 24 * 3 / TAU), 24);
    const crown = wrap(Math.round(angle * 12 * 8 / TAU), 12);
    return tools.get(`d${bit}_${crown}`, s => {
      s.draw(this.dBase, 0);
      s.draw(this.dBit, bit / 24 * TAU / 3);
      s.draw(this.dCrown, crown / 12 * TAU / 8);
    });
  }

  barrelFrame(fill: number, type: number) {
    return tools.get(`b${fill}_${type}`, s => { s.draw(barrelModel(fill, type), 0); });
  }
}
