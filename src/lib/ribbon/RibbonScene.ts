import {
  CatmullRomCurve3,
  DoubleSide,
  LinearFilter,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  Vector3,
  VideoTexture,
  WebGLRenderer,
  type BufferAttribute,
} from 'three';

/**
 * Scroll-driven ribbon of video cards.
 *
 * One normalised progress value (0–1) drives everything:
 *   0.00–0.40  the ribbon approaches from far away
 *   0.00–0.58  cards travel along a curved path that wraps around the viewer
 *   0.56–0.86  the six cards in frame leave the ribbon one by one and settle into a 3 × 2 grid
 *   0.86–1.00  the grid holds while the section un-pins
 *
 * Cards are PlaneGeometry strips whose vertices are bent along a CatmullRomCurve3 on the CPU each
 * frame (about 400 vertices in total), so they curve with the ribbon instead of sitting on it as
 * flat tiles. React never re-renders during the loop; DOM overlays are updated via `onFrame`.
 */

const SEG = 24; // horizontal segments per card, enough for a smooth bend
const CARD_W = 2.8;
const CARD_H = CARD_W * (9 / 16);
const SPACING = CARD_W + 0.14;
const GRID_COLS = 3;
const GRID_ROWS = 2;
const GRID_SLOTS = GRID_COLS * GRID_ROWS;
/** Cards GRID_FIRST … GRID_FIRST+5 are the ones in frame when the grid forms; they take the slots. */
export const GRID_FIRST = 2;
const FOV = 35;
const CAM_Z = 10;
const TILT = (-7 * Math.PI) / 180; // the ribbon leans like the reference; the grid is level

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uHasMap;
  uniform float uAspect;
  varying vec2 vUv;
  varying float vDepth;

  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 uv = vUv;
    // Seen from behind, flip so the footage never reads mirrored.
    if (!gl_FrontFacing) uv.x = 1.0 - uv.x;

    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    float d = roundedBox(p, vec2(0.5 * uAspect, 0.5), 0.025);
    float edge = 1.0 - smoothstep(-0.004, 0.0, d);

    // Colours are linear (the output pass converts to sRGB): #151517, #0B0B0C, #F2F0EA.
    vec3 base = vec3(0.0075, 0.0075, 0.0091);
    vec3 col = mix(base, texture2D(uMap, uv).rgb, uHasMap);

    // Distant cards sink into the dark, like depth haze.
    float haze = clamp((vDepth - 12.0) / 30.0, 0.0, 0.85);
    col = mix(col, vec3(0.0033, 0.0033, 0.0037), haze);

    // A hairline frame keeps dark footage readable as a card.
    float frame = smoothstep(-0.006, -0.002, d);
    col = mix(col, vec3(0.89, 0.87, 0.82), frame * 0.18);

    gl_FragColor = vec4(col, edge * uOpacity);
    #include <colorspace_fragment>
  }
`;

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const easeOutCubic = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export interface SlotRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface RibbonOptions {
  canvas: HTMLCanvasElement;
  /** Video URL for each card, in ribbon order. */
  sources: string[];
  /** Called every frame with the smoothed progress and, once the grid forms, its slot rectangles in CSS px. */
  onFrame?: (progress: number, gridAmount: number, slots: SlotRect[]) => void;
  /**
   * Ease towards the target progress inside the scene. Off when the caller already smooths it
   * (GSAP scrub), so the scene follows the scroll timeline exactly and reverses with it.
   */
  smoothing?: boolean;
}

interface Card {
  mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  base: Float32Array; // local x of each vertex
  baseY: Float32Array;
  src: string;
}

export class RibbonScene {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(FOV, 1, 0.1, 200);
  private curve: CatmullRomCurve3;
  private curveLength: number;
  private cards: Card[] = [];
  private videos = new Map<string, HTMLVideoElement>();
  private textures = new Map<string, VideoTexture>();
  private target = 0;
  private progress = 0;
  private raf = 0;
  private last = 0;
  private running = false;
  private width = 1;
  private height = 1;
  private gridScale = 1;
  private onFrame?: RibbonOptions['onFrame'];
  private smoothing = true;
  private visibleSrc = new Set<string>();
  private lookAt = new Vector3();
  private tmp = new Vector3();
  private center = new Vector3();
  private a = new Vector3();
  private b = new Vector3();
  private slots: SlotRect[] = Array.from({ length: GRID_SLOTS }, () => ({ x: 0, y: 0, w: 0, h: 0 }));

  constructor({ canvas, sources, onFrame, smoothing = true }: RibbonOptions) {
    this.onFrame = onFrame;
    this.smoothing = smoothing;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    this.renderer.setClearColor(0x000000, 0);
    this.camera.position.set(0, 0, CAM_Z);

    // Far tail (upper right, deep) → swings past the right edge close to the viewer → a wide arc
    // that sweeps across the whole frame in front of the camera → exits behind it on the left.
    const C = new Vector3(0, 0, 8);
    const R = 12;
    const arc = [55, 30, 0, -30, -60, -90, -115].map((deg, i) => {
      const t = (deg * Math.PI) / 180;
      return new Vector3(C.x + R * Math.sin(t), 1.1 - i * 0.36, C.z - R * Math.cos(t));
    });
    this.curve = new CatmullRomCurve3([new Vector3(18, 5.5, -46), new Vector3(15, 3.4, -24), ...arc], false, 'centripetal');
    this.curve.arcLengthDivisions = 800;
    this.curveLength = this.curve.getLength();

    sources.forEach((src) => this.addCard(src));
  }

  private videoFor(src: string): VideoTexture {
    const existing = this.textures.get(src);
    if (existing) return existing;
    const v = document.createElement('video');
    v.crossOrigin = 'anonymous';
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    // No src yet: the files download only once the ribbon is about to be seen (see start()).
    v.preload = 'none';
    const tex = new VideoTexture(v);
    tex.colorSpace = SRGBColorSpace;
    tex.minFilter = LinearFilter;
    tex.magFilter = LinearFilter;
    tex.generateMipmaps = false;
    this.videos.set(src, v);
    this.textures.set(src, tex);
    return tex;
  }

  private addCard(src: string) {
    const geo = new PlaneGeometry(CARD_W, CARD_H, SEG, 1);
    const pos = geo.attributes.position as BufferAttribute;
    const base = new Float32Array(pos.count);
    const baseY = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      base[i] = pos.getX(i);
      baseY[i] = pos.getY(i);
    }
    const tex = this.videoFor(src);
    const mat = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      side: DoubleSide,
      depthWrite: false,
      uniforms: {
        uMap: { value: tex },
        uOpacity: { value: 1 },
        uHasMap: { value: 0 },
        uAspect: { value: CARD_W / CARD_H },
      },
    });
    const v = this.videos.get(src);
    v?.addEventListener('loadeddata', () => (mat.uniforms.uHasMap!.value = 1), { once: true });
    const mesh = new Mesh(geo, mat);
    mesh.frustumCulled = false; // vertices move every frame; bounds would be stale
    this.scene.add(mesh);
    this.cards.push({ mesh, base, baseY, src });
  }

  /** Raw scroll progress, 0–1. The scene eases towards it. */
  setProgress(p: number) {
    this.target = Math.min(1, Math.max(0, p));
  }

  resize(width: number, height: number) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    // Fit the grid inside 86% of the visible width at z = 0.
    const visH = 2 * Math.tan((FOV * Math.PI) / 360) * CAM_Z;
    const visW = visH * this.camera.aspect;
    const gridW = GRID_COLS * CARD_W + (GRID_COLS - 1) * 0.4;
    const gridH = GRID_ROWS * CARD_H + (GRID_ROWS - 1) * 0.9;
    this.gridScale = Math.min(1.08, (visW * 0.86) / gridW, (visH * 0.66) / gridH);
    if (!this.running) this.render(0);
  }

  start() {
    if (this.running) return;
    this.running = true; // videos start per card, once that card is in frame (see render)
    this.videos.forEach((v, src) => {
      if (!v.getAttribute('src')) {
        v.preload = 'auto';
        v.src = src;
      }
    });
    this.last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.render(dt);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.videos.forEach((v) => v.pause());
  }

  /** Grid slot centre for card i, in world space (z = 0 plane). */
  private gridCenter(i: number, out: Vector3) {
    const s = this.gridScale;
    const col = i % GRID_COLS;
    const row = Math.floor(i / GRID_COLS);
    const gx = (col - (GRID_COLS - 1) / 2) * (CARD_W + 0.4) * s;
    const gy = ((GRID_ROWS - 1) / 2 - row) * (CARD_H + 0.9) * s - 0.15;
    return out.set(gx, gy, 0);
  }

  private render(dt: number) {
    // Exponential smoothing so wheel steps glide; snaps when close.
    const k = !this.smoothing || dt === 0 ? 1 : 1 - Math.exp(-6 * dt);
    this.progress += (this.target - this.progress) * k;
    if (Math.abs(this.target - this.progress) < 1e-4) this.progress = this.target;
    const p = this.progress;

    // Camera: starts a little high, wide and rolled, then dollies in and levels out as the ribbon
    // arrives. It is at rest before the grid forms, so the grid projection stays exact.
    const cam = smoothstep(0, 0.56, p);
    this.camera.position.set(lerp(1.1, 0, cam), lerp(0.9, 0, cam), lerp(CAM_Z + 2.6, CAM_Z, cam));
    this.camera.lookAt(this.lookAt.set(lerp(-0.6, 0, cam), lerp(0.4, 0, cam), 0));
    this.camera.rotateZ(lerp(0.05, 0, cam));
    this.camera.updateMatrixWorld();
    this.visibleSrc.clear();

    const approach = easeOutCubic(p / 0.4);
    const zOffset = lerp(-14, 0, approach);
    // Arc-length of the leading card: deep tail at 0, full-width sweep by ~0.45, exiting left by 0.6.
    const lead = lerp(22, 76, smoothstep(0, 0.58, p));
    const cosT = Math.cos(TILT);
    const sinT = Math.sin(TILT);
    const L = this.curveLength;
    const pt = this.tmp;
    const center = this.center;

    let gridAmount = 0;
    this.cards.forEach((card, i) => {
      const { mesh, base, baseY } = card;
      const pos = mesh.geometry.attributes.position as BufferAttribute;
      const d = lead - i * SPACING;
      const slot = i - GRID_FIRST;
      const inGrid = slot >= 0 && slot < GRID_SLOTS;
      const t = smoothstep(0.56 + slot * 0.02, 0.76 + slot * 0.02, p);
      if (inGrid) gridAmount = Math.max(gridAmount, slot === GRID_SLOTS - 1 ? t : 0);
      if (inGrid) this.gridCenter(slot, center);

      for (let v = 0; v < pos.count; v++) {
        const lx = base[v]!;
        const ly = baseY[v]!;
        // Ribbon position: bend along the curve by arc length, then lean the whole ribbon.
        const u = Math.min(1, Math.max(0, (d + lx) / L));
        this.curve.getPointAt(u, pt);
        let rx = pt.x;
        let ry = pt.y + ly;
        const rz = pt.z + zOffset;
        const x2 = rx * cosT - ry * sinT;
        ry = rx * sinT + ry * cosT;
        rx = x2;

        if (inGrid) {
          const gx = center.x + lx * this.gridScale;
          const gy = center.y + ly * this.gridScale;
          // Lift towards the viewer mid-flight so cards cross each other cleanly.
          const arcZ = Math.sin(t * Math.PI) * 1.6;
          pos.setXYZ(v, lerp(rx, gx, t), lerp(ry, gy, t), lerp(rz, 0, t) + arcZ);
        } else {
          // Extra cards carry on along the ribbon and out of frame.
          pos.setXYZ(v, rx, ry, rz + t * 6);
        }
      }
      pos.needsUpdate = true;

      const visible = d + CARD_W / 2 > 0 && d - CARD_W / 2 < L;
      const fadeIn = smoothstep(0, 2.5, d + CARD_W / 2);
      const out = inGrid ? 1 : 1 - smoothstep(0.6, 0.75, p);
      mesh.visible = visible && out > 0.001;
      if (mesh.visible) this.visibleSrc.add(card.src);
      mesh.material.uniforms.uOpacity!.value = fadeIn * out;
    });

    // Only decode video for cards that are actually in frame.
    if (this.running) {
      this.videos.forEach((v, src) => {
        const want = this.visibleSrc.has(src);
        if (want && v.paused) void v.play().catch(() => undefined);
        else if (!want && !v.paused) v.pause();
      });
    }

    // Project grid slots to CSS pixels for the DOM labels.
    if (this.onFrame) {
      for (let i = 0; i < GRID_SLOTS; i++) {
        this.gridCenter(i, center);
        const hw = (CARD_W / 2) * this.gridScale;
        const hh = (CARD_H / 2) * this.gridScale;
        const a = this.a.set(center.x - hw, center.y + hh, 0).project(this.camera);
        const b = this.b.set(center.x + hw, center.y - hh, 0).project(this.camera);
        const slot = this.slots[i]!;
        slot.x = ((a.x + 1) / 2) * this.width;
        slot.y = ((1 - a.y) / 2) * this.height;
        slot.w = ((b.x - a.x) / 2) * this.width;
        slot.h = ((a.y - b.y) / 2) * this.height;
      }
      this.onFrame(p, gridAmount, this.slots);
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.stop();
    this.cards.forEach(({ mesh }) => {
      mesh.geometry.dispose();
      mesh.material.dispose();
      this.scene.remove(mesh);
    });
    this.textures.forEach((t) => t.dispose());
    this.videos.forEach((v) => {
      v.pause();
      v.removeAttribute('src');
      v.load();
    });
    this.cards = [];
    this.textures.clear();
    this.videos.clear();
    this.renderer.dispose();
  }
}
