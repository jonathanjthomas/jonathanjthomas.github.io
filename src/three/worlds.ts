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
// Publications — loose manuscript pages turning in a slow whirl
// ───────────────────────────────────────────────────────────────────────────
export function createPapers(): World {
  const group = new THREE.Group();
  const r = rng(21);
  const sheetGeo = new THREE.PlaneGeometry(1, 1.414);
  const sheetMat = fill(0xfcfaf5, 0x1b2236, { side: THREE.DoubleSide, hatch: 0.35 });
  const border = new THREE.EdgesGeometry(sheetGeo);

  // a few different "typeset" pages
  const layouts = [0, 1, 2].map((v) => {
    const pts: number[] = [];
    const rr = rng(40 + v);
    pts.push(-0.3, 0.56, 0.002, 0.3, 0.56, 0.002, -0.2, 0.5, 0.002, 0.2, 0.5, 0.002);
    for (let col = 0; col < 2; col++)
      for (let i = 0; i < 12; i++) {
        if (v === 1 && col === 1 && i > 1 && i < 6) continue;
        const x0 = col === 0 ? -0.4 : 0.04;
        const y = 0.38 - i * 0.075;
        pts.push(x0, y, 0.002, x0 + 0.26 + rr() * 0.1, y, 0.002);
      }
    if (v === 1) pts.push(0.04, 0.24, 0.002, 0.4, 0.24, 0.002, 0.4, 0.24, 0.002, 0.4, -0.04, 0.002, 0.4, -0.04, 0.002, 0.04, -0.04, 0.002, 0.04, -0.04, 0.002, 0.04, 0.24, 0.002, 0.04, -0.04, 0.002, 0.16, 0.1, 0.002, 0.16, 0.1, 0.002, 0.26, 0.02, 0.002, 0.26, 0.02, 0.002, 0.4, 0.2, 0.002);
    return segs(pts);
  });
  const textMat = lineMat({ amp: 0.006, opacity: 0.7 });
  const borderMat = lineMat({ amp: 0.012 });

  const sheets = Array.from({ length: 22 }, (_, i) => {
    const s = new THREE.Group();
    s.add(new THREE.Mesh(sheetGeo, sheetMat));
    s.add(new THREE.LineSegments(border, borderMat));
    s.add(new THREE.LineSegments(layouts[i % 3], textMat));
    const side = i % 2 ? 1 : -1;
    const rad = 5.2 + r() * 4.5;
    const data = {
      a: side > 0 ? -0.9 + r() * 1.8 : Math.PI - 0.9 + r() * 1.8,
      rad,
      y: (r() - 0.5) * 9,
      z: (r() - 0.5) * 5,
      rx: r() * 6.28,
      ry: r() * 6.28,
      sp: 0.15 + r() * 0.3 };
    s.scale.setScalar(1.1 + r() * 0.9);
    group.add(s);
    return { s, ...data };
  });

  return {
    group,
    update(t, _dt, u) {
      for (const p of sheets) {
        const a = p.a + Math.sin(t * 0.12 + p.rx) * 0.12;
        p.s.position.set(Math.cos(a) * p.rad, p.y + Math.sin(t * p.sp + p.ry) * 0.5 + (u - 0.5) * 5, p.z + Math.sin(a) * 2);
        p.s.rotation.set(p.rx * 0.2 + Math.sin(t * p.sp) * 0.3 - 0.3, p.ry + t * p.sp * 0.4, Math.sin(t * p.sp * 0.7 + p.rx) * 0.3);
      }
    } };
}
