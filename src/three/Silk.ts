import * as THREE from "three";
import { distances, SPAN, TONE } from "./mark";

const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));

/** The hero: silk in the logo's colours, with the mark resting on it in clear glass that bends what is behind it. */
export class Silk {
  group = new THREE.Group();
  private u = {
    uMap: { value: distances() }, uBox: { value: new THREE.Vector2() }, uMark: { value: new THREE.Vector3() }, uT: { value: 0 }, uBorn: { value: 0 }, uTall: { value: 0 },
    uHand: { value: new THREE.Vector3() }, uTilt: { value: new THREE.Vector2() },
  };
  private sheet: THREE.Mesh;
  private born = 0;
  private hand = new THREE.Vector2();

  constructor(private still: boolean) {
    this.sheet = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthTest: false, depthWrite: false,
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: `
        uniform sampler2D uMap; uniform vec2 uBox, uTilt; uniform vec3 uMark, uHand; uniform float uT, uBorn, uTall; varying vec2 vUv;

        float dist(vec2 p) { vec2 q = clamp(p, -${SPAN.toFixed(2)}, ${SPAN.toFixed(2)}); return texture2D(uMap, q / ${(SPAN * 2).toFixed(2)} + .5).r + length(p - q) - .014; }

        float cloth(vec2 p) { // height of the silk
          vec2 away = p - uHand.xy; p += away * exp(-dot(away, away) * 2.2) * uHand.z;
          p = mat2(.82, -.57, .57, .82) * p; p *= vec2(.62, 1.15); // folds run along the mark's diagonal
          float t = uT * .16;
          p.y += .55 * sin(p.x * 1.15 + t) + .22 * sin(p.x * 2.3 - t * 1.4 + p.y * .8);
          p.x += .35 * sin(p.y * 1.7 - t * .8);
          p.y += .13 * sin(p.x * 3.1 + p.y * 1.9 + t * 1.2);
          float f = p.y * 1.9 + .28 * sin(p.x * 1.3 + t), fold = 1. - abs(2. * fract(f * .5) - 1.); // long slopes meeting in soft creases
          return smoothstep(0., 1., fold) * .78 + .11 * sin(f * 5.2 + p.x * 1.6) + .11;
        }
        ${TONE}
        vec3 silk(vec2 p) {
          float e = .01, h = cloth(p); vec2 g = vec2(cloth(p + vec2(e, 0.)) - h, cloth(p + vec2(0., e)) - h) / e;
          vec3 n = normalize(vec3(-g * .5, 1.)), l = normalize(vec3(-.5 + uTilt.x * .5, .72 - uTilt.y * .4, .6));
          vec3 c = tone(clamp(.46 + (p.x - p.y) * .25 + (h - .5) * .3, 0., 1.));
          float d = max(0., dot(n, l)), s = pow(max(0., dot(n, normalize(l + vec3(0., 0., 1.)))), 48.);
          return c * (.03 + 1.35 * d * d) * mix(.22, 1.25, h) + (c * 1.6 + vec3(.1, .2, .17)) * s * .55 * h;
        }
        void main() {
          vec2 px = (vUv - .5) * uBox, p = (px - uMark.xy) / uMark.z;
          vec2 m = p / (1. + dot(p, uTilt) * .1); m *= 1. + (1. - uBorn) * .12; // the glass tips towards the pointer

          // where the silk lies: across the right of a wide screen, across the top of a tall one
          vec2 s = vUv; float wave = .05 * sin(s.y * 4. + uT * .13) + .03 * sin(s.x * 5. - uT * .1);
          float lie = uTall > .5 ? smoothstep(.52, .74, s.y + wave) : smoothstep(.3, .74, s.x + (s.y - .5) * -.16 + wave) ;
          lie *= smoothstep(0., .24, s.y) * smoothstep(0., 1., uBorn * 2.2 - (uTall > .5 ? 1. - s.y : 1. - s.x));

          float d = dist(m), e = .007, aa = fwidth(d) * .9;
          vec2 slope = vec2(dist(m + vec2(e, 0.)) - dist(m - vec2(e, 0.)), dist(m + vec2(0., e)) - dist(m - vec2(0., e))) / (2. * e);
          float glass = smoothstep(aa, -aa, d) * smoothstep(.25, .8, uBorn);

          float shade = 1. - .62 * smoothstep(.3, -.12, dist(m + vec2(-.05, .1))) * smoothstep(.2, .9, uBorn);
          vec3 col = silk(p) * shade; float alpha = lie;

          if (glass > .001) {
            float r = clamp(1. + d / .062, 0., 1.), bend = r * r; // 1 at the rim, 0 on the flat face
            vec2 off = -slope * bend * .75 - m * .12 + uTilt * vec2(.04, -.04) + vec2(.3, .22);
            vec3 in_ = vec3(silk(m + off * .95).r, silk(m + off).g, silk(m + off * 1.05).b), own = tone(clamp(.5 + (m.x - m.y) * .42, 0., 1.));
            vec3 n = normalize(vec3(slope * bend * 2.2, 1.)), l1 = normalize(vec3(-.5 + uTilt.x * .6, .8 - uTilt.y * .5, .5)), l2 = normalize(vec3(.7, -.6, .45));
            float hi = pow(max(0., dot(n, l1)), 22.), lo = pow(max(0., dot(n, l2)), 26.), line = smoothstep(-.011, -.002, d);
            float facing = max(0., dot(slope, normalize(l1.xy))), away = max(0., dot(slope, normalize(l2.xy)));
            float sweep = exp(-pow((m.x * .8 + m.y * .6 - 1.5 * sin(uT * .2)) * 2.2, 2.));
            vec3 g = in_ * 1.25 + own * (.3 + .22 * sweep + .12 * m.y); // the glass holds a little of the logo's own colour
            g *= 1. - .5 * bend * (1. - facing);
            g += vec3(.8, 1., .93) * bend * (hi * .9 + lo * .35) + own * bend * away * .9;
            g += vec3(.88, 1., .96) * line * (.1 + .95 * facing * facing + .4 * away * away);
            col = mix(col, g, glass); alpha = max(alpha, glass);
          }
          col = col / (1. + col * .28); // soft shoulder, so highlights stay creamy
          gl_FragColor = vec4(col, alpha);
          #include <colorspace_fragment>
          gl_FragColor.rgb += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 200.;
        }`,
    }));
    this.sheet.frustumCulled = false;
    this.group.add(this.sheet);
  }

  update(slot: DOMRect, section: DOMRect, w: number, h: number, pointer: THREE.Vector2, tilt: THREE.Vector2, t: number, dt: number) {
    this.born = this.still ? 1 : Math.min(1, this.born + dt / 2.4);
    const gone = Math.min(1, Math.max(0, -section.top / section.height)), size = Math.min(slot.width / 1.56, slot.height / 1.36);
    const cx = section.left + section.width / 2, cy = section.top + section.height / 2;
    this.group.position.set(cx - w / 2, h / 2 - cy, 0); this.group.scale.set(section.width, section.height, 1);
    this.u.uBox.value.set(section.width, section.height);
    const mx = slot.left + slot.width / 2 - cx, my = cy - (slot.top + slot.height / 2) - gone * section.height * 0.12;
    this.u.uMark.value.set(mx, my, size);
    this.u.uBorn.value = 1 - Math.pow(1 - this.born, 3); this.u.uTall.value = section.height > section.width ? 1 : 0;
    this.u.uT.value = this.still ? 8 : t + 8; this.u.uTilt.value.copy(tilt);
    // the hand that stirs the silk: follows the pointer, pushes harder the faster it moves
    const px = (((pointer.x + 1) / 2) * w - cx - mx) / size, py = (cy - ((pointer.y + 1) / 2) * h - my) / size, speed = Math.hypot(px - this.hand.x, py - this.hand.y);
    this.hand.set(damp(this.hand.x, px, 4, dt), damp(this.hand.y, py, 4, dt));
    this.u.uHand.value.set(this.hand.x, this.hand.y, this.still ? 0 : damp(this.u.uHand.value.z, Math.min(0.75, 0.22 + speed * 0.5), 3, dt));
  }
}
