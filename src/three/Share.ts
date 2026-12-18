import * as THREE from "three";
import { bus } from "./bus";
import { TONE } from "./mark";

const ROOM = 50; // space around the ring for its glow, in pixels

/** The year's rewards as a ring of glass, cut into one slice for each validator; yours is the lit one at the top. */
export class Share {
  group = new THREE.Group();
  private u = { uBox: { value: new THREE.Vector2() }, uRing: { value: new THREE.Vector4() }, uT: { value: 0 }, uTilt: { value: new THREE.Vector2() } };

  constructor(private still: boolean) {
    this.group.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false,
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: `varying vec2 vUv; uniform vec2 uBox, uTilt; uniform vec4 uRing; uniform float uT; ${TONE}
        // uRing: middle radius, width, number of slices, gap between them (all in pixels but the count)
        float ring(vec2 p) {
          float r = length(p), st = 6.2832 / uRing.z, a = atan(p.x, p.y) / st, local = (a - floor(a + .5)) * st * r, w = uRing.y * .5, dr = abs(r - uRing.x) - w;
          if (uRing.w < .05) return dr;
          float h = st * r * .5 - uRing.w * .5, rad = min(min(6., w), max(h, .3)); vec2 q = vec2(abs(local) - h, dr) + rad; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - rad;
        }
        void main() {
          vec2 p = (vUv - .5) * uBox; float d = ring(p), e = 1.; vec2 slope = vec2(ring(p + vec2(e, 0.)) - ring(p - vec2(e, 0.)), ring(p + vec2(0., e)) - ring(p - vec2(0., e))) / (2. * e);
          float rim = min(16., uRing.y * .3), k = clamp(1. + d / rim, 0., 1.), bend = k * k, glass = smoothstep(.7, -.7, d);
          float r = length(p), th = atan(p.x, p.y), st = 6.2832 / uRing.z, a = th / st, mine = 1. - step(.5, abs(a)); // your slice: the one at the top
          vec2 m = (p - slope * bend * rim * 1.6) / uRing.y;
          vec3 c = tone(mix(.06, .92, smoothstep(0., 1., abs(th) / 3.1416)));
          float fold = m.x * .5 - m.y * .45 + .3 * sin(m.x * .9 + uT * .12) + .12 * sin(m.y * 2.4 - uT * .1), silk = .5 + .5 * sin(fold * 2.6 - uT * .1);
          vec3 n = normalize(vec3(slope * bend * 2.2, 1.)), l1 = normalize(vec3(-.35 + uTilt.x * .6, .85 - uTilt.y * .4, .5)), l2 = normalize(vec3(.6, -.7, .45));
          float hi = pow(max(0., dot(n, l1)), 22.), lo = pow(max(0., dot(n, l2)), 26.), facing = max(0., dot(slope, normalize(l1.xy))), away = max(0., dot(slope, normalize(l2.xy))), line = smoothstep(-1.8, -.5, d);
          vec3 g = c * (.42 + .56 * silk * silk); g *= 1. - .5 * bend * (1. - facing);
          g += vec3(.8, 1., .93) * bend * (hi * .8 + lo * .3) + c * bend * away * 1.1 + vec3(.88, 1., .96) * line * (.08 + .6 * facing * facing + .25 * away * away);
          float arc = st * r, seam = uRing.w < .05 ? (1. - smoothstep(0., .9, arc * .5 - abs((a - floor(a + .5)) * arc))) * step(1.6, arc) : 0.; // where slices meet once the gaps close
          g *= 1. - seam * .55;
          g = mix(g, vec3(.93, 1., .96) * (.75 + .25 * silk) + vec3(.8, 1., .9) * bend * hi, mine);
          float glow = exp(-max(d, 0.) / 22.) * .22 + mine * exp(-max(d, 0.) / 10.) * .5;
          float edge = smoothstep(0., 20., min(uBox.x * .5 - abs(p.x), uBox.y * .5 - abs(p.y)));
          // and a mark beside your slice, for when it is too thin to see
          float tick = smoothstep(1.4, .4, abs(p.x)) * step(uRing.x - uRing.y * .5 - 6., p.y) * step(p.y, uRing.x + uRing.y * .5 + 12.) * step(0., p.y);
          vec3 col = mix(mix(c, vec3(.9, 1., .95), mine) * .9, g, glass); float alpha = max(glass, glow * (1. - glass));
          col = mix(col, vec3(.95, 1., .97), tick); alpha = max(alpha, tick);
          gl_FragColor = vec4(col, alpha * edge);
          #include <colorspace_fragment>
        }`,
    })));
  }

  update(slot: DOMRect, tilt: THREE.Vector2, t: number) {
    const s = Math.min(slot.width, slot.height), rm = s * 0.41, n = bus.share, arc = (Math.PI * 2 * rm) / n;
    this.group.scale.set(slot.width + ROOM * 2, slot.height + ROOM * 2, 1);
    this.u.uBox.value.set(slot.width + ROOM * 2, slot.height + ROOM * 2);
    this.u.uRing.value.set(rm, s * 0.13, n, Math.min(6, Math.max(0, (arc - 3) * 0.35))); // gaps close before they get thinner than a pixel
    this.u.uT.value = this.still ? 0 : t; this.u.uTilt.value.copy(tilt);
  }
}
