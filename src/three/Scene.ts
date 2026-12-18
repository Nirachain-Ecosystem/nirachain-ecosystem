import * as THREE from "three";
import { Bar } from "./Bar";
import { Share } from "./Share";
import { Board } from "./Board";
import { bus } from "./bus";
import { Flower } from "./Flower";
import { studio } from "./mark";
import { Silk } from "./Silk";
import { Stack } from "./Stack";

const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));
const FOV = 28;

/**
 * One transparent canvas behind the page. Objects follow elements marked data-slot, so the page's CSS
 * decides where the 3D sits on every screen size.
 */
export class Scene {
  private r: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private cam = new THREE.PerspectiveCamera(FOV, 1, 10, 20000);
  private flower?: Flower;
  private board?: Board;
  private bar?: Bar;
  private bonds: Bar[] = [];
  private share?: Share;
  private hero?: Silk;
  private stack?: Stack;
  private slots: Record<string, HTMLElement | null> = {};
  private raf = 0;
  private last = 0;
  private t = 0;
  private pointer = new THREE.Vector2();
  private tilt = new THREE.Vector2();
  private w = 0;
  private h = 0;
  private m = new THREE.Matrix4();
  private clear = true;
  private slow = 0;
  private ratio = 2;

  constructor(private canvas: HTMLCanvasElement, private still: boolean) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.r.toneMapping = THREE.ACESFilmicToneMapping;
    this.r.toneMappingExposure = 1.15;
    this.start(still);
  }

  /** Builds the scene in steps, letting the page respond in between: making the GPU context and the reflections each take a while. */
  private async start(still: boolean) {
    const pause = () => new Promise((ok) => setTimeout(ok, 0));
    await pause(); if (this.gone) return;
    this.scene.environment = studio(this.r);
    await pause(); if (this.gone) return;
    this.find();
    if (this.slots.hero) { this.hero = new Silk(still); this.scene.add(this.hero.group); }
    if (this.slots.layers) { this.stack = new Stack(still); this.scene.add(this.stack.group); }
    if (this.slots.ring) { this.flower = new Flower(still); this.scene.add(this.flower.group); }
    if (this.slots.supply) { this.bar = new Bar(still); this.scene.add(this.bar.group); }
    if (this.slots.share) { this.share = new Share(still); this.scene.add(this.share.group); }
    if (this.slots.bond0) for (const act of ["dark", "cut", "empty"] as const) { const b = new Bar(still, act, 0.99); this.bonds.push(b); this.scene.add(b.group); }
    await pause(); if (this.gone) return;
    if (this.slots.board) { this.board = new Board(this.slots.board, studio(this.r, 2.6), this.r.capabilities.getMaxAnisotropy(), still); this.scene.add(this.board.group); }
    this.resize();
    addEventListener("resize", this.resize);
    addEventListener("pointermove", this.move, { passive: true });
    document.addEventListener("visibilitychange", this.wake);
    // compile every shader in the background first, so the page never stalls waiting for them
    await this.r.compileAsync(this.scene, this.cam).catch(() => {});
    if (!this.gone) { this.compiled = true; this.wake(); }
  }

  find() { document.querySelectorAll<HTMLElement>("[data-slot]").forEach((e) => (this.slots[e.dataset.slot!] = e)); }
  private resize = () => {
    this.w = this.canvas.clientWidth; this.h = this.canvas.clientHeight;
    this.r.setPixelRatio(Math.min(devicePixelRatio, this.ratio));
    this.r.setSize(this.w, this.h, false);
    this.cam.aspect = this.w / this.h;
    this.cam.position.z = this.h / 2 / Math.tan((FOV * Math.PI) / 360); // one unit is one CSS pixel at z = 0
    this.cam.updateProjectionMatrix();
    this.clear = true;
  };
  private move = (e: PointerEvent) => { if (e.pointerType === "mouse") this.pointer.set((e.clientX / this.w) * 2 - 1, (e.clientY / this.h) * 2 - 1); };
  private compiled = false;
  private wake = () => { cancelAnimationFrame(this.raf); if (this.compiled && !document.hidden) { this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); } };

  /** Puts a group over its slot; returns the slot's size, or 0 when it is off screen. */
  private place(g: THREE.Object3D, name: string) {
    const b = this.slots[name]?.getBoundingClientRect();
    if (!b || !b.width || b.bottom < -80 || b.top > this.h + 80) return 0;
    g.position.set(b.left + b.width / 2 - this.w / 2, this.h / 2 - (b.top + b.height / 2), 0);
    return Math.min(b.width, b.height);
  }

  private tick = (now: number) => {
    this.raf = requestAnimationFrame(this.tick);
    const took = now - this.last, dt = Math.min(took / 1000, 0.05);
    this.slow = Math.max(0, this.slow + (took > 24 && took < 200 ? 1 : -1)); // struggling device: draw fewer pixels
    if (this.slow > 40 && this.ratio > 0.8) { this.ratio = Math.max(0.8, this.r.getPixelRatio() * 0.75); this.slow = 0; this.resize(); }
    this.last = now;
    if (!this.still) this.t += dt;
    this.tilt.x = damp(this.tilt.x, this.pointer.x, 3, dt); this.tilt.y = damp(this.tilt.y, this.pointer.y, 3, dt);

    const hs = this.hero ? this.place(this.hero.group, "hero") : 0;
    if (this.hero) {
      this.hero.group.visible = hs > 0;
      if (hs) this.hero.update(this.slots.hero!.getBoundingClientRect(), this.slots.hero!.closest("section")!.getBoundingClientRect(), this.w, this.h, this.pointer, this.tilt, this.t, dt);
    }

    const ls = this.stack ? this.place(this.stack.group, "layers") : 0;
    if (this.stack) { this.stack.group.visible = ls > 0; if (ls) this.stack.update(this.slots.layers!.getBoundingClientRect(), this.h, bus.layers, this.tilt, this.t, dt); }

    const rs = this.flower ? this.place(this.flower.group, "ring") : 0;
    if (this.flower) { this.flower.group.visible = rs > 0; if (rs) { this.flower.update(this.cam, this.slots.ring!.getBoundingClientRect(), this.pointer, this.tilt, this.t, dt); this.slots.ring!.parentElement!.classList.toggle("formed", this.flower.formed); } }

    const cs = this.bar ? this.place(this.bar.group, "supply") : 0;
    if (this.bar) { this.bar.group.visible = cs > 0; if (cs) this.bar.update(this.slots.supply!.getBoundingClientRect(), this.h, this.tilt, this.t, dt); }

    const ss = this.share ? this.place(this.share.group, "share") : 0;
    if (this.share) { this.share.group.visible = ss > 0; if (ss) this.share.update(this.slots.share!.getBoundingClientRect(), this.tilt, this.t); }
    let vs = 0;
    this.bonds.forEach((b, i) => { const s = this.place(b.group, "bond" + i); b.group.visible = s > 0; vs += s; if (s) b.update(this.slots["bond" + i]!.getBoundingClientRect(), this.h, this.tilt, this.t, dt); });

    const bs = this.board ? this.place(this.board.group, "board") : 0;
    if (this.board) { this.board.group.visible = bs > 0; if (bs) this.board.update(this.cam, this.w, this.h, this.slots.board!.getBoundingClientRect(), this.tilt, this.t, dt); }

    if (hs || ls || rs || cs || vs || ss || bs || this.clear) { this.r.render(this.scene, this.cam); this.clear = hs > 0 || ls > 0 || rs > 0 || cs > 0 || vs > 0 || ss > 0 || bs > 0; }
  };

  private gone = false;
  dispose() {
    this.gone = true; cancelAnimationFrame(this.raf);
    removeEventListener("resize", this.resize); removeEventListener("pointermove", this.move);
    document.removeEventListener("visibilitychange", this.wake);
    this.r.dispose();
  }
}
