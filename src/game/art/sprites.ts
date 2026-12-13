import { AETHER_TOTEM, BARREL, COBALT_TOTEM, CONVEYOR, DRILL, DYNAMO, GOVERNOR, HAMMER, MILL, TOTEM } from '../game';
import { MachineSprites } from './machines';
import { MineSprites } from './mine';
import { GOLD, IRON, JADE, Model, PixelSurface, TAU } from './pixels';
import { U } from './surface';
import { ToolSprites } from './tools';

// One shared set of sprite sheets: the canvas and the rack icons draw the
// same rasterized frames, so an icon always matches the part on the slate.
export const toolSprites = new ToolSprites();
export const mineSprites = new MineSprites();
export const machineSprites = new MachineSprites();

const icons = new Map<string, HTMLCanvasElement>();

// Rasterized part sprites carry generous transparent margins (they share the
// 64x68 world anchor). Crop to the painted pixels and keep the sprite's native
// resolution: the icon box scales it with `image-rendering: pixelated`, so a
// rack icon stays exactly as sharp as the part on the slate.
function shrink(key: string, source: HTMLCanvasElement) {
  let icon = icons.get(key);
  if (!icon) {
    const read = source.getContext('2d', { willReadFrequently: true })!;
    const pixels = read.getImageData(0, 0, source.width, source.height).data;
    let minX = source.width, minY = source.height, maxX = -1, maxY = -1;
    for (let y = 0; y < source.height; y++) {
      for (let x = 0; x < source.width; x++) {
        if (pixels[(y * source.width + x) * 4 + 3]! < 10) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
    icon = document.createElement('canvas');
    const c = icon.getContext('2d')!;
    if (maxX < 0) {
      icon.width = source.width;
      icon.height = source.height;
      c.drawImage(source, 0, 0);
    } else {
      const cropW = maxX - minX + 1, cropH = maxY - minY + 1;
      icon.width = cropW;
      icon.height = cropH;
      c.drawImage(source, minX, minY, cropW, cropH, 0, 0, cropW, cropH);
    }
    icons.set(key, icon);
  }
  return icon;
}

function render(key: string, w: number, h: number, cx: number, cy: number, build: (m: Model) => void) {
  const s = new PixelSurface(w, h, cx, cy);
  const m = new Model();
  build(m);
  s.draw(m, 0);
  return shrink(key, s.finish());
}

// Every part icon is drawn from the same model that draws the part on the
// slate, so the Mine and Machines rack can never show a missing or wrong icon.
export function partIcon(id: number): HTMLCanvasElement {
  switch (id) {
    case TOTEM:
    case COBALT_TOTEM:
    case AETHER_TOTEM:
      return shrink(`totem${id - TOTEM}`, mineSprites.totemFrame(id - TOTEM));
    case DRILL:
      return shrink('drill', mineSprites.drillFrame(0.35));
    case BARREL:
      return shrink('barrel', mineSprites.barrelFrame(3, 0));
    case HAMMER:
      return shrink('hammer', machineSprites.hammerFrame(0.45));
    case CONVEYOR:
      return shrink('conveyor', machineSprites.conveyorFrame(0, 0.25));
    case MILL:
      return shrink('mill', machineSprites.millFrame(0.5));
    case DYNAMO:
      return shrink('dynamo', machineSprites.dynamoFrame(0.3, true));
    case GOVERNOR:
      return shrink('governor', machineSprites.governorFrame(0.4, 3));
    default:
      return shrink(`g${id}`, toolSprites.gearboxBaseFrame(0.2));
  }
}

export function crystalIcon(type: number) {
  return shrink(`c${type}`, mineSprites.crystalFrame(type, 2));
}

// Cut gem used for the market button and the assay upgrade.
export function gemIcon() {
  return render('gem', 24, 24, 12, 18, m => {
    m.cap(0, TAU, 7, 10, 4, 3.6, JADE + 11, 0, 8);
    m.band(0, TAU, 0, 3.6, 14, JADE + 14, 0, 8);
    m.wall(0, TAU, 7, 10, 1, JADE + 7, 0, 8);
    m.cap(0, TAU, 7, 9, -8, 0.01, JADE + 8, 0, 8);
  });
}

export function lockIcon() {
  return render('lock', 24, 26, 12, 21, m => {
    m.block(U, -5, 5, 10, 8, 8, GOLD + 10, GOLD + 7, GOLD + 4);
    m.ring(U, 0, 0, 13, 2.6, 4.6, IRON + 11, 0, 12);
    m.block(U, -1.2, 1.2, 7.5, 3, 2.4, IRON + 2, IRON + 1, IRON + 1);
  });
}
