/**
 * The engraved look. Every object in the scene is drawn with these materials:
 * flat washes, fine hatching in the shadows, and steady ink contours.
 *
 *   light — ink on warm-white paper: hatching in the SHADOWS
 *   dark  — pale ink on navy paper: the same drawing, but because the "ink" is
 *           now lighter than the paper, hatching goes in the LIGHTS instead
 *
 * See docs/DESIGN_SYSTEM.md §5 for the reasoning behind every number here.
 */
import * as THREE from "three";

export type ThemeName = "light" | "dark";

export const PALETTE = {
  light: { bg: 0xebe6db, ink: 0x1b2238, accent: 0xa33a22 },
  dark: { bg: 0x0e1220, ink: 0xece6d8, accent: 0xe2876a },
} as const;

/** Uniforms shared (by reference) between every material. */
export const G = {
  /** 0 = light theme, 1 = dark theme */
  uMode: { value: 0 },
  /** integer that ticks ~4×/s — drives the "boiling line" wobble */
  uStep: { value: 0 },
  /** device pixel ratio, so hatching is the same size on every screen */
  uPx: { value: 1 },
  uInk: { value: new THREE.Color() },
};

const themed: Array<(t: ThemeName) => void> = [];

export function applyTheme(t: ThemeName) {
  G.uMode.value = t === "dark" ? 1 : 0;
  G.uInk.value.set(PALETTE[t].ink);
  for (const f of themed) f(t);
}

const HASH = /* glsl */ `
vec3 hash3(vec3 p){
  p = vec3(dot(p,vec3(127.1,311.7,74.7)), dot(p,vec3(269.5,183.3,246.1)), dot(p,vec3(113.5,271.9,124.6)));
  return fract(sin(p)*43758.5453) - 0.5;
}`;

const FILL_VERT = /* glsl */ `
varying vec3 vN;
void main(){
  vec4 p = vec4(position, 1.0);
  vec3 n = normal;
  #ifdef USE_INSTANCING
    p = instanceMatrix * p;
    n = mat3(instanceMatrix) * n;
  #endif
  vec4 mv = modelViewMatrix * p;
  vN = normalize(normalMatrix * n);
  gl_Position = projectionMatrix * mv;
}`;

const FILL_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uInk;
uniform float uMode;
uniform float uPx;
uniform float uHatch;
uniform float uOpacity;
varying vec3 vN;
void main(){
  vec3 N = normalize(vN);
  if(!gl_FrontFacing) N = -N;
  // the light is fixed to the camera (up, left, toward the viewer) so the
  // drawing keeps the same lighting wherever the camera flies
  float ndl = dot(N, normalize(vec3(-0.45, 0.75, 0.55)));
  // ink darkens shadows; chalk brightens lights
  float t = mix(ndl, 0.6 - ndl, uMode);
  float tone1 = smoothstep(0.38, 0.08, t);   // first layer of strokes
  float tone2 = smoothstep(-0.12, -0.42, t); // cross-hatch in the deepest tone
  // screen-space stripes, bent slightly so they don't look ruled
  vec2 fc = gl_FragCoord.xy / uPx;
  float wob = sin(fc.y * 0.045) * 2.5 + sin(fc.x * 0.07) * 1.5;
  float h1 = abs(fract((fc.x + fc.y + wob) / 6.5) - 0.5) * 2.0;
  float h2 = abs(fract((fc.x - fc.y - wob) / 6.5) - 0.5) * 2.0;
  float strokes = max(smoothstep(0.62, 0.86, h1) * tone1, smoothstep(0.62, 0.86, h2) * tone2);
  vec3 col = uColor * (1.0 + mix(-0.07, 0.1, uMode) * tone1); // a faint wash under the strokes
  col = mix(col, uInk, strokes * mix(0.5, 0.42, uMode) * uHatch);
  gl_FragColor = vec4(col, uOpacity);
  #include <colorspace_fragment>
}`;

export type FillOpts = {
  /** 0 disables hatching, 1 is full strength */
  hatch?: number;
  side?: THREE.Side;
  opacity?: number;
};

/** Surface material. `light` / `dark` are the wash colours per theme. */
export function fill(light: number, dark: number, o: FillOpts = {}) {
  const m = new THREE.ShaderMaterial({
    vertexShader: FILL_VERT,
    fragmentShader: FILL_FRAG,
    uniforms: {
      uColor: { value: new THREE.Color(light) },
      uInk: G.uInk,
      uMode: G.uMode,
      uPx: G.uPx,
      uHatch: { value: o.hatch ?? 1 },
      uOpacity: { value: o.opacity ?? 1 },
    },
    side: o.side ?? THREE.FrontSide,
    transparent: (o.opacity ?? 1) < 1,
    // push fills back a hair so edge strokes on the same surface win the depth test
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  themed.push((t) => m.uniforms.uColor.value.set(t === "dark" ? dark : light));
  return m;
}

/** Unlit, unhatched colour — for small accents (dots, pulses). */
export function flat(light: number, dark: number) {
  const m = new THREE.MeshBasicMaterial({ color: light, toneMapped: false });
  themed.push((t) => m.color.set(t === "dark" ? dark : light));
  return m;
}

const HULL_VERT = /* glsl */ `
uniform float uWidth;
uniform float uStep;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vec3 n = normalize(normalMatrix * normal);
  // line weight breathes along the contour and re-draws itself each step
  float wob = 1.0 + 0.12 * sin(dot(position, vec3(5.1, 4.3, 3.7)) + uStep * 2.1);
  // grow with distance so the contour keeps a similar weight on screen
  mv.xyz += n * uWidth * wob * (0.55 + 0.06 * -mv.z);
  gl_Position = projectionMatrix * mv;
}`;

const HULL_FRAG = /* glsl */ `
uniform vec3 uInk;
void main(){
  gl_FragColor = vec4(uInk, 1.0);
  #include <colorspace_fragment>
}`;

const hullMats = new Map<number, THREE.ShaderMaterial>();

/**
 * Silhouette contour for SMOOTH shapes (spheres, knots, capsules) which have
 * no hard edges to stroke: a copy of the mesh, pushed out along its normals
 * and drawn back-faces-only in ink ("inverted hull").
 */
export function hull<T extends THREE.Mesh>(mesh: T, width = 0.035): T {
  let m = hullMats.get(width);
  if (!m) {
    m = new THREE.ShaderMaterial({
      vertexShader: HULL_VERT,
      fragmentShader: HULL_FRAG,
      uniforms: { uWidth: { value: width }, uStep: G.uStep, uInk: G.uInk },
      side: THREE.BackSide,
    });
    hullMats.set(width, m);
  }
  const h = new THREE.Mesh(mesh.geometry, m);
  h.name = "hull";
  mesh.add(h);
  return mesh;
}

const LINE_VERT = /* glsl */ `
uniform float uStep;
uniform float uSeed;
uniform float uAmp;
${HASH}
void main(){
  // every vertex is nudged by a hash of its own position, re-rolled each step:
  // shared corners move together, so strokes stay joined while they wobble
  vec3 p = position + hash3(position * 7.0 + uSeed + uStep) * uAmp;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const LINE_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
void main(){
  gl_FragColor = vec4(uColor, uOpacity);
  #include <colorspace_fragment>
}`;

export type LineOpts = {
  /** draw in the accent (red pencil) instead of ink */
  accent?: boolean;
  /** wobble distance in local units */
  amp?: number;
  seed?: number;
  opacity?: number;
};

export function lineMat(o: LineOpts = {}) {
  const m = new THREE.ShaderMaterial({
    vertexShader: LINE_VERT,
    fragmentShader: LINE_FRAG,
    uniforms: {
      uColor: { value: new THREE.Color() },
      uOpacity: { value: o.opacity ?? 1 },
      uStep: G.uStep,
      uSeed: { value: o.seed ?? 0 },
      uAmp: { value: o.amp ?? 0.006 },
    },
    transparent: (o.opacity ?? 1) < 1,
    depthWrite: (o.opacity ?? 1) >= 1,
  });
  themed.push((t) => (m.uniforms.uColor.value as THREE.Color).set(o.accent ? PALETTE[t].accent : PALETTE[t].ink));
  return m;
}

/**
 * Hand-drawn strokes along a geometry's HARD edges. Each edge is drawn twice
 * with a different wobble, like a pencil going over the same line.
 * Pass `raw` when `geo` is already a list of line segments.
 */
export function edges(geo: THREE.BufferGeometry, o: LineOpts & { angle?: number; raw?: boolean } = {}) {
  const eg = o.raw ? geo : new THREE.EdgesGeometry(geo, o.angle ?? 24);
  const a = new THREE.LineSegments(eg, lineMat(o));
  a.add(new THREE.LineSegments(eg, lineMat({ ...o, seed: (o.seed ?? 0) + 13.7, opacity: (o.opacity ?? 1) * 0.55 })));
  return a;
}

/** Mesh + sketched edges in one call — the default way to add a hard-edged object. */
export function prop(geo: THREE.BufferGeometry, mat: THREE.Material, o: LineOpts & { angle?: number } = {}) {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.add(edges(geo, o));
  return mesh;
}

/** LineSegments geometry from a flat list of xyz pairs. */
export function segs(points: number[]) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  return g;
}

/** Deterministic PRNG so the scene is identical on every load. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
