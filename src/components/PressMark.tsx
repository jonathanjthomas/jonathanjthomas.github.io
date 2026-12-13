/**
 * The printer's mark: the initials JJT set in the display serif and inked on
 * load, then one continuous pen line runs out of them through three small
 * drawings, each a part of the work:
 *   models  — the line knots into a graph
 *   Dubai   — it drops to a baseline and rises into a skyline
 *   training — off the end of the skyline it falls and flattens: a loss curve
 *
 * All CSS, so it runs before any JavaScript:
 *   1. the letters ink in, then the line draws through each piece in turn
 *   2. idle: an oxblood pen glint travels one piece at a time, on a slow loop
 *   3. hover a piece (or focus the plate): it re-inks and its label appears
 * With reduced motion it is the finished drawing, still.
 */
const t = (start: number, dur?: number) => ({ "--o": start, "--d": dur ?? 1 }) as React.CSSProperties;

/* one continuous line, cut where each piece begins */
const SWASH =
  "M100 172 C86 166 86 150 100 152 C114 154 108 176 126 178 C180 186 252 164 304 172 C336 177 348 196 330 214";
const GRAPH = "M330 214 L286 228 L240 240 L262 282 L286 228 L306 268 L338 302";
const SKYLINE =
  "M338 302 C350 330 350 368 340 392 L322 392 L322 352 L304 352 L304 392 L292 392 C292 362 286 334 276 316 L276 392 L262 392 L262 366 L248 366 L248 392 L236 392 L236 330 L224 324 L224 392 L196 392 L196 340 L190 340 L190 300 L184 300 L184 268 L180 268 L178 222 L176 268 L172 268 L172 300 L166 300 L166 340 L160 340 L160 392 L140 392 L140 360 L124 360 L124 392 L110 392 L110 374 L96 374 L96 392 L70 392";
const LOSS = "M70 392 C74 420 86 440 108 446 C140 454 176 449 206 453 C230 456 246 451 270 454 C292 457 318 452 346 455";

const NODES: [number, number, number, boolean?][] = [
  [330, 214, 2.65],
  [286, 228, 2.85],
  [240, 240, 3.05],
  [262, 282, 3.25],
  [306, 268, 3.5, true],
  [338, 302, 3.7],
];

export default function PressMark({ caption }: { caption: string }) {
  return (
    <figure className="plate" tabIndex={0} aria-label={caption}>
      <div className="plate__frame">
        <svg className="plate__svg" viewBox="0 0 400 480" role="img" aria-hidden="true">
          {/* the initials */}
          <text className="ik-letters" x="200" y="146" textAnchor="middle">
            JJT
          </text>

          <g className="ik-piece ik-piece--mark">
            <path className="ik-line ik-draw" pathLength={1} style={t(1.6, 1)} d={SWASH} />
            <path className="ik-trace" pathLength={1} style={t(0)} d={SWASH} />
          </g>

          <g className="ik-piece ik-piece--models">
            <rect className="ik-hit" x="214" y="200" width="144" height="112" />
            <path className="ik-line ik-draw" pathLength={1} style={t(2.6, 1.2)} d={GRAPH} />
            <path className="ik-line ik-thin ik-fade" style={t(3.6)} d="M262 282 L306 268 M330 214 L306 268" />
            <path className="ik-trace" pathLength={1} style={t(1)} d={GRAPH} />
            {NODES.map(([x, y, at, claim]) => (
              <circle
                key={`${x}-${y}`}
                className={claim ? "ik-node ik-node--hot ik-pop" : "ik-node ik-pop"}
                cx={x}
                cy={y}
                r="4.4"
                style={t(at)}
              />
            ))}
            <text className="ik-label" x="226" y="214" textAnchor="end">
              Models
            </text>
          </g>

          <g className="ik-piece ik-piece--dubai">
            <rect className="ik-hit" x="60" y="210" width="150" height="186" />
            <rect className="ik-hit" x="210" y="312" width="150" height="84" />
            <path className="ik-line ik-draw ik-draw--even" pathLength={1} style={t(3.8, 1.9)} d={SKYLINE} />
            <path className="ik-line ik-thin ik-fade" style={t(5.2)} d="M276 334 C282 344 286 360 288 380 M184 300 H172 M190 340 H166" />
            <path className="ik-trace" pathLength={1} style={t(2)} d={SKYLINE} />
            <text className="ik-label" x="66" y="300">
              Dubai
            </text>
          </g>

          <g className="ik-piece ik-piece--training">
            <rect className="ik-hit" x="60" y="396" width="300" height="76" />
            <path className="ik-line ik-draw ik-draw--fall" pathLength={1} style={t(5.7, 1.1)} d={LOSS} />
            <path
              className="ik-line ik-thin ik-fade"
              style={t(6.3)}
              d="M66 466 H350 M110 466 v-4 M170 466 v-4 M230 466 v-4 M290 466 v-4"
            />
            <circle className="ik-node ik-node--end ik-pop" cx="346" cy="455" r="2.6" style={t(6.7)} />
            <path className="ik-trace" pathLength={1} style={t(3)} d={LOSS} />
            <text className="ik-label" x="346" y="438" textAnchor="end">
              Training
            </text>
          </g>
        </svg>
      </div>
      <figcaption className="plate__caption">
        <span className="plate__fig">Printer&rsquo;s mark.</span> {caption}
      </figcaption>
    </figure>
  );
}
