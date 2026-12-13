/**
 * The frontispiece: a stylized ink portrait of the author, set as a plate the
 * way an old journal prints one opposite its title page. Drawn by hand in SVG
 * (no photo is used or stored), in the journal's own ink and washes.
 *
 * Its "frames" are CSS only, so it moves before any JavaScript loads:
 *   1. the lines draw themselves in, then the washes settle under them
 *   2. idle: a slow breath and a slight tilt of the head
 *   3. every few seconds a blink, a glance toward the text, a glint on the glasses
 *   4. hover or focus on the plate: eyebrows lift and the smile widens
 * With reduced motion it is simply the finished drawing.
 */
export default function Portrait({ caption }: { caption: string }) {
  return (
    <figure className="portrait" tabIndex={0} aria-label={caption}>
      <div className="portrait__frame">
        <svg className="portrait__svg" viewBox="0 0 400 480" role="img" aria-hidden="true">
          <defs>
            <pattern id="pt-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)">
              <line x1="0" y1="0" x2="0" y2="5" className="pt-hatchline" />
            </pattern>
            <pattern id="pt-hatch-fine" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(50)">
              <line x1="0" y1="0" x2="0" y2="4" className="pt-hatchline pt-hatchline--fine" />
            </pattern>
            <clipPath id="pt-face">
              <path d="M146 200 C146 262 164 300 200 318 C236 300 254 262 254 200 C254 170 230 152 200 152 C170 152 146 170 146 200 Z" />
            </clipPath>
          </defs>

          {/* margin notes: a small evidence graph sketched beside the head */}
          <g className="pt-notes">
            <path className="pt-ink pt-thin pt-draw" pathLength={1} style={{ "--o": 1.6 } as React.CSSProperties} d="M300 96 L338 70 M300 96 L346 118 M338 70 L372 92 M346 118 L372 92 M300 96 L318 140" />
            <circle className="pt-node pt-pop" style={{ "--o": 2.1 } as React.CSSProperties} cx="300" cy="96" r="6" />
            <circle className="pt-node pt-pop" style={{ "--o": 2.2 } as React.CSSProperties} cx="338" cy="70" r="5" />
            <circle className="pt-node pt-pop" style={{ "--o": 2.3 } as React.CSSProperties} cx="346" cy="118" r="5" />
            <circle className="pt-node pt-pop" style={{ "--o": 2.4 } as React.CSSProperties} cx="318" cy="140" r="4.5" />
            <circle className="pt-node pt-node--claim pt-pop" style={{ "--o": 2.6 } as React.CSSProperties} cx="372" cy="92" r="7" />
            <path className="pt-ink pt-thin pt-draw" pathLength={1} style={{ "--o": 1.9 } as React.CSSProperties} d="M40 112 H84 M40 124 H96 M40 136 H70 M40 152 H88 M40 164 H62" />
          </g>

          <g transform="translate(200 480) scale(1.1) translate(-200 -480)">
          <g className="pt-body">
            {/* shoulders and shirt */}
            <path className="pt-shirt pt-fill" d="M58 480 C62 418 110 380 178 348 L200 366 L222 348 C290 380 338 418 342 480 Z" />
            <path className="pt-hatchfill pt-fill" d="M264 372 C302 390 334 420 342 480 L302 480 C298 440 286 404 264 372 Z" fill="url(#pt-hatch)" />
            <path className="pt-ink pt-draw" pathLength={1} style={{ "--o": 0.55 } as React.CSSProperties} d="M58 480 C62 418 110 380 178 348 M342 480 C338 418 290 380 222 348" />
            {/* collar */}
            <path className="pt-collar pt-fill" d="M178 346 L168 386 L200 368 Z M222 346 L232 386 L200 368 Z" />
            <path className="pt-ink pt-draw" pathLength={1} style={{ "--o": 0.7 } as React.CSSProperties} d="M178 346 L168 386 L200 368 L232 386 L222 346" />
            <path className="pt-ink pt-thin pt-draw" pathLength={1} style={{ "--o": 0.85 } as React.CSSProperties} d="M200 370 L200 480" />
            <circle className="pt-button" cx="206" cy="404" r="2.4" />
            <circle className="pt-button" cx="206" cy="446" r="2.4" />
            {/* lanyard */}
            <path className="pt-lanyard pt-draw" pathLength={1} style={{ "--o": 1.0 } as React.CSSProperties} d="M186 356 C180 400 174 444 168 480 M214 356 C220 400 226 444 232 480" />

            {/* neck */}
            <path className="pt-skin pt-fill" d="M182 292 L180 350 C190 362 210 362 220 350 L218 292 Z" />
            <path className="pt-hatchfill pt-fill" d="M182 300 C194 318 206 318 218 300 L220 338 C208 346 192 346 180 338 Z" fill="url(#pt-hatch-fine)" />
            <path className="pt-ink pt-draw" pathLength={1} style={{ "--o": 0.45 } as React.CSSProperties} d="M183 302 L181 349 M217 302 L219 349" />

            <g className="pt-head">
              {/* ears */}
              <path className="pt-skin pt-fill" d="M149 216 C131 208 125 246 151 258 Z M251 216 C269 208 275 246 249 258 Z" />
              <path className="pt-ink pt-draw" pathLength={1} style={{ "--o": 0.4 } as React.CSSProperties} d="M149 218 C133 210 127 244 151 256 M251 218 C267 210 273 244 249 256" />
              <path className="pt-ink pt-thin pt-draw" pathLength={1} style={{ "--o": 0.5 } as React.CSSProperties} d="M143 228 C139 234 141 242 147 246 M257 228 C261 234 259 242 253 246" />

              {/* face */}
              <path className="pt-skin pt-fill" d="M146 200 C146 262 164 300 200 318 C236 300 254 262 254 200 C254 170 230 152 200 152 C170 152 146 170 146 200 Z" />
              <g clipPath="url(#pt-face)">
                <path className="pt-hatchfill pt-fill" d="M234 152 C262 200 256 272 200 320 L270 320 L270 152 Z" fill="url(#pt-hatch-fine)" />
                <path className="pt-blush pt-fill" d="M153 262 a13 8 0 1 0 26 0 a13 8 0 1 0 -26 0 M221 262 a13 8 0 1 0 26 0 a13 8 0 1 0 -26 0" />
              </g>
              <path className="pt-ink pt-draw" pathLength={1} style={{ "--o": 0.2 } as React.CSSProperties} d="M147 204 C147 262 165 300 200 318 C235 300 253 262 253 204" />

              {/* brows: resting, and lifted for the hover frame */}
              <g className="pt-brows">
                <path className="pt-brow pt-draw" pathLength={1} style={{ "--o": 0.9 } as React.CSSProperties} d="M159 206 C169 198 183 198 193 203 M207 203 C217 198 231 198 241 206" />
              </g>

              {/* eyes */}
              <g className="pt-eyes">
                <path className="pt-ink pt-draw" pathLength={1} style={{ "--o": 1.0 } as React.CSSProperties} d="M164 231 C170 224 182 224 188 231 M212 231 C218 224 230 224 236 231" />
                <g className="pt-irises">
                  <circle className="pt-iris" cx="176" cy="231" r="4.6" />
                  <circle className="pt-iris" cx="224" cy="231" r="4.6" />
                </g>
                <path className="pt-ink pt-thin pt-draw" pathLength={1} style={{ "--o": 1.05 } as React.CSSProperties} d="M166 238 C172 234 180 234 186 238 M214 238 C220 234 228 234 234 238" />
              </g>

              {/* nose */}
              <path className="pt-ink pt-draw" pathLength={1} style={{ "--o": 1.1 } as React.CSSProperties} d="M201 238 C199 251 196 260 192 266 C196 271 204 272 209 268" />

              {/* moustache and mouth: resting smile, and the wider one for hover */}
              <path className="pt-ink pt-thin pt-faint pt-draw" pathLength={1} style={{ "--o": 1.2 } as React.CSSProperties} d="M187 279 C194 276 206 276 213 279" />
              <g className="pt-mouth pt-mouth--rest">
                <path className="pt-ink pt-draw" pathLength={1} style={{ "--o": 1.25 } as React.CSSProperties} d="M180 287 C190 299 210 299 220 287 M193 302 C197 304 203 304 207 302" />
              </g>
              <g className="pt-mouth pt-mouth--smile">
                <path className="pt-teeth" d="M178 285 C190 303 210 303 222 285 C210 290 190 290 178 285 Z" />
                <path className="pt-ink" d="M177 284 C190 305 210 305 223 284 M178 285 C190 290 210 290 222 285" />
              </g>

              {/* hair: a swept-up crop */}
              <path
                className="pt-hair pt-fill"
                d="M145 214 C137 182 139 146 157 126 C167 112 177 108 187 108 C195 97 211 93 223 99 C236 92 254 97 262 110 C274 119 272 133 267 144 C263 164 261 188 256 214 C254 196 248 184 238 178 C226 172 214 176 204 170 C192 176 176 172 166 178 C156 184 151 196 149 206 Z"
              />
              <path
                className="pt-hairline pt-draw"
                pathLength={1}
                style={{ "--o": 0.05 } as React.CSSProperties}
                d="M145 214 C137 182 139 146 157 126 C167 112 177 108 187 108 C195 97 211 93 223 99 C236 92 254 97 262 110 C274 119 272 133 267 144 C263 164 261 188 256 214"
              />
              <path
                className="pt-strand pt-draw"
                pathLength={1}
                style={{ "--o": 1.3 } as React.CSSProperties}
                d="M166 152 C176 132 194 120 216 113 M186 160 C198 140 218 130 246 126 M212 166 C226 152 242 146 262 146 M160 140 C164 128 172 120 182 116"
              />

              {/* glasses */}
              <g className="pt-glasses">
                <rect className="pt-lens" x="150" y="210" width="48" height="40" rx="13" />
                <rect className="pt-lens" x="202" y="210" width="48" height="40" rx="13" />
                <path className="pt-frame pt-draw" pathLength={1} style={{ "--o": 0.75 } as React.CSSProperties} d="M163 210 H185 Q198 210 198 223 V237 Q198 250 185 250 H163 Q150 250 150 237 V223 Q150 210 163 210 Z" />
                <path className="pt-frame pt-draw" pathLength={1} style={{ "--o": 0.8 } as React.CSSProperties} d="M215 210 H237 Q250 210 250 223 V237 Q250 250 237 250 H215 Q202 250 202 237 V223 Q202 210 215 210 Z" />
                <path className="pt-frame pt-draw" pathLength={1} style={{ "--o": 0.85 } as React.CSSProperties} d="M198 224 C199 219 201 219 202 224 M150 222 L144 220 M250 222 L256 220" />
                <path className="pt-glint" d="M158 242 L174 216 M210 242 L226 216" />
              </g>
            </g>
          </g>
          </g>
        </svg>
      </div>
      <figcaption className="portrait__caption">
        <span className="portrait__fig">Frontispiece.</span> {caption}
      </figcaption>
    </figure>
  );
}
