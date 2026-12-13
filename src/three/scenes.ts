/**
 * Smaller set pieces: the opening halo, the desk, the
 * toolbox gyroscope, the notebook and the paper-plane messenger.
 */
import * as THREE from "three";
import { edges, fill, flat, hull, lineMat, prop, rng, segs } from "./style";
import { ACCENT, box, circle, PAPER, SAND, WASH_BLUE, WASH_GREEN, WASH_RED, type World } from "./worlds";

/** A folded paper plane, nose at +z: two wings and a keel, one triangle each. */
function paperPlane(mat: THREE.Material) {
  const v = [
    0, 0, 1, -0.62, 0.1, -0.7, 0, 0.02, -0.55,
    0, 0, 1, 0, 0.02, -0.55, 0.62, 0.1, -0.7,
    0, 0, 1, 0, 0.02, -0.55, 0, -0.26, -0.6,
  ];
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat);
  m.add(edges(g, { angle: 1 }));
  return m;
}

// ───────────────────────────────────────────────────────────────────────────
// Hello — a knowledge graph that draws itself into a halo beside the greeting
// ───────────────────────────────────────────────────────────────────────────
export function createHalo(): World {
  const group = new THREE.Group();
  const ring = new THREE.Group();
  group.add(ring);
  const r = rng(11);

  const mats = [fill(...PAPER), fill(...WASH_BLUE), fill(...WASH_RED), fill(...SAND), fill(...WASH_GREEN)];
  const accent = fill(...ACCENT);
  const RX = 7.4, RY = 4.5;

  // nodes sit on a loose elliptical band, leaving the middle clear for the text
  type Node = { m: THREE.Mesh; p: THREE.Vector3; at: number; size: number; phase: number };
  const nodes: Node[] = [];
  const N = 30;
  const shapes = [
    () => new THREE.SphereGeometry(1, 20, 14),
    () => new THREE.IcosahedronGeometry(1.15, 0),
    () => new THREE.OctahedronGeometry(1.2, 0),
    () => new THREE.BoxGeometry(1.5, 1.5, 1.5),
  ];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 + (r() - 0.5) * 0.12;
    const band = 0.9 + r() * 0.22;
    const p = new THREE.Vector3(Math.cos(a) * RX * band, Math.sin(a) * RY * band, (r() - 0.5) * 2.4);
    const kind = i % 5 === 0 ? 1 + Math.floor(r() * 3) : 0;
    const geo = shapes[kind]();
    const mat = i % 7 === 3 ? accent : mats[i % mats.length];
    const m = kind === 0 ? hull(new THREE.Mesh(geo, mat), 0.03) : prop(geo, mat, { angle: 1 });
    const size = kind === 0 ? 0.13 + r() * 0.13 : 0.2 + r() * 0.1;
    m.position.copy(p);
    m.scale.setScalar(0.0001);
    ring.add(m);
    nodes.push({ m, p, at: 0.25 + (i / N) * 1.5, size, phase: r() * 6.28 });
  }

  // edges: each node to its neighbours along the band, plus a few longer hops
  const links: Array<[number, number]> = [];
  for (let i = 0; i < N; i++) {
    links.push([i, (i + 1) % N]);
    if (r() < 0.55) links.push([i, (i + 2) % N]);
    if (r() < 0.22) links.push([i, (i + 3) % N]);
  }
  const pts: number[] = [];
  for (const [a, b] of links) pts.push(...nodes[a].p.toArray(), ...nodes[b].p.toArray());
  const linkGeo = segs(pts);
  const lines = edges(linkGeo, { raw: true, amp: 0.02, opacity: 0.7 });
  ring.add(lines);
  linkGeo.setDrawRange(0, 0);

  // facts travelling along the edges
  const pulseGeo = new THREE.SphereGeometry(0.06, 10, 8);
  const pulseMat = flat(0xa33a22, 0xe2876a);
  const pulses = Array.from({ length: 10 }, (_, i) => {
    const m = new THREE.Mesh(pulseGeo, pulseMat);
    m.visible = false;
    ring.add(m);
    return { m, link: Math.floor(r() * links.length), k: i / 10, speed: 0.25 + r() * 0.3 };
  });

  // the halo stands on its own beside the text, so it gets a heart
  const core = new THREE.Group();
  const coreMesh = prop(new THREE.IcosahedronGeometry(1.5, 0), accent, { angle: 1 });
  core.add(coreMesh);
  group.add(core);
  const spokes: number[] = [];
  for (let i = 0; i < N; i += 5) spokes.push(0, 0, 0, ...nodes[i].p.toArray());
  ring.add(new THREE.LineSegments(segs(spokes), lineMat({ amp: 0.02, opacity: 0.45 })));

  let age = 0;
  const easeOutBack = (x: number) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);

  return {
    group,
    setLayout(mobile) {
      // desktop: a round halo that fits the right half of the frame;
      // portrait: the wide band above the text, as before
      ring.scale.set(mobile ? 1 : 0.47, mobile ? 1 : 0.76, 1);
      core.scale.setScalar(mobile ? 1 : 0.5);
    },
    update(t, dt) {
      age += dt;
      // 1. nodes pop in one after another, 2. edges are drawn round the ring, 3. pulses start
      for (const n of nodes) {
        const k = THREE.MathUtils.clamp((age - n.at) / 0.7, 0, 1);
        n.m.scale.setScalar(Math.max(0.0001, n.size * easeOutBack(k) * (1 + Math.sin(t * 1.3 + n.phase) * 0.06)));
        n.m.position.z = n.p.z + Math.sin(t * 0.5 + n.phase) * 0.08;
        n.m.rotation.set(t * 0.2 + n.phase, t * 0.25, 0);
      }
      const drawn = THREE.MathUtils.clamp((age - 0.6) / 2.2, 0, 1);
      linkGeo.setDrawRange(0, Math.floor(links.length * drawn) * 2);
      for (const p of pulses) {
        p.m.visible = drawn >= 1;
        p.k += dt * p.speed;
        if (p.k > 1) {
          p.k = 0;
          p.link = Math.floor(Math.random() * links.length);
        }
        const [a, b] = links[p.link];
        p.m.position.lerpVectors(nodes[a].p, nodes[b].p, p.k * p.k * (3 - 2 * p.k));
      }
      ring.rotation.z = Math.sin(t * 0.11) * 0.05;
      ring.rotation.x = Math.sin(t * 0.21) * 0.07;
      ring.rotation.y = Math.sin(t * 0.17) * 0.09;
      coreMesh.rotation.set(t * 0.2, t * 0.28, 0);
    },
  };
}

// ───────────────────────────────────────────────────────────────────────────
// Toolbox — a gyroscope of well-used tools
// ───────────────────────────────────────────────────────────────────────────
export function createToolbox(): World {
  const group = new THREE.Group();
  const paper = fill(...PAPER);
  const sand = fill(...SAND);
  const blue = fill(...WASH_BLUE);
  const red = fill(...WASH_RED);
  const green = fill(...WASH_GREEN);
  const accent = fill(...ACCENT);

  const coreMesh = prop(new THREE.IcosahedronGeometry(0.95, 0), accent, { angle: 1 });
  group.add(coreMesh);

  const beadGeo = new THREE.SphereGeometry(0.17, 16, 12);
  const rings = [2.0, 2.75, 3.5].map((rad, i) => {
    const pivot = new THREE.Group();
    pivot.add(hull(new THREE.Mesh(new THREE.TorusGeometry(rad, 0.055, 8, 96), [sand, blue, paper][i]), 0.022));
    const beads = 3 + i * 2;
    for (let k = 0; k < beads; k++) {
      const a = (k / beads) * Math.PI * 2;
      const bead = hull(new THREE.Mesh(beadGeo, [red, green, blue, sand][k % 4]), 0.025);
      bead.position.set(Math.cos(a) * rad, Math.sin(a) * rad, 0);
      pivot.add(bead);
    }
    group.add(pivot);
    return pivot;
  });

  // two gears keeping time underneath
  const gear = (rad: number, teeth: number, mat: THREE.Material) => {
    const g = new THREE.Group();
    g.add(prop(new THREE.CylinderGeometry(rad, rad, 0.3, 28).rotateX(Math.PI / 2), mat, { angle: 40 }));
    g.add(prop(new THREE.CylinderGeometry(rad * 0.3, rad * 0.3, 0.34, 14).rotateX(Math.PI / 2), paper, { angle: 40 }));
    const tooth = new THREE.BoxGeometry(rad * 0.28, rad * 0.3, 0.3);
    for (let k = 0; k < teeth; k++) {
      const a = (k / teeth) * Math.PI * 2;
      const tm = prop(tooth, mat);
      tm.position.set(Math.cos(a) * rad * 1.08, Math.sin(a) * rad * 1.08, 0);
      tm.rotation.z = a + Math.PI / 2;
      g.add(tm);
    }
    return g;
  };
  const g1 = gear(0.95, 10, sand);
  g1.position.set(-1.2, -4.5, 0);
  const g2 = gear(0.62, 7, red);
  g2.position.set(0.5, -4.1, 0);
  group.add(g1, g2);

  return {
    group,
    update(t, _dt, u) {
      const k = t * 0.35 + u * 2.5;
      rings[0].rotation.set(k, k * 0.6, 0);
      rings[1].rotation.set(-k * 0.5, k * 0.8, 0.6);
      rings[2].rotation.set(0.9 + Math.sin(k * 0.5) * 0.3, -k * 0.35, k * 0.2);
      coreMesh.rotation.set(t * 0.3, t * 0.4, 0);
      g1.rotation.z = k * 1.2;
      g2.rotation.z = -k * 1.2 * (10 / 7) + 0.25;
      group.rotation.y = Math.sin(t * 0.2) * 0.25;
    },
  };
}

// ───────────────────────────────────────────────────────────────────────────
// Contact — a message on its way
// ───────────────────────────────────────────────────────────────────────────
export function createMessenger(): World {
  const group = new THREE.Group();
  const paper = fill(...PAPER, { side: THREE.DoubleSide });
  const accent = fill(...ACCENT);
  const sand = fill(...SAND);

  const plane = paperPlane(paper);
  plane.scale.setScalar(1.25);
  group.add(plane);

  const path = (a: number, out: THREE.Vector3) =>
    out.set(Math.cos(a) * 3.6, Math.sin(a * 2) * 0.9 + Math.sin(a) * 0.6, Math.sin(a) * 2.0);
  const a0 = new THREE.Vector3(), a1 = new THREE.Vector3();
  const pts: number[] = [];
  for (let i = 0; i < 80; i += 2) {
    path((i / 80) * Math.PI * 2, a0);
    path(((i + 1) / 80) * Math.PI * 2, a1);
    pts.push(a0.x, a0.y, a0.z, a1.x, a1.y, a1.z);
  }
  group.add(new THREE.LineSegments(segs(pts), lineMat({ amp: 0.03, opacity: 0.5 })));

  // an envelope waiting to be opened
  const env = new THREE.Group();
  env.add(prop(box(1.9, 1.25, 0.08).translate(0, -0.625, 0), sand));
  env.add(new THREE.LineSegments(segs([-0.95, 0.625, 0.045, 0, -0.08, 0.045, 0, -0.08, 0.045, 0.95, 0.625, 0.045]), lineMat({ amp: 0.012 })));
  const seal = hull(new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), accent), 0.02);
  seal.scale.z = 0.4;
  seal.position.set(0, -0.08, 0.05);
  env.add(seal);
  group.add(env);

  const p = new THREE.Vector3(), q = new THREE.Vector3(), origin = new THREE.Vector3();
  return {
    group,
    update(t) {
      const a = t * 0.45;
      path(a, p);
      path(a + 0.05, q);
      plane.position.copy(p);
      plane.lookAt(q.add(group.getWorldPosition(origin)));
      plane.rotateZ(Math.cos(a) * 0.5);
      env.rotation.set(Math.sin(t * 0.7) * 0.12, Math.sin(t * 0.5) * 0.35, 0);
      env.position.y = Math.sin(t * 1.1) * 0.12;
    },
  };
}
