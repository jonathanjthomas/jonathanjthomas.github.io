# jonathanjthomas.github.io

My portfolio: a scroll-driven 3D journey built with Next.js (static export), Three.js and GSAP.

One sketchbook, two papers: ink on sepia in the light theme, chalk on navy in the dark theme.

**Changing the design?** Read [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) first.

## Editing content

Everything you read on the page lives in [`src/content.ts`](src/content.ts) — roles, education,
about, experience, education, toolbox, publications, projects, speaking and links. Entries marked `PLACEHOLDER` are filler.

## Where things are

| Path | What |
| --- | --- |
| `app/page.tsx` | Page markup, one block per section |
| `app/globals.css` | Both themes and all layout |
| `src/components/Stage.tsx` | Canvas + frame loop; maps scroll position to the 3D camera |
| `src/components/Motion.tsx` | GSAP scroll animations for the DOM |
| `src/three/engine.ts` | Renderer, station layout, camera choreography |
| `src/three/style.ts` | The pencil-sketch shaders shared by every object |
| `src/three/worlds.ts`, `scenes.ts` | The procedural 3D set pieces |

## Develop

```bash
npm install
npm run dev
```

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the static site into `out/`
and publishes it to GitHub Pages.
