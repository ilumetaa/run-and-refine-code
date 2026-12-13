export const SIZE = 7;
// The board is SIZE x SIZE per floor. Floors stack upward: the drive and the
// tower inlet live on floor 0, and the gear train conducts between floors.
export const FLOOR_CELLS = SIZE * SIZE;
export const MAX_FLOORS = 4;
export const FLOOR_COSTS = [0, 2500, 10000, 40000]; // index = floor number
export const DRIVE = SIZE * (SIZE - 1);
export const INLET = SIZE - 1;
export const EMPTY = -1;
export const SELL = -1;
export const CYCLE = 12;
export const SURGE_DURATION = 3.5;
export const SURGE_MULT = 1.75;
export const SAVE_KEY = 'gearspire.foundry.v1';

// Item IDs: 0..4 are standard gears, 5..9 are specialized plate tools,
// 10..14 are the mining chain, 15..19 are complex machines.
export const PISTON = 5;
export const OILER = 6;
export const PULLEY = 7;
export const GEARBOX = 8;
export const COIL = 9;
export const TOTEM = 10;
export const COBALT_TOTEM = 11;
export const AETHER_TOTEM = 12;
export const DRILL = 13;
export const BARREL = 14;
export const HAMMER = 15;
export const CONVEYOR = 16;
export const MILL = 17;
export const DYNAMO = 18;
export const GOVERNOR = 19;

export type Tab = 'gears' | 'tools' | 'mine' | 'machines';
export const TABS: Tab[] = ['gears', 'tools', 'mine', 'machines'];

export type ItemDef = {
  id: number;
  name: string;
  icon: string;
  kind: Tab;
  conducts: boolean;
  price: number;
  torque: number;
  heat: number;
  short: string;
  detail: string;
};

// Minerals grown by the three totem tiers, and what the market pays for each.
export const MINERALS = [
  { name: 'Iron ore', price: 10, spawn: 0.3 },
  { name: 'Cobalt', price: 45, spawn: 0.22 },
  { name: 'Aether shard', price: 200, spawn: 0.15 },
];
export const TOTEM_CAP = 8;
export const BARREL_CAP = 40;
export const DRILL_RATE = 0.4;

// Blueprints the market trades minerals for: item id -> minerals owed.
export const TRADE: Record<number, number> = {
  [COBALT_TOTEM]: 30,
  [HAMMER]: 50,
  [CONVEYOR]: 80,
  [MILL]: 140,
  [DYNAMO]: 240,
  [GOVERNOR]: 360,
  [AETHER_TOTEM]: 500,
};
export const TRADE_ORDER = [COBALT_TOTEM, HAMMER, CONVEYOR, MILL, DYNAMO, GOVERNOR, AETHER_TOTEM];

export const items: ItemDef[] = [
  { id: 0, name: 'Iron gear', icon: 'gear0', kind: 'gears', conducts: true, price: 10, torque: 1, heat: 0, short: '+1 torque', detail: 'Basic meshing gear.' },
  { id: 1, name: 'Brass gear', icon: 'gear1', kind: 'gears', conducts: true, price: 50, torque: 4, heat: 0, short: '+4 torque', detail: 'Sturdy forged gear.' },
  { id: 2, name: 'Cobalt gear', icon: 'gear2', kind: 'gears', conducts: true, price: 250, torque: 16, heat: 0, short: '+16 torque', detail: 'Hardened alloy gear.' },
  { id: 3, name: 'Ember gear', icon: 'gear3', kind: 'gears', conducts: true, price: 1000, torque: 56, heat: 0, short: '+56 torque', detail: 'Furnace-tempered gear.' },
  { id: 4, name: 'Aether gear', icon: 'gear4', kind: 'gears', conducts: true, price: 5000, torque: 220, heat: 0, short: '+220 torque', detail: 'Peak-density core gear.' },
  { id: PISTON, name: 'Steam piston', icon: 'tool0', kind: 'tools', conducts: false, price: 120, torque: 8, heat: 6, short: '+60% adj torque', detail: 'Boosts 4 edge-adjacent gears +60% & adds +8 torque. +6 heat.' },
  { id: OILER, name: 'Oil dripper', icon: 'tool1', kind: 'tools', conducts: false, price: 200, torque: 0, heat: -10, short: '3x3 oil & cool', detail: '3x3 aura: +35% torque, +2% speed/gear, cools 10 heat (+4/adj hot).' },
  { id: PULLEY, name: 'Belt pulley', icon: 'tool2', kind: 'tools', conducts: true, price: 350, torque: 4, heat: 0, short: 'Belt +6%/tile', detail: 'Conducts! Links aligned pulleys with a belt. +6% speed per tile.' },
  { id: GEARBOX, name: 'Step-up box', icon: 'tool3', kind: 'tools', conducts: true, price: 600, torque: 6, heat: 16, short: 'x1.18 RPM ratio', detail: 'Conducts! With 2+ powered links, multiplies RPM x1.18 (softens past 4). +16 heat (+6 if touching another box).' },
  { id: COIL, name: 'Arc coil', icon: 'tool4', kind: 'tools', conducts: false, price: 1800, torque: 0, heat: 22, short: 'Range 2 +50%', detail: '+50% torque in diamond range 2. Pairs within 3 resonate +25% RPM. +22 heat.' },
  { id: TOTEM, name: 'Ore totem', icon: 'totem0', kind: 'mine', conducts: false, price: 60, torque: 0, heat: 0, short: 'Grows iron ore', detail: 'Grows iron ore on the slate around it, up to 8. A powered Rock drill mines it.' },
  { id: COBALT_TOTEM, name: 'Cobalt totem', icon: 'totem1', kind: 'mine', conducts: false, price: 800, torque: 0, heat: 0, short: 'Grows cobalt', detail: 'Grows cobalt: slower than iron ore, but worth 4.5x as much.' },
  { id: AETHER_TOTEM, name: 'Aether totem', icon: 'totem2', kind: 'mine', conducts: false, price: 8000, torque: 0, heat: 0, short: 'Grows aether shards', detail: 'Grows aether shards, the richest mineral in the foundry.' },
  { id: DRILL, name: 'Rock drill', icon: 'drill', kind: 'mine', conducts: false, price: 90, torque: 0, heat: 6, short: 'Mines totems in 3x3', detail: 'Needs a powered gear touching it. Mines totems in its 3x3 while spinning, faster at higher RPM. Ore needs a barrel in its 3x3. +6 heat.' },
  { id: BARREL, name: 'Ore barrel', icon: 'barrel', kind: 'mine', conducts: false, price: 50, torque: 0, heat: 0, short: 'Stores 40 minerals', detail: 'Collects everything mined by drills in its 3x3. Sell minerals in the Market.' },
  { id: HAMMER, name: 'Trip hammer', icon: 'hammer', kind: 'machines', conducts: false, price: 500, torque: 10, heat: 8, short: 'x2 totem growth', detail: 'Needs a powered gear. Totems in its 3x3 grow 2x faster and drills there mine 50% faster. +10 torque, +8 heat.' },
  { id: CONVEYOR, name: 'Screw conveyor', icon: 'conveyor', kind: 'machines', conducts: false, price: 300, torque: 0, heat: 0, short: 'Carries ore to barrels', detail: 'A drill touching a conveyor sends its ore along the line to any barrel touching that line.' },
  { id: MILL, name: 'Stamp mill', icon: 'mill', kind: 'machines', conducts: false, price: 1500, torque: 6, heat: 14, short: '+35% mineral value', detail: 'Needs a powered gear and a barrel touching it. Crushes ore: +35% sell price per mill. +6 torque, +14 heat.' },
  { id: DYNAMO, name: 'Dynamo', icon: 'dynamo', kind: 'machines', conducts: false, price: 2500, torque: 4, heat: 12, short: 'Charges SURGE, boosts coils', detail: 'Needs a powered gear. SURGE charges 40% faster and Arc Coils hit 25% harder. +4 torque, +12 heat.' },
  { id: GOVERNOR, name: 'Flyball governor', icon: 'governor', kind: 'machines', conducts: false, price: 1200, torque: 5, heat: 0, short: '+15 heat cap, softer overheat', detail: 'Needs a powered gear. +15 heat capacity and overheat throttling cut by a third. +5 torque.' },
];

export const tools = items.slice(5, 10);
export const RESERVE = (2 * SIZE - 3) * items[0]!.price;

export type UpgradeDef = {
  name: string; icon: string; item?: number; description: string; cost: number; scale: number; max: number;
};

// Keep indices 0..3 stable for backward compatibility with existing saves.
export const upgrades: UpgradeDef[] = [
  { name: 'Drive shaft', icon: 'gear1', description: '+35% base speed per level.', cost: 100, scale: 3, max: 8 },
  { name: 'Coin press', icon: 'coin', description: '+25% coins per RPM per level.', cost: 40, scale: 4, max: 8 },
  { name: 'Loop bonus', icon: 'gear2', description: '+1% speed per 2x2 gear square per level.', cost: 400, scale: 5, max: 5 },
  { name: 'Flywheel', icon: 'gear4', description: 'Keep spinning past 12 seconds until you press STOP.', cost: 1200, scale: 1, max: 1 },
  { name: 'Radiator fins', icon: 'tool1', description: '+18 heat capacity & +15% oiler cooling per level.', cost: 250, scale: 3, max: 6 },
  { name: 'Precision tooling', icon: 'tool3', description: '+12% bonus strength from all plate tools per level.', cost: 600, scale: 3.5, max: 6 },
  { name: 'Deep veins', icon: 'totem0', item: TOTEM, description: '+1 mineral capacity per totem per level.', cost: 300, scale: 3, max: 5 },
  { name: 'Steel barrels', icon: 'barrel', item: BARREL, description: '+20 mineral capacity per barrel per level.', cost: 400, scale: 3, max: 5 },
  { name: 'Assay office', icon: 'gem', item: -1, description: '+25% mineral sell price per level.', cost: 250, scale: 3.5, max: 8 },
];

export const DEEP = 6, BARRELS = 7, ASSAY = 8;
export const UPGRADE_ORDER = [0, 1, 2, 4, 5, 3, 6, 7, 8];

export const goals: [number, number][] = [
  [0.5, 75], [1, 120], [3, 300], [6, 600], [12, 1200], [25, 2500],
  [50, 5000], [80, 8000], [100, 12000], [125, 50000],
  [175, 85000], [250, 160000], [400, 340000], [650, 720000], [1000, 1500000], [1600, 3200000], [2500, 7000000],
];

export type Panel = 'upgrades' | 'settings' | 'help' | 'reset' | 'market';
export type Cue = 'place' | 'tool' | 'remove' | 'click' | 'warning' | 'link' | 'start' | 'finish' | 'milestone' | 'upgrade' | 'income' | 'surge' | 'ore' | 'sell' | 'trade';
export type Pref = 'sound' | 'effects' | 'motion';

export type BeltLink = { a: number; b: number; span: number; active: boolean };
export type ArcLink = { a: number; b: number };
export type ThermalState = 'cool' | 'hot' | 'overheat';
// A Rock drill: which totems it reaches and the path its ore takes to a barrel.
export type DrillInfo = { at: number; powered: boolean; totems: number[]; route: number[] | null };

export type Network = {
  distance: number[];
  linked: boolean;
  torque: number;
  loops: number;
  value: number;
  belts: BeltLink[];
  resonances: ArcLink[];
  active: boolean[];
  oiled: boolean[];
  energized: boolean[];
  boost: number[];
  rawHeat: number;
  cooling: number;
  heat: number;
  heatCap: number;
  ratioMult: number;
  beltBonus: number;
  oilSpeedBonus: number;
  resonanceBonus: number;
  speedMult: number;
  activePistons: number;
  activeCoils: number;
  engagedBoxes: number;
  oiledCount: number;
  hasTools: boolean;
  totems: number[];
  drills: DrillInfo[];
  totemBoost: number[];
  drillBoost: number[];
  barrels: number;
  capacity: number;
  activeHammers: number;
  activeMills: number;
  activeDynamos: number;
  activeGovernors: number;
  oreMult: number;
  govern: number;
  // Torque produced on each floor. Every floor feeds the same tower, so these
  // sum to `torque` and each one's share is shown on the floor rail.
  floorTorque: number[];
  // Each floor is its own machine: drive gear on the left, tower gear on the
  // right. A floor only counts once its train joins the two.
  floorLinked: boolean[];
};

export function money(value: number) {
  const n = Math.floor(value);
  if (n < 10000) return n.toLocaleString('en-US');
  const unit = n >= 1e9 ? 1e9 : n >= 1e6 ? 1e6 : 1000;
  return `${Math.floor(n / unit * 10) / 10}${unit === 1000 ? 'K' : unit === 1e6 ? 'M' : 'B'}`;
}

export function rpmText(rpm: number) {
  if (rpm < 100) return rpm.toFixed(2);
  if (rpm < 1000) return rpm.toFixed(1);
  if (rpm < 10000) return Math.round(rpm).toLocaleString('en-US');
  return money(rpm);
}

// Every floor has the same pair of fixed terminals: the gold drive gear and
// the orange tower gear. They are seats, never buildable.
export function terminal(index: number) {
  const cell = ((index % FLOOR_CELLS) + FLOOR_CELLS) % FLOOR_CELLS;
  return cell === DRIVE || cell === INLET;
}

export function terminalIndex(floor: number, cell: number) {
  return floor * FLOOR_CELLS + cell;
}

export function isGear(id: number) {
  return id >= 0 && id < 5;
}

export function isTool(id: number) {
  return id >= 5 && id < items.length;
}

export function isTotem(id: number) {
  return id >= TOTEM && id <= AETHER_TOTEM;
}

export function isLocked(id: number) {
  return id in TRADE;
}

export function isConductive(id: number) {
  return id >= 0 && !!items[id]!?.conducts;
}

export function isHotTool(id: number) {
  return id === PISTON || id === GEARBOX || id === COIL || id === DRILL || id === HAMMER || id === MILL || id === DYNAMO;
}

export function floorOf(i: number) {
  return Math.floor(i / FLOOR_CELLS);
}

export function cellOf(i: number) {
  return i % FLOOR_CELLS;
}

export function uvOf(i: number) {
  return { u: i % SIZE, v: Math.floor(i / SIZE) % SIZE };
}

// Edge-adjacent tiles on the same floor. Tool auras and mining stay on-floor.
export function neighbors(i: number) {
  const out: number[] = [];
  const u = i % SIZE, v = Math.floor(i / SIZE) % SIZE;
  if (u < SIZE - 1) out.push(i + 1);
  if (v > 0) out.push(i - SIZE);
  if (u > 0) out.push(i - 1);
  if (v < SIZE - 1) out.push(i + SIZE);
  return out;
}

export function around3x3(i: number) {
  const u = i % SIZE, v = Math.floor(i / SIZE) % SIZE;
  const F = floorOf(i) * FLOOR_CELLS;
  const out: number[] = [];
  for (let dv = -1; dv <= 1; dv++) {
    for (let du = -1; du <= 1; du++) {
      if (!du && !dv) continue;
      const nu = u + du, nv = v + dv;
      if (nu >= 0 && nv >= 0 && nu < SIZE && nv < SIZE) out.push(F + nu + nv * SIZE);
    }
  }
  return out;
}

export function manhattan(a: number, b: number) {
  if (floorOf(a) !== floorOf(b)) return Infinity;
  return Math.abs((a % SIZE) - (b % SIZE)) + Math.abs((Math.floor(a / SIZE) % SIZE) - (Math.floor(b / SIZE) % SIZE));
}

export function diamondRange(i: number, radius: number) {
  const u = i % SIZE, v = Math.floor(i / SIZE) % SIZE;
  const F = floorOf(i) * FLOOR_CELLS;
  const out: number[] = [];
  for (let dv = -radius; dv <= radius; dv++) {
    for (let du = -radius; du <= radius; du++) {
      const d = Math.abs(du) + Math.abs(dv);
      if (d === 0 || d > radius) continue;
      const nu = u + du, nv = v + dv;
      if (nu >= 0 && nv >= 0 && nu < SIZE && nv < SIZE) out.push(F + nu + nv * SIZE);
    }
  }
  return out;
}

export function findBelts(cells: number[]): BeltLink[] {
  const belts: BeltLink[] = [];
  const floors = cells.length / FLOOR_CELLS;
  for (let f = 0; f < floors; f++) {
    for (let v = 0; v < SIZE; v++) {
      for (let u = 0; u < SIZE; u++) {
        const i = f * FLOOR_CELLS + u + v * SIZE;
        if (cells[i]! !== PULLEY) continue;
        // Scan +u and +v so each nearest-aligned pair is emitted once.
        for (let nu = u + 1; nu < SIZE; nu++) {
          const j = f * FLOOR_CELLS + nu + v * SIZE;
          if (cells[j]! === PULLEY) {
            if (nu - u >= 2) belts.push({ a: i, b: j, span: nu - u, active: false });
            break;
          }
        }
        for (let nv = v + 1; nv < SIZE; nv++) {
          const j = f * FLOOR_CELLS + u + nv * SIZE;
          if (cells[j]! === PULLEY) {
            if (nv - v >= 2) belts.push({ a: i, b: j, span: nv - v, active: false });
            break;
          }
        }
      }
    }
  }
  return belts;
}

export function previewPulleyTargets(cells: number[], index: number): number[] {
  const u = index % SIZE, v = Math.floor(index / SIZE) % SIZE;
  const hits: number[] = [];
  for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
    for (let step = 1; step < SIZE; step++) {
      const nu = u + du * step, nv = v + dv * step;
      if (nu < 0 || nv < 0 || nu >= SIZE || nv >= SIZE) break;
      const j = floorOf(index) * FLOOR_CELLS + nu + nv * SIZE;
      if (cells[j]! === PULLEY) {
        if (step >= 2) hits.push(j);
        break;
      }
    }
  }
  return hits;
}

// `govern` (0..1) is how far flyball governors soften the overheat throttle.
export function thermalInfo(heat: number, cap: number, govern = 0): { mult: number; state: ThermalState; ratio: number } {
  const ratio = cap > 0 ? heat / cap : 0;
  if (ratio <= 0.6) return { mult: 1, state: 'cool', ratio };
  if (ratio <= 1.0) return { mult: 1 + 0.25 * ((ratio - 0.6) / 0.4), state: 'hot', ratio };
  return { mult: Math.max(0.08, 1.25 / (1 + 2.5 * (1 - govern) * Math.pow(ratio - 1, 1.3))), state: 'overheat', ratio };
}

// Where a drill's ore goes: the nearest barrel inside its 3x3 reach, or else
// along a line of screw conveyors to any barrel touching that line.
function storageRoute(cells: number[], drill: number): number[] | null {
  let best = -1, bestD = Infinity;
  for (const j of around3x3(drill)) {
    if (cells[j]! !== BARREL) continue;
    const d = manhattan(drill, j);
    if (d < bestD) { bestD = d; best = j; }
  }
  if (best >= 0) return [drill, best];
  const prev = new Map<number, number>([[drill, -1]]);
  const queue = [drill];
  for (let k = 0; k < queue.length; k++) {
    const i = queue[k]!;
    for (const j of neighbors(i)) {
      if (prev.has(j)) continue;
      if (cells[j]! === CONVEYOR) {
        prev.set(j, i);
        queue.push(j);
      } else if (cells[j]! === BARREL && i !== drill) {
        const path = [j];
        for (let p = i; p !== -1; p = prev.get(p)!) path.push(p);
        return path.reverse();
      }
    }
  }
  return null;
}

function transmission(cells: number[], levels: number[]): Network {
  const count = cells.length;
  const floors = count / FLOOR_CELLS;
  const distance = Array<number>(count).fill(-1);
  const active = Array<boolean>(count).fill(false);
  const oiled = Array<boolean>(count).fill(false);
  const energized = Array<boolean>(count).fill(false);
  const boost = Array<number>(count).fill(1);
  const pistonBoost = Array<number>(count).fill(0);
  const coilCount = Array<number>(count).fill(0);

  const toolPower = 1 + 0.12 * (levels[5]! ?? 0);
  const coolPower = 1 + 0.15 * (levels[4]! ?? 0);
  let heatCap = 40 + 18 * (levels[4]! ?? 0);
  // A cell only runs when its own floor's drive reaches that floor's tower gear.
  const floorLinked = Array<boolean>(floors).fill(false);
  const on = (i: number) => distance[i]! >= 0 && floorLinked[floorOf(i)]!;
  // A tool is driven when it touches a gear, pulley or box that the train powers.
  const driven = (i: number) => floorLinked[floorOf(i)]! && neighbors(i).some(j => !terminal(j) && isConductive(cells[j]!) && distance[j]! >= 0);
  const totems: number[] = [];
  const drills: DrillInfo[] = [];
  const hammers: number[] = [];
  const totemBoost = Array<number>(count).fill(0);
  const drillBoost = Array<number>(count).fill(0);
  let barrels = 0;
  let activeHammers = 0, activeMills = 0, activeDynamos = 0, activeGovernors = 0;
  const floorTorque = Array<number>(floors).fill(0);

  const belts = findBelts(cells);
  const beltAdj: number[][] = Array.from({ length: count }, () => []);
  for (const b of belts) {
    beltAdj[b.a]!.push(b.b);
    beltAdj[b.b]!.push(b.a);
  }

  // Each floor is an independent machine: BFS starts at its own drive gear and
  // runs through meshing conductive parts and belts on that floor only.
  const queue: number[] = [];
  for (let f = 0; f < floors; f++) {
    const drive = f * FLOOR_CELLS + DRIVE;
    distance[drive]! = 0;
    queue.push(drive);
  }
  for (const i of queue) {
    for (const j of neighbors(i)) {
      if (distance[j]! !== -1) continue;
      if (!terminal(j) && !isConductive(cells[j]!)) continue;
      distance[j]! = distance[i]! + 1;
      queue.push(j);
    }
    for (const j of beltAdj[i]!) {
      if (distance[j]! !== -1) continue;
      distance[j]! = distance[i]! + 1;
      queue.push(j);
    }
  }
  for (let f = 0; f < floors; f++) floorLinked[f]! = distance[f * FLOOR_CELLS + INLET]! !== -1;
  const linked = floorLinked.some(Boolean);

  // Mark active belts & count powered connections per conductive cell.
  let beltBonus = 0;
  for (const b of belts) {
    if (on(b.a) && on(b.b)) {
      b.active = true;
      beltBonus += b.span * 0.06 * toolPower;
    }
  }

  let value = 0;
  let loops = 0;
  let hasTools = false;
  let rawHeat = 0;
  let cooling = 0;
  let activePistons = 0;
  let activeCoils = 0;
  let engagedBoxes = 0;
  let ratioMult = 1;
  let pistonFlatTorque = 0;
  const activeCoilIds: number[] = [];

  // First pass: total board value, loops, engaged gearboxes, pistons, and coils.
  for (let i = 0; i < count; i++) {
    const id = cells[i]!;
    if (id === EMPTY || !items[id]!) continue;
    value += items[id]!.price;
    if (isTool(id)) hasTools = true;

    if (isConductive(id) && on(i)) {
      active[i]! = true;
      if (id === GEARBOX) {
        let links = 0;
        for (const j of neighbors(i)) {
          if (on(j) && (terminal(j) || isConductive(cells[j]!))) links++;
        }
        if (links >= 2) {
          engagedBoxes++;
          rawHeat += items[GEARBOX]!.heat;
        } else {
          active[i]! = false; // Dead-end gearbox: still conducts, no overdrive ratio.
        }
      }
      const { u, v } = uvOf(i);
      if (u < SIZE - 1 && v < SIZE - 1) {
        if ([i, i + 1, i + SIZE, i + SIZE + 1].every(k => isConductive(cells[k]!) && on(k))) {
          loops++;
        }
      }
    } else if (id === PISTON) {
      if (!floorLinked[floorOf(i)]!) continue;
      let hit = false;
      for (const j of neighbors(i)) {
        if (!terminal(j) && isConductive(cells[j]!) && on(j)) {
          pistonBoost[j]! += 0.6 * toolPower;
          hit = true;
        }
      }
      if (hit) {
        active[i]! = true;
        activePistons++;
        pistonFlatTorque += items[PISTON]!.torque * toolPower;
        floorTorque[floorOf(i)]! += items[PISTON]!.torque * toolPower;
        rawHeat += items[PISTON]!.heat;
      }
    } else if (id === COIL) {
      if (!floorLinked[floorOf(i)]!) continue;
      let hit = false;
      for (const j of diamondRange(i, 2)) {
        if (!terminal(j) && isConductive(cells[j]!) && on(j)) {
          coilCount[j]!++;
          energized[j]! = true;
          hit = true;
        }
      }
      if (hit) {
        active[i]! = true;
        activeCoils++;
        activeCoilIds.push(i);
        rawHeat += items[COIL]!.heat;
      }
    } else if (isTotem(id)) {
      totems.push(i);
    } else if (id === DRILL) {
      if (driven(i)) {
        active[i]! = true;
        rawHeat += items[DRILL]!.heat;
      }
      drills.push({ at: i, powered: active[i]!, totems: around3x3(i).filter(j => isTotem(cells[j]!)), route: null });
    } else if (id === BARREL) {
      barrels++;
    } else if (id === HAMMER || id === MILL || id === DYNAMO || id === GOVERNOR) {
      const engaged = driven(i) && (id !== MILL || neighbors(i).some(j => cells[j]! === BARREL));
      if (!engaged) continue;
      active[i]! = true;
      pistonFlatTorque += items[id]!.torque * toolPower;
      floorTorque[floorOf(i)]! += items[id]!.torque * toolPower;
      rawHeat += items[id]!.heat;
      if (id === HAMMER) { activeHammers++; hammers.push(i); }
      else if (id === MILL) activeMills++;
      else if (id === DYNAMO) activeDynamos++;
      else activeGovernors++;
    }
  }

  // Trip hammers shake every totem and drill they can reach.
  for (const h of hammers) {
    for (const j of around3x3(h)) {
      if (isTotem(cells[j]!)) totemBoost[j]! += toolPower;
      else if (cells[j]! === DRILL) drillBoost[j]! += 0.5 * toolPower;
    }
  }
  for (const d of drills) d.route = storageRoute(cells, d.at);
  const capacity = barrels * (BARREL_CAP + 20 * (levels[BARRELS]! ?? 0));
  const millStages = activeMills <= 3 ? activeMills : 3 + Math.sqrt(activeMills - 3);
  const oreMult = Math.pow(1 + 0.35 * toolPower, millStages);
  const govern = Math.min(0.75, activeGovernors / 3);
  heatCap += 15 * toolPower * activeGovernors;

  // Compound Step-Up Gearbox ratio (softens past 4 stages) + friction heat between touching boxes.
  if (engagedBoxes > 0) {
    const stages = engagedBoxes <= 4 ? engagedBoxes : 4 + Math.sqrt(engagedBoxes - 4) * 1.15;
    ratioMult = Math.pow(1 + 0.18 * toolPower, stages);
    for (let i = 0; i < count; i++) {
      if (cells[i]! !== GEARBOX || !active[i]!) continue;
      const { u, v } = uvOf(i);
      if (u < SIZE - 1 && cells[i + 1]! === GEARBOX && active[i + 1]!) rawHeat += 6;
      if (v < SIZE - 1 && cells[i + SIZE]! === GEARBOX && active[i + SIZE]!) rawHeat += 6;
    }
  }

  // Second pass: Oil Drippers (see active hot tools and powered gears).
  for (let i = 0; i < count; i++) {
    if (cells[i]! !== OILER || !floorLinked[floorOf(i)]!) continue;
    let useful = false;
    for (const j of around3x3(i)) {
      if (!terminal(j) && isConductive(cells[j]!) && on(j)) {
        oiled[j]! = true;
        useful = true;
      } else if (isHotTool(cells[j]!) && active[j]!) {
        useful = true;
      }
    }
    if (useful) {
      active[i]! = true;
      let adjHot = 0;
      for (const j of neighbors(i)) {
        if (isHotTool(cells[j]!) && active[j]!) adjHot++;
      }
      cooling += (10 + 4 * adjHot) * coolPower;
    }
  }

  // Arc Coil resonance pairs (Manhattan distance <= 3).
  const resonances: ArcLink[] = [];
  let resonanceBonus = 0;
  for (let a = 0; a < activeCoilIds.length; a++) {
    for (let b = a + 1; b < activeCoilIds.length; b++) {
      const i = activeCoilIds[a]!, j = activeCoilIds[b]!;
      if (manhattan(i, j) <= 3) {
        resonances.push({ a: i, b: j });
        resonanceBonus += 0.25 * toolPower;
      }
    }
  }

  // Sum boosted torque across all powered conductive non-terminal cells.
  let torque = pistonFlatTorque;
  let oiledCount = 0;
  for (let i = 0; i < count; i++) {
    const id = cells[i]!;
    if (terminal(i) || !on(i) || !isConductive(id)) continue;
    const oilMult = oiled[i]! ? 1 + 0.35 * toolPower : 1;
    if (oiled[i]!) oiledCount++;
    const mult = (1 + pistonBoost[i]!) * oilMult * (1 + coilCount[i]! * (0.5 + 0.25 * activeDynamos) * toolPower);
    boost[i]! = mult;
    torque += items[id]!.torque * mult;
    floorTorque[floorOf(i)]! += items[id]!.torque * mult;
  }

  const oilSpeedBonus = oiledCount * 0.02 * toolPower;
  const heat = Math.max(0, rawHeat - cooling);
  const { mult: thermalMult } = thermalInfo(heat, heatCap, govern);
  const speedMult = ratioMult * (1 + beltBonus) * (1 + oilSpeedBonus) * (1 + resonanceBonus) * thermalMult;

  return {
    distance, linked, torque, loops, value, belts, resonances,
    active, oiled, energized, boost, rawHeat, cooling, heat, heatCap,
    ratioMult, beltBonus, oilSpeedBonus, resonanceBonus, speedMult,
    activePistons, activeCoils, engagedBoxes, oiledCount, hasTools,
    totems, drills, totemBoost, drillBoost, barrels, capacity,
    activeHammers, activeMills, activeDynamos, activeGovernors, oreMult, govern, floorTorque, floorLinked,
  };
}

// Shortest connection in *missing* conductive pieces. Respects existing belt
// links and prefers empty sockets over replacing placed support tools.
function suggestedRoute(cells: number[], floor = 0) {
  const base = floor * FLOOR_CELLS;
  const start = base + DRIVE, goal = base + INLET;
  const cost = cells.map(() => Infinity), prev = cells.map(() => -1);
  cost[start]! = 0;
  const belts = findBelts(cells);
  const beltAdj: number[][] = Array.from({ length: cells.length }, () => []);
  for (const b of belts) {
    if (floorOf(b.a) !== floor) continue;
    beltAdj[b.a]!.push(b.b);
    beltAdj[b.b]!.push(b.a);
  }
  const open = new Set(Array.from({ length: FLOOR_CELLS }, (_, k) => base + k));
  while (open.size) {
    let i = -1;
    for (const j of open) if (i === -1 || cost[j]! < cost[i]!) i = j;
    if (i === goal) break;
    open.delete(i);
    for (const j of neighbors(i)) {
      const { u, v } = uvOf(j);
      const offset = Math.abs(u + v - SIZE + 1);
      const id = cells[j]!;
      const tileCost = terminal(j) || isConductive(id) ? 0 : id === EMPTY ? 1000 : 1600;
      const step = cost[i]! + tileCost + 1 + offset;
      if (step < cost[j]!) {
        prev[j]! = i;
        cost[j]! = step;
      }
    }
    for (const j of beltAdj[i]!) {
      const step = cost[i]! + 1;
      if (step < cost[j]!) {
        prev[j]! = i;
        cost[j]! = step;
      }
    }
  }
  const path: number[] = [];
  for (let k = goal; k !== -1; k = prev[k]!) path.push(k);
  return path.reverse();
}

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;

export class Game {
  cells: number[] = Array(FLOOR_CELLS).fill(EMPTY);
  floors = 1; // floors built so far
  floor = 0; // floor currently being viewed and built on
  liftOpen = true; // whether the left-edge floor selector drawer is expanded
  levels = upgrades.map(() => 0);
  network: Network = transmission(this.cells, this.levels);
  cash = 150;
  record = 0;
  prefs = { sound: true, effects: true, motion: true };
  panel: Panel | null = null;
  tab: Tab = 'gears';
  selected = 0;
  elapsed = 0;
  running = false;
  rpm = 0;
  liveHeat = 0;
  surgeCharge = 0;
  surgeLeft = 0;
  towerAngle = 0;
  driveAngle = 0;
  earnings = 0;
  notice = '';
  guide: number[] = [];
  // Minerals waiting on each totem, and stored in the barrels by mineral type.
  stock: number[] = Array(FLOOR_CELLS).fill(0);
  ore: number[] = MINERALS.map(() => 0);
  unlocked: boolean[] = items.map(it => !(it.id in TRADE));
  sold = 0;
  spilled = 0;
  private carry: number[][] = [];
  private floorHints = new Set<number>();
  private noticeLeft = 0;
  private pulse = 0;
  private lastIncome = 0;
  onChange = () => {};
  onCue: (cue: Cue, index: number, amount: number) => void = () => {};
  // Fired for every whole mineral mined: the drill, the route to a barrel (null when spilled) and the mineral.
  onOre: (from: number, route: number[] | null, type: number) => void = () => {};

  private baseRpm() {
    if (!this.network.linked) return 0;
    const base = 0.02 * this.network.torque * (1 + 0.35 * this.levels[0]!);
    const speed = base * (1 + this.network.loops * this.levels[2]! * 0.01);
    return speed < 12 ? speed : 12 + 26 * Math.log1p((speed - 12) / 26);
  }

  targetAt(heat: number) {
    if (!this.network.linked) return 0;
    const { ratioMult, beltBonus, oilSpeedBonus, resonanceBonus, heatCap, govern } = this.network;
    const { mult: thermal } = thermalInfo(heat, heatCap, govern);
    return this.baseRpm() * ratioMult * (1 + beltBonus) * (1 + oilSpeedBonus) * (1 + resonanceBonus) * thermal;
  }

  get target() {
    return this.targetAt(this.network.heat);
  }

  get thermal() {
    return thermalInfo(this.running ? this.liveHeat : this.network.heat, this.network.heatCap, this.network.govern);
  }

  get floorCost() { return FLOOR_COSTS[this.floors]! ?? 0; }

  canBuyFloor() {
    return this.floors < MAX_FLOORS && this.floorCost <= this.cash && this.cash + this.network.value - this.floorCost >= RESERVE;
  }

  buyFloor() {
    if (this.floors >= MAX_FLOORS) return;
    if (!this.canBuyFloor()) {
      this.onCue('warning', -1, 0);
      this.show(this.floorCost > this.cash ? 'Not enough coins for another floor.' : 'Keep the gear-train reserve before building up.');
      return;
    }
    this.cash -= this.floorCost;
    this.floors++;
    this.cells.length = this.floors * FLOOR_CELLS;
    this.cells.fill(EMPTY, (this.floors - 1) * FLOOR_CELLS);
    this.stock.length = this.floors * FLOOR_CELLS;
    this.stock.fill(0, (this.floors - 1) * FLOOR_CELLS);
    this.network = transmission(this.cells, this.levels);
    this.floor = this.floors - 1;
    this.onCue('upgrade', -1, 0);
    this.guide = [];
    this.show(`Floor ${this.floors} built with its own drive and tower gear. Link them to add its power.`, 5.5);
    this.save();
    this.onChange();
  }

  setFloor(f: number) {
    if (!Number.isInteger(f) || f < 0 || f >= this.floors || f === this.floor) return;
    this.floor = f;
    this.onCue('click', -1, 0);
    // Coach each floor once if its own drive has not reached its tower gear.
    if (!this.network.floorLinked[f]! && !this.floorHints.has(f)) {
      this.floorHints.add(f);
      const built = this.cells.slice(f * FLOOR_CELLS, (f + 1) * FLOOR_CELLS).some(id => id !== EMPTY);
      this.show(built
        ? `Floor ${f + 1} isn't driving the tower yet. Link its drive gear to its tower gear.`
        : `Floor ${f + 1}: build a train from the drive gear to the tower gear.`, 5);
    }
    this.onChange();
  }

  toggleLift() {
    this.liftOpen = !this.liftOpen;
    this.onCue('click', -1, 0);
    this.save();
    this.onChange();
  }

  get continuous() { return this.levels[3]! === 1; }
  get coinsPerRpm() { return 50 * (1 + this.levels[1]! * 0.25); }
  get income() { return this.rpm * this.coinsPerRpm; }
  get goal() { return goals.find(([rpm]) => rpm > this.record); }
  get surging() { return this.surgeLeft > 0; }
  get surgeReady() { return this.running && this.surgeLeft <= 0 && this.surgeCharge >= 1; }
  get oreTotal() { return this.ore.reduce((sum, n) => sum + n, 0); }
  get oreCap() { return this.network.capacity; }
  get oreValue() { return this.ore.reduce((sum, n, type) => sum + n * this.mineralPrice(type), 0); }
  get totemCap() { return TOTEM_CAP + this.levels[DEEP]!; }
  // A drill with no barrel in reach (or full barrels) loses what it mines.
  get floorLinked() { return !!this.network.floorLinked[this.floor]!; }
  get linkedFloors() { return this.network.floorLinked.filter(Boolean).length; }
  get spilling() { return this.network.drills.some(d => d.powered && d.totems.length > 0 && !d.route); }
  get jammed() { return this.oreCap > 0 && this.oreTotal >= this.oreCap; }

  // Every built floor meshes into the same tower, so each floor's torque adds
  // to one total. This is that floor's share of the contraption's drive.
  floorShare(f: number) {
    const total = this.network.torque;
    return f >= 0 && f < this.network.floorTorque.length && total > 0 ? this.network.floorTorque[f]! / total : 0;
  }

  mineralPrice(type: number) {
    return MINERALS[type]!.price * (1 + 0.25 * this.levels[ASSAY]!) * this.network.oreMult;
  }

  drillRate(at: number) {
    const rpm = this.running ? this.rpm : this.target;
    return DRILL_RATE * (0.6 + 0.8 * Math.log10(1 + rpm)) * (1 + this.network.drillBoost[at]!);
  }

  sell(type: number) {
    if (!Number.isInteger(type) || type < 0 || type >= MINERALS.length) return;
    const count = this.ore[type]!;
    if (!Number.isInteger(type) || count < 1) return;
    this.cash += count * this.mineralPrice(type);
    this.ore[type]! = 0;
    this.sold += count;
    this.onCue('sell', -1, count * this.mineralPrice(type));
    this.save();
    this.onChange();
  }

  sellAll() {
    if (this.oreTotal < 1) return;
    const value = this.oreValue;
    this.cash += value;
    this.sold += this.oreTotal;
    this.ore.fill(0);
    this.onCue('sell', -1, value);
    this.save();
    this.onChange();
  }

  canTrade(id: number) {
    return id in TRADE && !this.unlocked[id]! && this.oreTotal >= TRADE[id]!;
  }

  trade(id: number) {
    if (!this.canTrade(id)) return;
    // Spend the cheapest minerals first so the rich ones stay for selling.
    let owed = TRADE[id]!;
    for (let type = 0; type < this.ore.length && owed > 0; type++) {
      const pay = Math.min(this.ore[type]!, owed);
      this.ore[type]! -= pay;
      owed -= pay;
    }
    this.unlocked[id]! = true;
    this.panel = null;
    this.onCue('trade', -1, 0);
    this.selected = id;
    this.tab = items[id]!.kind;
    this.show(`${items[id]!.name} unlocked!`, 3.5);
    this.save();
    this.onChange();
  }

  show(text: string, duration = 2.3) {
    this.notice = text;
    this.noticeLeft = text || this.guide.length ? duration : 0;
    this.onChange();
  }

  open(panel: Panel | null) {
    this.panel = panel;
    this.onCue('click', -1, 0);
    this.onChange();
  }

  setTab(tab: Tab) {
    if (this.tab === tab) return;
    this.tab = tab;
    const current = this.selected;
    if (current !== SELL && items[current]!?.kind !== tab) {
      const first = items.find(it => it.kind === tab && this.unlocked[it.id]!);
      this.selected = first ? first.id : SELL;
    }
    this.onCue('click', -1, 0);
    this.onChange();
  }

  cycleTab() {
    this.setTab(TABS[(TABS.indexOf(this.tab) + 1) % TABS.length]!);
  }

  choose(tool: number) {
    if (tool !== SELL && !items[tool]!) return;
    this.onCue('click', -1, 0);
    if (tool !== SELL && !this.unlocked[tool]!) return this.open('market');
    this.selected = tool;
    this.tab = tool === SELL ? this.tab : items[tool]!.kind;
    this.show('');
  }

  // Number keys: 1-5 pick a slot of the open tab, 6-0 jump to the plate tools.
  chooseSlot(n: number) {
    const item = n < 5 ? items.filter(it => it.kind === this.tab)[n]! : tools[n - 5]!;
    if (item) this.choose(item.id);
  }

  guidePath(warning = false) {
    if (this.floorLinked) return this.show(`Floor ${this.floor + 1} is already connected.`, 3);
    this.guide = suggestedRoute(this.cells, this.floor);
    this.onCue(warning ? 'warning' : 'click', -1, 0);
    this.show('Click or drag along the marked sockets', 7);
  }

  priceAt(index: number, tool = this.selected) {
    if (!Number.isInteger(index) || index < 0 || index >= this.cells.length) return 0;
    if (tool !== SELL && !items[tool]!) return 0;
    const old = this.cells[index]!;
    return (tool === SELL ? 0 : items[tool]!.price) - (old === EMPTY || !items[old]! ? 0 : items[old]!.price);
  }

  build(index: number, tool = this.selected, drag = false) {
    if (this.panel || !Number.isInteger(index) || index < 0 || index >= this.cells.length) return;
    if (tool !== SELL && (!items[tool]! || !this.unlocked[tool]!)) return;
    if (terminal(index)) {
      if (!drag && !this.network.linked) this.guidePath();
      return;
    }
    const old = this.cells[index]!;
    if (old === tool) return;
    if (drag && tool !== SELL) {
      // Support tools are placed intentionally with single clicks.
      if (!isConductive(tool)) return;
      // Drag-painting only fills empty sockets or upgrades a gear to a higher gear.
      if (old !== EMPTY && !(isGear(old) && isGear(tool) && tool > old)) return;
    }
    const cost = this.priceAt(index, tool);
    if (cost > this.cash) {
      if (!this.notice.startsWith('Not enough')) this.onCue('warning', -1, 0);
      this.show(this.network.value ? 'Not enough coins. Remove parts for a refund.' : 'Not enough coins. Try an iron gear.');
      return;
    }
    const linkedHere = this.floorLinked;
    const anyLinked = this.network.linked;
    this.cells[index]! = tool;
    this.stock[index]! = 0;
    this.carry[index]!?.fill(0);
    this.cash -= cost;
    this.network = transmission(this.cells, this.levels);
    this.notice = '';
    const cue: Cue = tool === SELL ? 'remove' : isTool(tool) ? 'tool' : 'place';
    this.onCue(cue, index, -cost);
    if (!linkedHere && this.floorLinked) {
      this.guide = [];
      this.onCue('link', terminalIndex(this.floor, INLET), 0);
      this.show(this.floors > 1 ? `Floor ${this.floor + 1} is driving the tower!` : 'The tower is connected! Press SPIN.', 4);
    } else if (linkedHere && !this.floorLinked) {
      this.show(`Floor ${this.floor + 1} is disconnected from the tower.`);
      if (anyLinked && !this.network.linked && this.running) this.stop();
    } else if (this.guide.length) {
      this.guide = this.floorLinked ? [] : suggestedRoute(this.cells, this.floor);
    }
    if (!this.notice && tool >= TOTEM) this.advise();
    this.save();
    this.onChange();
  }

  // One line of coaching after the mining chain changes, naming whatever is missing next.
  private advise() {
    const net = this.network;
    if (!net.totems.length && !net.drills.length) return;
    const live = net.drills.filter(d => d.powered);
    if (!net.totems.length) return this.show('The drill needs a totem inside its 3x3 reach.', 5);
    if (!net.drills.length) return this.show('Totems grow minerals. Add a Rock drill touching a powered gear.', 6);
    if (!live.length) return this.show('The drill needs a powered gear touching it.', 5);
    if (!live.some(d => d.totems.length)) return this.show('No totem inside the drill\'s 3x3 reach.', 5);
    if (!live.some(d => d.route)) return this.show('No barrel in reach: mined minerals are lost.', 6);
    if (this.jammed) return this.show('Barrels are full. Sell minerals in the Market.', 5);
  }

  price(id: number) {
    return Math.round(upgrades[id]!.cost * upgrades[id]!.scale ** this.levels[id]!);
  }

  canBuy(id: number) {
    if (!Number.isInteger(id) || id < 0 || id >= upgrades.length) return false;
    const price = this.price(id);
    // A permanent upgrade must never spend the coins needed to rebuild a path.
    return this.levels[id]! < upgrades[id]!.max && price <= this.cash && this.cash + this.network.value - price >= RESERVE;
  }

  buy(id: number) {
    if (!this.canBuy(id)) return;
    this.cash -= this.price(id);
    this.levels[id]!++;
    this.network = transmission(this.cells, this.levels);
    this.onCue('upgrade', -1, 0);
    this.save();
    this.onChange();
  }

  spin() {
    if (this.panel) return;
    if (this.running) return this.stop();
    if (!this.network.linked) return this.guidePath(true);
    if (!this.floorLinked && this.floors > 1) {
      this.show(`Tower turning from floor ${this.network.floorLinked.findIndex(Boolean) + 1}. This floor is not linked, so it adds nothing.`, 4.2);
    }
    this.running = true;
    this.elapsed = this.earnings = this.lastIncome = this.pulse = 0;
    this.surgeLeft = 0;
    this.surgeCharge = 0;
    this.notice = '';
    this.onCue('start', terminalIndex(this.floor, DRIVE), 0);
    this.onChange();
  }

  triggerSurge() {
    if (this.panel || !this.surgeReady) return;
    this.surgeLeft = SURGE_DURATION;
    this.surgeCharge = 0;
    this.onCue('surge', terminalIndex(this.floor, INLET), 0);
    this.show('Overdrive surge! x1.75 RPM', 2.2);
  }

  private stop() {
    this.running = false;
    this.rpm = 0;
    this.surgeLeft = 0;
    this.surgeCharge = 0;
    this.onCue('finish', terminalIndex(this.floor, INLET), this.earnings);
    if (this.earnings >= 1) this.show(`Spin complete! +${money(this.earnings)} coins`);
    this.save();
    this.onChange();
  }

  tick(dt: number) {
    if (this.panel) return;
    if (this.noticeLeft > 0 && (this.noticeLeft -= dt) <= 0) {
      this.guide = [];
      this.notice = '';
      this.onChange();
    }
    this.grow(dt);
    if (!this.running) {
      if (this.liveHeat > 0) {
        this.liveHeat = Math.max(0, this.liveHeat - dt * Math.max(12, this.liveHeat * 0.8));
      }
      return;
    }
    const second = Math.floor(this.elapsed);
    this.elapsed += dt;

    // Smoothly ramp live heat toward the board's steady-state heat.
    const heatRate = this.network.heat > this.liveHeat ? 1.4 : 2.2;
    this.liveHeat += (this.network.heat - this.liveHeat) * Math.min(1, dt * heatRate);

    // Charge or drain the active Overdrive Surge.
    if (this.surgeLeft > 0) {
      this.surgeLeft = Math.max(0, this.surgeLeft - dt);
    } else if (this.surgeCharge < 1) {
      const rate = 0.14 + 0.025 * this.network.activePistons + 0.035 * this.network.activeCoils + 0.06 * this.network.activeDynamos;
      this.surgeCharge = Math.min(1, this.surgeCharge + dt * rate);
    }

    const ramp = Math.min(smooth(this.elapsed / 1.25), this.continuous ? 1 : smooth((CYCLE - this.elapsed) / 0.95));
    const surge = this.surgeLeft > 0 ? SURGE_MULT : 1;
    this.rpm = this.targetAt(this.liveHeat) * ramp * surge;
    this.mine(dt);

    // Keep rendered angular step readable at extreme RPM so teeth don't strobe backward.
    const visualRpm = this.rpm < 120 ? this.rpm : 120 + 48 * Math.log1p((this.rpm - 120) / 48);
    this.towerAngle += visualRpm * dt * Math.PI / 30;
    this.driveAngle += (1.7 + Math.sqrt(Math.min(this.rpm, 320)) * 0.59) * dt * ramp * (this.surgeLeft > 0 ? 1.25 : 1);

    this.earnings += this.income * dt;
    this.cash += this.income * dt;
    if (this.rpm > this.record) {
      let reward = 0;
      for (const [target, bonus] of goals) {
        if (target > this.record && this.rpm >= target) reward += bonus;
      }
      this.record = this.rpm;
      if (reward) {
        this.cash += reward;
        this.onCue('milestone', terminalIndex(this.floor, INLET), reward);
        this.show(`Speed goal! +${money(reward)} coins`, 2.8);
      }
    }
    if (Math.floor(this.elapsed) !== second) {
      this.onCue('income', terminalIndex(this.floor, INLET), Math.floor(this.earnings) - this.lastIncome);
      this.lastIncome = Math.floor(this.earnings);
      this.save();
    }
    if (!this.continuous && this.elapsed >= CYCLE) return this.stop();
    this.pulse += dt;
    if (this.pulse >= 0.07) {
      this.pulse = 0;
      this.onChange();
    }
  }

  // Totems grow on their own, faster under a trip hammer, until they are full.
  private grow(dt: number) {
    const net = this.network;
    if (!net.totems.length) return;
    const cap = this.totemCap;
    for (const t of net.totems) {
      const s = this.stock[t]!;
      if (s >= cap) continue;
      this.stock[t]! = Math.min(cap, s + MINERALS[this.cells[t]! - TOTEM]!.spawn * (1 + net.totemBoost[t]!) * dt);
    }
  }

  // Driven drills pull minerals from the totems they reach. Each whole mineral
  // goes to a barrel along the drill's route, or is spilled when there is none.
  private mine(dt: number) {
    const net = this.network;
    if (!net.drills.length) return;
    const power = 0.6 + 0.8 * Math.log10(1 + this.rpm);
    for (const d of net.drills) {
      if (!d.powered || !d.totems.length) continue;
      let budget = DRILL_RATE * power * (1 + net.drillBoost[d.at]!) * dt;
      const carry = (this.carry[d.at]! ??= MINERALS.map(() => 0));
      for (const t of d.totems) {
        const s = this.stock[t]!;
        if (s <= 0 || budget <= 0) continue;
        const got = Math.min(s, budget);
        const type = this.cells[t]! - TOTEM;
        this.stock[t]! = s - got;
        budget -= got;
        carry[type]! += got;
        while (carry[type]! >= 1) {
          carry[type]! -= 1;
          this.onCue('ore', d.at, 0);
          if (d.route && this.oreTotal < net.capacity) {
            this.ore[type]!++;
            this.onOre(d.at, d.route, type);
          } else {
            this.spilled++;
            this.onOre(d.at, null, type);
          }
        }
      }
    }
  }

  toggle(key: Pref) {
    if (!(key in this.prefs)) return;
    this.prefs[key]! = !this.prefs[key]!;
    this.onCue('click', -1, 0);
    this.save();
    this.onChange();
  }

  reset() {
    Object.assign(this, new Game(), { prefs: this.prefs, onChange: this.onChange, onCue: this.onCue, onOre: this.onOre });
    this.save();
    this.onChange();
  }

  save() {
    const { cells, cash, levels, record, prefs, towerAngle, driveAngle, stock, ore, unlocked, sold, spilled, floors, liftOpen } = this;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        cells, cash, levels, record, prefs, towerAngle, driveAngle, stock, ore, unlocked, sold, spilled, floors, liftOpen,
      }));
    } catch { /* Storage is optional in private browsing. */ }
  }

  static load() {
    const game = new Game();
    game.prefs.motion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    try {
      const data = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (!data || !Array.isArray(data.cells) || !finite(data.cash)) return game;
      // Older saves have no floor count and a single 49-cell board.
      let floors = 1;
      if (Number.isInteger(data.floors) && data.floors >= 1 && data.floors <= MAX_FLOORS && data.cells.length === data.floors * FLOOR_CELLS) {
        floors = data.floors;
      } else if (data.cells.length % FLOOR_CELLS === 0 && data.cells.length > 0) {
        floors = Math.min(MAX_FLOORS, data.cells.length / FLOOR_CELLS);
      } else {
        return game;
      }
      game.floors = floors;
      // The drive and tower gears are fixed seats on every floor. Older saves
      // allowed building over the upper-floor seats, so refund and clear them.
      let refund = 0;
      const raw = data.cells.slice(0, floors * FLOOR_CELLS);
      for (let i = FLOOR_CELLS; i < raw.length; i++) {
        if (!terminal(i) || !Number.isInteger(raw[i]!) || !items[raw[i]!]!) continue;
        refund += items[raw[i]!]!.price;
        raw[i]! = EMPTY;
      }
      game.cells = raw.map((v: number, i: number) => !terminal(i) && Number.isInteger(v) && items[v]! ? v : EMPTY);
      while (game.cells.length < floors * FLOOR_CELLS) game.cells.push(EMPTY);
      game.stock = Array(game.cells.length).fill(0);
      game.levels = upgrades.map(({ max }, i) => {
        const n = data.levels?.[i];
        return Number.isInteger(n) && n >= 0 && n <= max ? n : 0;
      });
      game.network = transmission(game.cells, game.levels);
      game.cash = Math.max(data.cash + refund, RESERVE - game.network.value);
      for (const key of ['record', 'towerAngle', 'driveAngle'] as const) if (finite(data[key])) game[key]! = data[key];
      for (const key of ['sound', 'effects', 'motion'] as const) {
        if (typeof data.prefs?.[key] === 'boolean') game.prefs[key]! = data.prefs[key];
      }
      if (Array.isArray(data.stock)) {
        game.stock = game.stock.map((_, i) => isTotem(game.cells[i]!) && finite(data.stock[i]) ? Math.min(data.stock[i], TOTEM_CAP + upgrades[DEEP]!.max) : 0);
      }
      if (Array.isArray(data.ore)) game.ore = MINERALS.map((_, t) => Math.floor(finite(data.ore[t]) ? data.ore[t] : 0));
      if (Array.isArray(data.unlocked)) game.unlocked = game.unlocked.map((open, i) => open || data.unlocked[i] === true);
      for (const key of ['sold', 'spilled'] as const) if (finite(data[key])) game[key]! = data[key];
      if (typeof data.liftOpen === 'boolean') game.liftOpen = data.liftOpen;
      // Preserve earned minerals while storage is rearranged. Mining already
      // checks capacity, so overflow cannot collect new ore until it is sold.
    } catch { /* Ignore corrupt or unavailable saves. */ }
    return game;
  }
}
