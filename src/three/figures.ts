/**
 * The plates in the projects carousel: one small engraved object per project,
 * drawn on its own canvas with the same materials as the rest of the site.
 * Only the current figure is on the turntable; changing slides swaps it with
 * a short turn-and-settle.
 */
import * as THREE from "three";
import { applyTheme, edges, fill, flat, G, hull, lineMat, prop, rng, segs, type ThemeName } from "./style";
import { ACCENT, PAPER, SAND, WASH_BLUE, WASH_RED } from "./worlds";

export type FigureKind = "phone" | "graph" | "grain" | "chat" | "laptop";

type Fig = { group: THREE.Group; update?: (t: number) => void };

const paper = () => fill(...PAPER, { hatch: 0.3 });
const rounded = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r);
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r);
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return s;
};
const slab = (shape: THREE.Shape, depth: number) =>
  new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -depth / 2);
/** Lines of "text" on a face at depth z. */
const textLines = (x0: number, x1: number, y0: number, n: number, gap: number, z: number, seed: number) => {
  const r = rng(seed);
  const pts: number[] = [];
  for (let i = 0; i < n; i++) {
    const end = i === n - 1 ? x0 + (x1 - x0) * 0.5 : x1 - r() * (x1 - x0) * 0.25;
    pts.push(x0, y0 - i * gap, z, end, y0 - i * gap, z);
  }
  return new THREE.LineSegments(segs(pts), lineMat({ amp: 0.002, opacity: 0.6 }));
};

// ── On-Device Scam Detection: a phone, and the shield it raises on-device
function phone(): Fig {
  const group = new THREE.Group();
  const body = prop(slab(rounded(1.9, 3.7, 0.3), 0.22), fill(...WASH_BLUE, { hatch: 0.5 }), { angle: 30, amp: 0.003 });
  group.add(body);
  const screen = prop(slab(rounded(1.6, 3.2, 0.16), 0.02).translate(0, 0.05, 0.12), paper(), { angle: 30, amp: 0.002 });
  group.add(screen);
  // three messages on the screen, the middle one flagged
  const msgs = new THREE.Group();
  [1.0, 0.2, -0.6].forEach((y, i) => {
    const b = prop(slab(rounded(1.2, 0.5, 0.12), 0.03).translate(i === 1 ? 0.08 : -0.08, y, 0.15), i === 1 ? fill(...WASH_RED, { hatch: 0.3 }) : fill(...SAND, { hatch: 0.2 }), { angle: 30, amp: 0.002 });
    msgs.add(b);
  });
  group.add(msgs);
  // the shield stands out in front of the screen
  const sh = new THREE.Shape();
  sh.moveTo(0, 0.75);
  sh.lineTo(0.62, 0.5);
  sh.lineTo(0.62, 0.0);
  sh.quadraticCurveTo(0.6, -0.55, 0, -0.8);
  sh.quadraticCurveTo(-0.6, -0.55, -0.62, 0.0);
  sh.lineTo(-0.62, 0.5);
  sh.closePath();
  const shield = prop(slab(sh, 0.16), fill(...ACCENT, { hatch: 0.6 }), { angle: 30, amp: 0.003 });
  const tick = new THREE.LineSegments(segs([-0.25, -0.02, 0.09, -0.05, -0.22, 0.09, -0.05, -0.22, 0.09, 0.3, 0.25, 0.09]), lineMat({ amp: 0.002 }));
  shield.add(tick);
  shield.position.set(0.95, -0.5, 0.75);
  group.add(shield);
  return {
    group,
    update(t) {
      shield.position.y = -0.5 + Math.sin(t * 1.2) * 0.08;
      shield.rotation.y = Math.sin(t * 0.8) * 0.25;
    },
  };
}

// ── KG-RAG: a claim at the centre of its evidence graph
function graph(): Fig {
  const group = new THREE.Group();
  const r = rng(7);
  const nodeMat = fill(...PAPER, { hatch: 0.6 });
  const sphere = new THREE.SphereGeometry(1, 20, 14);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < 11; i++) {
    // fibonacci shell, jittered
    const y = 1 - (i / 10) * 2;
    const rad = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    pts.push(new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad).multiplyScalar(1.9 + r() * 0.3));
  }
  pts.forEach((p) => {
    const m = hull(new THREE.Mesh(sphere, nodeMat), 0.04);
    m.position.copy(p);
    m.scale.setScalar(0.14 + r() * 0.08);
    group.add(m);
  });
  const claim = prop(new THREE.IcosahedronGeometry(0.42, 0), fill(...ACCENT, { hatch: 0.6 }), { angle: 1, amp: 0.003 });
  group.add(claim);
  const line: number[] = [];
  pts.forEach((p, i) => {
    if (i % 2 === 0) line.push(0, 0, 0, ...p.toArray());
    const q = pts[(i + 1) % pts.length];
    line.push(...p.toArray(), ...q.toArray());
    if (i % 3 === 0) line.push(...p.toArray(), ...pts[(i + 4) % pts.length].toArray());
  });
  group.add(edges(segs(line), { raw: true, amp: 0.003, opacity: 0.7 }));
  const pulseMat = flat(0xa33a22, 0xe2876a);
  const pulses = [0, 2, 4, 6, 8, 10].map((i, k) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), pulseMat);
    group.add(m);
    return { m, from: pts[i], k: k / 6 };
  });
  return {
    group,
    update(t) {
      claim.rotation.set(t * 0.4, t * 0.5, 0);
      for (const p of pulses) {
        const k = (p.k + t * 0.35) % 1;
        p.m.position.copy(p.from).multiplyScalar(1 - k * k * (3 - 2 * k));
      }
    },
  };
}

// ── PestDetect: grains of wheat under a magnifying glass, one with a weevil
function grain(): Fig {
  const group = new THREE.Group();
  const r = rng(3);
  const seed = new THREE.SphereGeometry(1, 18, 12);
  const sand = fill(...SAND, { hatch: 0.7 });
  for (let i = 0; i < 22; i++) {
    const m = hull(new THREE.Mesh(seed, sand), 0.05);
    m.scale.set(0.16, 0.3, 0.16);
    m.position.set((r() - 0.5) * 3.6, -1.3 + r() * 0.45, (r() - 0.5) * 2.2);
    m.rotation.set(r() * 3, r() * 3, r() * 3);
    group.add(m);
  }
  // the pest: a small dark body with legs
  const pest = new THREE.Group();
  const bodyM = hull(new THREE.Mesh(seed, fill(...ACCENT, { hatch: 0.8 })), 0.05);
  bodyM.scale.set(0.16, 0.12, 0.28);
  pest.add(bodyM);
  const legs: number[] = [];
  for (const s of [-1, 1]) for (const z of [-0.12, 0, 0.12]) legs.push(0, 0, z, s * 0.28, -0.1, z + 0.05);
  legs.push(0, 0.02, 0.26, 0, 0.12, 0.42);
  pest.add(new THREE.LineSegments(segs(legs), lineMat({ amp: 0.002 })));
  pest.position.set(0.25, -0.6, 0.3);
  group.add(pest);
  // magnifying glass
  const glass = new THREE.Group();
  const ring = hull(new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.11, 12, 48), fill(...WASH_BLUE, { hatch: 0.5 })), 0.03);
  glass.add(ring);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(1.0, 40), fill(...PAPER, { hatch: 0, opacity: 0.25, side: THREE.DoubleSide }));
  glass.add(lens);
  const handle = prop(new THREE.CylinderGeometry(0.12, 0.15, 1.6, 12).translate(0, -0.8, 0), fill(...WASH_RED, { hatch: 0.5 }), { angle: 30, amp: 0.003 });
  handle.position.set(0.74, -0.74, 0);
  handle.rotation.z = Math.PI / 4;
  glass.add(handle);
  glass.scale.setScalar(0.62);
  glass.position.set(0.1, 0.4, 0.9);
  group.add(glass);
  return {
    group,
    update(t) {
      glass.position.x = 0.35 + Math.sin(t * 0.6) * 0.3;
      glass.position.y = 0.05 + Math.cos(t * 0.6) * 0.12;
      pest.rotation.y = Math.sin(t * 1.5) * 0.4;
    },
  };
}

// ── EaseFlow: two speech bubbles in conversation, one checked by moderation
function chat(): Fig {
  const group = new THREE.Group();
  const bubble = (w: number, h: number, tail: number) => {
    const s = rounded(w, h, 0.32);
    const t = new THREE.Shape();
    t.moveTo(tail * (w / 2 - 0.6), -h / 2 + 0.05);
    t.lineTo(tail * (w / 2 - 0.15), -h / 2 - 0.45);
    t.lineTo(tail * (w / 2 - 0.25), -h / 2 + 0.05);
    t.closePath();
    return [s, t];
  };
  const make = (w: number, h: number, tail: number, mat: THREE.Material, seed: number) => {
    const g = new THREE.Group();
    for (const shape of bubble(w, h, tail)) g.add(prop(slab(shape, 0.18), mat, { angle: 30, amp: 0.003 }));
    g.add(textLines(-w / 2 + 0.35, w / 2 - 0.35, h / 2 - 0.4, 3, 0.3, 0.1, seed));
    return g;
  };
  const a = make(2.8, 1.5, -1, fill(...PAPER, { hatch: 0.3 }), 1);
  a.position.set(-0.55, 0.75, 0);
  const b = make(2.5, 1.3, 1, fill(...WASH_BLUE, { hatch: 0.4 }), 2);
  b.position.set(0.6, -0.95, 0.6);
  group.add(a, b);
  const badge = hull(new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 12), fill(...ACCENT, { hatch: 0.6 })), 0.035);
  badge.add(new THREE.LineSegments(segs([-0.12, 0, 0.3, -0.03, -0.1, 0.3, -0.03, -0.1, 0.3, 0.14, 0.12, 0.3]), lineMat({ amp: 0.002 })));
  badge.position.set(0.85, 0.8, 0.35);
  a.add(badge);
  return {
    group,
    update(t) {
      a.position.y = 0.75 + Math.sin(t * 0.9) * 0.08;
      b.position.y = -0.95 + Math.sin(t * 0.9 + 1.6) * 0.08;
    },
  };
}

// ── Local RAG Chat: a laptop, with the documents it reads beside it
function laptop(): Fig {
  const group = new THREE.Group();
  const shell = fill(...WASH_BLUE, { hatch: 0.5 });
  const base = prop(new THREE.BoxGeometry(3.0, 0.12, 2.0), shell, { angle: 20, amp: 0.003 });
  base.position.y = -1.0;
  group.add(base);
  const keys: number[] = [];
  for (let i = 0; i < 4; i++) keys.push(-1.2, -0.93, -0.75 + i * 0.22, 1.2, -0.93, -0.75 + i * 0.22);
  group.add(new THREE.LineSegments(segs(keys), lineMat({ amp: 0.002, opacity: 0.4 })));
  const lid = new THREE.Group();
  lid.position.set(0, -0.95, -1.0);
  lid.rotation.x = -0.25;
  const lidM = prop(new THREE.BoxGeometry(3.0, 2.0, 0.1).translate(0, 1.0, 0), shell, { angle: 20, amp: 0.003 });
  lid.add(lidM);
  const scr = prop(new THREE.BoxGeometry(2.7, 1.7, 0.02).translate(0, 1.0, 0.06), paper(), { angle: 20, amp: 0.002 });
  lid.add(scr);
  lid.add(textLines(-1.1, 0.6, 1.55, 3, 0.22, 0.08, 4));
  lid.add(textLines(-0.4, 1.1, 0.75, 2, 0.22, 0.08, 5));
  group.add(lid);
  // a short stack of documents beside it
  const docs = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const d = prop(new THREE.BoxGeometry(1.0, 0.04, 1.35), paper(), { angle: 20, amp: 0.002 });
    d.position.set(0, i * 0.07, 0);
    d.rotation.y = (i % 2 ? 1 : -1) * 0.12 * i;
    docs.add(d);
  }
  docs.position.set(1.75, -1.02, 0.9);
  docs.scale.setScalar(0.8);
  group.position.x = -0.3;
  group.add(docs);
  // a page lifting off the stack toward the screen
  const flying = prop(new THREE.BoxGeometry(0.7, 0.02, 0.95), fill(...ACCENT, { hatch: 0.4 }), { angle: 20, amp: 0.002 });
  group.add(flying);
  return {
    group,
    update(t) {
      const k = (t * 0.25) % 1;
      const e = k * k * (3 - 2 * k);
      flying.position.set(1.75 - e * 1.6, -0.75 + Math.sin(e * Math.PI) * 1.4 + e * 0.6, 0.9 - e * 1.4);
      flying.rotation.set(-e * 1.2, e * 0.6, Math.sin(e * Math.PI) * 0.3);
      flying.scale.setScalar(Math.max(0.001, 1 - e * 0.85));
    },
  };
}

const MAKERS: Record<FigureKind, () => Fig> = { phone, graph, grain, chat, laptop };

export function createFigures(canvas: HTMLCanvasElement, kinds: FigureKind[], opts: { theme: ThemeName; reducedMotion: boolean }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, stencil: false });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 1.2, 11);
  camera.lookAt(0, 0, 0);

  const stand = new THREE.Group();
  stand.rotation.x = 0.18;
  scene.add(stand);
  const figs = kinds.map((k) => {
    const f = MAKERS[k]();
    f.group.visible = false;
    stand.add(f.group);
    return f;
  });

  let current = 0;
  let prev = -1;
  let swap = 1; // 0 → 1 as the new figure turns in
  let time = 0;
  let last = performance.now();
  let raf = 0;
  let running = false;
  const pointer = new THREE.Vector2();

  const resize = () => {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    G.uPx.value = dpr;
    camera.aspect = w / h;
    // keep the figure the same size on a tall plate as on a wide one
    camera.position.z = w / h < 1 ? 11 / (w / h) ** 0.85 : 11;
    camera.updateProjectionMatrix();
  };

  const frame = () => {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += opts.reducedMotion ? 0 : dt;
    G.uStep.value = opts.reducedMotion ? 0 : Math.floor(time * 4);
    swap = Math.min(1, swap + dt / 0.9);
    const e = 1 - Math.pow(1 - swap, 3);
    figs.forEach((f, i) => {
      const on = i === current || (i === prev && swap < 0.5);
      f.group.visible = on;
      if (!on) return;
      f.update?.(time);
      if (i === current) {
        f.group.rotation.y = (1 - e) * -1.6 + Math.sin(time * 0.35) * 0.35 + pointer.x * 0.25;
        f.group.rotation.x = pointer.y * -0.12;
        f.group.scale.setScalar(Math.max(0.001, 0.6 + e * 0.4));
      } else {
        const out = swap * 2;
        f.group.rotation.y += dt * 4;
        f.group.scale.setScalar(Math.max(0.001, 1 - out));
      }
    });
    renderer.render(scene, camera);
  };
  const loop = () => {
    raf = requestAnimationFrame(loop);
    frame();
  };

  const setTheme = (t: ThemeName) => {
    applyTheme(t);
    if (!running) frame();
  };

  setTheme(opts.theme);
  resize();
  figs[0].group.visible = true;
  frame();

  return {
    show(i: number) {
      if (i === current) return;
      prev = current;
      current = i;
      swap = opts.reducedMotion ? 1 : 0;
      if (!running) frame();
    },
    start() {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    setPointer(x: number, y: number) {
      pointer.set(x, y);
    },
    resize,
    setTheme,
    dispose() {
      cancelAnimationFrame(raf);
      renderer.dispose();
    },
  };
}

export type Figures = ReturnType<typeof createFigures>;
