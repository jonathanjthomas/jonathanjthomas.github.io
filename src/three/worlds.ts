/**
 * The set pieces the camera visits: a model-powered marketplace city, the
 * Dubai campus, a whirl of papers, and the project universe.
 */
import * as THREE from "three";
import { edges, fill, flat, hull, lineMat, prop, rng, segs } from "./style";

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
  const accent = fill(...ACCENT);

  const base = prop(new THREE.CylinderGeometry(3.3, 3.3, 0.2, 56).translate(0, -0.1, 0), sand);
  spin.add(base);
  const ring = edges(segs(circle(3.75, 72)), { raw: true, amp: 0.03 });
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
    const b = prop(box(w, h, d), mat);
    b.position.set(x, 0, z);
    spin.add(b);
    if (kind === 1) {
      const roof = prop(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 0.45, 4).rotateY(Math.PI / 4).translate(0, 0.225, 0), red);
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
      const floors = new THREE.LineSegments(segs(pts), lineMat({ amp: 0.012, opacity: 0.7 }));
      floors.position.set(x, 0, z);
      spin.add(floors);
      tops.push(new THREE.Vector3(x, h, z));
    }
  });

  // the tall one
  const spire = new THREE.Group();
  [[0.5, 1.5], [0.36, 1.3], [0.22, 1.1]].forEach(([rad, h], i) => {
    const tier = prop(new THREE.CylinderGeometry(rad * 0.82, rad, h, 6).translate(0, h / 2, 0), i === 1 ? blue : paper);
    tier.position.y = [0, 1.5, 2.8][i];
    spire.add(tier);
  });
  const needle = prop(new THREE.ConeGeometry(0.07, 0.9, 5).translate(0, 0.45, 0), accent);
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
  const tag = prop(new THREE.ExtrudeGeometry(tagShape, { depth: 0.07, bevelEnabled: false }), accent);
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
  const nodeMat = fill(...PAPER);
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
  net.add(new THREE.LineSegments(segs(linkPts), lineMat({ amp: 0.012, opacity: 0.45 })));

  const pulseMat = flat(0xa33a22, 0xe2876a);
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
  spin.add(new THREE.LineSegments(segs(beamPts), lineMat({ amp: 0.03, opacity: 0.35 })));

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
    } };
}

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

// ───────────────────────────────────────────────────────────────────────────
// Projects — a small universe, one world per project
// ───────────────────────────────────────────────────────────────────────────
export function createUniverse(count: number) {
  const group = new THREE.Group();
  const r = rng(99);

  // stars: flecks of ink (or chalk) on the page
  const N = 1500;
  const pos = new Float32Array(N * 3);
  const depth = 30 + count * 15;
  for (let i = 0; i < N; i++) {
    const a = r() * Math.PI * 2;
    const rad = 5 + Math.pow(r(), 0.7) * 34;
    pos[i * 3] = Math.cos(a) * rad;
    pos[i * 3 + 1] = Math.sin(a) * rad * 0.75;
    pos[i * 3 + 2] = 22 - r() * (depth + 120);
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
    size: 0.13,
    map: new THREE.CanvasTexture(dot),
    transparent: true,
    depthWrite: false,
    toneMapped: false });
  const stars = new THREE.Points(starGeo, starMat);
  group.add(stars);

  const paper = fill(...PAPER);
  const sand = fill(...SAND);
  const blue = fill(...WASH_BLUE);
  const red = fill(...WASH_RED);
  const green = fill(...WASH_GREEN);
  const accent = fill(...ACCENT);
  const core = flat(0xa33a22, 0xe2876a);

  type Planet = { g: THREE.Group; tick: (t: number) => void };
  const makers: Array<() => Planet> = [
    // ringed planet
    () => {
      const g = new THREE.Group();
      g.add(hull(new THREE.Mesh(new THREE.SphereGeometry(1.25, 40, 28), blue), 0.05));
      const ring = prop(new THREE.TorusGeometry(2.0, 0.16, 3, 64), sand, { angle: 10 });
      ring.scale.z = 0.25;
      ring.rotation.x = Math.PI / 2 - 0.35;
      ring.rotation.y = 0.2;
      g.add(ring);
      return { g, tick: (t) => { ring.rotation.z = t * 0.3; } };
    },
    // crystal with orbiting data cubes
    () => {
      const g = new THREE.Group();
      const ico = prop(new THREE.IcosahedronGeometry(1.3, 0), red, { angle: 1 });
      g.add(ico);
      const cubes = [0, 1, 2, 3].map(() => {
        const c = prop(new THREE.BoxGeometry(0.3, 0.3, 0.3), paper);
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
        } };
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
            const c = prop(geo, (x + y + z) % 2 ? sand : accent);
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
        } };
    },
    // world with moons
    () => {
      const g = new THREE.Group();
      g.add(hull(new THREE.Mesh(new THREE.SphereGeometry(1.15, 36, 26), sand), 0.05));
      const moons = [1.9, 2.5].map((rad, i) => {
        const o = edges(segs(circle(rad, 64)), { raw: true, opacity: 0.6 });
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
        } };
    },
    // cage with a glowing core
    () => {
      const g = new THREE.Group();
      const cage = edges(new THREE.DodecahedronGeometry(1.45, 0), { angle: 1 });
      const mid = prop(new THREE.OctahedronGeometry(0.8, 0), blue, { angle: 1 });
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), core);
      g.add(cage, mid, c);
      return {
        g,
        tick: (t) => {
          cage.rotation.set(t * 0.15, -t * 0.2, 0);
          mid.rotation.set(-t * 0.4, t * 0.5, 0);
          c.scale.setScalar(1 + Math.sin(t * 3) * 0.15);
        } };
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
  group.add(new THREE.LineSegments(segs(routePts), lineMat({ amp: 0.05, opacity: 0.55 })));

  const setTheme = (dark: boolean) => {
    starMat.color.set(dark ? 0xe9d9b4 : 0x17264d);
    starMat.opacity = dark ? 0.6 : 0.5;
  };

  return {
    group,
    centers,
    endZ: -14 - count * 15 - 6,
    setTheme,
    /** `overview` 0..1 — worlds swell so they still read from far away */
    update(t: number, overview = 0) {
      for (const p of planets) {
        p.tick(t);
        p.g.scale.setScalar(1 + overview * 1.0);
      }
      stars.rotation.z = t * 0.004;
    } };
}
