/**
 * One look, two moods.
 *
 * Every object in the scene is drawn with the materials below. A single
 * `uMode` uniform flips them between
 *   light — ink-and-wash sketch: flat paper fills, screen-space pencil
 *           hatching in the shadows, wobbly hand-drawn outlines;
 *   dark  — neon 3D: lit surfaces with cyan/magenta rim light and
 *           over-bright edges that the bloom pass turns into glow.
 */
import * as THREE from "three";

export type ThemeName = "light" | "dark";

export const PALETTE = {
  light: { bg: 0xefe3c8, ink: 0x17264d, rimA: 0x17264d, rimB: 0x17264d },
  dark: { bg: 0x0a1230, ink: 0xecdcb9, rimA: 0x2fe6ff, rimB: 0xff4fd8 },
} as const;

/** Uniforms shared (by reference) between every material. */
export const G = {
  uMode: { value: 0 },
  uStep: { value: 0 },
  uPx: { value: 1 },
  uInk: { value: new THREE.Color() },
  uRimA: { value: new THREE.Color() },
  uRimB: { value: new THREE.Color() },
};

const themed: Array<(t: ThemeName) => void> = [];

export function applyTheme(t: ThemeName) {
  G.uMode.value = t === "dark" ? 1 : 0;
  G.uInk.value.set(PALETTE[t].ink);
  G.uRimA.value.set(PALETTE[t].rimA);
  G.uRimB.value.set(PALETTE[t].rimB);
  for (const f of themed) f(t);
}

const HASH = /* glsl */ `
vec3 hash3(vec3 p){
  p = vec3(dot(p,vec3(127.1,311.7,74.7)), dot(p,vec3(269.5,183.3,246.1)), dot(p,vec3(113.5,271.9,124.6)));
  return fract(sin(p)*43758.5453) - 0.5;
}`;

const FILL_VERT = /* glsl */ `
varying vec3 vN;
varying vec3 vV;
void main(){
  vec4 p = vec4(position, 1.0);
  vec3 n = normal;
  #ifdef USE_INSTANCING
    p = instanceMatrix * p;
    n = mat3(instanceMatrix) * n;
  #endif
  vec4 mv = modelViewMatrix * p;
  vN = normalize(normalMatrix * n);
  vV = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;

const FILL_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uInk;
uniform vec3 uRimA;
uniform vec3 uRimB;
uniform float uMode;
uniform float uPx;
uniform float uGlow;
uniform float uHatch;
uniform float uOpacity;
varying vec3 vN;
varying vec3 vV;
void main(){
  vec3 N = normalize(vN);
  if(!gl_FrontFacing) N = -N;
  vec3 V = normalize(vV);
  vec3 L = normalize(vec3(-0.45, 0.75, 0.55));
  float ndl = dot(N, L);
  vec3 col;
  if(uMode < 0.5){
    // pencil hatching, in screen space so it reads as drawn on the page
    vec2 fc = gl_FragCoord.xy / uPx;
    float wob = sin(fc.y * 0.045) * 2.5 + sin(fc.x * 0.07) * 1.5;
    float shade = smoothstep(0.38, 0.08, ndl);
    float deep = smoothstep(-0.12, -0.42, ndl);
    float h1 = abs(fract((fc.x + fc.y + wob) / 6.5) - 0.5) * 2.0;
    float h2 = abs(fract((fc.x - fc.y - wob) / 6.5) - 0.5) * 2.0;
    float l1 = smoothstep(0.62, 0.86, h1) * shade;
    float l2 = smoothstep(0.62, 0.86, h2) * deep;
    col = uColor * (1.0 - 0.07 * shade);
    col = mix(col, uInk, max(l1, l2) * 0.62 * uHatch);
  } else {
    float diff = 0.34 + 0.66 * max(ndl, 0.0);
    col = uColor * diff;
    float fres = pow(1.0 - max(dot(N, V), 0.0), 2.6);
    vec3 rim = mix(uRimA, uRimB, smoothstep(-0.55, 0.55, N.x));
    col += rim * fres * uGlow;
    vec3 H = normalize(L + V);
    col += vec3(0.22) * pow(max(dot(N, H), 0.0), 48.0);
  }
  gl_FragColor = vec4(col, uOpacity);
  #include <colorspace_fragment>
}`;

export type FillOpts = {
  glow?: number;
  hatch?: number;
  side?: THREE.Side;
  opacity?: number;
};

/** Surface material. `light` / `dark` are the base colours per theme. */
export function fill(light: number, dark: number, o: FillOpts = {}) {
  const m = new THREE.ShaderMaterial({
    vertexShader: FILL_VERT,
    fragmentShader: FILL_FRAG,
    uniforms: {
      uColor: { value: new THREE.Color(light) },
      uInk: G.uInk,
      uRimA: G.uRimA,
      uRimB: G.uRimB,
      uMode: G.uMode,
      uPx: G.uPx,
      uGlow: { value: o.glow ?? 0.9 },
      uHatch: { value: o.hatch ?? 1 },
      uOpacity: { value: o.opacity ?? 1 },
    },
    side: o.side ?? THREE.FrontSide,
    transparent: (o.opacity ?? 1) < 1,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  themed.push((t) => m.uniforms.uColor.value.set(t === "dark" ? dark : light));
  return m;
}

/** Unlit colour. In dark mode `boost` pushes it past 1.0 so it blooms. */
export function flat(light: number, dark: number, boost = 1.6) {
  const m = new THREE.MeshBasicMaterial({ color: light, toneMapped: false });
  themed.push((t) => {
    m.color.set(t === "dark" ? dark : light);
    if (t === "dark") m.color.multiplyScalar(boost);
  });
  return m;
}

const HULL_VERT = /* glsl */ `
uniform float uWidth;
uniform float uMode;
uniform float uStep;
varying vec3 vN;
${HASH}
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vec3 n = normalize(normalMatrix * normal);
  vN = n;
  float wob = 1.0 + (1.0 - uMode) * 0.45 * sin(dot(position, vec3(5.1, 4.3, 3.7)) + uStep * 2.1);
  float w = uWidth * mix(1.0, 0.55, uMode) * wob;
  mv.xyz += n * w * (0.55 + 0.06 * -mv.z);
  gl_Position = projectionMatrix * mv;
}`;

const HULL_FRAG = /* glsl */ `
uniform vec3 uInk;
uniform vec3 uRimA;
uniform vec3 uRimB;
uniform float uMode;
varying vec3 vN;
void main(){
  vec3 c = uMode < 0.5 ? uInk : mix(uRimA, uRimB, smoothstep(-0.7, 0.7, vN.x)) * 1.5;
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

const hullMats = new Map<number, THREE.ShaderMaterial>();

/**
 * Inverted-hull outline for smooth shapes: an ink contour in light mode,
 * a glowing neon contour in dark mode.
 */
export function hull<T extends THREE.Mesh>(mesh: T, width = 0.035): T {
  let m = hullMats.get(width);
  if (!m) {
    m = new THREE.ShaderMaterial({
      vertexShader: HULL_VERT,
      fragmentShader: HULL_FRAG,
      uniforms: {
        uWidth: { value: width },
        uMode: G.uMode,
        uStep: G.uStep,
        uInk: G.uInk,
        uRimA: G.uRimA,
        uRimB: G.uRimB,
      },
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
uniform float uMode;
uniform float uSeed;
uniform float uAmp;
${HASH}
void main(){
  vec3 p = position;
  p += hash3(position * 7.0 + uSeed + uStep) * uAmp * (1.0 - uMode);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const LINE_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
void main(){
  gl_FragColor = vec4(uColor, uOpacity);
  #include <colorspace_fragment>
}`;

export const NEON = {
  cyan: 0x2fe6ff,
  pink: 0xff4fd8,
  lime: 0xb8ff5a,
  amber: 0xffc857,
  violet: 0x9d7bff,
} as const;

export type LineOpts = {
  /** neon colour in dark mode */
  dark?: number;
  /** ink colour in light mode (defaults to the theme ink) */
  light?: number;
  amp?: number;
  seed?: number;
  boost?: number;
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
      uMode: G.uMode,
      uSeed: { value: o.seed ?? 0 },
      uAmp: { value: o.amp ?? 0.022 },
    },
    transparent: (o.opacity ?? 1) < 1,
    depthWrite: (o.opacity ?? 1) >= 1,
  });
  themed.push((t) => {
    const c = m.uniforms.uColor.value as THREE.Color;
    if (t === "dark") c.set(o.dark ?? NEON.cyan).multiplyScalar(o.boost ?? 1.7);
    else c.set(o.light ?? PALETTE.light.ink);
  });
  return m;
}

const lightOnly: THREE.Object3D[] = [];
themed.push((t) => {
  for (const o of lightOnly) o.visible = t === "light";
});

/**
 * Hand-drawn strokes along a geometry's hard edges. In light mode each edge
 * is drawn twice with a different wobble, like a pencil going over a line.
 */
export function edges(geo: THREE.BufferGeometry, o: LineOpts & { angle?: number; raw?: boolean } = {}) {
  const eg = o.raw ? geo : new THREE.EdgesGeometry(geo, o.angle ?? 24);
  const a = new THREE.LineSegments(eg, lineMat(o));
  const b = new THREE.LineSegments(eg, lineMat({ ...o, seed: (o.seed ?? 0) + 13.7, opacity: 0.55 }));
  a.add(b);
  lightOnly.push(b);
  return a;
}

/** Mesh + sketched edges in one call. */
export function prop(
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  o: LineOpts & { angle?: number } = {},
) {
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
