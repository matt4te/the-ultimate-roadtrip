// Turns a finger into steps. A swipe counts as soon as it's clear, not when the finger lifts, and a finger that turns
// without lifting makes another. Keep holding after a swipe to keep walking. Arrow keys and WASD do the same.
import type { Dir } from './rules/camp.ts';

const SWIPE = 22; // screen pixels
const KEYS: Record<string, Dir> = { ArrowUp: 'N', ArrowRight: 'E', ArrowDown: 'S', ArrowLeft: 'W', w: 'N', d: 'E', s: 'S', a: 'W' };

export class Swipes {
  /** The way being held, if any. */
  held: Dir | null = null;
  /** While aiming, a finger that slides is still a tap, and counts where it lifts. */
  tapsOnly = false;
  private finger = -1;
  private from = { x: 0, y: 0 };
  private swiped = false;
  private off = new AbortController();

  constructor(where: HTMLElement, private onSwipe: (d: Dir) => void, onTap?: (x: number, y: number) => void) {
    const opts = { signal: this.off.signal };
    where.addEventListener('pointerdown', (e) => {
      this.finger = e.pointerId;
      this.from = { x: e.clientX, y: e.clientY };
      this.held = null;
      this.swiped = false;
    }, opts);
    // Or the click that follows a tap could land on a button of the panel it just opened
    where.addEventListener('touchend', (e) => e.preventDefault(), opts);
    window.addEventListener('pointerup', (e) => e.pointerId === this.finger && !this.swiped && onTap?.(e.clientX, e.clientY), opts);
    window.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.finger || this.tapsOnly) return;
      const [x, y] = [e.clientX - this.from.x, e.clientY - this.from.y];
      const [a, b] = [Math.abs(x), Math.abs(y)];
      if (Math.max(a, b) < SWIPE || Math.max(a, b) < Math.min(a, b) * 1.4) return;
      const d: Dir = a > b ? (x > 0 ? 'E' : 'W') : y > 0 ? 'S' : 'N';
      this.from = { x: e.clientX, y: e.clientY };
      this.swiped = true;
      this.go(d);
    }, opts);
    for (const end of ['pointerup', 'pointercancel'] as const) window.addEventListener(end, (e) => e.pointerId === this.finger && this.release(), opts);
    window.addEventListener('blur', () => this.release(), opts);
    window.addEventListener('keydown', (e) => {
      const d = KEYS[e.key];
      if (!d || e.repeat || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      this.go(d);
    }, opts);
    window.addEventListener('keyup', (e) => KEYS[e.key] === this.held && (this.held = null), opts);
  }

  private go(d: Dir) {
    if (d === this.held) return;
    this.held = d;
    this.onSwipe(d);
  }

  release() {
    this.finger = -1;
    this.held = null;
  }

  destroy() {
    this.off.abort();
  }
}
