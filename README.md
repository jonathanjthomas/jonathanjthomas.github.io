# jonathanjthomas.github.io

My portfolio: a scroll-driven 3D journey built with Next.js (static export), Three.js and GSAP.

- **Light theme** — a sepia sketchbook: ink outlines, pencil hatching, hand-drawn UI.
- **Dark theme** — a navy night: neon rims, bloom, extruded 3D UI.

## Editing content

Everything you read on the page lives in [`src/content.ts`](src/content.ts) — roles, education,
publications, projects, links and the avatar's colours. Entries marked `PLACEHOLDER` are filler.

## Where things are

| Path | What |
| --- | --- |
| `app/page.tsx` | Page markup, one block per section |
| `app/globals.css` | Both themes and all layout |
| `src/components/Stage.tsx` | Canvas + frame loop; maps scroll position to the 3D camera |
| `src/components/Motion.tsx` | GSAP scroll animations for the DOM |
| `src/three/engine.ts` | Renderer, camera choreography, bloom, adaptive quality |
| `src/three/style.ts` | The sketch / neon shaders shared by every object |
| `src/three/avatar.ts`, `worlds.ts` | The procedural 3D models |

## Develop

```bash
npm install
npm run dev
```

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the static site into `out/`
and publishes it to GitHub Pages.
