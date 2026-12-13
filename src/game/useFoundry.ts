import { useEffect, useReducer, useRef, useState } from 'react';
import { Game, SELL } from './game';
import { FoundrySound } from './sound';
import { Stage } from './stage';

export function useFoundry() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [game] = useState(Game.load);
  const [, refresh] = useReducer(n => n + 1, 0);

  useEffect(() => {
    const element = canvas.current!;
    const stage = new Stage(element, game);
    const sound = new FoundrySound();
    const controller = new AbortController();
    const { signal } = controller;
    let frame = 0, last = 0;

    game.onChange = refresh;
    game.onCue = (cue, index, amount) => {
      stage.cue(cue, index, amount);
      sound.cue(cue, game.prefs.sound);
    };
    game.onOre = (from, route, type) => stage.ore(from, route, type);

    function keyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement | null)?.closest('input, textarea, select, [contenteditable="true"]')) return;
      sound.unlock();
      if (game.panel) return;
      const key = e.key.toLowerCase();
      if (e.repeat && !key.startsWith('arrow')) return;
      if (/^[0-9]$/.test(key)) game.chooseSlot(key === '0' ? 9 : Number(key) - 1);
      else if (key === 'q') game.cycleTab();
      else if (key === ',' || key === '.') game.setFloor(game.floor + (key === '.' ? 1 : -1));
      else if (key === 'l') game.toggleLift();
      else if (key === 'f') game.triggerSurge();
      else if (key === 'x') game.choose(SELL);
      else if (key === 'u') game.open('upgrades');
      else if (key === 'b') game.open('market');
      else if (key === 'm') game.toggle('sound');
      else if (key === '?') game.open('help');
      else if (key === 'escape') game.open('settings');
      else if (e.code === 'Space') {
        // Let SPIN handle its own native Space press (avoiding double-toggle),
        // and let utility/menu buttons keep keyboard Space activation.
        const btn = (e.target as HTMLElement | null)?.closest?.('button');
        if (btn && !btn.classList.contains('tab') && !btn.classList.contains('slot') && !btn.classList.contains('floor-btn') && btn.matches(':focus-visible')) return;
        if (btn?.classList.contains('spin')) return;
        game.spin();
      }
      else if (key.startsWith('arrow') || (document.activeElement === element && ['enter', 'backspace', 'delete'].includes(key))) {
        stage.navigate(e.key);
      } else return;
      e.preventDefault();
    }

    function animate(now: number) {
      // Integrate by elapsed time; never convert a backgrounded tab into one
      // huge movement or a burst of simulated currency when it wakes up.
      const dt = last ? Math.min(0.12, (now - last) / 1000) : 0;
      last = now;
      game.tick(dt);
      sound.update(game, !document.hidden);
      stage.draw(dt);
      frame = requestAnimationFrame(animate);
    }

    // Touch activation is granted on release rather than on contact.
    window.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') sound.unlock(); }, { signal, capture: true });
    window.addEventListener('pointerup', () => sound.unlock(), { signal, capture: true });
    window.addEventListener('keydown', keyDown, { signal });
    window.addEventListener('pagehide', () => game.save(), { signal });
    document.addEventListener('visibilitychange', () => {
      last = 0;
      sound.update(game, !document.hidden);
      if (document.hidden) game.save();
    }, { signal });
    // The mouse wheel rides the elevator between floors (up ascends, down descends).
    let lastWheel = 0;
    element.addEventListener('wheel', e => {
      if (game.panel || stage.brushing || !e.deltaY) return;
      const now = performance.now();
      if (now - lastWheel < 140) return;
      lastWheel = now;
      game.setFloor(game.floor + (e.deltaY < 0 ? 1 : -1));
    }, { signal, passive: true });
    element.addEventListener('pointerdown', stage.down, { signal });
    element.addEventListener('pointermove', stage.move, { signal });
    element.addEventListener('pointerup', stage.up, { signal });
    element.addEventListener('pointercancel', stage.up, { signal });
    element.addEventListener('pointerleave', stage.up, { signal });
    element.addEventListener('contextmenu', e => e.preventDefault(), { signal });
    const observer = new ResizeObserver(stage.resize);
    observer.observe(element);
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      controller.abort();
      observer.disconnect();
      sound.dispose();
      game.onChange = game.onCue = game.onOre = () => {};
    };
  }, [game]);

  return { game, canvas };
}