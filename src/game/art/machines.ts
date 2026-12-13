import { BLUE, COPPER, GOLD, IRON, Model, RED, TAU, Texture, point, type Point } from './pixels';
import { Frames, U, V, wrap } from './surface';

const frames = new Frames();

// Thin beam between two world points, drawn as crossed ribbons so it reads
// from any angle.
function strut(m: Model, a: Point, b: Point, width: number, tex: number) {
  const dx = b[0]! - a[0]!, dy = b[1]! - a[1]!;
  const len = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx);
  const h = width / 2;
  if (len > 0.5) {
    const px = -dy / len * h, py = dx / len * h;
    m.face([[a[0]! - px, a[1]! - py, a[2]!], [b[0]! - px, b[1]! - py, b[2]!], [b[0]! + px, b[1]! + py, b[2]!], [a[0]! + px, a[1]! + py, a[2]!]], tex, angle, true, 1);
  }
  m.face([[a[0]!, a[1]!, a[2]! - h], [b[0]!, b[1]!, b[2]! - h], [b[0]!, b[1]!, b[2]! + h], [a[0]!, a[1]!, a[2]! + h]], tex, angle, true, 0);
}

// Build a sub-assembly, then move it to distance r along a and w across it.
function placed(build: (m: Model) => void, a: number, r: number, w: number, z = 0) {
  const m = new Model();
  build(m);
  return m.shift(r * Math.cos(a) - w * Math.sin(a), r * Math.sin(a) + w * Math.cos(a), z);
}

// 1. Trip hammer: gantry over an anvil, with a cam-driven head.
function hammerBase() {
  const m = new Model();
  m.drum(22, -1, 5, IRON + 6, IRON + 3, 8);
  m.drum(19, 0, 2, IRON + 4, IRON + 2, 8);
  m.block(U, -9.5, 9.5, 4, 2.5, 12, IRON + 7, IRON + 4, IRON + 2);
  m.block(U, -7.5, 7.5, 9, 5.5, 9, IRON + 10, IRON + 6, IRON + 3);
  m.block(U, 11, 15, 35, 33, 4.5, IRON + 9, IRON + 5, IRON + 3);
  m.block(U, -15, -11, 35, 33, 4.5, IRON + 9, IRON + 5, IRON + 3);
  m.block(U, -17, 17, 39.5, 4.5, 6.5, GOLD + 10, GOLD + 6, COPPER + 3);
  m.block(U, 10.5, 15.5, 32, 3, 6, GOLD + 10, GOLD + 6, COPPER + 3);
  m.block(U, -15.5, -10.5, 32, 3, 6, GOLD + 10, GOLD + 6, COPPER + 3);
  m.drum(4.5, 41, 2, GOLD + 12, GOLD + 7, 10);
  return m;
}

function hammerHead() {
  const m = new Model();
  m.drum(2.2, 40, 22, IRON + 12, IRON + 8, 8);
  m.block(U, -8, 8, 19, 9, 10, IRON + 11, IRON + 7, IRON + 4);
  m.block(U, -8.5, 8.5, 12.5, 3, 10.6, GOLD + 11, GOLD + 7, COPPER + 3);
  m.block(U, -5, 5, 21, 2, 6, IRON + 12, IRON + 8, IRON + 4);
  return m;
}

// Slow wind-up, sharp drop, a beat of rest on the anvil.
const HAMMER_LIFT = [0, 0, 1, 3, 6, 9, 12, 14, 16, 16, 16, 16, 16, 14, 9, 3];

// 2. Screw conveyor: an Archimedes screw turning in an iron trough.
function conveyorBase() {
  const m = new Model();
  m.block(U, -19, -14, 3, 4, 16, IRON + 6, IRON + 4, IRON + 2);
  m.block(U, 14, 19, 3, 4, 16, IRON + 6, IRON + 4, IRON + 2);
  m.block(U, -20, 20, 6, 2, 15, IRON + 7, IRON + 4, IRON + 2);
  const wall = (m: Model) => { m.block(U, -20, 20, 11, 5, 2, IRON + 9, IRON + 5, IRON + 3); };
  m.add(placed(wall, U, 0, 7.2));
  m.add(placed(wall, U, 0, -7.2));
  m.block(U, 19, 22.5, 14, 11, 17, GOLD + 10, GOLD + 6, COPPER + 3);
  m.block(U, -22.5, -19, 14, 11, 17, GOLD + 10, GOLD + 6, COPPER + 3);
  return m;
}

const SCREW_Z = 9, PITCH = 10, SHAFT = 2.4, FLIGHT = 6.6, HALF = 18.5;

function conveyorScrew(phase: number) {
  const m = new Model();
  m.tube(U, -HALF, HALF, 0, SCREW_Z, SHAFT, IRON + 9, 0, 8);
  const per = 10, shift = phase * PITCH;
  const total = Math.ceil(HALF * 2 / PITCH) * per;
  const clamp = (s: number) => Math.max(-HALF, Math.min(HALF, s));
  for (let k = 0; k <= total; k++) {
    const f0 = k / per * TAU, f1 = (k + 1) / per * TAU;
    const s0 = clamp(-HALF + PITCH * k / per + shift), s1 = clamp(-HALF + PITCH * (k + 1) / per + shift);
    if (s1 - s0 < 0.01) continue;
    m.face([
      point(U, s0, SHAFT * Math.cos(f0), SCREW_Z + SHAFT * Math.sin(f0)),
      point(U, s1, SHAFT * Math.cos(f1), SCREW_Z + SHAFT * Math.sin(f1)),
      point(U, s1, FLIGHT * Math.cos(f1), SCREW_Z + FLIGHT * Math.sin(f1)),
      point(U, s0, FLIGHT * Math.cos(f0), SCREW_Z + FLIGHT * Math.sin(f0)),
    ], IRON + 11, U + (Math.cos((f0 + f1) / 2) >= 0 ? Math.PI / 2 : -Math.PI / 2));
  }
  return m;
}

// 3. Stamp mill: a camshaft with a flywheel lifting three iron stamps.
function millBase() {
  const m = new Model();
  m.drum(22, -1, 5, IRON + 6, IRON + 3, 8);
  m.drum(19, 0, 2, IRON + 4, IRON + 2, 8);
  const bed = new Texture(10, 24, IRON + 2);
  bed.frame(0, 0, 10, 24, GOLD + 8, GOLD + 5);
  for (let i = 0; i < 14; i++) bed.rect(2 + (i * 5) % 6, 1 + (i * 11) % 21, 2, 2, i % 3 ? IRON + 9 : BLUE + 9);
  m.add(placed(m2 => { m2.block(V, -12, 12, 9, 7, 9, bed, IRON + 8, IRON + 4); }, V, 0, -7));
  m.block(V, 11.5, 14.5, 24, 22, 4, IRON + 9, IRON + 5, IRON + 3);
  m.block(V, -14.5, -11.5, 24, 22, 4, IRON + 9, IRON + 5, IRON + 3);
  return m;
}

const SHAFT_Z = 22;

function millHead(step: number) {
  const m = new Model();
  const th = step * TAU / 72;
  m.tube(V, -15, 13, 0, SHAFT_Z, 2, IRON + 10, 0, 8);
  m.ring(V, 15.5, 0, SHAFT_Z, 8.5, 11.5, IRON + 9, 0, 18);
  m.tube(V, 13, 15.5, 0, SHAFT_Z, 11.5, IRON + 5, 0, 18);
  for (let i = 0; i < 6; i++) {
    const a = th + i * TAU / 6, c = Math.cos(a), s = Math.sin(a);
    m.face([
      point(V, 15.5, 2 * c - s, SHAFT_Z + 2 * s + c),
      point(V, 15.5, 8.8 * c - s, SHAFT_Z + 8.8 * s + c),
      point(V, 15.5, 8.8 * c + s, SHAFT_Z + 8.8 * s - c),
      point(V, 15.5, 2 * c + s, SHAFT_Z + 2 * s - c),
    ], IRON + 8, V, true);
  }
  m.tube(V, 13, 17.5, 0, SHAFT_Z, 3, GOLD + 10, 0, 10);
  for (let j = 0; j < 3; j++) {
    const s = -7 + j * 7, a = th + j * TAU / 3;
    const cw = 1.6 * Math.cos(a), cz = SHAFT_Z + 1.6 * Math.sin(a);
    m.ring(V, s + 0.8, cw, cz, 0, 4.2, GOLD + 9, 0, 10);
    m.tube(V, s - 0.8, s + 0.8, cw, cz, 4.2, GOLD + 5, 0, 10);
    const lift = 8 * Math.max(0, -Math.cos(a)) ** 1.5;
    m.add(placed(stamp => {
      stamp.drum(1.7, 34 + lift, 24, IRON + 12, IRON + 8, 8);
      stamp.drum(3, 18 + lift, 2.2, GOLD + 11, GOLD + 6, 8);
      stamp.block(V, -3, 3, 12 + lift, 6, 6, IRON + 11, IRON + 6, IRON + 3);
    }, V, s, -7));
  }
  return m;
}

// 4. Dynamo: a copper armature spinning between the poles of a horseshoe magnet.
const ARM_Z = 19;

function dynamoBase() {
  const m = new Model();
  m.drum(22, -1, 5, IRON + 6, IRON + 3, 8);
  m.drum(19, 0, 2, IRON + 4, IRON + 2, 8);
  m.block(U, -12, 12, 8, 6, 9, RED + 9, RED + 6, RED + 3);
  m.block(U, 7, 12, 15, 7, 9, RED + 9, RED + 6, RED + 3);
  m.block(U, -12, -7, 15, 7, 9, RED + 9, RED + 6, RED + 3);
  m.block(U, 6.6, 12.4, 23, 8, 9.6, IRON + 11, IRON + 7, IRON + 4);
  m.block(U, -12.4, -6.6, 23, 8, 9.6, IRON + 11, IRON + 7, IRON + 4);
  m.block(V, 10, 13, 18, 16, 5, GOLD + 9, GOLD + 5, COPPER + 3);
  m.block(V, -13.5, -10.5, 18, 16, 4, GOLD + 9, GOLD + 5, COPPER + 3);
  const prong = (m: Model) => {
    m.block(U, 1.5, 3, 25, 7, 2, GOLD + 11, GOLD + 7, COPPER + 3);
    m.block(U, -3, -1.5, 25, 7, 2, GOLD + 11, GOLD + 7, COPPER + 3);
  };
  m.add(placed(prong, V, 11.5, 0));
  return m;
}

function dynamoArmature(step: number, active: boolean) {
  const m = new Model();
  const th = step * TAU / 72;
  const wind = new Texture(8, 6, COPPER + 8);
  for (let y = 0; y < 6; y++) wind.rect(0, y, 8, 1, y % 2 ? COPPER + 4 : COPPER + 10);
  const at = (s: number, f: number, r: number): Point => point(V, s, r * Math.cos(f), ARM_Z + r * Math.sin(f));
  for (let i = 0; i < 6; i++) {
    const f0 = th + i * TAU / 6, f1 = th + (i + 1) * TAU / 6;
    m.face([at(-6.2, f0, 6), at(6.2, f0, 6), at(6.2, f1, 6), at(-6.2, f1, 6)],
      wind, V + (Math.cos((f0 + f1) / 2) >= 0 ? Math.PI / 2 : -Math.PI / 2));
    m.face([at(6.2, 0, 0), at(6.2, f0, 6), at(6.2, f1, 6), at(6.2, 0, 0)], IRON + 8, V, true);
  }
  m.tube(V, 6.2, 9.8, 0, ARM_Z, 3.2, GOLD + 10, 0, 10);
  m.tube(V, -9.8, -6.2, 0, ARM_Z, 3.2, IRON + 9, 0, 10);
  m.tube(V, -10.5, 13, 0, ARM_Z, 1.3, IRON + 11, 0, 6);
  if (active) m.add(placed(m2 => { m2.drum(1.8, 24.5, 2.5, BLUE + 14, BLUE + 11, 6); }, V, 11.5, 0));
  return m;
}

// 5. Flyball governor: two brass weights that swing out as the spindle speeds up.
function governorBase() {
  const m = new Model();
  m.drum(22, -1, 5, IRON + 6, IRON + 3, 8);
  m.drum(19, 0, 2, IRON + 4, IRON + 2, 8);
  m.drum(10, 2, 3, GOLD + 9, GOLD + 5, 14);
  m.drum(6, 5, 3.5, GOLD + 10, GOLD + 6, 12);
  m.drum(1.8, 36, 32, IRON + 12, IRON + 8, 8);
  m.drum(4, 34, 3, GOLD + 11, GOLD + 6, 10);
  m.drum(2.6, 37.5, 2, GOLD + 13, GOLD + 8, 8);
  return m;
}

const ARM = 20, PIVOT_R = 3.2, PIVOT_Z = 32, REST = 16 * Math.PI / 180;

function flyball() {
  const m = new Model();
  m.drum(2.6, 3.4, 2.2, GOLD + 11, GOLD + 7, 10);
  m.drum(4.2, 1.8, 3.2, GOLD + 12, GOLD + 7, 12);
  m.drum(3.2, -0.6, 2.2, GOLD + 9, GOLD + 5, 10);
  return m;
}

function governorHead(step: number, level: number) {
  const m = new Model();
  const theta = REST + level * 7.5 * Math.PI / 180;
  const reach = PIVOT_R + ARM * Math.sin(theta), drop = PIVOT_Z - ARM * Math.cos(theta);
  const sleeve = 12 + (ARM * Math.cos(REST) - ARM * Math.cos(theta)) * 0.5;
  m.drum(4, sleeve + 3.5, 3.5, GOLD + 10, GOLD + 5, 12);
  for (let k = 0; k < 2; k++) {
    const phi = step * TAU / 48 + k * Math.PI, c = Math.cos(phi), s = Math.sin(phi);
    const pivot: Point = [PIVOT_R * c, PIVOT_R * s, PIVOT_Z];
    const ball: Point = [reach * c, reach * s, drop];
    const mid: Point = [pivot[0]! + (ball[0]! - pivot[0]!) * 0.55, pivot[1]! + (ball[1]! - pivot[1]!) * 0.55, pivot[2]! + (ball[2]! - pivot[2]!) * 0.55];
    strut(m, pivot, ball, 2.2, IRON + 10);
    strut(m, [4 * c, 4 * s, sleeve + 2], mid, 1.8, IRON + 8);
    m.add(flyball().shift(ball[0]!, ball[1]!, ball[2]!));
  }
  return m;
}

export const GOVERNOR_LEVELS = 6;

export class MachineSprites {
  private hBase = hammerBase();
  private hHead = hammerHead();
  private cBase = conveyorBase();
  private mBase = millBase();
  private dBase = dynamoBase();
  private gBase = governorBase();

  hammerFrame(phase: number) {
    const step = wrap(Math.round(phase * 16), 16);
    return frames.get(`h${step}`, s => {
      s.draw(this.hBase, 0);
      s.draw(this.hHead, 0, HAMMER_LIFT[step]!);
    });
  }

  // turn: 0 carries ore along the +u grid axis, 1 along +v.
  conveyorFrame(turn: number, phase: number) {
    const step = wrap(Math.round(phase * 8), 8);
    return frames.get(`v${turn}_${step}`, s => {
      const angle = turn ? Math.PI / 2 : 0;
      s.draw(this.cBase, angle);
      s.draw(conveyorScrew(step / 8), angle);
    });
  }

  millFrame(angle: number) {
    const step = wrap(Math.round(angle * 72 / TAU), 24);
    return frames.get(`m${step}`, s => {
      s.draw(this.mBase, 0);
      s.draw(millHead(step), 0);
    });
  }

  dynamoFrame(angle: number, active: boolean) {
    const step = wrap(Math.round(angle * 12 * 6 / TAU), 12);
    return frames.get(`y${active ? 1 : 0}_${step}`, s => {
      s.draw(this.dBase, 0);
      s.draw(dynamoArmature(step, active), 0);
    });
  }

  governorFrame(angle: number, level: number) {
    const step = wrap(Math.round(angle * 24 * 2 / TAU), 24);
    return frames.get(`g${step}_${level}`, s => {
      s.draw(this.gBase, 0);
      s.draw(governorHead(step, level), 0);
    });
  }
}
