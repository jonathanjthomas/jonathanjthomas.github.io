/**
 * One renderer, one scene, one camera on a journey.
 *
 * The page tells the engine where the reader is (`station`, the blend toward
 * the next one, and progress inside the current one); the engine flies the
 * camera between set pieces and only draws the ones in view.
 */
import * as THREE from "three";
import type { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { createAvatar } from "./avatar";
import { applyTheme, G, PALETTE, type ThemeName } from "./style";
import { createCampus, createCareer, createPapers, createUniverse } from "./worlds";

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
  projectCount: number;
  reducedMotion: boolean;
};

const HERO = 0, CAREER = 1, CAMPUS = 2, PAPERS = 3, UNIVERSE = 4, CONTACT = 5;

const C = [
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(16, -12, -14),
  new THREE.Vector3(-14, -26, -26),
  new THREE.Vector3(10, -42, -34),
  new THREE.Vector3(0, -60, -50),
];

type Pose = { pos: THREE.Vector3; tgt: THREE.Vector3; lx: number; ly: number };
const mkPose = (): Pose => ({ pos: new THREE.Vector3(), tgt: new THREE.Vector3(), lx: 0, ly: 0 });
const smoother = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);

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
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 260);

  // ── set pieces ───────────────────────────────────────────────────────────
  const avatar = createAvatar();
  scene.add(avatar.root);

  const career = createCareer();
  career.group.position.copy(C[CAREER]);
  const campus = createCampus();
  campus.group.position.copy(C[CAMPUS]);
  const papers = createPapers();
  papers.group.position.copy(C[PAPERS]);
  const universe = createUniverse(opts.projectCount);
  universe.group.position.copy(C[UNIVERSE]);
  scene.add(career.group, campus.group, papers.group, universe.group);

  const contactAt = new THREE.Vector3(0, 0, universe.endZ - 16).add(C[UNIVERSE]);
  const planetWorld = universe.centers.map((c) => c.clone().add(C[UNIVERSE]));

  // ── theme ────────────────────────────────────────────────────────────────
  let theme = opts.theme;
  let composer: EffectComposer | null = null;
  let composerLoading = false;
  let lowPower = false;
  let width = 1, height = 1, dpr = 1, aspect = 1, mobile = false;

  async function ensureComposer() {
    if (composer || composerLoading || lowPower) return;
    composerLoading = true;
    const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }] = await Promise.all([
      import("three/examples/jsm/postprocessing/EffectComposer.js"),
      import("three/examples/jsm/postprocessing/RenderPass.js"),
      import("three/examples/jsm/postprocessing/UnrealBloomPass.js"),
      import("three/examples/jsm/postprocessing/OutputPass.js"),
    ]);
    const target = new THREE.WebGLRenderTarget(Math.max(2, width * dpr), Math.max(2, height * dpr), {
      type: THREE.HalfFloatType,
      samples: 4,
    });
    const c = new EffectComposer(renderer, target);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.62, 0.55, 0.8));
    c.addPass(new OutputPass());
    c.setPixelRatio(dpr);
    c.setSize(width, height);
    composer = c;
    composerLoading = false;
  }

  function setTheme(t: ThemeName) {
    theme = t;
    applyTheme(t);
    universe.setTheme(t === "dark");
    (scene.background as THREE.Color).set(PALETTE[t].bg);
    if (t === "dark") void ensureComposer();
  }

  function resize() {
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.75);
    aspect = width / height;
    mobile = aspect < 1;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    composer?.setPixelRatio(dpr);
    composer?.setSize(width, height);
    G.uPx.value = dpr;
    camera.aspect = aspect;
  }

  // ── camera choreography ──────────────────────────────────────────────────
  const tmp = new THREE.Vector3();

  /** Camera pose for station `i` at local progress `u`. */
  function stationPose(i: number, u: number, out: Pose) {
    // pull back when the subject has less room: portrait screens, squarish windows
    const far = Math.max(1, (mobile ? 0.66 : 1.55) / aspect);
    switch (i) {
      case HERO:
        out.tgt.set(0, -0.75, 0);
        out.pos.set(0, 0.15, 8.6 * far).add(out.tgt);
        out.lx = mobile ? 0 : 0.46;
        out.ly = mobile ? 0.4 : -0.02;
        break;
      case CAREER:
        out.tgt.copy(C[CAREER]).y += 2.9;
        out.pos.set(0, 2.4, 16.5 * far).add(out.tgt);
        out.lx = mobile ? 0 : 0.5;
        out.ly = mobile ? 0.52 : 0;
        break;
      case CAMPUS:
        out.tgt.copy(C[CAMPUS]).y += 1.9;
        out.pos.set(-1.5, 3.4, 16 * (mobile ? far * 1.25 : 1)).add(out.tgt);
        out.lx = mobile ? 0 : -0.5;
        out.ly = mobile ? 0.55 : 0;
        break;
      case PAPERS:
        out.tgt.copy(C[PAPERS]);
        out.pos.set(0, 0, 14).add(out.tgt);
        out.lx = 0;
        out.ly = 0;
        break;
      case UNIVERSE: {
        // overview first, then one stop per planet
        const n = planetWorld.length;
        const s = u * n;
        const k = Math.min(n - 1, Math.floor(s));
        const e = smoother(THREE.MathUtils.smoothstep(s - k, 0.12, 0.88));
        const stop = (j: number, p: THREE.Vector3, tg: THREE.Vector3) => {
          if (j < 0) {
            tg.copy(C[UNIVERSE]).add(tmp.set(0, -0.5, -22));
            p.copy(C[UNIVERSE]).add(tmp.set(0, 4.5, 12));
          } else {
            const side = j % 2 ? 1 : -1;
            tg.copy(planetWorld[j]);
            p.copy(planetWorld[j]).add(tmp.set(-side * 1.6, 0.9, 7.4 * far));
          }
        };
        stop(k - 1, pA, tA);
        stop(k, pB, tB);
        out.pos.lerpVectors(pA, pB, e);
        out.tgt.lerpVectors(tA, tB, e);
        out.pos.y += Math.sin(e * Math.PI) * 1.2;
        const side = k % 2 ? 1 : -1;
        const sidePrev = k - 1 < 0 ? 0 : -side;
        // nudge each world off-centre so its card has room
        // (on narrower windows the card sits underneath, so lift the world instead)
        const beside = !mobile && width > 1080;
        out.lx = beside ? THREE.MathUtils.lerp(sidePrev * 0.26, side * 0.26, e) : 0;
        out.ly = beside ? 0.05 : 0.34;
        break;
      }
      default:
        out.tgt.copy(contactAt).y -= 0.75;
        out.pos.set(0, 0.15, 8.6 * far).add(out.tgt);
        out.lx = mobile ? 0 : 0.5;
        out.ly = mobile ? 0.42 : -0.02;
    }
  }
  const pA = new THREE.Vector3(), pB = new THREE.Vector3(), tA = new THREE.Vector3(), tB = new THREE.Vector3();

  const from = mkPose(), to = mkPose(), want = mkPose(), cur = mkPose();
  let first = true;
  const pointer = new THREE.Vector2();
  const pointerSmooth = new THREE.Vector2();
  const screens = new Float32Array(opts.projectCount * 4);
  const v = new THREE.Vector3();
  let focus = -1;

  let last = performance.now();
  let time = 0;
  let slow = 0;
  let frames = 0;

  function frame(s: ScrollState) {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += dt;
    G.uStep.value = opts.reducedMotion ? 0 : Math.floor(time * 7);

    // adaptive quality: if we can't hold ~40fps, drop resolution and bloom
    frames++;
    if (frames > 30 && !lowPower) {
      slow = dt > 0.028 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 45) {
        lowPower = true;
        composer?.dispose();
        composer = null;
        resize();
      }
    }

    stationPose(s.i, s.u, from);
    if (s.f > 0 && s.i < CONTACT) {
      stationPose(s.i + 1, 0, to);
      const e = smoother(s.f);
      want.pos.lerpVectors(from.pos, to.pos, e);
      want.tgt.lerpVectors(from.tgt, to.tgt, e);
      want.lx = THREE.MathUtils.lerp(from.lx, to.lx, e);
      want.ly = THREE.MathUtils.lerp(from.ly, to.ly, e);
      // swing wide through the turn
      const arc = Math.sin(e * Math.PI);
      want.pos.z += arc * 5;
      want.pos.x += arc * (s.i % 2 ? -3 : 3);
    } else {
      want.pos.copy(from.pos);
      want.tgt.copy(from.tgt);
      want.lx = from.lx;
      want.ly = from.ly;
    }

    const k = first || opts.reducedMotion ? 1 : 1 - Math.exp(-dt * 5.5);
    first = false;
    cur.pos.lerp(want.pos, k);
    cur.tgt.lerp(want.tgt, k);
    cur.lx += (want.lx - cur.lx) * k;
    cur.ly += (want.ly - cur.ly) * k;

    pointerSmooth.lerp(pointer, 1 - Math.exp(-dt * 3));
    camera.position.copy(cur.pos);
    camera.position.x += pointerSmooth.x * 0.35;
    camera.position.y += pointerSmooth.y * 0.2;
    camera.lookAt(cur.tgt);
    const roll = s.f > 0 ? Math.sin(smoother(s.f) * Math.PI) * 0.1 * (s.i % 2 ? -1 : 1) : 0;
    camera.rotateZ(roll);
    camera.updateProjectionMatrix();
    // lens shift: slides the subject across the frame without distorting it
    camera.projectionMatrix.elements[8] = -cur.lx;
    camera.projectionMatrix.elements[9] = -cur.ly;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

    // what's on stage
    const p = s.i + s.f;
    const near = (i: number, pad = 0.999) => Math.abs(p - i) < pad;
    const atContact = p > 2.5;
    avatar.root.visible = atContact ? p > 4.02 : p < 0.999;
    career.group.visible = near(CAREER);
    campus.group.visible = near(CAMPUS);
    papers.group.visible = near(PAPERS);
    universe.group.visible = p > 3.02;

    if (avatar.root.visible) {
      avatar.root.position.copy(atContact ? contactAt : C[HERO]);
      const by = avatar.root.position.y;
      avatar.update(time, dt, pointerSmooth.x, pointerSmooth.y, opts.reducedMotion);
      avatar.root.position.y += by;
    }
    if (career.group.visible) career.update(time, dt, s.i === CAREER ? s.u : s.i < CAREER ? 0 : 1);
    if (campus.group.visible) campus.update(time, dt, s.i === CAMPUS ? s.u : s.i < CAMPUS ? 0 : 1);
    if (papers.group.visible) papers.update(time, dt, s.i === PAPERS ? s.u : s.i < PAPERS ? 0 : 1);
    if (universe.group.visible) universe.update(time);

    // project the planets to the screen for the DOM labels
    focus = -1;
    const labelsOn = s.i === UNIVERSE && s.f < 0.25;
    if (labelsOn) focus = Math.round(s.u * planetWorld.length) - 1;
    camera.updateMatrixWorld();
    for (let j = 0; j < planetWorld.length; j++) {
      v.copy(planetWorld[j]).applyMatrix4(camera.matrixWorldInverse);
      const dist = -v.z;
      v.applyMatrix4(camera.projectionMatrix);
      const on = labelsOn && dist > 2 && dist < 46 && Math.abs(v.x) < 1.15 && Math.abs(v.y) < 1.15;
      screens[j * 4] = (v.x * 0.5 + 0.5) * width;
      screens[j * 4 + 1] = (-v.y * 0.5 + 0.5) * height;
      screens[j * 4 + 2] = dist;
      screens[j * 4 + 3] = on ? 1 : 0;
    }

    if (theme === "dark" && composer) composer.render(dt);
    else renderer.render(scene, camera);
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
    get focus() {
      return focus;
    },
    get mobile() {
      return mobile;
    },
    dispose() {
      composer?.dispose();
      renderer.dispose();
    },
  };
}

export type Engine = ReturnType<typeof createEngine>;
