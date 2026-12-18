import * as THREE from "three";
import { bus } from "./bus";

const ease = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));
const SIZE = 0.86, CELL = 320; // key width on a grid of 1; texture pixels per key
const MARK = "M125 178l54-34h15l192 124v50l-25 15-177-116v148h-59zM207 254h4l128 87v5l-41 22h-13l-78-50zM324 145h63v100l-63-39z";

export function slab(w: number, h: number, r: number, depth: number, bevel: number) {
  const s = new THREE.Shape(), x = w / 2 - bevel, y = h / 2 - bevel;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const g = new THREE.ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 8 });
  g.translate(0, 0, bevel - depth); // its top is at 0
  return g;
}

type Key = { group: THREE.Group; body: THREE.MeshPhysicalMaterial; face: THREE.MeshBasicMaterial; el: HTMLElement; live: boolean; x: number; y: number; z: number };

/** The Nira base with one key for each product. The keys are real buttons, laid over the 3D ones every frame. */
export class Board {
  group = new THREE.Group();
  private keys: Key[] = [];
  private at = new THREE.Vector2(-1.5, 1.5);
  private light = { uAt: { value: this.at }, uRipple: { value: 9 }, uWave: { value: 0 }, uOn: { value: 0 } };
  private picked = -1;

  constructor(private el: HTMLElement, env: THREE.Texture, anisotropy: number, private still: boolean) {
    const base = new THREE.Mesh(slab(4.36, 4.92, 0.3, 0.34, 0.05), new THREE.MeshPhysicalMaterial({ color: "#1c2c25", metalness: 0.85, roughness: 0.42, envMap: env, envMapIntensity: 0.3 }));
    base.position.y = -0.28;
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.light,
      vertexShader: "varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: `varying vec2 p; uniform vec2 uAt; uniform float uRipple,uWave,uOn;
        void main(){ float d=distance(p,uAt), r=d-uRipple, w=p.y-uWave, e=smoothstep(2.1,1.9,max(abs(p.x),abs(p.y)));
        float a=exp(-d*d*1.5)*.95+exp(-r*r*9.)*.6*exp(-uRipple*.8)+exp(-w*w*5.)*.16+.02;
        gl_FragColor=vec4(mix(vec3(.02,.6,.55),vec3(.1,1.,.56),exp(-d*.7))*a*e*uOn,1.); }`,
    }));
    glow.position.z = 0.004;
    this.group.add(base, glow);

    const sheet = document.createElement("canvas"); sheet.width = sheet.height = CELL * 4;
    const art = new THREE.CanvasTexture(sheet); art.anisotropy = anisotropy; art.colorSpace = THREE.SRGBColorSpace;
    const body = slab(SIZE, SIZE, 0.17, 0.4, 0.035);
    const els = [...el.querySelectorAll<HTMLElement>("[data-key]")];
    els.forEach((k, i) => {
      const col = i % 4, row = Math.floor(i / 4), live = k.dataset.key === "live";
      const mat = new THREE.MeshPhysicalMaterial({ metalness: 0.7, roughness: 0.36, envMap: env, envMapIntensity: 0.34 });
      const face = new THREE.MeshBasicMaterial({ map: art, transparent: true, depthWrite: false, toneMapped: false });
      const g = new THREE.PlaneGeometry(SIZE, SIZE), uv = g.getAttribute("uv");
      for (let n = 0; n < 4; n++) uv.setXY(n, (col + uv.getX(n)) / 4, (3 - row + uv.getY(n)) / 4);
      const plane = new THREE.Mesh(g, face); plane.position.z = 0.004;
      const group = new THREE.Group(); group.add(new THREE.Mesh(body, mat), plane); group.position.set(col - 1.5, 1.5 - row, -0.1);
      this.group.add(group);
      this.keys.push({ group, body: mat, face, el: k, live, x: col - 1.5, y: 1.5 - row, z: -0.1 });
    });

    // the base carries the name
    const lip = document.createElement("canvas"); lip.width = 1024; lip.height = 128;
    const name = new THREE.CanvasTexture(lip); name.anisotropy = anisotropy; name.colorSpace = THREE.SRGBColorSpace;
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.4), new THREE.MeshBasicMaterial({ map: name, color: "#a9c4b6", transparent: true, depthWrite: false, toneMapped: false }));
    plate.position.set(-0.36, -2.37, 0.006);
    this.group.add(plate);
    this.paint(els, sheet, art, lip, name);
  }

  /** Icons and names are drawn into a texture, so they sit on the keys and never slip while scrolling. */
  private async paint(els: HTMLElement[], sheet: HTMLCanvasElement, art: THREE.Texture, lip: HTMLCanvasElement, name: THREE.Texture) {
    await document.fonts.ready;
    const font = getComputedStyle(document.body).fontFamily, small = this.el.clientWidth < 560;
    const ctx = sheet.getContext("2d")!;
    ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.font = `600 ${small ? 47 : 41}px ${font}`;
    await Promise.all(els.map(async (k, i) => {
      const x = (i % 4) * CELL, y = Math.floor(i / 4) * CELL, svg = k.querySelector("svg")!.cloneNode(true) as SVGElement;
      svg.setAttribute("width", "120"); svg.setAttribute("height", "120"); svg.setAttribute("stroke", "#fff"); svg.setAttribute("stroke-width", "1.7"); svg.removeAttribute("class");
      const img = new Image(); img.src = "data:image/svg+xml," + encodeURIComponent(new XMLSerializer().serializeToString(svg));
      await img.decode();
      ctx.drawImage(img, x + 100, y + 62, 120, 120);
      ctx.fillText(k.textContent!, x + CELL / 2, y + 250);
    }));
    art.needsUpdate = true;
    const l = lip.getContext("2d")!;
    l.fillStyle = "#fff"; l.font = `600 74px ${font}`; l.textBaseline = "middle"; l.fillText("Nirachain", 124, 68);
    l.translate(8, 14); l.scale(0.3, 0.3); l.translate(-110, -130); l.fill(new Path2D(MARK));
    name.needsUpdate = true;
  }

  update(cam: THREE.PerspectiveCamera, w: number, h: number, box: DOMRect, tilt: THREE.Vector2, t: number, dt: number) {
    const small = box.width < 560, inn = this.still ? 1 : ease((h * 1.02 - box.top) / (h * 0.62));
    const size = Math.min(box.width / (small ? 4.5 : 5.9), box.height / (small ? 4.8 : 4.3)), lean = small ? 0.4 : 0.86;
    this.group.scale.setScalar(size);
    this.group.position.y += size * 0.28 * Math.cos(lean); // the front edge, with the name, is part of it
    this.group.rotation.set(-lean + tilt.y * 0.07, tilt.x * 0.08, (small ? 0 : 0.36) + (1 - inn) * 0.35);
    this.group.updateMatrixWorld(true);

    if (bus.pick !== this.picked) { this.picked = bus.pick; this.light.uRipple.value = 0; }
    const on = this.keys[bus.pick];
    this.at.set(damp(this.at.x, on.x, 7, dt), damp(this.at.y, on.y, 7, dt));
    this.light.uRipple.value += dt * 2.6;
    this.light.uWave.value = this.still ? -9 : -3 + ((t * 1.5) % 8);
    this.light.uOn.value = inn;

    const c = new THREE.Color(), v = new THREE.Vector3(), px = (x: number, y: number, z: number) => { v.set(x, y, z).applyMatrix4(this.group.matrixWorld).project(cam); return [((v.x + 1) / 2) * w - box.left, ((1 - v.y) / 2) * h - box.top]; };
    this.keys.forEach((k, i) => {
      const out = ease(inn * 2.1 - (i % 4 + Math.floor(i / 4)) * 0.18), lit = !bus.area || bus.area[i], sel = i === bus.pick;
      const to = sel ? 0.36 : !lit ? 0.05 : (bus.area ? 0.24 : 0.16) + (bus.hover === i ? 0.09 : 0);
      k.z = damp(k.z, -0.1 + (to + 0.1) * out, this.still ? 60 : 9, dt);
      k.group.position.z = k.z;
      c.set(k.live ? "#12d584" : sel ? "#1d8f62" : lit ? (bus.area ? "#24483a" : "#22342b") : "#121c17");
      if (k.live && !lit) c.multiplyScalar(0.35);
      k.body.color.lerp(c, 1 - Math.exp(-9 * dt));
      k.face.color.lerp(c.set(k.live && lit ? "#04140c" : sel ? "#ffffff" : "#d5e2da"), 1 - Math.exp(-9 * dt));
      k.face.opacity = damp(k.face.opacity, out * (lit ? 1 : 0.3), 12, dt);
      const s = SIZE / 2, o = px(k.x - s, k.y + s, k.z), r = px(k.x + s, k.y + s, k.z), d = px(k.x - s, k.y - s, k.z);
      k.el.style.transform = `matrix(${[(r[0] - o[0]) / 100, (r[1] - o[1]) / 100, (d[0] - o[0]) / 100, (d[1] - o[1]) / 100, o[0], o[1]].map((n) => n.toFixed(4)).join()})`;
    });
  }
}
