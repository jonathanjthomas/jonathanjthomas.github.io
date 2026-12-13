/**
 * Shared washes and helpers for the set pieces, and the research papers.
 */
import * as THREE from "three";
import { fill, lineMat, rng, segs } from "./style";

export type World = {
  group: THREE.Group;
  update: (t: number, dt: number, u: number) => void;
  /** optional: told when the layout flips between side-by-side and portrait */
  setLayout?: (mobile: boolean) => void;
};

// washes: [light theme, dark theme]
export const PAPER: [number, number] = [0xfcfaf5, 0x1b2236];
export const SAND: [number, number] = [0xe3ddd0, 0x252d44];
export const WASH_BLUE: [number, number] = [0xc4d3e0, 0x2b4361];
export const WASH_RED: [number, number] = [0xd9a18f, 0x5e3328];
export const WASH_GREEN: [number, number] = [0xa9bb8c, 0x33503f];
export const ACCENT: [number, number] = [0xa33a22, 0xe2876a];

export const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0);

export function circle(rad: number, n: number) {
  const pts: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2;
    pts.push(Math.cos(a) * rad, 0, Math.sin(a) * rad, Math.cos(b) * rad, 0, Math.sin(b) * rad);
  }
  return pts;
}

// ───────────────────────────────────────────────────────────────────────────
// Research — loose manuscript pages drifting down past the journal
// ───────────────────────────────────────────────────────────────────────────
const SHEET_W = 1;
const SHEET_H = 1.414;

/** A page with a soft curl across its width: z = c·x². */
function curledSheet(c: number) {
  const g = new THREE.PlaneGeometry(SHEET_W, SHEET_H, 10, 1);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setZ(i, c * p.getX(i) * p.getX(i));
  g.computeVertexNormals();
  return g;
}

/** Outline and typeset lines that follow the same curl. */
function sheetPrint(c: number, variant: number) {
  const rr = rng(40 + variant);
  const z = (x: number) => c * x * x + 0.004;
  const pts: number[] = [];
  // a straight run, split so it follows the curl
  const run = (x0: number, x1: number, y: number) => {
    const n = Math.max(1, Math.ceil((x1 - x0) / 0.12));
    for (let i = 0; i < n; i++) {
      const a = x0 + ((x1 - x0) * i) / n, b = x0 + ((x1 - x0) * (i + 1)) / n;
      pts.push(a, y, z(a), b, y, z(b));
    }
  };
  const hw = SHEET_W / 2, hh = SHEET_H / 2;
  run(-hw, hw, hh);
  run(-hw, hw, -hh);
  pts.push(-hw, -hh, z(-hw), -hw, hh, z(-hw), hw, -hh, z(hw), hw, hh, z(hw));
  // running head, title, rule
  run(-0.4, 0.4, 0.62);
  run(-0.3, 0.3, 0.53);
  run(-0.2, 0.2, 0.47);
  run(-0.4, 0.4, 0.42);
  for (let col = 0; col < 2; col++)
    for (let i = 0; i < 11; i++) {
      const fig = variant === 1 && col === 1 && i > 0 && i < 5;
      if (fig) continue;
      const x0 = col === 0 ? -0.4 : 0.04;
      run(x0, x0 + 0.3 + (i % 5 === 4 ? -0.14 : rr() * 0.06), 0.33 - i * 0.075);
    }
  if (variant === 1) {
    // a small figure: a framed line chart
    run(0.04, 0.4, 0.27);
    run(0.04, 0.4, 0.0);
    pts.push(0.04, 0.0, z(0.04), 0.04, 0.27, z(0.04), 0.4, 0.0, z(0.4), 0.4, 0.27, z(0.4));
    pts.push(0.08, 0.04, z(0.08), 0.18, 0.14, z(0.18), 0.18, 0.14, z(0.18), 0.27, 0.1, z(0.27), 0.27, 0.1, z(0.27), 0.37, 0.22, z(0.37));
  }
  return segs(pts);
}

export function createPapers(): World {
  const group = new THREE.Group();
  const r = rng(21);
  const sheetMat = fill(0xfcfaf5, 0x1b2236, { side: THREE.DoubleSide, hatch: 0.3 });
  const printMat = lineMat({ amp: 0.002, opacity: 0.7 });

  const curls = [0.18, 0.32, 0.45];
  const geos = curls.map(curledSheet);
  const prints = curls.map((c, i) => sheetPrint(c, i % 3));

  const FALL = 13; // height of the loop a sheet falls through before it comes round again
  let lane = 1;
  const sheets = Array.from({ length: 20 }, (_, i) => {
    const s = new THREE.Group();
    const v = i % 3;
    s.add(new THREE.Mesh(geos[v], sheetMat));
    s.add(new THREE.LineSegments(prints[v], printMat));
    const side = i % 2 ? 1 : -1;
    const data = {
      side,
      x: 5.9 + r() * 2.1,
      y0: r() * FALL,
      z: -2.5 + r() * 3.5,
      speed: 0.32 + r() * 0.22,
      sway: 0.5 + r() * 0.6,
      f: 0.35 + r() * 0.3,
      ph: r() * 6.28,
      spin: (r() - 0.5) * 0.5,
    };
    s.scale.setScalar(0.9 + r() * 0.5);
    group.add(s);
    return { s, ...data };
  });

  return {
    group,
    setLayout(mobile) {
      // portrait: the journal fills the width, so pages drift through the thin margins and behind
      lane = mobile ? 0.55 : 1;
    },
    update(t, _dt, u) {
      for (const p of sheets) {
        // falling-leaf motion: drift down, sway side to side, rock as it swings
        const y = FALL / 2 - ((p.y0 + t * p.speed) % FALL) + (u - 0.5) * 6;
        const sw = Math.sin(t * p.f + p.ph);
        p.s.position.set(p.side * p.x * lane + sw * p.sway, y, p.z + Math.cos(t * p.f + p.ph) * 0.6);
        p.s.rotation.set(-0.5 + Math.cos(t * p.f * 2 + p.ph) * 0.25, p.ph + t * p.spin, sw * 0.45);
      }
    },
  };
}
