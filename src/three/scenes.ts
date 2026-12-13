/**
 * The opening set piece: a pop-up folio.
 *
 * A journal lies open on the desk. As the page loads its leaves open, then an
 * evidence graph rises out of the paper on thin stems, like a pop-up book:
 * small "evidence" nodes, joined by hairlines, all feeding one oxblood "claim"
 * at the top. Facts travel up the lines toward it. It is the research (graph
 * retrieval for fact-checking) told as an object, in the journal's own ink.
 */
import * as THREE from "three";
import { edges, fill, flat, hull, lineMat, prop, rng, segs } from "./style";
import { ACCENT, PAPER, SAND, WASH_BLUE, type World } from "./worlds";

const PAGE_W = 4.2;
const PAGE_D = 5.6;
const OPEN = 0.13; // each leaf rises this far (radians) from flat: a gentle V

/** Typeset lines on one leaf, drawn just above its surface. */
function typeset(seed: number, side: number) {
  const r = rng(seed);
  const pts: number[] = [];
  const y = 0.031;
  const x0 = side < 0 ? -PAGE_W + 0.45 : 0.45;
  const x1 = side < 0 ? -0.45 : PAGE_W - 0.45;
  const z0 = -PAGE_D / 2 + 0.5;
  // running head and a title block
  pts.push(x0, y, z0, x1, y, z0);
  pts.push(x0, y, z0 + 0.35, x0 + (x1 - x0) * 0.7, y, z0 + 0.35);
  pts.push(x0, y, z0 + 0.55, x0 + (x1 - x0) * 0.45, y, z0 + 0.55);
  // two columns of text
  const mid = (x0 + x1) / 2;
  for (let col = 0; col < 2; col++) {
    const a = col ? mid + 0.12 : x0;
    const b = col ? x1 : mid - 0.12;
    for (let i = 0; i < 20; i++) {
      const z = z0 + 0.95 + i * 0.19;
      if (z > PAGE_D / 2 - 0.4) break;
      const end = i % 7 === 6 ? a + (b - a) * (0.3 + r() * 0.4) : b - r() * 0.15;
      pts.push(a, y, z, end, y, z);
    }
  }
  return segs(pts);
}

export function createHalo(): World {
  const group = new THREE.Group();
  const book = new THREE.Group();
  group.add(book);
  const r = rng(11);

  const paper = fill(...PAPER, { hatch: 0.25 });
  const cover = fill(...WASH_BLUE, { hatch: 0.5 });
  const sand = fill(...SAND, { hatch: 0.4 });
  const accent = fill(...ACCENT, { hatch: 0.6 });

  // ── the folio: a cover, a block of pages, and two leaves hinged at the spine
  const coverMesh = prop(new THREE.BoxGeometry(PAGE_W * 2 + 0.5, 0.12, PAGE_D + 0.4), cover, { angle: 20, amp: 0.004 });
  coverMesh.position.y = -0.2;
  book.add(coverMesh);
  const leaves: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const hinge = new THREE.Group();
    // a few sheets under the top one so the page edge reads as a block
    for (let k = 0; k < 3; k++) {
      const g = new THREE.BoxGeometry(PAGE_W, 0.05, PAGE_D - k * 0.04).translate((side * PAGE_W) / 2, -0.06 * (k + 1), 0);
      hinge.add(prop(g, k ? sand : paper, { angle: 20, amp: 0.003, opacity: k ? 0.6 : 1 }));
    }
    const top = new THREE.BoxGeometry(PAGE_W, 0.05, PAGE_D).translate((side * PAGE_W) / 2, 0, 0);
    hinge.add(prop(top, paper, { angle: 20, amp: 0.003 }));
    hinge.add(new THREE.LineSegments(typeset(side < 0 ? 3 : 5, side), lineMat({ amp: 0.002, opacity: 0.5 })));
    hinge.userData.side = side;
    hinge.rotation.z = side * 1.35; // starts standing, nearly closed
    book.add(hinge);
    leaves.push(hinge);
  }

  // ── the evidence graph that pops up out of the right-hand page
  type Node = { m: THREE.Mesh; base: THREE.Vector3; top: THREE.Vector3; at: number; size: number; phase: number };
  const nodes: Node[] = [];
  const nodeMat = fill(...PAPER, { hatch: 0.6 });
  const sphere = new THREE.SphereGeometry(1, 20, 14);
  const N = 14;
  for (let i = 0; i < N; i++) {
    // scattered over both leaves, away from the spine and the edges
    const side = i % 2 ? 1 : -1;
    const x = side * (0.8 + r() * (PAGE_W - 1.5));
    const z = (r() - 0.5) * (PAGE_D - 1.6);
    const h = 1.1 + r() * 1.7;
    const base = new THREE.Vector3(x, 0.03 + Math.abs(x) * Math.sin(OPEN), z);
    const top = base.clone().setY(base.y + h);
    const m = hull(new THREE.Mesh(sphere, nodeMat), 0.035);
    m.position.copy(base);
    m.scale.setScalar(0.0001);
    book.add(m);
    nodes.push({ m, base, top, at: 1.3 + i * 0.09, size: 0.14 + r() * 0.08, phase: r() * 6.28 });
  }
  // the claim the evidence is gathered for
  const claimTop = new THREE.Vector3(0.3, 4.4, -0.2);
  const claim = prop(new THREE.IcosahedronGeometry(0.42, 0), accent, { angle: 1, accent: false, amp: 0.004 });
  claim.position.set(0.3, 0.1, -0.2);
  claim.scale.setScalar(0.0001);
  book.add(claim);

  // stems (pop-up supports) and links, rebuilt each frame while they grow
  const stemGeo = segs(new Array(N * 6).fill(0));
  book.add(new THREE.LineSegments(stemGeo, lineMat({ amp: 0.002, opacity: 0.45 })));
  const links: Array<[number, number]> = [];
  for (let i = 0; i < N; i++) {
    let best = -1, bd = Infinity;
    for (let j = 0; j < N; j++) {
      if (j === i) continue;
      const d = nodes[i].top.distanceToSquared(nodes[j].top);
      if (d < bd && !links.some(([a, b]) => (a === j && b === i))) {
        bd = d;
        best = j;
      }
    }
    if (best >= 0) links.push([i, best]);
    if (i % 3 === 0) links.push([i, -1]); // -1 = the claim
  }
  const linkGeo = segs(new Array(links.length * 6).fill(0));
  const linkLines = edges(linkGeo, { raw: true, amp: 0.004, opacity: 0.75 });
  book.add(linkLines);

  // facts travelling up toward the claim
  const pulseGeo = new THREE.SphereGeometry(0.06, 10, 8);
  const pulseMat = flat(0xa33a22, 0xe2876a);
  const pulses = Array.from({ length: 8 }, (_, i) => {
    const m = new THREE.Mesh(pulseGeo, pulseMat);
    m.visible = false;
    book.add(m);
    return { m, link: i % links.length, k: i / 8, speed: 0.35 + r() * 0.3 };
  });

  const pos = (n: number, out: THREE.Vector3) => (n < 0 ? out.copy(claim.position) : out.copy(nodes[n].m.position));
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  const smooth = (x: number) => x * x * (3 - 2 * x);
  const easeOutBack = (x: number) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
  let age = 0;
  let baseScale = 1;

  return {
    group,
    setLayout(mobile) {
      baseScale = mobile ? 1.05 : 0.78;
      group.scale.setScalar(baseScale);
    },
    update(t, dt, u) {
      age += dt;
      // 1. the leaves open
      const open = smooth(THREE.MathUtils.clamp((age - 0.15) / 1.3, 0, 1));
      for (const l of leaves) {
        const side = l.userData.side as number;
        l.rotation.z = side * THREE.MathUtils.lerp(1.35, OPEN, open);
      }
      // 2. nodes rise on their stems, one after another
      const stem = stemGeo.attributes.position as THREE.BufferAttribute;
      nodes.forEach((n, i) => {
        const k = THREE.MathUtils.clamp((age - n.at) / 0.9, 0, 1);
        const e = smooth(k);
        n.m.position.lerpVectors(n.base, n.top, e);
        n.m.position.y += Math.sin(t * 0.9 + n.phase) * 0.05 * e;
        n.m.scale.setScalar(Math.max(0.0001, n.size * easeOutBack(Math.min(1, k * 1.4))));
        stem.setXYZ(i * 2, n.base.x, n.base.y, n.base.z);
        stem.setXYZ(i * 2 + 1, n.m.position.x, n.m.position.y, n.m.position.z);
      });
      stem.needsUpdate = true;
      const ck = THREE.MathUtils.clamp((age - 2.2) / 1.1, 0, 1);
      claim.position.lerpVectors(new THREE.Vector3(0.3, 0.1, -0.2), claimTop, smooth(ck));
      claim.position.y += Math.sin(t * 0.7) * 0.08 * ck;
      claim.scale.setScalar(Math.max(0.0001, easeOutBack(ck)));
      claim.rotation.set(t * 0.25, t * 0.32, 0);
      // 3. links draw in, 4. then facts start to flow
      const drawn = THREE.MathUtils.clamp((age - 2.6) / 1.4, 0, 1);
      const lp = linkGeo.attributes.position as THREE.BufferAttribute;
      links.forEach(([i, j], q) => {
        pos(i, a);
        pos(j, b);
        lp.setXYZ(q * 2, a.x, a.y, a.z);
        lp.setXYZ(q * 2 + 1, b.x, b.y, b.z);
      });
      lp.needsUpdate = true;
      linkGeo.setDrawRange(0, Math.floor(links.length * drawn) * 2);
      for (const p of pulses) {
        p.m.visible = drawn >= 1;
        p.k += dt * p.speed;
        if (p.k > 1) {
          p.k = 0;
          p.link = Math.floor(Math.random() * links.length);
        }
        const [i, j] = links[p.link];
        pos(i, a);
        pos(j, b);
        p.m.position.lerpVectors(a, b, smooth(p.k));
      }
      // the folio turns slowly on the desk; scrolling away tips it back
      book.rotation.x = 0.5 + u * 0.25;
      book.rotation.y = -0.45 + Math.sin(t * 0.16) * 0.18 + u * 0.5;
      book.position.y = -1.6 + u * 0.8;
    },
  };
}
