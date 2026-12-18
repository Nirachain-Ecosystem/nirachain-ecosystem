import * as THREE from "three";
import { TONE } from "./mark";

const ROOM = 70; // space around the bar for its glow, in pixels
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));

/**
 * A solid bar of glass with silk inside. Scrolling into view acts on it: "cut" splits it at `at` (the supply, 30%;
 * a bond's 1%, kept wide enough to see), "dark" puts its light out, "empty" drains it to bare glass.
 */
export class Bar {
  group = new THREE.Group();
  private open = 0;
  private u = { uBox: { value: new THREE.Vector2() }, uBar: { value: new THREE.Vector3() }, uOpen: { value: 0 }, uT: { value: 0 }, uTilt: { value: new THREE.Vector2() }, uCut: { value: 0.3 }, uDark: { value: 0 }, uEmpty: { value: 0 } };

  constructor(private still: boolean, private act: "cut" | "dark" | "empty" = "cut", private at = 0.3) {
    this.group.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false,
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: `varying vec2 vUv; uniform vec2 uBox, uTilt; uniform vec3 uBar; uniform float uOpen, uT, uCut, uDark, uEmpty; ${TONE}
        // one piece: round at the bar's own ends (o), tighter where it was cut (i)
        float piece(vec2 p, float from, float to, float o, float i, float right) {
          vec2 c = vec2((from + to) * .5, 0.), b = vec2((to - from) * .5, uBar.y * .5); p -= c; float r = min((p.x > 0.) == (right > .5) ? o : i, min(b.x, b.y));
          vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
        }
        float bar(vec2 p) {
          float w = uBar.x, g = uBar.z, cut = -w * .5 + (w - g) * uCut, s = g * .5 * (1. - uOpen), o = min(32., uBar.y * .24), i = o * .42;
          return min(piece(p, -w * .5 + s, cut + s, o, i, 0.), piece(p, cut + g - s, w * .5 - s, o, i, 1.));
        }
        void main() {
          vec2 p = (vUv - .5) * uBox; float d = bar(p), e = 1.; vec2 slope = vec2(bar(p + vec2(e, 0.)) - bar(p - vec2(e, 0.)), bar(p + vec2(0., e)) - bar(p - vec2(0., e))) / (2. * e);
          float rim = min(22., uBar.y * .16), r = clamp(1. + d / rim, 0., 1.), bend = r * r, glass = smoothstep(.7, -.7, d);
          vec2 m = (p - slope * bend * rim * 1.6) / uBar.y; float along = clamp((p.x - slope.x * bend * rim) / uBar.x + .5, 0., 1.);
          vec3 c = tone(mix(.9, .06, smoothstep(0., 1., along))) * mix(1., .07, uDark);
          float fold = m.x * .55 - m.y * .5 + .3 * sin(m.x * .9 + uT * .12) + .12 * sin(m.y * 2.4 - uT * .1), silk = .5 + .5 * sin(fold * 2.6 - uT * .1); // a few wide, slow folds
          vec3 n = normalize(vec3(slope * bend * 2.2, 1.)), l1 = normalize(vec3(-.35 + uTilt.x * .6, .85 - uTilt.y * .4, .5)), l2 = normalize(vec3(.6, -.7, .45));
          float hi = pow(max(0., dot(n, l1)), 22.), lo = pow(max(0., dot(n, l2)), 26.), facing = max(0., dot(slope, normalize(l1.xy))), away = max(0., dot(slope, normalize(l2.xy))), line = smoothstep(-1.8, -.5, d);
          vec3 g = c * (.42 + .56 * silk * silk + .2 * p.y / uBar.y); g *= 1. - .5 * bend * (1. - facing);
          g += vec3(.8, 1., .93) * bend * (hi * .8 + lo * .3) + c * bend * away * 1.1 + vec3(.88, 1., .96) * line * (.08 + .6 * facing * facing + .25 * away * away);
          float glow = exp(-max(d, 0.) / 26.) * .2 * smoothstep(.2, -.5, p.y / uBar.y); // colour it throws on what is below
          glass *= mix(1., line * .55 + .03, uEmpty); glow *= 1. - max(uEmpty, uDark);
          float edge = smoothstep(0., 24., min(uBox.x * .5 - abs(p.x), uBox.y * .5 - abs(p.y))); // no seam where the plane ends
          gl_FragColor = vec4(mix(c, g, glass), max(glass, glow * (1. - glass)) * edge);
          #include <colorspace_fragment>
        }`,
    })));
  }

  update(slot: DOMRect, h: number, tilt: THREE.Vector2, t: number, dt: number) {
    const gap = Math.min(40, Math.max(12, slot.width * 0.03)), start = this.at > 0.9 ? 0.9 : 0.72, k = Math.min(1, Math.max(0, (h * start - slot.top) / (h * 0.3))); // a bond acts as soon as it is in view
    this.open = this.still ? 1 : damp(this.open, k * k * (3 - 2 * k), 6, dt);
    this.group.scale.set(slot.width + ROOM * 2, slot.height + ROOM * 2, 1);
    this.u.uBox.value.set(slot.width + ROOM * 2, slot.height + ROOM * 2); this.u.uBar.value.set(slot.width, slot.height, gap);
    const o = this.act === "cut" ? this.open : 0;
    this.u.uOpen.value = o; this.u.uDark.value = this.act === "dark" ? this.open : 0; this.u.uEmpty.value = this.act === "empty" ? this.open : 0;
    this.u.uCut.value = this.act === "cut" ? Math.min(this.at, 1 - 14 / (slot.width - gap)) : 1; this.u.uBar.value.z = this.act === "cut" ? gap : 0;
    this.u.uT.value = t; this.u.uTilt.value.copy(tilt);
  }
}
