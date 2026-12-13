# Design system & implementation guide

For any agent (or human) changing this site. Read it before you touch a pixel.
It explains what the site should feel like, how that feeling is produced, and
exactly how to add to it without breaking it.

**Contents**

1. [The idea](#1-the-idea)
2. [Hard rules](#2-hard-rules)
3. [Stack and file map](#3-stack-and-file-map)
4. [Tokens: colour, type, shape, motion](#4-tokens)
5. [Drawing 3D like a pencil sketch](#5-drawing-3d-like-a-pencil-sketch) ← the important one
6. [The scroll-driven scene](#6-the-scroll-driven-scene)
7. [Modelling set pieces](#7-modelling-set-pieces)
8. [GSAP and DOM motion](#8-gsap-and-dom-motion)
9. [DOM components](#9-dom-components)
10. [The printer's mark](#10-the-printers-mark)
11. [The projects carousel](#11-the-projects-carousel)
12. [Responsive, accessibility, performance](#12-responsive-accessibility-performance)
13. [Recipes](#13-recipes)
14. [Review checklist](#14-review-checklist)

---

## 1. The idea

The whole site is **one journal**. Every chapter is a sheet of warm-white
paper laid on a stone desk, set like the research page: hairline and double
rules, small-caps running heads, serif headings, numbered figures. The 3D
pieces are engravings in the same ink: fine contours, light hatching, flat
washes.

- **Light theme**: navy ink and oxblood on warm white, on a stone desk.
- **Dark theme**: the *same pages* at night, pale ink on deep navy. Nothing
  else changes. Dark is a palette swap, not a second design.

The hero opens with an inked printer's mark (§10). Two
moments are 3D: the pages drifting past the research journal, and one small
figure per project in the carousel (§11). Everything else is typography on
paper.

Tone: professional, quiet, exact. Printed, never fussy.

## 2. Hard rules

These were decided by the site's owner. Do not relitigate them.

1. **No neon. No glow. No bloom.** No `text-shadow` glows, no gradients that
   imitate light, no emissive materials, no post-processing. The dark theme
   was once neon and was explicitly rejected.
2. **Dark mode changes tokens only.** The only `:root[data-theme="dark"]` rule
   allowed in `app/globals.css` is the token block. If a component looks wrong
   in dark, fix the token or use an existing one — never add a dark-only rule.
3. **Headings are serif** (`--font-display`, Fraunces). Body is sans. Labels,
   dates and captions are small caps in the body face (`--font-label`). No
   handwriting faces.
4. **Every 3D surface uses the engraving materials** in `src/three/style.ts`
   (`fill`, `flat`, `hull`, `edges`, `lineMat`, `prop`). Never use
   `MeshStandardMaterial`, lights, shadows, textures or environment maps.
5. **Text must never be hard to read.** A text block never sits on top of a
   busy part of the 3D scene; see [§6.4](#64-lens-shift-keeping-text-and-subject-apart).
6. **Nothing may block browsing.** No scroll-jacking, no forced animations, no
   modal that must be dismissed. Carousels use native scroll and never take
   over the page's own scrolling ([§11](#11-the-projects-carousel)).
7. **Content lives in `src/content.ts`.** No copy in components.
8. **Fast first paint.** Text and CSS render with no JavaScript. Three.js is
   loaded lazily after first paint. Don't import `three` from anything that is
   not under `src/three/` or dynamically imported.
9. **No likeness of the owner.** No photograph, portrait, avatar or
   caricature of Jonathan on the site or in the repository. A 3D avatar, a
   photo-derived sketch and two hand-drawn portraits were all tried and
   rejected. The hero stands for him with a printer's mark instead (§10).
10. **Give things room.** When in doubt, add space, not content. See §4.5.
11. Commits are attributed to the repository owner only — no co-author trailers.

## 3. Stack and file map

Next.js (App Router, `output: "export"`) → static files on GitHub Pages.
Three.js for the scene, GSAP + ScrollTrigger for DOM motion, plain CSS.

> This Next.js version has breaking changes relative to older ones. Read the
> relevant file in `node_modules/next/dist/docs/` before using a Next API.

| Path | Role |
| --- | --- |
| `src/content.ts` | All copy and data. Section order (`sections`) lives here. |
| `app/layout.tsx` | Fonts, metadata, the no-flash theme script. |
| `app/page.tsx` | Markup for every section. Server component. |
| `app/globals.css` | Tokens and every style. One file, sectioned by banner comments. |
| `src/components/Stage.tsx` | The fixed canvas and frame loop. Scroll → `{i, f, u}` → engine; anchor-link page turns. |
| `src/components/Motion.tsx` | All GSAP scroll animation, driven by `data-*` attributes. |
| `src/components/TopNav.tsx` | The running head: name, current chapter, Contents list, theme switch. Hides on scroll down. |
| `src/components/ThemeToggle.tsx` | Theme switch with a circular view-transition (rendered inside the running head). |
| `src/components/Pathway.tsx` | Expanding career stops. |
| `src/components/PressMark.tsx` | The hero's printer's mark: inked initials and one line through the work, CSS-animated SVG. |
| `src/components/ProjectCarousel.tsx` | Selected work: figure plate + scroll-snap slides, buttons, dots, keys. |
| `src/three/style.ts` | **The engraving shaders and material helpers.** |
| `src/three/engine.ts` | Renderer, station layout, camera choreography for the page backdrop. |
| `src/three/worlds.ts` | Shared washes, and the drifting research pages. |
| `src/three/figures.ts` | The carousel's per-project figures, on their own small canvas. |

## 4. Tokens

All in the first block of `app/globals.css`. Use tokens, never literals.

### 4.1 Colour

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg` | `#ebe6db` | `#0e1220` | The desk. **Must equal `PALETTE[theme].bg` in `style.ts`** — the canvas paints the same colour. |
| `--paper` / `--surface` | `#fcfaf5` | `#161c2e` | Sheets, cards. |
| `--paper-2`, `--paper-3` | tints | tints | The sheets stacked behind a sheet; hover washes. |
| `--rule` | `#cfc7b6` | `#3a4258` | Hairlines and outlines. |
| `--ink` | `#1b2238` | `#ece6d8` | Text, strong rules. **Must equal `PALETTE[theme].ink`.** |
| `--ink-2`, `--ink-3` | 84% / 64% ink | 86% / 66% | Secondary and tertiary text. |
| `--accent` | `#a33a22` | `#e2876a` | Oxblood: emphasis, labels, active states. **Must equal `PALETTE[theme].accent`.** |
| `--accent-2` | `#2f5d86` | `#8fb6d6` | Ink blue: occasional second tint. |
| `--stack` | | | Box-shadow for two sheets stacked behind a sheet. |

For translucent ink use `color-mix(in srgb, var(--ink) 30%, transparent)`.

3D wash colours are pairs `[light, dark]` exported from `worlds.ts`:
`PAPER`, `SAND`, `WASH_BLUE`, `WASH_RED`, `WASH_GREEN`, `ACCENT`. Light washes
are pale and chalky; dark washes are the same hues at low value so chalk
strokes show on them. Reuse these six — a seventh colour needs a good reason.

### 4.2 Type

| Token | Font | Use |
| --- | --- | --- |
| `--font-display` | Fraunces (variable, `SOFT` + `opsz`) | h1–h3, big numerals. Weight ≈ 480–540, `letter-spacing: -0.025em`, `line-height` ≈ 1.0–1.2. |
| `--font-body` | Instrument Sans | Paragraphs, buttons. |
| `--font-label` | Instrument Sans, small caps | Eyebrows, dates, captions: `0.8rem`, weight 600, `letter-spacing: 0.12em`, uppercase. Colour `--accent` or `--ink-3`. |

Emphasis inside a heading is `<em>`: italic, `--accent`. One per heading.

### 4.3 Shape

Printed, not drawn.

- Corners are barely rounded (`2px`; `--blob` and `--radius-soft` are kept as
  aliases for it).
- Borders are `1px solid var(--rule)`; `1px solid var(--ink)` for the one
  thing that leads.
- A chapter head closes with `3px double var(--rule)`; rows are separated by
  single hairlines.
- Depth comes from `--stack` (sheets behind a sheet), never from blurred or
  hatched shadows. No tilt, no turbulence filters.

### 4.4 Motion

Motion should feel **slow, soft and continuous** — never snappy, never bouncy.

- Easing: `--ease` (`cubic-bezier(.22,1,.36,1)`) for UI; GSAP `expo.out` for
  entrances; `expo.inOut` for size changes; `sine.in` for scrubbed exits.
- Durations: hover 0.45s, entrances 1.3–1.5s, stagger 0.06–0.12s.
- Things arrive from just below (`y: 24–28`, never more) and fade. Headings
  rise out of a mask with at most 2° of rotation.
- Scrubbed animations use `scrub: 1.2` so they trail the scroll smoothly.
- Idle motion is slow and small: a sway of a degree or two over many seconds.
- `prefers-reduced-motion` must leave every element in its final state.

### 4.5 Space

The page has six chapters: Hello, Work (projects), Experience (roles, then
education and honours), Research (papers, then talks), Toolbox, Contact. Fold
new material into one of these before adding a seventh.


The page was once described as "too cluttered". Keep it airy.

- Sections: `padding-block: clamp(7rem, 18vh, 12rem)`, and `--gap-section`
  (18svh; 12svh on phones) of **empty page** after each one. During that gap
  only the camera moves — it is what makes the transitions feel unhurried.
- Inside a section, go up in steps: eyebrow → heading 1.8rem, heading → body
  2.2rem, body → first component 3–4rem, between sibling cards 2.6–2.8rem.
- Card padding is at least 1.6rem; list rows at least 1.5rem tall padding.
- Body `line-height: 1.7`; paragraphs no wider than ~32rem.
- A section shows **one idea**. If a section needs more than one heading, one
  paragraph and one component group, split it.

### 4.6 Three levels of "drawn"

When everything is sketched, nothing stands out. Every DOM element picks one
tier, and **a section uses tier 1 at most once** (the 3D set piece does the rest).

| Tier | Look | Use it for | How |
| --- | --- | --- | --- |
| 1 · Leading | Ink-ruled sheet with `--stack` behind it; ink-filled button | The one thing to look at: the primary button, the current role | `.card`, `.btn--primary` |
| 2 · Ruled | `--rule` hairline outline, no shadow | Repeated items: past roles, tool groups, secondary buttons | `.card.card--quiet`, `.btn` |
| 3 · Set | Plain type, hairlines or `·` separators | Skills, tags, facts, dates | `.chips` (renders as a `·`-separated line) |

Secondary text is `--ink-2` (84% ink) and body text is at least 17px, so
nothing important reads as faint.

---

## 5. Drawing 3D like a pencil sketch

> The site is now a journal (§1), so the line has been calmed to an engraving:
> lighter hatching, contours that barely breathe, edges with ~0.006 wobble.
> The tools below are unchanged; keep `amp` small (≤ 0.006) on new pieces.

This is the heart of the look. A sketch has four ingredients, and
`src/three/style.ts` provides exactly one tool for each:

| Ingredient | What a person does on paper | Tool |
| --- | --- | --- |
| **Wash** | Lays a flat tint inside the shape | `fill(light, dark)` |
| **Hatching** | Shades with parallel strokes; crosses them where it's darkest | built into `fill` |
| **Line** | Goes over the edges in pencil, more than once, not quite straight | `edges()` / `prop()` |
| **Contour** | Outlines a round form that has no edges | `hull()` |

Plus one thing a real sketch can't do: the lines **boil** — they are redrawn a
few times a second, as in hand-drawn animation.

There are **no lights in the scene**. Lighting is computed inside the shader
from the surface normal. That is why it is cheap, and why it always looks the
same.

### 5.1 The wash and the hatching — `fill()`

`fill(light, dark, { hatch, side, opacity })` returns a `ShaderMaterial`.
Its fragment shader does five things:

```glsl
// 1. A fixed light, expressed in VIEW space (it travels with the camera).
float ndl = dot(N, normalize(vec3(-0.45, 0.75, 0.55)));   // -1 … 1

// 2. Which side gets strokes depends on the theme.
//    Ink darkens: stroke the shadows.  Chalk lightens: stroke the lights.
float t = mix(ndl, 0.6 - ndl, uMode);                     // uMode: 0 light, 1 dark
float tone1 = smoothstep(0.38, 0.08, t);                  // first layer of strokes
float tone2 = smoothstep(-0.12, -0.42, t);                // second, crossed layer

// 3. Stripes in SCREEN space, so they sit on the page, not on the object.
vec2 fc = gl_FragCoord.xy / uPx;                          // uPx = device pixel ratio
float wob = sin(fc.y * 0.045) * 2.5 + sin(fc.x * 0.07) * 1.5; // bend them slightly
float h1 = abs(fract((fc.x + fc.y + wob) / 6.5) - 0.5) * 2.0; // "/" strokes
float h2 = abs(fract((fc.x - fc.y - wob) / 6.5) - 0.5) * 2.0; // "\" strokes
float strokes = max(smoothstep(0.62, 0.86, h1) * tone1,
                    smoothstep(0.62, 0.86, h2) * tone2);

// 4. A faint tonal wash under the strokes.
vec3 col = uColor * (1.0 + mix(-0.07, 0.10, uMode) * tone1);

// 5. Lay the strokes down in ink, not fully opaque (pencil, not marker).
col = mix(col, uInk, strokes * mix(0.62, 0.5, uMode) * uHatch);
```

Why each choice matters:

- **View-space light.** The camera flies around a lot. If the light were fixed
  in the world, objects would flip between lit and shadowed as the camera
  passed. Tying the light to the camera means every object is always lit from
  the upper left, like a drawing.
- **Screen-space stripes.** Strokes that follow the surface (UV-mapped) look
  like a texture. Strokes that ignore the surface and run across the screen at
  one angle look like someone shaded a drawing. Dividing by `uPx` keeps the
  spacing identical on 1× and 2× displays.
- **6.5 px period, ~25% duty** (`smoothstep(0.62, 0.86)`): fine enough to read
  as tone at a distance, coarse enough to read as strokes up close. Don't go
  below 5 px (it shimmers) or above 9 px (it reads as stripes).
- **Two thresholds, two directions.** One layer of `/` strokes for half-tone;
  `\` strokes are added only in the deepest tone, giving cross-hatching. The
  `smoothstep` ranges fade strokes in rather than switching them on, so there
  is no hard terminator line.
- **The `wob` term** bends the stripes by a couple of pixels. Perfectly
  straight parallel lines look ruled.
- **Chalk mode.** On dark paper the "ink" is lighter than the paper, so
  strokes add light. Hatching the shadows would make shadows brighter than
  lit areas — wrong. `0.6 - ndl` flips the tone so strokes land on the lit
  side, the way you draw with chalk on a blackboard.
- **`polygonOffset`** pushes fills back a hair so edge lines lying on the same
  surface always win the depth test (no z-fighting, no broken lines).
- `#include <colorspace_fragment>` at the end is required: a raw
  `ShaderMaterial` otherwise outputs linear colour and everything is too dark.

Options: `hatch: 0` for surfaces that should stay clean (paper sheets use
`0.35–0.5`), `side: THREE.DoubleSide` for thin things seen from both sides
(planes, paper).

`flat(light, dark)` is an unlit `MeshBasicMaterial` for tiny accents (a dot, a
cursor) where hatching would be noise.

### 5.2 The line — `edges()` and `prop()`

For anything with **hard edges** (boxes, prisms, low-poly solids):

```ts
const mesh = prop(geometry, fillMaterial);          // mesh + strokes, the normal way
// or, for line-only objects:
const lines = edges(geometry);                      // strokes along hard edges
const custom = edges(segs([...xyz pairs]), { raw: true }); // your own segments
```

`edges` builds a `THREE.EdgesGeometry` (edges where faces meet at more than
`angle` degrees — default 24) and draws it **twice**:

1. once at full strength,
2. once more at 55% opacity with a different wobble seed.

The two passes never coincide, so every edge looks like a pencil went over it
twice. This doubled stroke is most of the "hand-drawn" feeling; never remove it.

The wobble is in the vertex shader:

```glsl
vec3 p = position + hash3(position * 7.0 + uSeed + uStep) * uAmp;
```

- The offset is a hash of the vertex's **own position**, so two segments that
  share a corner move that corner to the same place: lines stay joined.
- `uStep` is an integer that increments ~4 times a second (`G.uStep`, set in
  `engine.frame`). Each tick re-rolls every offset: the **boil**.
- `uAmp` is in the object's local units. Default `0.015` (kept small on
  purpose: a gentle shiver, not a jitter). Scale it with the
  object: `0.006–0.012` for small detail (text lines on a page, window grids),
  `0.03–0.05` for big loose lines (orbits, the route between planets).

`angle` matters: use `1` for faceted solids where you want every facet edge
(icosahedron, octahedron), `40–50` for cylinders so only the rims are drawn
and not every side facet.

`{ accent: true }` draws in red pencil instead of ink. Use sparingly.

Lines are 1 device pixel wide (a WebGL limit). That is intended: weight comes
from the doubled stroke and from hatching, not from line width.

### 5.3 The contour — `hull()`

Smooth shapes (spheres, torus knots, capsules) have no hard edges, so `edges`
gives nothing. Wrap the mesh instead:

```ts
group.add(hull(new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), blue), 0.05));
```

`hull` adds a child mesh sharing the same geometry, rendered **back faces
only**, with each vertex pushed out along its normal in view space, coloured
ink. From the front you see it only where it pokes out past the silhouette: a
contour line. (The "inverted hull" technique.)

- The push distance breathes along the surface (`sin(dot(position, …) + uStep…)`),
  so the contour has thick-and-thin like a brush line, and it boils.
- It grows slightly with distance so the line keeps a similar weight on screen.
- `width` guide: `0.02–0.03` for small things (beads, pins), `0.035–0.05` for
  planet-sized things.
- It needs smooth normals. On a box (split normals) the hull cracks open at
  the corners — use `prop` there.

**Decision rule:** hard-edged → `prop`. Smooth → `hull`. A cylinder is both:
`prop` with `angle: 40` gives rims; add `hull` only if the side silhouette is
missing and you need it.

### 5.4 Theme switching

`fill`, `flat` and `lineMat` each register a callback that sets the right
colour for the theme; `applyTheme(theme)` runs them all and flips `G.uMode`
and `G.uInk`. So:

- Always create materials through the helpers, or they will not follow the theme.
- Always pass **both** colours. Test both themes.
- Shared uniforms in `G` are shared *by reference*; don't clone them.

### 5.5 Things that break the look

- Smooth gradients, speculars, fresnel rims, transparency used as "glass".
- Pure black or pure white. Ink is navy, paper is cream.
- High-poly realism. A sketch simplifies; 6–8-sided cylinders are a feature.
- Textures with detail. (The one texture is a soft dot for star points.)
- Lines without a fill behind them inside a solid object (you see through it).
- Too many colours in one set piece. Two washes + one accent is typical.

---

## 6. The scroll-driven scene

### 6.1 One world, many stations

There is one `WebGLRenderer`, one `Scene`, one `PerspectiveCamera` (fov 40).
Each page section owns a **station**: a set piece somewhere in the world plus
a camera framing for it. `engine.ts` lays stations out on a descending
zig-zag (`+15/−15` in x, `−14` in y, `−11` in z per step) so that travelling
between any two neighbours is a visible swoop.

A set piece is a `World`:

```ts
type World = {
  group: THREE.Group;                               // positioned by the engine
  update: (t: number, dt: number, u: number) => void; // t seconds, u = 0..1 progress through the section
  setLayout?: (mobile: boolean) => void;            // optional: side-by-side vs portrait
};
```

Only stations within one step of the reader are visible and updated.

### 6.2 Scroll → `{ i, f, u }`

`Stage.tsx` measures every `[data-station]` element and, each frame, turns
`window.scrollY` into:

- `i` — the section being **held**: its top has reached the top of the viewport.
- `u` — 0→1 progress while the section scrolls *within* the viewport (only
  sections taller than the viewport have a hold; for the rest `u` stays 0).
- `f` — 0→1 over the scroll between the end of section `i`'s hold and the top
  of section `i + 1` (one viewport height plus `--gap-section`).

The engine blends `pose(i, u)` → `pose(i + 1, 0)` by `smoother(f)`, adds a
sideways arc and a small roll mid-flight, then **eases the real camera toward
that target** (`1 - exp(-dt * 3.2)`). The easing is what turns notchy wheel
input into one fluid move. Native scrolling is never intercepted.

### 6.3 Framing

`FRAMING` in `engine.ts` has one entry per section id:

```ts
toolbox: { look: [0, -1.0, 0], cam: [0, 0.6, 16], lens: [0.5, 0.5] },
```

- `look`: the point the camera looks at, relative to the station centre.
- `cam`: camera offset from that point. Distance (z) is multiplied by a
  pull-back factor on narrow/squarish screens; `mobileFar` adds more.
- `lens`: `[x on desktop, y on mobile]` — see below.

### 6.4 Lens shift: keeping text and subject apart

Text sits in one half of the frame, so the subject must sit in the other.
Aiming the camera off to the side would distort the subject. Instead the
projection is shifted, like a view camera:

```ts
camera.updateProjectionMatrix();
camera.projectionMatrix.elements[8] = -lx;   // slide the image right by lx (NDC: 1 = half the screen)
camera.projectionMatrix.elements[9] = -ly;   // slide it up by ly
camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
```

- Desktop: `lens[0]` is `+0.5` (subject centred in the right half), `-0.5`
  (left half), or `0` for a centred composition where the subject is built
  around the text or sits behind a solid page (research). **Alternate sides from one section to the next**, and put the
  text column on the opposite side (`.col--left` / `.col--right`).
- Portrait screens: x shift is 0 and `lens[1]` (~`0.5`) lifts the subject into
  the top half; the CSS gives sections `padding-top: 50svh` so text starts
  below it and carries its own fading backdrop as it scrolls up.
- `.col` is capped at `46vw` so text can never cross the centre line.

### 6.5 Adding a station

1. Add `{ id, label }` to `sections` in `src/content.ts`, in page order.
2. Add `<section id="…" className="section" data-station>` to `app/page.tsx`
   in the same position. Renumber the eyebrows.
3. Write `createThing(): World` in `src/three/scenes.ts` (see §7).
4. Register it in `makers` and add a `FRAMING` entry in `engine.ts`. Choose
   the lens side opposite to the previous section.
5. Check both themes, a wide window, a 4:3 window and a phone.

That's all: layout, visibility, transitions and the top nav follow from the
`sections` order.

---

## 7. Modelling set pieces

No model files. Everything is built from Three.js primitives in code, which is
what keeps the download small and the style consistent.

**Scale.** A set piece is roughly 6–9 units wide and stands on or around its
group origin. The camera sits ~13–16 units away.

**Build pattern.**

```ts
export function createThing(): World {
  const group = new THREE.Group();
  const spin = new THREE.Group();          // rotate this, not `group` (the engine positions `group`)
  group.add(spin);

  const sand = fill(...SAND);              // make each material once, reuse it
  const red = fill(...WASH_RED);

  const slab = prop(box(6, 0.2, 3), sand); // `box` is origin-at-base, so things stack with y = height
  spin.add(slab);

  const ball = hull(new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 18), red), 0.03);
  ball.position.set(1, 0.7, 0);
  spin.add(ball);

  // detail that would be a texture in a "real" model is drawn as line segments
  spin.add(new THREE.LineSegments(segs([-2, 0.21, 0, 2, 0.21, 0]), lineMat({ amp: 0.01, opacity: 0.7 })));

  return {
    group,
    update(t, _dt, u) {
      spin.rotation.y = 0.4 - u * 0.7 + Math.sin(t * 0.25) * 0.06; // scroll turns it; time makes it breathe
      ball.position.y = 0.7 + Math.sin(t * 1.5) * 0.1;
    },
  };
}
```

**Guidelines.**

- **Tell one idea per piece.** City + neural network = "models for a
  marketplace". Desk = "this is how I work". If you can't name the idea, the
  piece is decoration.
- **Low segment counts.** Cylinders 6–20 sides, spheres ≤ 40×28. Facets are
  drawn as lines; more facets = more lines = mud.
- **Surface detail is linework.** Windows, text on a page, keyboard rows,
  floor lines: `LineSegments` from `segs([...])` laid a hair (0.002–0.005)
  above the surface, with small `amp`.
- **Use `u`.** Let scroll progress turn or open the piece (`spin.rotation.y`),
  so scrolling within a section still feels connected to the scene.
- **Give it a pulse.** One or two slow idle motions (bob, orbit, sway,
  blinking cursor, rising steam). Sine waves with different periods; nothing
  faster than ~2 Hz except deliberate "writing" jitters.
- **Determinism.** Use `rng(seed)` from `style.ts`, not `Math.random()`, for
  layout — the scene must be identical on every load.
- **No allocation in `update`.** Create vectors once outside it.
- **Draw calls.** Each `prop` is 3 (fill + 2 line passes). A station should
  stay under ~150 objects. If you need hundreds of copies, use
  `InstancedMesh` (the fill shader supports instancing).

---

## 8. GSAP and DOM motion

All scroll animation is declared in markup and wired up once in
`src/components/Motion.tsx`. Don't sprinkle `gsap` calls through components.

| Attribute | Effect |
| --- | --- |
| `data-split` | Heading whose words rise out of a mask. Words must be wrapped by `<Split>` in `page.tsx` (`.w > span`). |
| `data-reveal` | Element fades up when it enters (`start: "top 88%"`, once). Optional value = delay in seconds. |
| `data-stagger` | Direct children fade up one after another. |
| `data-exit` | Block drifts up and fades as its section leaves (scrubbed). Put it on the section's content wrapper. |
| `data-draw` | SVG path draws itself with scroll. Needs `pathLength={1}` and `stroke-dasharray: 1`; put `data-draw-area` on the element whose scroll range drives it. |

**Rules.**

- **Never pin and never hijack the scroll.** Sticky positioning in CSS is fine;
  `ScrollTrigger.pin` and scroll-snapping are not.
- **Scrub only cheap properties**: `transform`, `opacity`,
  `stroke-dashoffset`. No `filter`, no layout properties, no `box-shadow`.
- **Entrances are one-shot** (`once: true`); they don't replay on scroll-up.
- **The hero uses CSS keyframes, not GSAP**, so it animates before any JS has
  loaded and never flashes. Anything visible in the first viewport must follow
  this rule (`.hero__in`, `--d` for delay).
- `gsap.from()` sets its hidden start state at mount, so it's only safe for
  content **below the fold**.
- Everything is created inside `gsap.context()` and reverted on unmount.
- `Motion.tsx` returns early under `prefers-reduced-motion`.
- If you change layout height after load (an accordion, late content),
  dispatch `window.dispatchEvent(new Event("layoutchange"))` — `Motion`
  refreshes ScrollTrigger; `Stage` re-measures via `ResizeObserver`.
- Height animations (see `Pathway.tsx`): `gsap.to(el, { height: "auto" })`
  with `power3.inOut`, then stagger the contents in with `power3.out`.

**Adding a new scroll effect:** invent a `data-*` name, document it in the
table above and in the comment at the top of `Motion.tsx`, implement it there
inside the context.

**Micro-interactions** (hover, press, toggles) are CSS transitions, not GSAP.

---

## 9. DOM components

All in `app/globals.css`. Compose these before inventing new ones.

| Class | What it is | Notes |
| --- | --- | --- |
| `.section` | Full-height section | Needs `id` + `data-station`. |
| `.sheet` (+ `--cv`, `--work`, `--contact`) | A chapter set as a journal sheet | Eyebrow over a hairline, title over a double rule. |
| `.col`, `.col--left` | The hero's text column | Keeps to the side opposite the printer's mark. |
| `.eyebrow` (+ `.eyebrow__n`) | Numbered small-caps label above a heading | Use the `<Eyebrow n="03">` helper. |
| `.title`, `.title--xl` | Section heading | One `<em>` for the accent word(s). |
| `.lede` | Intro paragraph | |
| `.card` | Tier 1 sheet: ink rule + `--stack` | Background and border on `::before`. Add `.card--quiet` for tier 2. |
| `.btn`, `.btn--primary`, `.btn--sm` | Button / link button | `.btn` is tier 2 (outline). `.btn--primary` is tier 1: ink fill that turns oxblood on hover. One per section. |
| `.chips` > `.chip` | Tag list | Tier 3: a plain `·`-separated line of words. |
| `.arrow` | ↗ icon for outbound links | `<Arrow />` helper. |
| `.posts` > `.post` | Ruled list of links with a paper wash on hover | Talks at the back of the research journal; same pattern as `.links` in the footer. |
| `.journal`, `.ref`, `.thumb` | The academic page, a reference, a CSS-drawn paper thumbnail | The model for everything else. |
| `.carousel`, `.plate`, `.slide` | The projects carousel | §11. |
| `.runhead` | The running head | `TopNav.tsx`. |
| `.plate`, `.ik-*` | The hero's printer's mark | §10. |

**Building a new component:** background `var(--paper)`, border
`1px solid var(--rule)`, radius `2px`, label in small caps, heading in
`--font-display`, rows divided by hairlines. Give it a hover state that washes
it with `--paper-2` or rules it in ink, not one that moves it about.

---

## 10. The printer's mark

The first screen leads with proof: who, where, what you build, two actions and
a set row of three facts (`site.proof`). Opposite it, where an old journal sets
its printer's mark, is a plate (`PressMark.tsx`): the initials **JJT** in the
display serif, and one continuous pen line that runs out of them through
three small drawings, each a part of the work:

- **Models:** the line knots into a graph; one node is oxblood.
- **Dubai:** it drops to a baseline and rises into a skyline.
- **Training:** off the end of the skyline it falls and flattens, a loss curve.

All colours are journal tokens (`--ink`, `--accent`, `--paper`, `--rule`).
**Frames, all CSS** (so they run before any JavaScript):

1. The letters are outlined, then filled; the line then draws through each
   piece in turn (`--o` start, `--d` duration), the nodes popping in as it
   passes. Each piece starts exactly where the last one stopped.
2. Idle: a short oxblood glint travels along one piece at a time, on a 14s
   loop (`.ik-trace`).
3. Hovering a piece re-inks it and shows its small-caps label; keyboard focus
   on the plate shows all labels.

Reduced motion shows the finished drawing, still. On narrow screens the plate
sits above the text at up to 17rem wide. To add a piece, cut the line where it
should branch and continue the next path from the same point.

**Research pages.** The 3D scene no longer has a hero piece. Behind the research journal, loose manuscript pages
(`createPapers` in `worlds.ts`) with a soft curl fall past the margins like
leaves: drift down, sway, rock. Their print follows the curl.

## 11. The projects carousel

Selected work is **one carousel** (`ProjectCarousel.tsx`), built from
`projects` in `content.ts`, featured first. Every project needs `context`,
`approach`, `result`, a `figure` kind and a `caption`; `result` is the line a
skimming reader should remember, so give it a number where there is one.

- **Plate** (left; on top below 900px): a `4 / 5` frame holding a small 3D
  figure of the current project, drawn by `createFigures` in `figures.ts` on
  its own canvas. Kinds: `phone`, `graph`, `grain`, `chat`, `laptop`. Changing
  slide turns the old figure out and the new one in. The canvas loads lazily
  and renders only while on screen.
- **Slides** (right): a native `scroll-snap` track, so swipe and trackpad just
  work and the page never stops scrolling. Arrow buttons, a counter, dots and
  the arrow keys move the same track. Non-current slides fade to 35%.
- A new figure kind = a maker function in `figures.ts` that fits a ~4-unit
  box, uses only the engraving materials and has gentle idle motion.

## 12. Responsive, accessibility, performance

**Responsive.** Two modes, chosen by aspect ratio (`aspect < 1` in the engine,
`@media (max-aspect-ratio: 1/1), (max-width: 760px)` in CSS): side-by-side, or
scene-on-top. Test 1440×900, 1024×768 and 375×812.
Text columns never pass 46vw on desktop (the hero included). The running head
drops its chapter label and shortens the name below 600px; the carousel
stacks below 900px; the hero's proof row stacks into lines below 1180px. Previewing in a hidden or throttled browser pane pauses or slows the
CSS and WebGL intros, so judge motion only in a visible, focused window.

**Accessibility.**

- Every section is real HTML, readable with no JS and no WebGL.
- Canvases are `aria-hidden`. Without WebGL the page and the carousel still
  work; only the figures are missing.
- Everything interactive is a `<button>` or `<a>` with a visible
  `:focus-visible` outline; hover behaviour is mirrored on focus.
- Minimum hit target 44px (`2.75rem`).
- Contrast: body text is `--ink` / `--ink-2` on `--bg`. Don't set body text in
  `--ink-3` or `--accent`.
- Honour `prefers-reduced-motion` (CSS block at the end of `globals.css`;
  early return in `Motion.tsx`; `reducedMotion` in the engine stops the boil
  and snaps the camera).

**Performance.**

- First paint is HTML + CSS + two preloaded fonts. `three` is a dynamic import
  started from `requestIdleCallback`.
- The render loop stops when the tab is hidden.
- DPR is capped at 1.75 and drops to 1 if frames stay slow.
- No post-processing, no shadows, no lights, no textures.
- Don't put `filter` or `backdrop-filter` on large or frequently repainted
  elements.
- Don't run per-frame layout reads (`getBoundingClientRect`) — `Stage`
  measures on resize only.

## 13. Recipes

**Add a new content section** — §6.5, then compose from §9, then add
`data-split` / `data-reveal` / `data-stagger` / `data-exit`.

**Add a hand-drawn SVG doodle to the DOM** — inline `<svg>`,
`fill: none; stroke: var(--accent); stroke-width: 2–3; stroke-linecap: round`.
To make it draw itself: `pathLength={1}`, `stroke-dasharray: 1`, animate
`stroke-dashoffset` 1 → 0 (CSS keyframes above the fold, `data-draw` below).

**A new wash colour** — add a `[light, dark]` pair next to the others in
`worlds.ts`. Light: pale, slightly grey. Dark: same hue, value ≈ 25–40%.

**A new 3D prop from primitives** — hard-edged → `prop(geo, mat)`; smooth →
`hull(new THREE.Mesh(geo, mat), width)`; thin sheet → `fill(..., { side:
THREE.DoubleSide })` + `edges`; surface detail → `LineSegments(segs([...]),
lineMat({ amp }))`.

**Change the palette** — edit the token block in `globals.css` **and**
`PALETTE` in `style.ts` together (`--bg` ↔ `bg`, `--ink` ↔ `ink`,
`--accent` ↔ `accent`), then `themeColor` in `layout.tsx`.

## 14. Review checklist

Before calling a change done:

- [ ] Looks right in **light and dark**, with no dark-specific CSS added.
- [ ] No glow, blur-shadow, gradient lighting, hatching in CSS, or non-engraving 3D material.
- [ ] Headings serif, labels in small caps, one accent word per heading.
- [ ] Text never overlaps the 3D subject at 1440×900, 1024×768, 375×812.
- [ ] New 3D uses `fill` / `prop` / `hull` / `edges` and passes both colours.
- [ ] New set piece is deterministic, allocates nothing per frame, has idle
      motion and responds to `u`.
- [ ] Animations use the `data-*` system; nothing pins or hijacks scroll.
- [ ] Keyboard reachable, focus visible, reduced motion respected.
- [ ] Copy is in `src/content.ts`; placeholders are marked `PLACEHOLDER`.
- [ ] `npx tsc --noEmit` and `npm run build` pass.
