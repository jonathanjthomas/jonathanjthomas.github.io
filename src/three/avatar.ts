/**
 * A procedural, Memoji-style bust that waves, blinks, breathes and follows
 * the pointer. Built entirely from primitives — no model files to download.
 */
import * as THREE from "three";
import { avatar as cfg } from "@/content";
import { fill, flat, hull } from "./style";

const HEAD = { sx: 0.93, sy: 1.03, sz: 0.95 };

/** z of the head surface at face coordinates (x, y). */
function headZ(x: number, y: number) {
  const y0 = y / HEAD.sy;
  const t = Math.max(0, -y0);
  const x0 = x / (HEAD.sx * (1 - 0.16 * t * t));
  const z0 = Math.sqrt(Math.max(0, 1 - x0 * x0 - y0 * y0));
  return z0 * HEAD.sz * (1 - 0.08 * t);
}

/** Wrap a flat shape onto the face. */
function wrap(geo: THREE.BufferGeometry, ox: number, oy: number, lift: number) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + ox;
    const y = p.getY(i) + oy;
    p.setXYZ(i, x, y, headZ(x, y) + lift);
  }
  geo.computeVertexNormals();
  return geo;
}

export function createAvatar() {
  const root = new THREE.Group();

  const skin = fill(cfg.skin, cfg.skin, { glow: 0.5, hatch: 0.8 });
  const skinShade = fill(cfg.skinShade, cfg.skinShade, { glow: 0.4, hatch: 0.8 });
  const hair = fill(cfg.hair, 0x241a2e, { glow: 0.8, hatch: 0 });
  const shirt = fill(cfg.shirtLight, cfg.shirtDark, { glow: 0.9 });
  const shirtTrim = fill(0x8e3a1c, 0x1b2a78, { glow: 0.9 });
  const white = fill(0xf4efe4, 0xd9d4ca, { glow: 0, hatch: 0 });
  const iris = fill(cfg.eyes, cfg.eyes, { glow: 0.2, hatch: 0 });
  const black = flat(0x120c0a, 0x0a0608, 1);
  const glint = flat(0xffffff, 0xffffff, 1);
  const mouthMat = flat(0x5a1f1a, 0x4a1420, 1);
  const teethMat = flat(0xf7f2e8, 0xd6d1c8, 1);

  // ── head ────────────────────────────────────────────────────────────────
  const head = new THREE.Group();
  head.position.set(0, -0.95, 0); // pivot at the neck
  root.add(head);
  const face = new THREE.Group();
  face.position.y = 0.95;
  head.add(face);

  const headGeo = new THREE.SphereGeometry(1, 56, 40);
  {
    const p = headGeo.attributes.position;
    const n = headGeo.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const t = Math.max(0, -y);
      p.setXYZ(i, x * HEAD.sx * (1 - 0.16 * t * t), y * HEAD.sy, z * HEAD.sz * (1 - 0.08 * t));
      n.setXYZ(i, x, y, z);
    }
  }
  face.add(hull(new THREE.Mesh(headGeo, skin), 0.04));

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), skin);
    ear.scale.set(0.13, 0.23, 0.16);
    ear.position.set(s * 0.93, -0.02, -0.04);
    ear.rotation.z = s * -0.12;
    face.add(hull(ear, 0.04));
    const inner = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), skinShade);
    inner.scale.set(0.05, 0.13, 0.08);
    inner.position.set(s * 1.0, -0.02, 0.04);
    face.add(inner);
  }

  // hair: a tilted cap plus a swept quiff for volume
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 20, 0, Math.PI * 2, 0, 1.36), hair);
  cap.scale.set(0.985, 1.1, 1.02);
  cap.rotation.x = -0.4;
  cap.position.set(0, 0.03, -0.01);
  face.add(hull(cap, 0.04));
  const tufts: Array<[number, number, number, number, number, number, number]> = [
    // x, y, z, sx, sy, sz, rotZ
    [0.02, 0.9, 0.5, 0.62, 0.3, 0.46, 0.12],
    [-0.4, 0.84, 0.42, 0.42, 0.26, 0.42, 0.5],
    [0.44, 0.8, 0.4, 0.4, 0.24, 0.42, -0.45],
    [0.1, 1.02, 0.12, 0.6, 0.26, 0.6, 0.08],
    [-0.72, 0.42, 0.2, 0.2, 0.36, 0.42, 0.1],
    [0.72, 0.42, 0.2, 0.2, 0.36, 0.42, -0.1],
  ];
  const tuftGeo = new THREE.SphereGeometry(1, 20, 14);
  for (const [x, y, z, sx, sy, sz, rz] of tufts) {
    const m = new THREE.Mesh(tuftGeo, hair);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    m.rotation.z = rz;
    face.add(hull(m, 0.04));
  }

  // eyes
  const eyes: THREE.Group[] = [];
  const pupils: THREE.Group[] = [];
  const eyeGeo = new THREE.SphereGeometry(1, 24, 18);
  for (const s of [-1, 1]) {
    const eye = new THREE.Group();
    const ex = s * 0.345, ey = 0.1;
    eye.position.set(ex, ey, headZ(ex, ey) - 0.05);
    const ball = new THREE.Mesh(eyeGeo, white);
    ball.scale.set(0.185, 0.215, 0.11);
    eye.add(hull(ball, 0.022));
    const look = new THREE.Group();
    look.position.z = 0.085;
    const ir = new THREE.Mesh(eyeGeo, iris);
    ir.scale.set(0.108, 0.118, 0.04);
    const pu = new THREE.Mesh(eyeGeo, black);
    pu.scale.set(0.058, 0.064, 0.02);
    pu.position.z = 0.028;
    const gl = new THREE.Mesh(eyeGeo, glint);
    gl.scale.setScalar(0.026);
    gl.position.set(0.04, 0.05, 0.045);
    look.add(ir, pu, gl);
    eye.add(look);
    face.add(eye);
    eyes.push(eye);
    pupils.push(look);
  }

  // brows
  const brows: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.25, 4, 10), hair);
    const bx = s * 0.36, by = 0.43;
    b.position.set(bx, by, headZ(bx, by) + 0.015);
    b.rotation.set(0.1, s * 0.3, Math.PI / 2 + s * 0.14);
    face.add(b);
    brows.push(b);
  }

  // nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), skinShade);
  nose.scale.set(0.105, 0.12, 0.12);
  nose.position.set(0, -0.13, headZ(0, -0.13) + 0.02);
  face.add(nose);

  // open smile, wrapped onto the face
  const mouth = new THREE.Group();
  {
    const s = new THREE.Shape();
    s.moveTo(-0.31, 0.05);
    s.quadraticCurveTo(0, -0.05, 0.31, 0.05);
    s.bezierCurveTo(0.27, -0.3, -0.27, -0.3, -0.31, 0.05);
    mouth.add(new THREE.Mesh(wrap(new THREE.ShapeGeometry(s, 20), 0, -0.44, 0.006), mouthMat));
    const t = new THREE.Shape();
    t.moveTo(-0.26, 0.015);
    t.quadraticCurveTo(0, -0.07, 0.26, 0.015);
    t.quadraticCurveTo(0, -0.17, -0.26, 0.015);
    mouth.add(new THREE.Mesh(wrap(new THREE.ShapeGeometry(t, 16), 0, -0.44, 0.012), teethMat));
  }
  face.add(mouth);

  // ── body ────────────────────────────────────────────────────────────────
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.7, 24), skinShade);
  neck.position.y = -1.18;
  root.add(hull(neck, 0.04));

  const torso = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), shirt);
  torso.scale.set(1.5, 1.0, 0.82);
  torso.position.y = -2.32;
  root.add(hull(torso, 0.04));

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.1, 12, 32), shirtTrim);
  collar.rotation.x = Math.PI / 2 - 0.12;
  collar.position.set(0, -1.46, 0.02);
  root.add(hull(collar, 0.035));

  // ── waving arm (the avatar's left, the viewer's right) ──────────────────
  const arm = new THREE.Group();
  arm.position.set(1.52, -1.95, 0.42);
  root.add(arm);

  const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 16), shirt);
  arm.add(hull(elbow, 0.04));
  const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.7, 6, 16), shirt);
  fore.position.y = 0.52;
  arm.add(hull(fore, 0.04));
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.065, 10, 24), shirtTrim);
  cuff.rotation.x = Math.PI / 2;
  cuff.position.y = 1.02;
  arm.add(hull(cuff, 0.03));

  const hand = new THREE.Group();
  hand.position.y = 1.08;
  arm.add(hand);
  const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), skin);
  palm.scale.set(0.275, 0.3, 0.13);
  palm.position.y = 0.26;
  hand.add(hull(palm, 0.035));
  const fingers: Array<[number, number, number]> = [
    // x, length, fan
    [-0.185, 0.2, 0.2],
    [-0.065, 0.27, 0.06],
    [0.06, 0.29, -0.05],
    [0.18, 0.24, -0.2],
  ];
  for (const [x, len, fan] of fingers) {
    const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, len, 4, 10), skin);
    f.position.set(x - Math.sin(fan) * len * 0.5, 0.46 + len * 0.5, 0);
    f.rotation.z = fan;
    hand.add(hull(f, 0.035));
  }
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.18, 4, 10), skin);
  thumb.position.set(-0.3, 0.22, 0.02);
  thumb.rotation.z = 0.95;
  hand.add(hull(thumb, 0.035));

  // ── life ────────────────────────────────────────────────────────────────
  const look = new THREE.Vector2();
  let nextBlink = 1.6;
  let blink = 0;

  function update(t: number, dt: number, px: number, py: number, calm: boolean) {
    const k = 1 - Math.exp(-dt * 5);
    look.x += (px - look.x) * k;
    look.y += (py - look.y) * k;

    // waving comes in bursts, like a person would
    const cycle = t % 5.2;
    const env = calm ? 0.25 : THREE.MathUtils.smoothstep(cycle, 0, 0.5) * (1 - THREE.MathUtils.smoothstep(cycle, 2.9, 3.6));
    const w = Math.sin(t * 9.2);
    arm.rotation.z = -0.2 + w * 0.2 * env + Math.sin(t * 1.3) * 0.03;
    arm.rotation.x = -0.05 + Math.sin(t * 1.1) * 0.03;
    hand.rotation.z = Math.sin(t * 9.2 - 0.7) * 0.3 * env;

    head.rotation.y = look.x * 0.42 + Math.sin(t * 0.7) * 0.05;
    head.rotation.x = -look.y * 0.22 + Math.sin(t * 0.9) * 0.025;
    head.rotation.z = 0.07 * env + Math.sin(t * 0.6) * 0.025 - look.x * 0.05;

    const breath = Math.sin(t * 1.7);
    torso.scale.y = 1.0 + breath * 0.012;
    root.position.y = breath * 0.018;

    for (let i = 0; i < 2; i++) {
      pupils[i].position.x = look.x * 0.045;
      pupils[i].position.y = look.y * 0.04;
      brows[i].position.y = 0.43 + env * 0.035 + look.y * 0.02;
    }

    nextBlink -= dt;
    if (nextBlink <= 0) {
      blink = 1;
      nextBlink = 2.2 + Math.random() * 3.4;
    }
    blink = Math.max(0, blink - dt * 7);
    const lid = 1 - Math.sin(Math.min(1, blink) * Math.PI) * 0.92;
    eyes[0].scale.y = eyes[1].scale.y = lid;
    mouth.scale.y = 1 + env * 0.08;
  }

  return { root, update };
}
