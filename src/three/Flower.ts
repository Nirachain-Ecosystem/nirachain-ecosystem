import * as THREE from "three";
import { bus, SEATS, PER_HOUR, WAITING } from "./bus";
import { TONE } from "./mark";

const ALL = SEATS + WAITING, HOLE = 48, GOLDEN = Math.PI * (3 - Math.sqrt(5));
const STEP = 1 / (Math.sqrt(ALL + HOLE) + 1.8), SIZE = STEP * 0.74; // every bead is exactly the same size
/** "100 seats", drawn once in the page's own font for the face of the disc. */
function label() {
  const c = document.createElement("canvas"); c.width = c.height = 512;
  const tex = new THREE.CanvasTexture(c), x = c.getContext("2d")!;
  const draw = () => {
    const font = getComputedStyle(document.body).fontFamily;
    x.clearRect(0, 0, 512, 512); x.textAlign = "center"; x.textBaseline = "alphabetic";
    x.fillStyle = "#f1f7f3"; x.font = `600 176px ${font}`; x.letterSpacing = "-8px"; x.fillText("100", 256, 272);
    x.fillStyle = "#93a69c"; x.font = `500 64px ${font}`; x.letterSpacing = "0px"; x.fillText("seats", 256, 356);
    tex.needsUpdate = true;
  };
  draw(); document.fonts.ready.then(draw);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}

const smooth = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));

type Bead = { x: number; y: number; fx: number; fy: number; tx: number; ty: number; go: number; wait: number; hop: number; age: number; toAge: number; on: number; toOn: number; lift: number };

/** Validators as identical glass beads in a sunflower. The lit ones hold seats, newest at the heart; the dark ones around them wait. */
export class Flower {
  group = new THREE.Group();
  private beads: Bead[] = [];
  private seated = Array.from({ length: SEATS }, (_, i) => i); // bead numbers, newest first
  private waiting = Array.from({ length: WAITING }, (_, i) => SEATS + i);
  private turn = 0; // the pattern turns with each draw, so beads only ever move straight outwards
  private mesh: THREE.InstancedMesh;
  private look: THREE.InstancedBufferAttribute;
  private m = new THREE.Matrix4();
  private ray = new THREE.Raycaster();
  private hand = new THREE.Vector3(9, 9, 0);
  private since = -1; // seconds since the beads were first seen, -1 before that
  private q = new THREE.Quaternion(); private v = new THREE.Vector3(); private s = new THREE.Vector3();
  /** True once the beads have gathered, for the label in the middle. */
  get formed() { return this.since > 1.6; }
  private disc: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private over = 0; // the pointer over the disc
  private wave = 9; // seconds since the last draw

  constructor(private still: boolean) {
    for (let i = 0; i < ALL; i++) {
      const [x, y] = i < SEATS ? this.seat(i) : this.bench(i - SEATS), on = i < SEATS ? 1 : 0, age = on ? i / SEATS : 1;
      this.beads.push({ x, y, fx: x, fy: y, tx: x, ty: y, go: 1, wait: 0, hop: 0, age, toAge: age, on, toOn: on, lift: 0 });
    }
    const g = new THREE.SphereGeometry(SIZE, 26, 18);
    this.look = new THREE.InstancedBufferAttribute(new Float32Array(ALL * 2), 2); g.setAttribute("look", this.look);
    this.mesh = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({
      vertexShader: `attribute vec2 look; varying vec2 vLook; varying vec3 vN, vV;
        void main() { vLook = look; vec4 p = modelViewMatrix * instanceMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }`,
      fragmentShader: `varying vec2 vLook; varying vec3 vN, vV; ${TONE}
        void main() {
          vec3 n = normalize(vN), v = normalize(vV), l = normalize(vec3(-.42, .74, .55)); float on = vLook.y, up = max(0., dot(n, v));
          vec3 c = mix(vec3(.012, .03, .025), tone(mix(.94, .1, vLook.x)), on);
          float inside = smoothstep(.1, 1., dot(n, normalize(vec3(.36, -.72, .5)))), rim = pow(1. - up, 2.2);
          vec3 col = c * (.2 + .34 * up) + c * inside * 1.5 + (c * 1.3 + .012) * rim; // light goes in at the top and gathers at the bottom
          float spot = smoothstep(.93, .975, dot(n, normalize(l + v))), haze = pow(max(0., dot(n, l)), 4.);
          col += vec3(.85, 1., .95) * (spot * mix(.16, .85, on) + haze * mix(.012, .12, on));
          gl_FragColor = vec4(col / (1. + col * .2), 1.);
          #include <colorspace_fragment>
        }`,
    }), ALL);
    // the heart: a disc of dark glass that draws the next hour when pressed
    const R = Math.sqrt(HOLE) * STEP - SIZE - STEP * 0.5;
    this.disc = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.5], [0.92, 0.5], [0.97, 0.42], [1, 0.2], [1, -0.5]].map(([x, y]) => new THREE.Vector2(x * R, y * R * 0.16)).reverse(), 72).rotateX(Math.PI / 2), new THREE.ShaderMaterial({
      uniforms: { uOver: { value: 0 }, uWave: { value: 9 }, uR: { value: R }, uText: { value: label() } },
      vertexShader: "varying vec3 vP, vN, vV, vO; void main() { vP = position; vO = normal; vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }",
      fragmentShader: `varying vec3 vP, vN, vV, vO; uniform float uOver, uWave, uR; uniform sampler2D uText; ${TONE}
        void main() {
          vec3 n = normalize(vN), v = normalize(vV); float r = length(vP.xy) / uR, a = atan(vP.y, vP.x), top = smoothstep(.9, .99, normalize(vO).z); // the disc's own top, whatever the tilt
          vec3 c = tone(.5 + .45 * sin(a + .8)); // the rim runs through the logo's colours
          float edge = smoothstep(.86, .97, r), line = exp(-pow((r - .955) * 60., 2.)), pulse = exp(-uWave * 2.5) * exp(-pow((r - uWave * 1.6) * 6., 2.));
          vec3 face = vec3(.008, .02, .016) + c * (.05 + .06 * (1. - r) + edge * (.25 + .4 * uOver) + line * (.6 + .9 * uOver) + pulse * .8);
          float spec = pow(max(0., dot(n, normalize(normalize(vec3(-.4, .75, .55)) + v))), 30.), rim = pow(1. - abs(dot(n, v)), 2.5);
          vec3 side = c * (.12 + .5 * rim + .3 * uOver) + vec3(.85, 1., .95) * spec * .7;
          vec4 ink = texture2D(uText, vP.xy / (2. * uR) + .5); face = mix(face, ink.rgb * (.9 + .15 * uOver), ink.a); // the number is part of the glass
          vec3 col = mix(side, face, top);
          gl_FragColor = vec4(col / (1. + col * .2), 1.);
          #include <colorspace_fragment>
        }`,
    }));
    this.group.add(this.disc);
    this.mesh.frustumCulled = false;
    this.group.add(this.mesh);
  }

  private seat(n: number): [number, number] { const r = Math.sqrt(n + HOLE) * STEP, a = n * GOLDEN + this.turn; return [Math.cos(a) * r, Math.sin(a) * r]; }
  private bench(n: number): [number, number] { const r = Math.sqrt(n + SEATS + HOLE) * STEP + STEP * 0.9, a = (n + SEATS) * GOLDEN; return [Math.cos(a) * r, Math.sin(a) * r]; }

  private send(i: number, to: [number, number], wait: number, hop: number, age: number, on: number) {
    const b = this.beads[i]; b.fx = b.x; b.fy = b.y; [b.tx, b.ty] = to; b.go = 0; b.wait = wait; b.hop = hop; b.toAge = age; b.toOn = on;
  }
  /** One hour passes: those picked fly to the heart, everyone seated moves outwards, the oldest go back to waiting. */
  private hour(places: number[]) {
    const joined = places.map((p) => this.waiting[p]), left = this.seated.splice(SEATS - PER_HOUR), free = [...places];
    this.seated.unshift(...joined); this.turn -= PER_HOUR * GOLDEN; this.wave = 0;
    this.seated.forEach((b, n) => this.send(b, this.seat(n), n < PER_HOUR ? 0.15 + n * 0.022 : 0.25 + (1 - n / SEATS) * 0.25, n < PER_HOUR ? 0.3 : 0, n / SEATS, 1));
    left.forEach((b) => { // each leaver takes the nearest free place
      const at = this.beads[b]; let best = 0, near = 9;
      free.forEach((p, i) => { const [x, y] = this.bench(p), d = Math.hypot(x - at.x, y - at.y); if (d < near) { near = d; best = i; } });
      const [place] = free.splice(best, 1);
      this.waiting[place] = b; this.send(b, this.bench(place), 0.1, 0.1, 1, 0);
    });
  }

  update(cam: THREE.PerspectiveCamera, slot: DOMRect, pointer: THREE.Vector2, tilt: THREE.Vector2, t: number, dt: number) {
    if (this.since < 0 && slot.top < innerHeight * 0.72) this.since = this.still ? 9 : 0; // the first time they are seen, they gather
    if (this.since >= 0) this.since += dt;
    const picked = bus.draws.shift(); if (picked) this.hour(picked);
    this.group.scale.setScalar(Math.min(slot.width * 0.5, slot.height * 0.56));
    this.group.rotation.set(-0.62 + tilt.y * 0.1, tilt.x * 0.12, t * 0.025);
    this.group.updateMatrixWorld(true);
    this.ray.setFromCamera(new THREE.Vector2(pointer.x, -pointer.y), cam);
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 0, 1).transformDirection(this.group.matrixWorld), this.group.position);
    if (!this.still && (pointer.x || pointer.y) && this.ray.ray.intersectPlane(plane, this.hand)) this.group.worldToLocal(this.hand); else this.hand.set(9, 9, 0);

    this.beads.forEach((b, i) => {
      if (b.wait > 0 && !this.still) b.wait -= dt; else b.go = this.still ? 1 : Math.min(1, b.go + dt / (b.hop > 0.2 ? 1.25 : 0.95));
      const k = smooth(b.go), r2 = b.x * b.x + b.y * b.y, d = Math.hypot(b.x - this.hand.x, b.y - this.hand.y);
      const a0 = Math.atan2(b.fy, b.fx), turn = Math.atan2(b.ty, b.tx) - a0, a = a0 + Math.atan2(Math.sin(turn), Math.cos(turn)) * k; // round the heart, never across it
      const r0 = Math.hypot(b.fx, b.fy), r = r0 + (Math.hypot(b.tx, b.ty) - r0) * k;
      b.x = Math.cos(a) * r; b.y = Math.sin(a) * r;
      if (b.go > 0) { b.age = damp(b.age, b.toAge, 4, dt); b.on = damp(b.on, b.toOn, 5, dt); }
      b.lift = damp(b.lift, Math.exp(-d * d * 26) * 0.13, 9, dt); // beads rise under the pointer
      const ring = this.still ? 0 : Math.exp(-this.wave * 1.6) * Math.exp(-Math.pow((Math.sqrt(r2) - this.wave * 0.9) * 9, 2)) * 0.07; // the press runs out through the flower
      const z = ring + 0.2 * (1 - r2) + Math.sin(k * Math.PI) * b.hop + b.lift + (this.still ? 0 : Math.sin(Math.sqrt(r2) * 7 - t * 1.1) * 0.01);
      // gathering: each bead swirls in from far out, the heart first and the edge last
      const late = 0.1 + Math.sqrt(b.x * b.x + b.y * b.y) * 0.55 + ((i * 0.618) % 1) * 0.35, g = this.since < 0 ? 0 : Math.min(1, Math.max(0, (this.since - late) / 1.3));
      const e = 1 - Math.pow(1 - g, 3), out = 1 - e, ga = Math.atan2(b.y, b.x) - out * (1.4 + ((i * 0.37) % 1)), gr = Math.hypot(b.x, b.y) * (1 + out * 1.1) + out * 0.25;
      this.v.set(Math.cos(ga) * gr, Math.sin(ga) * gr, z + out * (0.5 + ((i * 0.73) % 1) * 0.9));
      this.mesh.setMatrixAt(i, this.m.compose(this.v, this.q, this.s.setScalar(Math.max(1e-4, Math.min(1, g * 2.5))))); this.look.setXY(i, b.age, b.on);
    });
    this.mesh.instanceMatrix.needsUpdate = this.look.needsUpdate = true;
    const u = this.disc.material.uniforms, near = Math.hypot(this.hand.x, this.hand.y) < u.uR.value, born = this.since < 0 ? 0 : Math.min(1, Math.max(0, (this.since - 0.9) / 0.8));
    this.wave += dt; this.over = damp(this.over, near ? 1 : 0, 8, dt); u.uOver.value = this.over; u.uWave.value = this.wave;
    this.disc.position.z = 0.2 + this.over * 0.02 - Math.exp(-this.wave * 9) * 0.03; // lifts under the pointer, dips when pressed
    this.disc.rotation.z = -this.group.rotation.z; // the flower turns, the number stays upright
    this.disc.scale.setScalar(Math.max(1e-4, 1 - Math.pow(1 - born, 3)));
  }
}
