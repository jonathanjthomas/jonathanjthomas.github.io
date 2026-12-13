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
10. [The opening halo](#10-the-opening-halo)
11. [The projects journey](#11-the-projects-journey)
12. [Responsive, accessibility, performance](#12-responsive-accessibility-performance)
13. [Recipes](#13-recipes)
14. [Review checklist](#14-review-checklist)

---

## 1. The idea

The whole site is **one sketchbook**. Everything on it — text blocks, buttons,
3D objects — should look like it was drawn by the same hand with
the same three pencils: a dark one, a red one, a blue one.

- **Light theme**: dark-blue ink on sepia paper.
- **Dark theme**: the *same drawings* as chalk on navy paper. Nothing else
  changes. Dark is a palette swap, not a second design.

The reader scrolls down a page; behind the page a camera flies through a single
3D world, stopping at one set piece per section. Text takes one half of the
frame, the 3D subject takes the other.

Tone: professional, warm, a little playful. Hand-made, never messy.

## 2. Hard rules

These were decided by the site's owner. Do not relitigate them.

1. **No neon. No glow. No bloom.** No `text-shadow` glows, no gradients that
   imitate light, no emissive materials, no post-processing. The dark theme
   was once neon and was explicitly rejected.
2. **Dark mode changes tokens only.** The only `:root[data-theme="dark"]` rule
   allowed in `app/globals.css` is the token block. If a component looks wrong
   in dark, fix the token or use an existing one — never add a dark-only rule.
3. **Headings are serif** (`--font-display`, Fraunces). Body is sans. Labels
   and annotations are handwriting (`--font-label`, Caveat).
4. **Every 3D surface uses the sketch materials** in `src/three/style.ts`
   (`fill`, `flat`, `hull`, `edges`, `lineMat`, `prop`). Never use
   `MeshStandardMaterial`, lights, shadows, textures or environment maps.
5. **Text must never be hard to read.** A text block never sits on top of a
   busy part of the 3D scene; see [§6.4](#64-lens-shift-keeping-text-and-subject-apart).
6. **Nothing may block browsing.** No scroll-jacking, no forced animations, no
   modal that must be dismissed. Long scripted sections need skip controls
   ([§11](#11-the-projects-journey)).
7. **Content lives in `src/content.ts`.** No copy in components.
8. **Fast first paint.** Text and CSS render with no JavaScript. Three.js is
   loaded lazily after first paint. Don't import `three` from anything that is
   not under `src/three/` or dynamically imported.
9. **No likeness of the owner.** No photo, portrait, avatar or caricature of
   Jonathan anywhere on the site or in the repository. (A 3D avatar and a
   photo-derived sketch were both tried and removed.)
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
| `src/components/Stage.tsx` | The canvas and the frame loop. Scroll → `{i, f, u}` → engine. Pins project cards to planets. |
| `src/components/Motion.tsx` | All GSAP scroll animation, driven by `data-*` attributes. |
| `src/components/TopNav.tsx` | Labelled top bar: name, chapters (current one underlined), a Menu button on narrow screens. |
| `src/components/ThemeToggle.tsx` | Theme switch with a circular view-transition. |
| `src/components/Pathway.tsx` | Expanding career stops. |
| `src/components/ProjectsHud.tsx` | Prev / next / see all / skip for the projects journey. |
| `src/three/style.ts` | **The sketch shaders and material helpers.** |
| `src/three/engine.ts` | Renderer, station layout, camera choreography. |
| `src/three/worlds.ts` | Big set pieces: city, papers, project universe. |
| `src/three/scenes.ts` | Small set pieces: opening halo, toolbox, messenger. |

## 4. Tokens

All in the first block of `app/globals.css`. Use tokens, never literals.

### 4.1 Colour

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg` | `#efe3c8` | `#0d1634` | Page. **Must equal `PALETTE[theme].bg` in `style.ts`** — the canvas paints the same colour. |
| `--surface` | `#f6ecd6` | `#17224a` | Cards, buttons. |
| `--paper`, `--paper-2`, `--paper-3`, `--paper-hi` | creams | navies | The journal page and its stacked sheets. |
| `--ink` | `#17264d` | `#e9d9b4` | Text, borders, hard shadows. **Must equal `PALETTE[theme].ink`.** |
| `--ink-2`, `--ink-3` | 78% / 52% ink | 80% / 55% | Secondary and tertiary text, dashed rules. |
| `--accent` | `#c2552d` | `#e08a5e` | The red pencil: emphasis, labels, active states. |
| `--accent-2` | `#2b6c8f` | `#7fb2cf` | The blue pencil: occasional second tint. |
| `--on-accent` | cream | navy | Text on an accent fill. |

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
| `--font-label` | Caveat | Eyebrows, dates, captions, small annotations. Colour `--accent`. Size ≈ 1.15–1.5rem because Caveat runs small. |

Emphasis inside a heading is `<em>`: italic, `--accent`. One per heading.

### 4.3 Shape

Nothing is a perfect rectangle.

- `--blob` / `--blob-2`: the two irregular border-radii. Alternate them on
  siblings (`:nth-child(even)`).
- Borders are `2px solid var(--ink)`.
- Shadows are **hard and offset**, never blurred: `box-shadow: 4px 5px 0 var(--ink)`.
  Hover lifts (`translate(-2px,-3px)`) and lengthens the shadow; active presses
  into it.
- Tilt is reserved for tier 1 (§4.6). Repeated siblings stay level.
- `filter: url(#sketch)` (an SVG turbulence filter defined at the top of
  `page.tsx`) makes a straight CSS border wobble. Apply it to a pseudo-element
  that holds *only* the border and background — never to text.
- Hatching in CSS: `repeating-linear-gradient(-45deg, var(--ink) 0 1.2px, transparent 1.2px 6px)`.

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
| 1 · Sketched | Wobbly 2px ink border, hatched or hard offset shadow, optional tilt | The one thing to look at: the primary button, the current role, a featured project | `.card`, `.btn--primary` |
| 2 · Outlined | Thin `--line-soft` wobble, `--radius-soft` corners, no shadow, no tilt | Repeated items: past roles, tool groups, secondary buttons | `.card.card--quiet`, `.btn` |
| 3 · Written | Plain type on paper, dashed rules or `·` separators | Skills, tags, facts, dates | `.chips` (renders as a `·`-separated line) |

Secondary text is `--ink-2` (84% ink) and body text is at least 17px, so
nothing important reads as faint.

---

## 5. Drawing 3D like a pencil sketch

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
  around the text (the opening halo) or sits behind a solid page (research). **Alternate sides from one section to the next**, and put the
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
| `.col`, `.col--left`, `.col--right`, `.col--wide` | The text column | Opposite side to the 3D subject. |
| `.eyebrow` (+ `.eyebrow__n`) | Numbered handwritten label above a heading | Use the `<Eyebrow n="03">` helper. |
| `.title`, `.title--xl` | Section heading | One `<em>` for the accent word(s). |
| `.lede` | Intro paragraph | |
| `.card` | Tier 1 paper panel with wobbly border + hatched shadow | Background and border are on `::before` (filtered), hatching on `::after`. Content sits above. Add `.card--quiet` for tier 2. |
| `.btn`, `.btn--primary`, `.btn--sm` | Button / link button | `.btn` is tier 2 (outline). `.btn--primary` is tier 1: ink fill, red hard shadow, lifts on hover, presses on active. One per section. |
| `.chips` > `.chip` | Tag list | Tier 3: a plain `·`-separated line of words. |
| `.arrow` | ↗ icon for outbound links | `<Arrow />` helper. |
| `.now` | Sticky note with a pin | For a short, dated list. |
| `.facts` | Two-column definition list | Label in handwriting, value bold. |
| `.posts` > `.post` | Ruled list of links with a hatched hover wipe | Used for talks at the back of the research journal; same pattern as `.links` in the footer. |
| `.award` + `.award__tip` | Badge with a hover/focus tooltip | Tooltip is CSS-only; the item is focusable. |
| `.journal`, `.ref`, `.thumb` | The academic page, a reference, a CSS-drawn paper thumbnail | Uses `--font-paper`. |
| `.phud`, `.phud__btn` | Projects journey controls | |

**Building a new component:** surface `var(--surface)`, border
`2px solid var(--ink)`, radius `var(--blob)`, shadow `Npx Mpx 0 var(--ink)`,
label text in `--font-label` + `--accent`, heading in `--font-display`. Rotate
it a fraction of a degree. Give it a hover state that moves it, not one that
recolours it.

---

## 10. The opening halo

The first screen leads with proof: who, where, what you build, two actions
(`See selected work`, and `Email me` once `site.links.email` is set) and a
written row of three facts (`site.proof`). Beside it, on the right, a
**knowledge graph draws itself** (`createHalo` in `scenes.ts`) — a nod to the
owner's research on knowledge-graph retrieval.

- ~30 nodes sit on a loose band (`RX 7.4 × RY 4.5`) round a faceted core with
  spokes. On desktop `setLayout(false)` squeezes the band into a near-circle
  (`ring.scale 0.47 × 0.76`) that fits the right half of the frame (`lens[0] 0.5`).
- **Intro, in three beats:** nodes pop in one after another round the ring
  (ease-out-back, 0.7s each), then the edges are drawn using
  `geometry.setDrawRange`, then red-pencil pulses start travelling along them.
- **Idle:** nodes breathe and turn, the whole ring tilts a few degrees with a
  slow sine, the camera drifts slightly with the pointer.
- Line geometry is static. Don't animate line vertex positions every frame:
  the wobble shader hashes the position, so continuous movement turns the
  gentle shiver into noise.
- On portrait screens the halo sits above the text (`lens[1]`) at full width.
- The DOM half is CSS-only (`.hero__in`, `rise`, `fade-up`) so it animates
  before any JavaScript loads.

Use this as the pattern for any future "intro" moment: staged, about three
seconds, then settle into slow idle motion. Never loop the intro.

## 11. The projects journey

Projects are told twice. **`#work` comes first**: case cards on plain paper
(no set piece), built from `projects` in `content.ts`: one `rank: "featured"`
project as a tier 1 card with Approach and Result side by side (plus Problem
when filled in), the `"selected"` ones as tier 2 cards, and the `"more"` ones
as a written line. Every project needs `context`, `approach` and `result`;
`result` is the line a skimming reader should remember, so give it a number
where there is one. **Then the universe** below is the optional flyover: about
30svh of scroll per world, with Skip always available. The top nav lists it
under Work.

`#projects` is a tall section with a `position: sticky` viewport. Its scroll
progress `u` drives the camera through `n + 2` stops (`projectStop` in
`engine.ts`):

| Stop | Camera | DOM |
| --- | --- | --- |
| −1 | Looking down the line of worlds | Section intro |
| 0 … n−1 | Parked beside one world | That world's card, expanded a little; counter |
| n | Side-on, all worlds in frame (camera rolled 90° on portrait screens so the line runs top-to-bottom); worlds scale up | "The whole picture" + a name tag on every world |

Cards are DOM (`.pnode` in `.project-layer`), positioned each frame from the
projected planet positions (`engine.screens`). Hover/focus/tap expands a card
to description, tags and GitHub link. Clicking a world that isn't the current
stop flies there.

So that the long section never traps anyone, `ProjectsHud` offers
**previous / next / See all / Skip**; they dispatch a `project-go` event that
`Stage` turns into a smooth `scrollTo`. Keep that contract if you rework it.

Adding a project = adding an entry to `projects` in `content.ts`. There are six
planet shapes in `createUniverse`; a seventh project reuses the first.

## 12. Responsive, accessibility, performance

**Responsive.** Two modes, chosen by aspect ratio (`aspect < 1` in the engine,
`@media (max-aspect-ratio: 1/1), (max-width: 760px)` in CSS): side-by-side, or
scene-on-top. Test 1440×900, 1024×768 and 375×812.
Text columns never pass 46vw on desktop (the hero included). The top bar
folds into Menu below 720px; the hero's proof row stacks into lines below
1180px. Previewing in a hidden or throttled browser pane pauses or slows the
CSS and WebGL intros, so judge motion only in a visible, focused window.

**Accessibility.**

- Every section is real HTML, readable with no JS and no WebGL.
- The canvas is `aria-hidden`. If WebGL fails, `html.no-3d` shows a plain
  project grid instead of the journey.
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
  elements. `url(#sketch)` is for small static borders.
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
- [ ] No glow, blur-shadow, gradient lighting, or non-sketch material.
- [ ] Headings serif, labels handwritten, one accent word per heading.
- [ ] Text never overlaps the 3D subject at 1440×900, 1024×768, 375×812.
- [ ] New 3D uses `fill` / `prop` / `hull` / `edges` and passes both colours.
- [ ] New set piece is deterministic, allocates nothing per frame, has idle
      motion and responds to `u`.
- [ ] Animations use the `data-*` system; nothing pins or hijacks scroll.
- [ ] Keyboard reachable, focus visible, reduced motion respected.
- [ ] Copy is in `src/content.ts`; placeholders are marked `PLACEHOLDER`.
- [ ] `npx tsc --noEmit` and `npm run build` pass.
