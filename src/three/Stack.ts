import * as THREE from "three";
import { slab } from "./Board";
import { distances, SPAN, TONE } from "./mark";

const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));
const THICK = 0.2;

const VERTEX = "varying vec3 vP, vN, vV; void main() { vP = position; vN = normal; vec4 w = modelViewMatrix * vec4(position, 1.); vV = (inverse(modelViewMatrix) * vec4(0., 0., 0., 1.)).xyz - position; gl_Position = projectionMatrix * w; }";
const HEAD = `
  varying vec3 vP, vN, vV; uniform float uT, uOn, uBorn, uHit; uniform sampler2D uMap;
  float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
  float ink(float d) { float a = fwidth(d); return smoothstep(a, -a, d); }
  float edge(float d, float w) { return ink(abs(d) - w); }
  float rnd(float n) { return fract(sin(n * 91.345) * 47453.5453); }
  ${TONE}`;

/** What each plate shows: x is how lit, y how white. Plates run from -1 to 1. */
const SHOWS = [
  // apps: nine tiles, lighting up as they are used; the one in the middle is ours
  `vec2 show(vec2 p) { vec2 id = clamp(floor(p / .56 + .5), -1., 1.), q = p - id * .56; float n = id.x * 3. + id.y + 5., mid = step(abs(id.x) + abs(id.y), .5);
    float d = box(q, vec2(.215), .075), beat = uT * .34 + rnd(n) * 7., use = pow(max(0., sin(fract(beat) * 3.1416)), 3.) * step(.45, rnd(n + floor(beat)));
    use = max(use, mid); return vec2(ink(d) * (.1 + .62 * use) + edge(d, .006) * (.5 + .5 * use), ink(d) * mid * .55); }`,
  // committee: a hundred seats vote, and past two thirds the block in the middle is made
  `vec2 show(vec2 p) { float f = fract(uT / 2.), r = length(p), a = atan(p.y, p.x) / 6.2832 * 100., id = floor(a), vote = smoothstep(0., .08, f * 1.25 - rnd(id + 3.) * .8) * smoothstep(1., .9, f);
    vec2 q = vec2((fract(a) - .5) * 6.2832 * r / 100., r - .74); float seat = ink(box(q, vec2(.0135, .062 + .02 * vote), .012));
    float made = smoothstep(.66, .74, f) * smoothstep(1., .9, f), d = box(p, vec2(.27), .075), fill = ink(d) * ink(p.y + .27 - .54 * min(1., f / .7));
    float ring = edge(r - .42 - .2 * smoothstep(.68, 1., f), .004) * made;
    return vec2(seat * (.26 + .74 * vote) + edge(d, .007) * .9 + fill * (.22 + .6 * made) + ring * .7, fill * made * .6 + seat * vote * .25); }`,
  // seal: 300 blocks fill a grid around the payment, then lock together
  `vec2 show(vec2 p) { float f = fract(uT / 7.), go = min(1., f / .62), seal = smoothstep(.62, .7, f) * smoothstep(1., .95, f); vec2 g = p / vec2(.084, .112) + vec2(10., 7.5), id = floor(g);
    float in_ = step(0., id.x) * step(id.x, 19.) * step(0., id.y) * step(id.y, 14.), n = (14. - id.y) * 20. + id.x, on = step(n + .5, go * 300.) * smoothstep(1., .95, f), fresh = exp(-max(0., go * 300. - n) * .09) * on * (1. - seal);
    float cell = ink(box((fract(g) - .5) * vec2(.084, .112), vec2(.033, .047) + .012 * seal, .012)) * in_, d = box(p, vec2(.36), .1), wave = exp(-pow((d - (f - .62) * 3.4) * 5., 2.)) * step(.62, f);
    return vec2(cell * (.1 + on * .34 + fresh * .6 + wave * .8) + edge(d - .05, .007) * seal * .9, cell * (fresh * .5 + wave * .5)); }`,
];

/** "One network, three layers": three glass plates, and one payment dropping through them. */
export class Stack {
  group = new THREE.Group();
  private plates: { mesh: THREE.Mesh; u: { uT: { value: number }; uOn: { value: number }; uBorn: { value: number }; uHit: { value: number }; uMap: { value: THREE.Texture } } }[] = [];
  private pay: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private step = 0;
  private floor = 0;
  private born = 0;

  constructor(private still: boolean) {
    const body = slab(2, 2, 0.24, THICK, 0.028), map = distances();
    SHOWS.forEach((show, i) => {
      const u = { uT: { value: 0 }, uOn: { value: 0 }, uBorn: { value: 0 }, uHit: { value: 9 }, uMap: { value: map } };
      const mesh = new THREE.Mesh(body, new THREE.ShaderMaterial({
        uniforms: u, transparent: true, depthWrite: false,
        vertexShader: VERTEX,
        fragmentShader: `${HEAD}\n${show}
          void main() {
            vec2 p = vP.xy; vec3 n = normalize(vN), v = normalize(vV); float top = smoothstep(.9, .99, n.z), d = box(p, vec2(1.), .24);
            vec3 c = tone(clamp(${(0.2 + i * 0.27).toFixed(2)} + (p.x - p.y) * .17, 0., 1.));
            float fold = p.x * .75 - p.y * .65 + .22 * sin(p.y * 2.1 + uT * .22) + .12 * sin(p.x * 3.3 - uT * .17), silk = pow(.5 + .5 * sin(fold * 3.6 - uT * .16 + ${i}.), 2.);
            vec2 s = show(p); float pool = exp(-dot(p, p) * 3.2), wave = exp(-pow((length(p) - uHit * 1.5) * 7., 2.)) * exp(-uHit * 2.2);
            vec3 face = c * (.16 + .5 * silk + .42 * pool * uOn) + (c * 1.5 + vec3(.03, .08, .06)) * s.x * (.35 + .75 * uOn) + vec3(.75, 1., .9) * s.y * (.25 + .75 * uOn);
            face += (c * 1.8 + vec3(.1, .2, .16)) * wave * uOn; // the payment lands
            face += (c * 1.4 + .12) * smoothstep(-.05, 0., d) * .5; // light gathers at the glass's edge
            vec3 l = normalize(vec3(-.35, .55, .75)), l2 = normalize(vec3(.8, -.5, .35));
            float spec = pow(max(0., dot(n, normalize(l + v))), 26.), spec2 = pow(max(0., dot(n, normalize(l2 + v))), 18.), deep = clamp(-vP.z / ${THICK.toFixed(2)}, 0., 1.);
            vec3 side = c * (.2 + .55 * max(0., dot(n, l2)) + .9 * pow(deep, 3.)) ;
            vec3 col = mix(side, face, top) + vec3(.85, 1., .95) * (spec * (1. - top) * .85 + spec2 * (1. - top) * .35);
            col *= mix(.4, 1.12, uOn); col = col / (1. + col * .25);
            float a = mix(mix(.62, .9, uOn), mix(.4, .86, uOn), top); a = max(a, min(1., s.x * .7)) * uBorn;
            gl_FragColor = vec4(col, a);
            #include <colorspace_fragment>
          }`,
      }));
      mesh.renderOrder = 10 - i * 2; // far plates first
      this.group.add(mesh); this.plates.push({ mesh, u });
    });

    // the payment: the Nirachain tile in solid glass
    this.pay = new THREE.Mesh(slab(0.5, 0.5, 0.13, 0.15, 0.024), new THREE.ShaderMaterial({
      uniforms: this.plates[0].u, transparent: true, vertexShader: VERTEX,
      fragmentShader: `${HEAD}
        void main() {
          vec2 p = vP.xy; vec3 n = normalize(vN), v = normalize(vV); float top = smoothstep(.9, .99, n.z), d = box(p, vec2(.25), .13);
          vec3 c = tone(clamp(.5 + (p.x - p.y) * .95, 0., 1.)); float m = texture2D(uMap, p / .275 / ${(SPAN * 2).toFixed(2)} + .5).r * .275;
          float sweep = exp(-pow((p.x * .8 + p.y * .6 - .9 * sin(uT * .7)) * 7., 2.));
          vec3 face = c * (1.05 + .5 * sweep) + vec3(.05, .1, .08) + (c + .2) * smoothstep(-.035, 0., d) * .6; face = mix(face, vec3(.92, 1., .97), ink(m));
          vec3 l = normalize(vec3(-.35, .55, .75)); float spec = pow(max(0., dot(n, normalize(l + v))), 22.);
          vec3 col = mix(c * (.55 + .5 * clamp(-vP.z / .15, 0., 1.)), face, top) + vec3(.9, 1., .96) * spec * (1. - top);
          gl_FragColor = vec4(col / (1. + col * .12), uBorn);
          #include <colorspace_fragment>
        }`,
    }));
    this.group.add(this.pay);
  }

  update(slot: DOMRect, h: number, progress: number, tilt: THREE.Vector2, t: number, dt: number) {
    const step = Math.min(2, Math.floor(progress * 3)), size = Math.min(slot.width / 2.95, slot.height / 3.5), near = slot.top < h * 0.75;
    this.born = this.still ? 1 : damp(this.born, near ? 1 : 0, 2.2, dt);
    this.group.scale.setScalar(size);
    this.group.rotation.set(-0.98 + tilt.y * 0.07, 0, 0.68 + tilt.x * 0.1 + (1 - this.born) * 0.5);
    // the stack opens like a drawer above the plate being read
    const gaps = [step === 1 ? 1.32 : 0.72, step === 2 ? 1.32 : 0.72], want = [gaps[0], 0, -gaps[1]], mid = (want[0] + want[2]) / 2 - 0.05;
    this.plates.forEach(({ mesh, u }, i) => {
      mesh.position.z = damp(mesh.position.z, (want[i] - mid) * (0.35 + 0.65 * this.born), this.still ? 60 : 5, dt);
      u.uOn.value = damp(u.uOn.value, i === step ? 1 : 0, this.still ? 60 : 5, dt);
      u.uT.value = this.still ? 5.3 : t; u.uBorn.value = this.born;
    });
    if (step !== this.step) { this.step = step; this.plates[step].u.uHit.value = -0.32; } // it needs a moment to arrive
    this.plates.forEach(({ u }) => (u.uHit.value += this.still ? 9 : dt));
    const last = step === 2, z = this.pay.position.z;
    this.floor = damp(this.floor, this.plates[step].mesh.position.z + (last ? 0.17 : 0.3), this.still ? 60 : 4.5, dt);
    this.pay.position.z = this.floor + (last || this.still ? 0 : Math.sin(t * 1.5) * 0.035) + (1 - this.born) * 1.2;
    this.pay.scale.setScalar(damp(this.pay.scale.x, last ? 1.4 : 0.86, this.still ? 60 : 4.5, dt));
    const under = this.plates.filter(({ mesh }) => mesh.position.z > z).length; // how many plates are above it
    this.pay.renderOrder = 11 - under * 2;
  }
}
