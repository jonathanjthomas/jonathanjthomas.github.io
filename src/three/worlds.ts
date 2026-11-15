/**
 * The set pieces the camera visits: a model-powered marketplace city, the
 * Dubai campus, a whirl of papers, and the project universe.
 */
import * as THREE from "three";
import { edges, fill, flat, hull, lineMat, NEON, prop, rng, segs } from "./style";

export type World = {
  group: THREE.Group;
  update: (t: number, dt: number, u: number) => void;
};

// washes (light) and their night-time counterparts (dark)
const PAPER: [number, number] = [0xf6ecd6, 0x121e52];
const SAND: [number, number] = [0xe4d3ad, 0x17266a];
const WASH_BLUE: [number, number] = [0xb9cdd6, 0x1a3a8c];
const WASH_RED: [number, number] = [0xdf9f80, 0x3a1f7a];
const WASH_GREEN: [number, number] = [0xa9bb8c, 0x0f3d5c];
const ACCENT: [number, number] = [0xc2552d, 0xff4fd8];

const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0);

// ───────────────────────────────────────────────────────────────────────────
// Experience — a little marketplace city with a neural network thinking above it
// ───────────────────────────────────────────────────────────────────────────
export function createCareer(): World {
  const group = new THREE.Group();
  const spin = new THREE.Group();
  group.add(spin);
  const r = rng(7);

  const paper = fill(...PAPER);
  const sand = fill(...SAND);
  const blue = fill(...WASH_BLUE);
  const red = fill(...WASH_RED);
  const accent = fill(...ACCENT, { glow: 1.2 });

  const base = prop(new THREE.CylinderGeometry(3.3, 3.3, 0.2, 56).translate(0, -0.1, 0), sand, { dark: NEON.cyan });
  spin.add(base);
  const ring = edges(segs(circle(3.75, 72)), { raw: true, dark: NEON.pink, amp: 0.03 });
  ring.position.y = -0.2;
  spin.add(ring);

  // buildings: x, z, w, h, d, kind (0 tower, 1 house)
  const lots: Array<[number, number, number, number, number, number]> = [
    [-1.9, -0.6, 0.8, 1.9, 0.8, 0],
    [-0.9, -1.5, 0.7, 2.6, 0.7, 0],
    [0.9, -1.4, 0.9, 1.5, 0.8, 0],
    [1.9, -0.3, 0.7, 2.2, 0.7, 0],
    [-1.5, 1.2, 0.9, 0.6, 0.8, 1],
    [-0.2, 1.7, 0.8, 0.55, 0.8, 1],
    [1.3, 1.4, 0.95, 0.65, 0.85, 1],
    [2.3, 1.0, 0.6, 0.5, 0.6, 1],
  ];
  const tops: THREE.Vector3[] = [];
  lots.forEach(([x, z, w, h, d, kind], i) => {
    const mat = [paper, blue, sand, red][i % 4];
    const b = prop(box(w, h, d), mat, { dark: i % 2 ? NEON.cyan : NEON.violet });
    b.position.set(x, 0, z);
    spin.add(b);
    if (kind === 1) {
      const roof = prop(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 0.45, 4).rotateY(Math.PI / 4).translate(0, 0.225, 0), red, { dark: NEON.pink });
      roof.position.set(x, h, z);
      spin.add(roof);
      tops.push(new THREE.Vector3(x, h + 0.45, z));
    } else {
      // floor lines — pencil ticks by day, lit storeys by night
      const pts: number[] = [];
      for (let y = 0.35; y < h - 0.1; y += 0.32) {
        const hw = w / 2 + 0.004, hd = d / 2 + 0.004;
        pts.push(-hw, y, hd, hw, y, hd, hw, y, hd, hw, y, -hd, hw, y, -hd, -hw, y, -hd, -hw, y, -hd, -hw, y, hd);
      }
      const floors = new THREE.LineSegments(segs(pts), lineMat({ dark: NEON.amber, boost: 1.2, amp: 0.012, opacity: 0.7 }));
      floors.position.set(x, 0, z);
      spin.add(floors);
      tops.push(new THREE.Vector3(x, h, z));
    }
  });

  // the tall one
  const spire = new THREE.Group();
  [[0.5, 1.5], [0.36, 1.3], [0.22, 1.1]].forEach(([rad, h], i) => {
    const tier = prop(new THREE.CylinderGeometry(rad * 0.82, rad, h, 6).translate(0, h / 2, 0), i === 1 ? blue : paper, { dark: NEON.cyan });
    tier.position.y = [0, 1.5, 2.8][i];
    spire.add(tier);
  });
  const needle = prop(new THREE.ConeGeometry(0.07, 0.9, 5).translate(0, 0.45, 0), accent, { dark: NEON.pink });
  needle.position.y = 3.9;
  spire.add(needle);
  spire.position.set(0.1, 0, -0.1);
  spin.add(spire);

  // a map pin (homes) and a price tag (classifieds)
  const pin = new THREE.Group();
  pin.add(hull(new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 16), accent), 0.03));
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 16).rotateX(Math.PI).translate(0, -0.27, 0), accent);
  pin.add(hull(tip, 0.03));
  pin.position.set(-1.5, 1.75, 1.2);
  spin.add(pin);

  const tagShape = new THREE.Shape();
  tagShape.moveTo(-0.3, -0.18);
  tagShape.lineTo(0.16, -0.18);
  tagShape.lineTo(0.34, 0);
  tagShape.lineTo(0.16, 0.18);
  tagShape.lineTo(-0.3, 0.18);
  tagShape.closePath();
  const tag = prop(new THREE.ExtrudeGeometry(tagShape, { depth: 0.07, bevelEnabled: false }), accent, { dark: NEON.lime });
  tag.position.set(1.35, 1.7, 1.4);
  spin.add(tag);

  // neural network
  const net = new THREE.Group();
  net.position.y = 5.5;
  spin.add(net);
  const layers = [4, 6, 6, 3];
  const nodes: THREE.Vector3[][] = layers.map((n, li) =>
    Array.from({ length: n }, (_, i) => new THREE.Vector3((li - 1.5) * 1.25, (i - (n - 1) / 2) * 0.52, Math.sin(i * 2.1 + li) * 0.35)),
  );
  const nodeMat = fill(0xf6ecd6, 0x0f1a48, { glow: 1.6 });
  const nodeGeo = new THREE.SphereGeometry(0.13, 16, 12);
  nodes.flat().forEach((p) => {
    const m = hull(new THREE.Mesh(nodeGeo, nodeMat), 0.028);
    m.position.copy(p);
    net.add(m);
  });
  const links: Array<[THREE.Vector3, THREE.Vector3]> = [];
  const linkPts: number[] = [];
  for (let l = 0; l < nodes.length - 1; l++)
    for (const a of nodes[l])
      for (const b of nodes[l + 1]) {
        if (r() < 0.3) continue;
        links.push([a, b]);
        linkPts.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
  net.add(new THREE.LineSegments(segs(linkPts), lineMat({ dark: NEON.cyan, boost: 0.55, amp: 0.012, opacity: 0.45 })));

  const pulseMat = flat(0xc2552d, NEON.pink, 2.4);
  const pulseGeo = new THREE.SphereGeometry(0.055, 10, 8);
  const pulses = Array.from({ length: 16 }, () => {
    const m = new THREE.Mesh(pulseGeo, pulseMat);
    net.add(m);
    return { m, link: Math.floor(r() * links.length), k: r(), speed: 0.5 + r() * 0.8 };
  });

  // the model reading the city: threads from the output layer down to rooftops
  const beamPts: number[] = [];
  tops.forEach((p, i) => {
    const o = nodes[1 + (i % 2)][i % 6];
    beamPts.push(o.x, o.y + 5.5, o.z, p.x, p.y, p.z);
  });
  spin.add(new THREE.LineSegments(segs(beamPts), lineMat({ dark: NEON.lime, boost: 0.5, amp: 0.03, opacity: 0.35 })));

  return {
    group,
    update(t, dt, u) {
      spin.rotation.y = t * 0.1 + u * 1.2 - 0.4;
      pin.position.y = 1.75 + Math.sin(t * 2) * 0.1;
      tag.position.y = 1.7 + Math.cos(t * 1.7) * 0.1;
      tag.rotation.y = t * 0.9;
      for (const p of pulses) {
        p.k += dt * p.speed;
        if (p.k > 1) {
          p.k = 0;
          p.link = Math.floor(Math.random() * links.length);
        }
        const [a, b] = links[p.link];
        p.m.position.lerpVectors(a, b, p.k);
      }
    },
  };
}

function circle(rad: number, n: number) {
  const pts: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2;
    pts.push(Math.cos(a) * rad, 0, Math.sin(a) * rad, Math.cos(b) * rad, 0, Math.sin(b) * rad);
  }
  return pts;
}

// ───────────────────────────────────────────────────────────────────────────
// Education — a stylised Dubai campus
// ───────────────────────────────────────────────────────────────────────────
export function createCampus(): World {
  const group = new THREE.Group();
  const spin = new THREE.Group();
  group.add(spin);

  const paper = fill(...PAPER);
  const sand = fill(...SAND);
  const glass = fill(...WASH_BLUE, { glow: 1.3 });
  const red = fill(...WASH_RED);
  const green = fill(...WASH_GREEN);
  const accent = fill(...ACCENT, { glow: 1.2 });

  const ground = prop(box(8.4, 0.16, 5.4).translate(0, -0.16, 0), sand, { dark: NEON.cyan });
  spin.add(ground);

  // paths on the plaza
  spin.add(
    new THREE.LineSegments(
      segs([-0.7, 0.01, 2.7, -0.7, 0.01, 1.5, 0.7, 0.01, 2.7, 0.7, 0.01, 1.5, -4.2, 0.01, 1.9, -0.7, 0.01, 1.9, 0.7, 0.01, 1.9, 4.2, 0.01, 1.9]),
      lineMat({ dark: NEON.violet, boost: 0.8, opacity: 0.6 }),
    ),
  );

  // two teaching wings
  for (const s of [-1, 1]) {
    const wing = prop(box(2.9, 1.5, 1.9), paper, { dark: NEON.cyan });
    wing.position.set(s * 2.45, 0, -0.5);
    spin.add(wing);
    const roof = prop(box(3.1, 0.1, 2.1), sand, { dark: NEON.cyan });
    roof.position.set(s * 2.45, 1.5, -0.5);
    spin.add(roof);
    // window grid on the front
    const pts: number[] = [];
    const z = 0.46;
    for (let row = 0; row < 3; row++)
      for (let col = 0; col < 6; col++) {
        const x0 = s * 2.45 - 1.25 + col * 0.43, y0 = 0.25 + row * 0.42;
        const x1 = x0 + 0.3, y1 = y0 + 0.26;
        pts.push(x0, y0, z, x1, y0, z, x1, y0, z, x1, y1, z, x1, y1, z, x0, y1, z, x0, y1, z, x0, y0, z);
      }
    spin.add(new THREE.LineSegments(segs(pts), lineMat({ dark: NEON.amber, boost: 1.3, amp: 0.012 })));
  }

  // glass atrium
  const atrium = prop(box(2.1, 2.5, 2.5), glass, { dark: NEON.cyan });
  atrium.position.set(0, 0, -0.3);
  spin.add(atrium);
  const mullions: number[] = [];
  for (let i = 1; i < 5; i++) {
    const x = -1.05 + i * 0.42;
    mullions.push(x, 0, 0.96, x, 2.5, 0.96);
  }
  for (let j = 1; j < 5; j++) mullions.push(-1.05, j * 0.5, 0.96, 1.05, j * 0.5, 0.96);
  spin.add(new THREE.LineSegments(segs(mullions), lineMat({ dark: NEON.cyan, boost: 1.1, amp: 0.012, opacity: 0.8 })));
  const lid = prop(box(2.6, 0.14, 3.0), paper, { dark: NEON.pink });
  lid.position.set(0, 2.5, -0.3);
  spin.add(lid);

  // entrance canopy, columns, steps, sign
  const canopy = prop(box(1.7, 0.09, 1.0), red, { dark: NEON.pink });
  canopy.position.set(0, 0.95, 1.4);
  spin.add(canopy);
  for (const s of [-1, 1]) {
    const col = prop(new THREE.CylinderGeometry(0.05, 0.05, 0.95, 8).translate(0, 0.475, 0), paper, { dark: NEON.pink });
    col.position.set(s * 0.72, 0, 1.78);
    spin.add(col);
  }
  for (let i = 0; i < 3; i++) {
    const step = prop(box(1.5 + i * 0.25, 0.06, 0.24), sand, { dark: NEON.violet });
    step.position.set(0, 0.12 - i * 0.06, 2.0 + i * 0.22);
    spin.add(step);
  }
  const sign = prop(box(1.1, 0.24, 0.06), accent, { dark: NEON.pink });
  sign.position.set(0, 1.25, 0.98);
  spin.add(sign);

  // palms
  const trunkGeo = new THREE.CylinderGeometry(0.05, 0.09, 1.5, 6).translate(0, 0.75, 0);
  const frondGeo = new THREE.ConeGeometry(0.13, 0.95, 4).translate(0, 0.475, 0);
  const palms: THREE.Group[] = [];
  [[-3.5, 1.9], [-1.7, 2.2], [1.7, 2.2], [3.5, 1.9], [-3.8, -2.0], [3.8, -2.0]].forEach(([x, z], i) => {
    const palm = new THREE.Group();
    palm.add(prop(trunkGeo, sand, { dark: NEON.lime, angle: 50 }));
    const crown = new THREE.Group();
    crown.position.y = 1.5;
    for (let k = 0; k < 7; k++) {
      const f = prop(frondGeo, green, { dark: NEON.lime });
      f.scale.set(1, 1, 0.3);
      f.rotation.set(0, 0, -1.25 - (k % 2) * 0.25);
      const holder = new THREE.Group();
      holder.rotation.y = (k / 7) * Math.PI * 2;
      holder.add(f);
      crown.add(holder);
    }
    palm.add(crown);
    palm.position.set(x, 0, z);
    palm.rotation.z = (i % 2 ? 1 : -1) * 0.05;
    palm.scale.setScalar(0.85 + (i % 3) * 0.12);
    spin.add(palm);
    palms.push(crown);
  });

  // mortarboard floating over the atrium
  const cap = new THREE.Group();
  const board = prop(new THREE.BoxGeometry(1.25, 0.07, 1.25), accent, { dark: NEON.pink });
  board.rotation.y = Math.PI / 4;
  cap.add(board);
  const skull = prop(new THREE.CylinderGeometry(0.38, 0.44, 0.32, 20).translate(0, -0.18, 0), accent, { dark: NEON.pink, angle: 40 });
  cap.add(skull);
  cap.add(new THREE.LineSegments(segs([0, 0.04, 0, 0.62, 0.04, 0.2, 0.62, 0.04, 0.2, 0.66, -0.42, 0.22]), lineMat({ dark: NEON.amber, boost: 2 })));
  const tassel = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), flat(0x17264d, NEON.amber, 2));
  tassel.position.set(0.66, -0.46, 0.22);
  cap.add(tassel);
  cap.position.set(0, 4.0, -0.3);
  cap.rotation.z = 0.14;
  spin.add(cap);

  // three prizes in orbit
  const prizeGeo = new THREE.OctahedronGeometry(0.2);
  const prizes = [0, 1, 2].map((i) => {
    const p = prop(prizeGeo, accent, { dark: [NEON.amber, NEON.cyan, NEON.lime][i] });
    spin.add(p);
    return p;
  });
  const orbit = edges(segs(circle(1.5, 48)), { raw: true, dark: NEON.amber, boost: 0.8, opacity: 0.5 });
  orbit.position.set(0, 4.0, -0.3);
  spin.add(orbit);

  return {
    group,
    update(t, _dt, u) {
      spin.rotation.y = 0.45 - u * 0.8 + Math.sin(t * 0.25) * 0.08;
      cap.position.y = 4.0 + Math.sin(t * 1.2) * 0.14;
      cap.rotation.y = t * 0.5;
      prizes.forEach((p, i) => {
        const a = t * 0.8 + (i * Math.PI * 2) / 3;
        p.position.set(Math.cos(a) * 1.5, 4.0 + Math.sin(t * 1.2) * 0.14, -0.3 + Math.sin(a) * 1.5);
        p.rotation.y = t * 2;
      });
      palms.forEach((c, i) => {
        c.rotation.z = Math.sin(t * 1.1 + i) * 0.05;
        c.rotation.y = Math.sin(t * 0.5 + i * 2) * 0.1;
      });
    },
  };
}

// ───────────────────────────────────────────────────────────────────────────
// Publications — loose manuscript pages turning in a slow whirl
// ───────────────────────────────────────────────────────────────────────────
export function createPapers(): World {
  const group = new THREE.Group();
  const r = rng(21);
  const sheetGeo = new THREE.PlaneGeometry(1, 1.414);
  const sheetMat = fill(0xfaf3e2, 0x111d50, { side: THREE.DoubleSide, hatch: 0.35, glow: 0.6 });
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
  const textMat = lineMat({ dark: NEON.cyan, boost: 0.9, amp: 0.006, opacity: 0.7 });
  const borderMat = lineMat({ dark: NEON.pink, boost: 1.2, amp: 0.012 });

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
      sp: 0.15 + r() * 0.3,
    };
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
    },
  };
}

// ───────────────────────────────────────────────────────────────────────────
// Projects — a small universe, one world per project
// ───────────────────────────────────────────────────────────────────────────
export function createUniverse(count: number) {
  const group = new THREE.Group();
  const r = rng(99);

  // stars: ink flecks by day, coloured sparks by night
  const N = 1500;
  const pos = new Float32Array(N * 3);
  const depth = 30 + count * 15;
  for (let i = 0; i < N; i++) {
    const a = r() * Math.PI * 2;
    const rad = 5 + Math.pow(r(), 0.7) * 34;
    pos[i * 3] = Math.cos(a) * rad;
    pos[i * 3 + 1] = Math.sin(a) * rad * 0.75;
    pos[i * 3 + 2] = 22 - r() * (depth + 60);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dot = document.createElement("canvas");
  dot.width = dot.height = 32;
  const ctx = dot.getContext("2d")!;
  const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, "#fff");
  grad.addColorStop(0.45, "#fff");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 32);
  const starMat = new THREE.PointsMaterial({
    size: 0.16,
    map: new THREE.CanvasTexture(dot),
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  group.add(stars);

  const paper = fill(...PAPER);
  const sand = fill(...SAND);
  const blue = fill(...WASH_BLUE, { glow: 1.2 });
  const red = fill(...WASH_RED, { glow: 1.2 });
  const green = fill(...WASH_GREEN, { glow: 1.2 });
  const accent = fill(...ACCENT, { glow: 1.3 });
  const core = flat(0xc2552d, NEON.amber, 2.2);

  type Planet = { g: THREE.Group; tick: (t: number) => void };
  const makers: Array<() => Planet> = [
    // ringed planet
    () => {
      const g = new THREE.Group();
      g.add(hull(new THREE.Mesh(new THREE.SphereGeometry(1.25, 40, 28), blue), 0.05));
      const ring = prop(new THREE.TorusGeometry(2.0, 0.16, 3, 64), sand, { dark: NEON.pink, angle: 10 });
      ring.scale.z = 0.25;
      ring.rotation.x = Math.PI / 2 - 0.35;
      ring.rotation.y = 0.2;
      g.add(ring);
      return { g, tick: (t) => { ring.rotation.z = t * 0.3; } };
    },
    // crystal with orbiting data cubes
    () => {
      const g = new THREE.Group();
      const ico = prop(new THREE.IcosahedronGeometry(1.3, 0), red, { dark: NEON.cyan, angle: 1 });
      g.add(ico);
      const cubes = [0, 1, 2, 3].map(() => {
        const c = prop(new THREE.BoxGeometry(0.3, 0.3, 0.3), paper, { dark: NEON.lime });
        g.add(c);
        return c;
      });
      return {
        g,
        tick: (t) => {
          ico.rotation.set(t * 0.25, t * 0.35, 0);
          cubes.forEach((c, i) => {
            const a = t * 0.7 + (i * Math.PI) / 2;
            c.position.set(Math.cos(a) * 2.1, Math.sin(a * 1.3 + i) * 0.6, Math.sin(a) * 2.1);
            c.rotation.set(a, a * 1.3, 0);
          });
        },
      };
    },
    // knot
    () => {
      const g = new THREE.Group();
      const k = hull(new THREE.Mesh(new THREE.TorusKnotGeometry(0.95, 0.3, 140, 18, 2, 3), green), 0.045);
      g.add(k);
      return { g, tick: (t) => { k.rotation.set(t * 0.2, t * 0.3, 0); } };
    },
    // cube of cubes
    () => {
      const g = new THREE.Group();
      const inner = new THREE.Group();
      const geo = new THREE.BoxGeometry(0.52, 0.52, 0.52);
      const cells: THREE.Mesh[] = [];
      for (let x = -1; x <= 1; x++)
        for (let y = -1; y <= 1; y++)
          for (let z = -1; z <= 1; z++) {
            if (x === 0 && y === 0 && z === 0) continue;
            const c = prop(geo, (x + y + z) % 2 ? sand : accent, { dark: (x + y + z) % 2 ? NEON.cyan : NEON.pink });
            c.userData.o = new THREE.Vector3(x, y, z);
            inner.add(c);
            cells.push(c);
          }
      g.add(inner);
      return {
        g,
        tick: (t) => {
          inner.rotation.set(t * 0.22, t * 0.3, 0.3);
          const s = 0.66 + (Math.sin(t * 1.2) * 0.5 + 0.5) * 0.22;
          for (const c of cells) c.position.copy(c.userData.o).multiplyScalar(s);
        },
      };
    },
    // world with moons
    () => {
      const g = new THREE.Group();
      g.add(hull(new THREE.Mesh(new THREE.SphereGeometry(1.15, 36, 26), sand), 0.05));
      const moons = [1.9, 2.5].map((rad, i) => {
        const o = edges(segs(circle(rad, 64)), { raw: true, dark: i ? NEON.pink : NEON.cyan, boost: 0.9, opacity: 0.6 });
        o.rotation.set(0.4 + i * 0.5, 0, 0.2 - i * 0.6);
        const m = hull(new THREE.Mesh(new THREE.SphereGeometry(0.2 + i * 0.08, 18, 14), i ? red : blue), 0.035);
        o.add(m);
        g.add(o);
        return { m, rad, sp: 0.9 - i * 0.35 };
      });
      return {
        g,
        tick: (t) => {
          for (const m of moons) m.m.position.set(Math.cos(t * m.sp) * m.rad, 0, Math.sin(t * m.sp) * m.rad);
        },
      };
    },
    // cage with a glowing core
    () => {
      const g = new THREE.Group();
      const cage = edges(new THREE.DodecahedronGeometry(1.45, 0), { dark: NEON.violet, angle: 1, boost: 2 });
      const mid = prop(new THREE.OctahedronGeometry(0.8, 0), blue, { dark: NEON.cyan, angle: 1 });
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), core);
      g.add(cage, mid, c);
      return {
        g,
        tick: (t) => {
          cage.rotation.set(t * 0.15, -t * 0.2, 0);
          mid.rotation.set(-t * 0.4, t * 0.5, 0);
          c.scale.setScalar(1 + Math.sin(t * 3) * 0.15);
        },
      };
    },
  ];

  const planets: Planet[] = [];
  const centers: THREE.Vector3[] = [];
  for (let i = 0; i < count; i++) {
    const p = makers[i % makers.length]();
    const side = i % 2 ? 1 : -1;
    const c = new THREE.Vector3(side * (3.2 + r() * 1.6), (r() - 0.5) * 3.2, -14 - i * 15);
    p.g.position.copy(c);
    group.add(p.g);
    planets.push(p);
    centers.push(c);
  }

  // the route between worlds
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 1, 6), ...centers, new THREE.Vector3(0, 0, -14 - count * 15 - 6)]);
  const cp = curve.getPoints(count * 28);
  const routePts: number[] = [];
  for (let i = 0; i < cp.length - 1; i += 2) routePts.push(cp[i].x, cp[i].y, cp[i].z, cp[i + 1].x, cp[i + 1].y, cp[i + 1].z);
  group.add(new THREE.LineSegments(segs(routePts), lineMat({ dark: NEON.amber, boost: 0.9, amp: 0.05, opacity: 0.55 })));

  const setTheme = (dark: boolean) => {
    starMat.color.set(dark ? 0xf3e2bd : 0x17264d);
    if (dark) starMat.color.multiplyScalar(1.5);
    starMat.opacity = dark ? 0.95 : 0.5;
    starMat.size = dark ? 0.17 : 0.13;
  };

  return {
    group,
    centers,
    endZ: -14 - count * 15 - 6,
    setTheme,
    update(t: number) {
      for (const p of planets) p.tick(t);
      stars.rotation.z = t * 0.004;
    },
  };
}
