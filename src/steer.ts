// A thumb that's held down to drive, and slides to steer. Where it goes down doesn't matter, only how far it moves from there.
// Letting go by any way there is (lifting, a call coming in, a second app) stops the car. On a keyboard: up or space to drive, left and right to steer.
const SIDEWAYS = 0.75; // screen pixels a millisecond, for the arrow keys

export class Thumb {
  private finger: number | null = null;
  private x = 0;
  private slid = 0;
  private keys = new Set<string>();
  private off = new AbortController();

  constructor(where: HTMLElement, private onHold: (held: boolean) => void) {
    const opts = { signal: this.off.signal };
    where.addEventListener('pointerdown', (e) => {
      if (this.finger !== null || e.button > 0) return; // a second finger changes nothing
      this.finger = e.pointerId;
      this.x = e.clientX;
      this.onHold(true);
    }, opts);
    window.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.finger) return;
      this.slid += e.clientX - this.x;
      this.x = e.clientX;
    }, opts);
    for (const end of ['pointerup', 'pointercancel'] as const) window.addEventListener(end, (e) => e.pointerId === this.finger && this.release(), opts);
    window.addEventListener('blur', () => this.release(), opts);
    document.addEventListener('visibilitychange', () => this.release(), opts);
    // A finger that rests or slides here belongs to the game: no going back from the edge of an iPhone, no magnifier, no zoom, no menu
    for (const ev of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu']) where.addEventListener(ev, (e) => e.cancelable && e.preventDefault(), { ...opts, passive: false });

    const steers = ['ArrowLeft', 'ArrowRight', 'ArrowUp', ' ', 'a', 'd', 'w'];
    window.addEventListener('keydown', (e) => {
      if (!steers.includes(e.key) || e.target instanceof HTMLButtonElement) return;
      e.preventDefault();
      const was = this.held;
      this.keys.add(e.key);
      if (!was && this.held) this.onHold(true);
    }, opts);
    window.addEventListener('keyup', (e) => {
      const was = this.held;
      this.keys.delete(e.key);
      if (was && !this.held) this.onHold(false);
    }, opts);
  }

  get held() {
    return this.finger !== null || ['ArrowUp', ' ', 'w'].some((k) => this.keys.has(k));
  }

  /** How far it slid since the last time you asked, in screen pixels. */
  take(ms: number) {
    const keys = (Number(this.keys.has('ArrowRight') || this.keys.has('d')) - Number(this.keys.has('ArrowLeft') || this.keys.has('a'))) * SIDEWAYS * 0.4 * ms;
    const all = this.slid + keys;
    this.slid = 0;
    return all;
  }

  release() {
    const was = this.held;
    this.finger = null;
    this.keys.clear();
    if (was) this.onHold(false);
  }

  destroy() {
    this.off.abort();
  }
}
