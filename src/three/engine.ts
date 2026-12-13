/**
 * One renderer, one scene, one camera on a journey.
 *
 * The page tells the engine where the reader is (`i`: which section, `f`: the
 * blend toward the next one, `u`: progress inside the current one); the engine
 * flies the camera between set pieces and only draws the ones in view.
 *
 * See docs/DESIGN_SYSTEM.md §6 for how to add a station.
 */
import * as THREE from "three";
import { applyTheme, G, PALETTE, type ThemeName } from "./style";
import { createPapers, type World } from "./worlds";

export type ScrollState = {
  /** index of the section being held */
  i: number;
  /** 0..1 blend toward section i + 1 */
  f: number;
  /** 0..1 progress inside section i */
  u: number;
};

export type EngineOptions = {
  theme: ThemeName;
  /** section ids in page order — one camera station each */
  stations: string[];
  reducedMotion: boolean;
};

type Pose = { pos: THREE.Vector3; tgt: THREE.Vector3; lx: number; ly: number; roll: number };
const mkPose = (): Pose => ({ pos: new THREE.Vector3(), tgt: new THREE.Vector3(), lx: 0, ly: 0, roll: 0 });
const smoother = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);

/**
 * Framing per station: where the camera sits relative to the
 * subject, and which side of the frame the subject is pushed to so the text
 * has the other side. `lens` is [desktop x, mobile y] in NDC units.
 */
const FRAMING: Record<string, { look: [number, number, number]; cam: [number, number, number]; lens: [number, number]; mobileFar?: number }> = {
  // the hero carries its own illustrated portrait, so the camera rests on plain desk
  hello: { look: [0, 0, 0], cam: [0, 0, 14], lens: [0, 0] },
  // stations with no set piece: the camera rests over plain desk while the sheets are read
  work: { look: [0, 0, 0], cam: [0, 0, 14], lens: [0, 0] },
  experience: { look: [0, 0, 0], cam: [0, 0, 14], lens: [0, 0] },
  research: { look: [0, 0, 0], cam: [0, 0, 14], lens: [0, 0] },
  toolbox: { look: [0, 0, 0], cam: [0, 0, 14], lens: [0, 0] },
  contact: { look: [0, 0, 0], cam: [0, 0, 14], lens: [0, 0] },
};

export function createEngine(canvas: HTMLCanvasElement, opts: EngineOptions) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
    stencil: false,
  });
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 400);

  // ── stations ─────────────────────────────────────────────────────────────
  const ids = opts.stations;
  const makers: Record<string, () => World> = {
    research: createPapers,
  };

  // lay the stations out on a descending zig-zag
  const centers: THREE.Vector3[] = [];
  const worlds: Array<World | null> = [];
  const cursor = new THREE.Vector3(0, 0, 0);
  ids.forEach((id, i) => {
    if (i > 0) cursor.add(new THREE.Vector3(i % 2 ? 15 : -15, -14, -11));
    centers.push(cursor.clone());
    const w = makers[id]?.() ?? null;
    if (w) {
      w.group.position.copy(cursor);
      scene.add(w.group);
    }
    worlds.push(w);
  });

  // ── theme / size ─────────────────────────────────────────────────────────
  let lowPower = false;
  let width = 1, height = 1, dpr = 1, aspect = 1, mobile = false;

  function setTheme(t: ThemeName) {
    applyTheme(t);
    (scene.background as THREE.Color).set(PALETTE[t].bg);
  }

  function resize() {
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.75);
    aspect = width / height;
    mobile = aspect < 1;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    G.uPx.value = dpr;
    camera.aspect = aspect;
    for (const w of worlds) w?.setLayout?.(mobile);
  }

  // ── camera choreography ──────────────────────────────────────────────────
  const tmp = new THREE.Vector3();
  const pA = mkPose(), pB = mkPose();

  /** Camera pose for station `i` at local progress `u`. */
  function stationPose(i: number, u: number, out: Pose) {
    // pull back when the subject has less room: portrait screens, squarish windows
    const far = Math.max(1, (mobile ? 0.66 : 1.55) / aspect);
    out.roll = 0;
    const fr = FRAMING[ids[i]] ?? FRAMING.research;
    const mf = mobile ? far * (fr.mobileFar ?? 1) : far;
    out.tgt.copy(centers[i]).add(tmp.set(...fr.look));
    out.pos.set(fr.cam[0], fr.cam[1], fr.cam[2] * mf).add(out.tgt);
    out.lx = mobile ? 0 : fr.lens[0];
    out.ly = mobile ? fr.lens[1] : 0;
  }

  const from = mkPose(), to = mkPose(), want = mkPose(), cur = mkPose();
  let first = true;
  const pointer = new THREE.Vector2();
  const pointerSmooth = new THREE.Vector2();

  let last = performance.now();
  let time = 0;
  let slow = 0;
  let frames = 0;

  function frame(s: ScrollState) {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += dt;
    G.uStep.value = opts.reducedMotion ? 0 : Math.floor(time * 4);

    // adaptive quality: if we can't hold ~35fps, render at 1× from now on
    frames++;
    if (frames > 30 && !lowPower) {
      slow = dt > 0.028 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 45) {
        lowPower = true;
        resize();
      }
    }

    stationPose(s.i, s.u, from);
    if (s.f > 0 && s.i < ids.length - 1) {
      stationPose(s.i + 1, 0, to);
      const e = smoother(s.f);
      want.pos.lerpVectors(from.pos, to.pos, e);
      want.tgt.lerpVectors(from.tgt, to.tgt, e);
      want.lx = THREE.MathUtils.lerp(from.lx, to.lx, e);
      want.ly = THREE.MathUtils.lerp(from.ly, to.ly, e);
      // swing wide and bank through the turn
      const arc = Math.sin(e * Math.PI);
      want.pos.z += arc * 5;
      want.pos.x += arc * (s.i % 2 ? -3 : 3);
      want.roll = THREE.MathUtils.lerp(from.roll, to.roll, e) + arc * 0.06 * (s.i % 2 ? -1 : 1);
    } else {
      want.pos.copy(from.pos);
      want.tgt.copy(from.tgt);
      want.lx = from.lx;
      want.ly = from.ly;
      want.roll = from.roll;
    }

    // ease toward the target so wheel steps become one fluid move
    const k = first || opts.reducedMotion ? 1 : 1 - Math.exp(-dt * 3.2);
    first = false;
    cur.pos.lerp(want.pos, k);
    cur.tgt.lerp(want.tgt, k);
    cur.lx += (want.lx - cur.lx) * k;
    cur.ly += (want.ly - cur.ly) * k;
    cur.roll += (want.roll - cur.roll) * k;

    pointerSmooth.lerp(pointer, 1 - Math.exp(-dt * 1.6));
    camera.position.copy(cur.pos);
    camera.position.x += pointerSmooth.x * 0.35;
    camera.position.y += pointerSmooth.y * 0.2;
    camera.lookAt(cur.tgt);
    camera.rotateZ(cur.roll);
    camera.updateProjectionMatrix();
    // lens shift: slides the subject across the frame without distorting it
    camera.projectionMatrix.elements[8] = -cur.lx;
    camera.projectionMatrix.elements[9] = -cur.ly;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

    // only what's on stage gets updated and drawn
    const p = s.i + s.f;
    worlds.forEach((w, i) => {
      if (!w) return;
      w.group.visible = Math.abs(p - i) < 0.999;
      if (w.group.visible) w.update(time, dt, s.i === i ? s.u : s.i < i ? 0 : 1);
    });
    renderer.render(scene, camera);
  }

  setTheme(opts.theme);
  resize();

  return {
    frame,
    resize,
    setTheme,
    setPointer(x: number, y: number) {
      pointer.set(x, y);
    },
    /** jump the camera straight to its target (used after an instant scroll) */
    snap() {
      first = true;
    },
    dispose() {
      renderer.dispose();
    },
  };
}

export type Engine = ReturnType<typeof createEngine>;
