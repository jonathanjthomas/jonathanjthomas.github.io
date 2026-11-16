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
import { createDesk, createHalo, createMessenger, createNotebook, createToolbox } from "./scenes";
import { applyTheme, G, PALETTE, type ThemeName } from "./style";
import { createCampus, createCareer, createPapers, createUniverse, type World } from "./worlds";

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
  projectCount: number;
  reducedMotion: boolean;
};

type Pose = { pos: THREE.Vector3; tgt: THREE.Vector3; lx: number; ly: number; roll: number };
const mkPose = (): Pose => ({ pos: new THREE.Vector3(), tgt: new THREE.Vector3(), lx: 0, ly: 0, roll: 0 });
const smoother = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);

/**
 * Framing for the simple stations: where the camera sits relative to the
 * subject, and which side of the frame the subject is pushed to so the text
 * has the other side. `lens` is [desktop x, mobile y] in NDC units.
 */
const FRAMING: Record<string, { look: [number, number, number]; cam: [number, number, number]; lens: [number, number]; mobileFar?: number }> = {
  hello: { look: [0, 0, 0], cam: [0, 0, 14.5], lens: [0, 0.46], mobileFar: 2.5 },
  about: { look: [0, 0.4, 0], cam: [0, 3.4, 14], lens: [-0.5, 0.5] },
  experience: { look: [0, 2.9, 0], cam: [0, 2.4, 16.5], lens: [0.5, 0.52] },
  education: { look: [0, 1.9, 0], cam: [-1.5, 3.4, 16], lens: [-0.5, 0.55], mobileFar: 1.25 },
  toolbox: { look: [0, -1.0, 0], cam: [0, 0.6, 16], lens: [0.5, 0.5] },
  publications: { look: [0, 0, 0], cam: [0, 0, 14], lens: [0, 0] },
  speaking: { look: [0, 1.0, 0], cam: [0, 2.6, 14], lens: [0.5, 0.5] },
  contact: { look: [0, 0, 0], cam: [0, 0.5, 12.5], lens: [0.5, 0.46] },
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
  const UNI = ids.indexOf("projects");
  const universe = createUniverse(opts.projectCount);
  const makers: Record<string, () => World> = {
    hello: createHalo,
    about: createDesk,
    experience: createCareer,
    education: createCampus,
    toolbox: createToolbox,
    publications: createPapers,
    speaking: createNotebook,
    contact: createMessenger,
  };

  // lay the stations out on a descending zig-zag; the universe is a long
  // corridor, so whatever follows it starts beyond its far end
  const centers: THREE.Vector3[] = [];
  const worlds: Array<World | null> = [];
  const cursor = new THREE.Vector3(0, 0, 0);
  const n = universe.centers.length;
  const span = (n - 1) * 15 + 10;
  const midZ = -14 - (n - 1) * 7.5;
  ids.forEach((id, i) => {
    if (i === UNI + 1 && UNI >= 0) {
      // The projects journey ends side-on, far out along +x, looking back at
      // the line of worlds. The next station sits just below that viewpoint,
      // so leaving is a short descend-and-turn rather than a dash down the corridor.
      cursor.copy(centers[UNI]).add(new THREE.Vector3(56, -15, midZ - 14));
    } else if (i > 0) cursor.add(new THREE.Vector3(i % 2 ? 15 : -15, -14, -11));
    if (i === UNI) cursor.x = 0;
    centers.push(cursor.clone());
    if (i === UNI) {
      universe.group.position.copy(cursor);
      scene.add(universe.group);
      worlds.push(null);
      return;
    }
    const w = makers[id]?.() ?? null;
    if (w) {
      w.group.position.copy(cursor);
      scene.add(w.group);
    }
    worlds.push(w);
  });

  const planetWorld = universe.centers.map((c) => c.clone().add(centers[UNI] ?? new THREE.Vector3()));
  // ── theme / size ─────────────────────────────────────────────────────────
  let lowPower = false;
  let width = 1, height = 1, dpr = 1, aspect = 1, mobile = false;

  function setTheme(t: ThemeName) {
    applyTheme(t);
    universe.setTheme(t === "dark");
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

  /** One stop on the projects journey: -1 = opening view, 0..n-1 = a world, n = the whole picture. */
  function projectStop(j: number, far: number, out: Pose) {
    const c = centers[UNI];
    const beside = !mobile && width > 1080;
    out.roll = 0;
    if (j < 0) {
      out.tgt.copy(c).add(tmp.set(0, -0.5, -22));
      out.pos.copy(c).add(tmp.set(0, 4.5, 12));
      out.lx = 0;
      out.ly = beside ? 0.05 : 0.3;
    } else if (j >= n) {
      // side-on, far enough back that every world fits; portrait screens
      // turn the camera so the line of worlds runs top to bottom instead
      const d = mobile ? span / (0.72 * 0.728) : span / (0.8 * 0.728 * aspect);
      out.tgt.copy(c).add(tmp.set(0, 0, midZ));
      out.pos.copy(c).add(tmp.set(d, d * 0.12, midZ));
      out.lx = 0;
      out.ly = mobile ? 0 : 0.1;
      out.roll = mobile ? Math.PI / 2 : 0;
    } else {
      const side = j % 2 ? 1 : -1;
      out.tgt.copy(planetWorld[j]);
      out.pos.copy(planetWorld[j]).add(tmp.set(-side * 1.6, 0.9, 7.4 * far));
      // nudge each world off-centre so its card has room beside it
      // (on narrower windows the card sits underneath, so lift the world instead)
      out.lx = beside ? side * 0.26 : 0;
      out.ly = beside ? 0.05 : 0.34;
    }
  }

  /** Camera pose for station `i` at local progress `u`. */
  function stationPose(i: number, u: number, out: Pose) {
    // pull back when the subject has less room: portrait screens, squarish windows
    const far = Math.max(1, (mobile ? 0.66 : 1.55) / aspect);
    out.roll = 0;
    if (i === UNI) {
      const s = u * (n + 1);
      const k = Math.min(n, Math.floor(s));
      const e = smoother(THREE.MathUtils.smoothstep(s - k, 0.12, 0.88));
      projectStop(k - 1, far, pA);
      projectStop(k, far, pB);
      out.pos.lerpVectors(pA.pos, pB.pos, e);
      out.tgt.lerpVectors(pA.tgt, pB.tgt, e);
      out.lx = THREE.MathUtils.lerp(pA.lx, pB.lx, e);
      out.ly = THREE.MathUtils.lerp(pA.ly, pB.ly, e);
      out.roll = THREE.MathUtils.lerp(pA.roll, pB.roll, e);
      if (k < n) out.pos.y += Math.sin(e * Math.PI) * 1.2;
      return;
    }
    const fr = FRAMING[ids[i]] ?? FRAMING.publications;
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
  const screens = new Float32Array(opts.projectCount * 4);
  const v = new THREE.Vector3();
  let focus = -1;
  let overview = 0;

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
      // (not out of the projects overview: that move is already a turn)
      const arc = s.i === UNI ? 0 : Math.sin(e * Math.PI);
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
    universe.group.visible = UNI >= 0 && p > UNI - 0.98;
    if (universe.group.visible) {
      // worlds swell for the overview, and settle again as the reader leaves it
      const target =
        s.i === UNI ? THREE.MathUtils.smoothstep(s.u * (n + 1), n - 0.7, n - 0.15) * (1 - smoother(s.f)) : 0;
      overview += (target - overview) * (1 - Math.exp(-dt * 4));
      universe.update(time, overview);
    }

    // project the planets to the screen for the DOM labels
    focus = -1;
    const labelsOn = s.i === UNI && s.f < 0.04;
    if (labelsOn) focus = Math.round(s.u * (n + 1)) - 1;
    const all = focus >= n;
    camera.updateMatrixWorld();
    for (let j = 0; j < n; j++) {
      v.copy(planetWorld[j]).applyMatrix4(camera.matrixWorldInverse);
      const dist = -v.z;
      v.applyMatrix4(camera.projectionMatrix);
      const on = labelsOn && dist > 2 && (all || dist < 46) && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
      screens[j * 4] = (v.x * 0.5 + 0.5) * width;
      screens[j * 4 + 1] = (-v.y * 0.5 + 0.5) * height;
      screens[j * 4 + 2] = all ? 10.5 : dist;
      screens[j * 4 + 3] = on ? 1 : 0;
    }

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
    /** [x, y, distance, visible] per project, refreshed every frame */
    screens,
    /** -1 = opening view, 0..n-1 = a project, n = the overview */
    get focus() {
      return focus;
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
