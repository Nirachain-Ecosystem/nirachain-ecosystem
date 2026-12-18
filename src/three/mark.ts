import * as THREE from "three";

// The Nirachain mark, traced from the 512px logo and centred on 0,0. One unit is half the logo's tile.
const P = (pts: number[][]) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2((x - 256) / 176, (256 - y) / 176)));
export const PIECES = [
  P([[324, 145], [387, 145], [387, 245], [324, 206]]), // apps
  P([[125, 178], [179, 144], [194, 144], [386, 268], [386, 318], [361, 333], [184, 217], [184, 365], [125, 365]]), // committee
  P([[207, 254], [211, 254], [339, 341], [339, 346], [298, 368], [285, 368], [207, 318]]), // finality
];

/** The logo's colours as light, for shaders: 0 is blue, 1 is mint. */
export const TONE = `
  vec3 tone(float k) {
    vec3 blue = vec3(.01, .08, .58), teal = vec3(.002, .35, .46), green = vec3(.002, .67, .27), mint = vec3(.13, .96, .5);
    return k < .4 ? mix(blue, teal, k / .4) : k < .78 ? mix(teal, green, (k - .4) / .38) : mix(green, mint, (k - .78) / .22);
  }`;

export const SPAN = 1.1; // the distance map covers -SPAN..SPAN
const GRID = 512;
let baked: THREE.DataTexture | undefined;
/** Distance to the mark's outline, negative inside it, baked once into a small texture. */
export function distances() {
  if (baked) return baked;
  const d = new Uint16Array(GRID * GRID), shapes = PIECES.map((p) => p.getPoints());
  for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) {
    const x = ((i + 0.5) / GRID * 2 - 1) * SPAN, y = ((j + 0.5) / GRID * 2 - 1) * SPAN;
    let best = 9;
    for (const o of shapes) {
      let near = 81, inside = false; // squared, until the end
      for (let a = 0, b = o.length - 1; a < o.length; b = a++) {
        const ex = o[b].x - o[a].x, ey = o[b].y - o[a].y, wx = x - o[a].x, wy = y - o[a].y, t = Math.min(1, Math.max(0, (wx * ex + wy * ey) / (ex * ex + ey * ey || 1)));
        const qx = wx - ex * t, qy = wy - ey * t; near = Math.min(near, qx * qx + qy * qy);
        if (o[a].y > y !== o[b].y > y && x < (ex * (y - o[a].y)) / ey + o[a].x) inside = !inside;
      }
      near = Math.sqrt(near); best = Math.min(best, inside ? -near : near);
    }
    d[j * GRID + i] = THREE.DataUtils.toHalfFloat(best);
  }
  const t = new THREE.DataTexture(d, GRID, GRID, THREE.RedFormat, THREE.HalfFloatType);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return (baked = t);
}

/** A small photo studio: soft strips of white, green and blue for the metal to reflect. */
export function studio(r: THREE.WebGLRenderer, overhead = 0) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x050807);
  const strip = (color: string, power: number, w: number, h: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  strip("#ffffff", 9, 7, 1.6, -1, 6, 3);
  strip("#ffffff", 4, 1, 7, -6, 1, 3);
  strip("#eafff5", 2.4, 5, 5, 2, 1, 9);
  strip("#08dc88", 9, 1.4, 8, 7, 0, 0);
  strip("#1e7be0", 7, 6, 1.2, -3, -6, 1);
  if (overhead) { strip("#e9fff4", overhead, 9, 7, -2.5, 7, -2.5); strip("#9fe9d0", overhead * 1.8, 7, 3, 4, 2, -7); } // for things lying flat
  const pm = new THREE.PMREMGenerator(r);
  const t = pm.fromScene(s, 0.03).texture;
  pm.dispose();
  return t;
}
