import { PixelSurface } from './pixels';

// Lazily rasterized sprite frames, shared by every instance of a tool.
export class Frames {
  private cache = new Map<string, HTMLCanvasElement>();

  constructor(private w = 64, private h = 68, private cx = 32, private cy = 42) {}

  get(key: string, build: (s: PixelSurface) => void) {
    let img = this.cache.get(key);
    if (!img) {
      const s = new PixelSurface(this.w, this.h, this.cx, this.cy);
      build(s);
      img = s.finish();
      this.cache.set(key, img);
    }
    return img;
  }
}

export const wrap = (step: number, frames: number) => ((step % frames) + frames) % frames;

export const U = Math.PI / 4, V = (3 * Math.PI) / 4;
