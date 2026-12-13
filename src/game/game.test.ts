import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BARREL, DRIVE, EMPTY, FLOOR_CELLS, Game, INLET, RESERVE, SELL, SIZE, TOTEM, items, SAVE_KEY } from './game';

beforeEach(() => localStorage.clear());

function linkedGame() {
  const game = new Game();
  for (let u = 1; u < SIZE; u++) game.build(DRIVE + u);
  for (let v = SIZE - 2; v > 0; v--) game.build(v * SIZE + SIZE - 1);
  return game;
}

describe('Imported game regressions', () => {
  it('keeps mined minerals when storage is removed and the save is reloaded', () => {
    const game = new Game();
    game.cash = 500;
    game.build(0, BARREL);
    game.ore[0] = 35;
    game.build(0, SELL);
    const restored = Game.load();
    expect(restored.oreTotal).toBe(35);
    restored.sellAll();
    expect(restored.cash).toBe(game.cash + 350);
  });
  it('ignores invalid mineral IDs without changing money or inventory', () => {
    const game = new Game();
    game.ore[0] = 3;
    for (const id of [-1, 3, 100, 0.5, NaN]) game.sell(id);
    expect(game.cash).toBe(150);
    expect(game.ore).toEqual([3, 0, 0]);
  });
  it('preserves mining event delivery after reset', () => {
    const game = new Game();
    const onOre = vi.fn();
    game.onOre = onOre;
    game.reset();
    game.onOre(0, [0, 1], 0);
    expect(onOre).toHaveBeenCalledWith(0, [0, 1], 0);
  });
  it('links a complete gear train and earns coins from spinning', () => {
    const game = linkedGame();
    expect(game.floorLinked).toBe(true);
    const cash = game.cash;
    game.spin();
    for (let i = 0; i < 40; i++) game.tick(0.05);
    expect(game.running).toBe(true);
    expect(game.rpm).toBeGreaterThan(0);
    expect(game.cash).toBeGreaterThan(cash);
  });
  it('refunds removed parts in full and never allows replacing terminals', () => {
    const game = new Game();
    game.build(0);
    expect(game.cash).toBe(150 - items[0]!.price);
    game.build(0, SELL);
    expect(game.cash).toBe(150);
    game.build(DRIVE);
    game.build(INLET);
    expect(game.cells[DRIVE]).toBe(EMPTY);
    expect(game.cells[INLET]).toBe(EMPTY);
  });
  it('keeps the gear-train reserve when buying permanent upgrades', () => {
    const game = new Game();
    game.cash = RESERVE;
    expect(game.canBuy(0)).toBe(false);
    game.buy(0);
    expect(game.cash).toBe(RESERVE);
    expect(game.levels[0]).toBe(0);
  });
  it('falls back safely when a saved game is corrupt', () => {
    localStorage.setItem(SAVE_KEY, '{broken');
    const game = Game.load();
    expect(game.cash).toBe(150);
    expect(game.cells).toHaveLength(FLOOR_CELLS);
  });
  it('round trips parts, coins, and preferences through the existing save format', () => {
    const game = new Game();
    game.build(0, TOTEM);
    game.toggle('sound');
    const restored = Game.load();
    expect(restored.cells).toEqual(game.cells);
    expect(restored.cash).toBe(game.cash);
    expect(restored.prefs.sound).toBe(false);
  });
});
