/**
 * Shelf engine: places every tape from one continuous scroll value `s` (in tape units) and eases
 * `s` towards a target `T` with an exponential spring. Written against the DOM directly so the
 * React tree never re-renders per frame; React only hears about active-project changes.
 *
 * Geometry follows the reference: spines step by spine width + gap, the open case pushes its
 * neighbours apart by half its extra width, and "openness" turns a tape by up to 90° so its cover
 * faces the viewer.
 */

export interface TapeNodes {
  root: HTMLElement;
  spineShade: HTMLElement;
  coverShade: HTMLElement;
}

interface Options {
  stage: HTMLElement;
  probe: HTMLElement; // an element with height: var(--H)
  tapes: TapeNodes[]; // copies × count, in virtual order
  count: number;
  start: number;
  reduced: boolean;
  onActive: (index: number, dir: 1 | -1) => void;
  onSettled: (settled: boolean) => void;
}

const smoothstep = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
const B = (r: number) => (Math.abs(r) < 1 ? (r + Math.sin(Math.PI * r) / Math.PI) / 2 : Math.sign(r) * 0.5);

export class ShelfEngine {
  private o: Options;
  private total: number;
  private s: number;
  private T: number;
  private k = 5.2;
  private H = 400;
  private ws = 67;
  private d = 210;
  private gap = 12;
  private W = 1200;
  private lift: number[];
  private liftTarget: number[];
  /** Scroll-driven entrance, 0–1 (1 = normal browsing). Set by the section's ScrollTrigger. */
  private intro = 1;
  private tiltX = 0;
  private tiltY = 0;
  private mx = -1;
  private my = -1;
  private cy = 0;
  private active = -1;
  private settled = true;
  private raf = 0;
  private last = 0;
  private running = false;
  private wheelTimer = 0;
  private drag: { x: number; T0: number; moved: boolean } | null = null;
  /** True for one click after a drag so the tape under the pointer isn't triggered. */
  suppressClick = false;

  constructor(o: Options) {
    this.o = o;
    this.total = o.tapes.length;
    // Start in the middle copy so wrapping always happens off screen.
    this.s = this.T = o.start + o.count * Math.floor(this.total / o.count / 2);
    this.lift = new Array(this.total).fill(0);
    this.liftTarget = new Array(this.total).fill(0);
    this.measure();
  }

  measure() {
    const H = this.o.probe.getBoundingClientRect().height || 400;
    this.H = H;
    // Spine and cover widths as a share of the case height (thicker, wider cases).
    this.ws = H * 0.23;
    this.d = H * 0.62;
    this.gap = H * 0.03;
    this.W = this.o.stage.getBoundingClientRect().width;
    const r = this.o.stage.getBoundingClientRect();
    this.cy = r.top + r.height / 2;
    this.o.stage.style.setProperty('--ws', `${this.ws}px`);
    this.o.stage.style.setProperty('--d', `${this.d}px`);
    if (!this.running) this.frame(0);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.frame(dt);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  destroy() {
    this.stop();
    window.clearTimeout(this.wheelTimer);
  }

  /** Relative position of virtual tape v to the scroll value, wrapped to the nearest copy. */
  setIntro(v: number) {
    this.intro = Math.min(1, Math.max(0, v));
    if (!this.running) this.frame(0);
  }

  private rel(v: number) {
    const n = this.total;
    let r = (((v - this.s) % n) + n) % n;
    if (r > n / 2) r -= n;
    return r;
  }

  private frame(dt: number) {
    const { reduced } = this.o;
    const k = reduced ? 1 : 1 - Math.exp(-(this.drag ? 18 : this.k) * dt);
    this.s += (this.T - this.s) * (dt === 0 ? 1 : k);
    if (Math.abs(this.T - this.s) < 1e-4) this.s = this.T;

    // Keep numbers small: shift both by whole loops.
    const loopLen = this.total;
    if (Math.abs(this.s) > loopLen * 4) {
      const shift = Math.round(this.s / loopLen) * loopLen;
      this.s -= shift;
      this.T -= shift;
    }

    const activeIdx = ((Math.round(this.s) % this.o.count) + this.o.count) % this.o.count;
    if (activeIdx !== this.active) {
      const dir: 1 | -1 = this.T - this.s >= 0 ? 1 : -1;
      this.active = activeIdx;
      this.o.onActive(activeIdx, dir);
    }

    const settled = Math.abs(this.T - this.s) < 0.3 && !this.drag;
    if (settled !== this.settled) {
      this.settled = settled;
      this.o.onSettled(settled);
    }

    // Tilt towards the pointer when it is over the open cover.
    const onCover =
      settled &&
      Math.abs(this.mx - this.W / 2) < 0.55 * this.d &&
      Math.abs(this.my - this.cy) < 0.55 * this.H;
    const ty = onCover ? ((this.mx - this.W / 2) / (0.55 * this.d)) * 9 : this.mx < 0 ? 0 : ((this.mx - this.W / 2) / this.W) * 5;
    const tx = onCover ? (-(this.my - this.cy) / (this.H / 2)) * 6 : 0;
    const kt = reduced ? 0 : 1 - Math.exp(-7 * dt);
    this.tiltY += (ty - this.tiltY) * kt;
    this.tiltX += (tx - this.tiltX) * kt;

    const kl = reduced ? 1 : 1 - Math.exp(-12 * dt);
    const { ws, d, gap, H, W } = this;
    const step = ws + gap;
    const spread = d - ws + 1.6 * gap;
    // Entrance: tapes arrive from the right packed tight, spread to their places, and only then
    // does the active one swing its cover out.
    const arrive = 1 - Math.pow(1 - smoothstep(Math.min(1, this.intro / 0.75)), 2);
    const turn = smoothstep(Math.min(1, Math.max(0, (this.intro - 0.55) / 0.45)));

    for (let v = 0; v < this.total; v++) {
      const tape = this.o.tapes[v]!;
      const r = this.rel(v);
      const x = (r * step + spread * B(r) * turn) * (0.55 + 0.45 * arrive) + (1 - arrive) * (W * 0.55 + Math.abs(r) * step * 0.6);
      if (Math.abs(x) > W / 2 + 1.5 * d) {
        if (tape.root.style.visibility !== 'hidden') tape.root.style.visibility = 'hidden';
        continue;
      }
      tape.root.style.visibility = 'visible';

      this.lift[v]! += (this.liftTarget[v]! - this.lift[v]!) * (dt === 0 ? 1 : kl);
      const o = smoothstep(1 - Math.abs(r)) * turn;
      const rotY = -90 * o + this.tiltY * o;
      const rotX = this.tiltX * o;
      const rotZ = -4.5 * o;
      const z = o * 0.2 * H;
      const y = -o * 0.025 * H - this.lift[v]! * 0.045 * H;
      tape.root.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateZ(${rotZ}deg) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      tape.root.style.zIndex = String(Math.round(100 - Math.abs(r) * 4));
      tape.spineShade.style.opacity = String(o * 0.55);
      tape.coverShade.style.opacity = String((1 - o) * 0.5);
      tape.root.dataset.open = Math.abs(r) < 0.5 ? 'true' : 'false';
    }
  }

  // ---------- inputs ----------

  next() {
    this.T = Math.round(this.T) + 1;
  }

  prev() {
    this.T = Math.round(this.T) - 1;
  }

  /** Jump to a project by the shortest way round the loop. */
  goTo(index: number) {
    const n = this.o.count;
    const cur = ((Math.round(this.T) % n) + n) % n;
    let delta = index - cur;
    if (delta > n / 2) delta -= n;
    if (delta < -n / 2) delta += n;
    this.T = Math.round(this.T) + delta;
  }

  /** Returns true if the tape is the open one (caller should open the detail). */
  clickTape(v: number): boolean {
    if (this.suppressClick) {
      this.suppressClick = false;
      return false;
    }
    const r = this.rel(v);
    if (Math.abs(r) < 0.5) return true;
    this.T = Math.round(this.T + r);
    return false;
  }

  hover(v: number, on: boolean) {
    this.liftTarget[v] = on && Math.abs(this.rel(v)) > 0.5 ? 1 : 0;
  }

  pointer(x: number, y: number) {
    const r = this.o.stage.getBoundingClientRect();
    this.mx = x - r.left;
    this.my = y;
    this.cy = r.top + r.height / 2;
  }

  pointerOut() {
    this.mx = -1;
    this.my = -1;
  }

  /** True when the pointer sits over the open cover (for the cursor). */
  get overCover() {
    return (
      this.settled &&
      this.mx >= 0 &&
      Math.abs(this.mx - this.W / 2) < 0.55 * this.d &&
      Math.abs(this.my - this.cy) < 0.55 * this.H
    );
  }

  wheel(delta: number) {
    this.T += (delta / (this.ws + this.gap)) * 0.5;
    window.clearTimeout(this.wheelTimer);
    this.wheelTimer = window.setTimeout(() => (this.T = Math.round(this.T)), 160);
  }

  dragStart(x: number) {
    this.drag = { x, T0: this.T, moved: false };
  }

  dragMove(x: number) {
    if (!this.drag) return;
    const dx = x - this.drag.x;
    if (!this.drag.moved && Math.abs(dx) > 5) this.drag.moved = true;
    if (this.drag.moved) this.T = this.drag.T0 - dx / (this.ws + this.gap);
  }

  dragEnd() {
    if (!this.drag) return;
    if (this.drag.moved) this.suppressClick = true;
    this.drag = null;
    this.T = Math.round(this.T);
  }

  get dragging() {
    return !!this.drag?.moved;
  }

  /** The DOM node of the open tape nearest the centre, for the open-book transition. */
  openTape(): HTMLElement | null {
    let best: HTMLElement | null = null;
    let bestR = Infinity;
    this.o.tapes.forEach((t, v) => {
      const r = Math.abs(this.rel(v));
      if (r < bestR) {
        bestR = r;
        best = t.root;
      }
    });
    return best;
  }

  snap() {
    this.T = Math.round(this.T);
    this.s = this.T;
  }
}
