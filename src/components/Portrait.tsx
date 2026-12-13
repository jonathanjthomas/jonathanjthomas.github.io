/**
 * The frontispiece: an ink portrait of the author, set as a plate the way an
 * old journal prints one opposite its title page. Drawn by hand in SVG (no
 * photo is used or stored): tapered contours, engraved hatching on the shadow
 * side, flat washes, a hatched medallion behind the head.
 *
 * Its "frames" are CSS only, so it moves before any JavaScript loads:
 *   1. the lines draw themselves in, then the washes settle under them
 *   2. idle: a slow breath and a slight tilt of the head
 *   3. every few seconds a blink, a glance toward the text, a glint on the glasses
 *   4. hover or focus on the plate: eyebrows lift and the smile widens
 * With reduced motion it is simply the finished drawing.
 */
const o = (n: number) => ({ "--o": n }) as React.CSSProperties;

const FACE =
  "M150 196 C148 236 154 270 170 292 C182 310 192 318 200 319 C210 318 220 310 232 292 C246 270 252 236 250 196 C248 166 228 148 200 148 C172 148 152 166 150 196 Z";

export default function Portrait({ caption }: { caption: string }) {
  return (
    <figure className="portrait" tabIndex={0} aria-label={caption}>
      <div className="portrait__frame">
        <svg className="portrait__svg" viewBox="0 0 400 480" role="img" aria-hidden="true">
          <defs>
            {/* engraving hatches: a ground for the medallion, a shade for skin and cloth */}
            <pattern id="pt-ground" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
              <line x1="0" y1="0" x2="0" y2="6" className="pt-groundline" />
            </pattern>
            <pattern id="pt-shade" width="3.6" height="3.6" patternUnits="userSpaceOnUse" patternTransform="rotate(-50)">
              <line x1="0" y1="0" x2="0" y2="3.6" className="pt-shadeline" />
            </pattern>
            <pattern id="pt-shade-x" width="3.6" height="3.6" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
              <line x1="0" y1="0" x2="0" y2="3.6" className="pt-shadeline" />
            </pattern>
            <pattern id="pt-cloth" width="4.5" height="4.5" patternUnits="userSpaceOnUse" patternTransform="rotate(-55)">
              <line x1="0" y1="0" x2="0" y2="4.5" className="pt-clothline" />
            </pattern>
            <radialGradient id="pt-fade" cx="50%" cy="46%" r="50%">
              <stop offset="55%" stopColor="#fff" />
              <stop offset="100%" stopColor="#000" />
            </radialGradient>
            <mask id="pt-medallion-mask">
              <circle cx="200" cy="214" r="168" fill="url(#pt-fade)" />
            </mask>
            <clipPath id="pt-face">
              <path d={FACE} />
            </clipPath>
          </defs>

          {/* the engraved medallion behind the head */}
          <g className="pt-fill">
            <circle cx="200" cy="214" r="168" fill="url(#pt-ground)" mask="url(#pt-medallion-mask)" />
          </g>
          <circle className="pt-ring pt-draw" pathLength={1} style={o(0)} cx="200" cy="214" r="176" />

          <g transform="translate(200 480) scale(1.12) translate(-200 -480)">
            <g className="pt-body">
              {/* shirt: a navy collar shirt, shaded on the left, a lanyard */}
              <path className="pt-shirt pt-fill" d="M56 480 C60 424 104 388 176 352 L200 370 L224 352 C296 388 340 424 344 480 Z" />
              <path className="pt-fill" fill="url(#pt-cloth)" d="M56 480 C60 424 104 388 176 352 L184 372 C140 398 112 430 104 480 Z" />
              <path className="pt-shirtline pt-draw" pathLength={1} style={o(0.5)} d="M56 480 C60 424 104 388 176 352 M344 480 C340 424 296 388 224 352" />
              <path className="pt-shirtline pt-thin pt-draw" pathLength={1} style={o(0.9)} d="M118 452 C128 428 146 410 168 398 M282 452 C272 428 254 410 232 398 M200 372 L200 480" />
              <path className="pt-shirt pt-fill" d="M176 350 L166 392 L200 370 Z M224 350 L234 392 L200 370 Z" />
              <path className="pt-shirtline pt-draw" pathLength={1} style={o(0.65)} d="M176 350 L166 392 L200 370 L234 392 L224 350" />
              <circle className="pt-button pt-fill" cx="205" cy="408" r="2.2" />
              <circle className="pt-button pt-fill" cx="205" cy="448" r="2.2" />
              <path className="pt-lanyard pt-draw" pathLength={1} style={o(1.0)} d="M186 358 C180 400 175 442 170 480 M214 358 C220 400 225 442 230 480" />

              {/* neck, shaded under the jaw */}
              <path className="pt-skin pt-fill" d="M182 290 L180 346 C190 360 210 360 220 346 L218 290 Z" />
              <path className="pt-fill" fill="url(#pt-shade)" d="M182 296 C192 318 208 318 218 296 L220 330 C208 340 192 340 180 330 Z" />
              <path className="pt-fill" fill="url(#pt-shade-x)" d="M182 300 C190 314 198 316 204 316 L204 326 C194 328 186 322 181 314 Z" />
              <path className="pt-line pt-draw" pathLength={1} style={o(0.4)} d="M183 300 L181 347 M217 300 L219 347" />

              <g className="pt-head">
                {/* ears */}
                <path className="pt-skin pt-fill" d="M153 212 C139 204 132 234 140 249 C144 257 150 260 156 256 Z M247 212 C261 204 268 234 260 249 C256 257 250 260 244 256 Z" />
                <path className="pt-line pt-draw" pathLength={1} style={o(0.35)} d="M153 213 C139 205 132 234 140 249 C144 257 150 260 156 256 M247 213 C261 205 268 234 260 249 C256 257 250 260 244 256" />
                <path className="pt-line pt-hair-fine pt-draw" pathLength={1} style={o(0.55)} d="M146 226 C143 233 145 242 150 246 M254 226 C257 233 255 242 250 246" />

                {/* face: wash, then engraved shade on the left, light from the right */}
                <path className="pt-skin pt-fill" d={FACE} />
                <g clipPath="url(#pt-face)" className="pt-fill">
                  <path fill="url(#pt-shade)" d="M150 160 C150 226 160 276 196 322 L140 322 L140 160 Z" />
                  <path fill="url(#pt-shade-x)" d="M150 230 C154 266 166 292 186 312 L146 312 Z" />
                  <path fill="url(#pt-shade)" d="M150 172 C176 178 226 178 250 172 L250 186 C226 192 176 192 150 186 Z" />
                  <path fill="url(#pt-shade)" d="M207 244 C210 252 212 260 213 266 L206 268 C206 260 205 252 203 244 Z" />
                  <path fill="url(#pt-shade)" d="M186 302 C194 306 206 306 214 302 C210 310 190 310 186 302 Z" />
                </g>
                <path className="pt-line pt-contour pt-draw" pathLength={1} style={o(0.2)} d="M151 204 C149 238 155 270 170 292 C182 310 192 318 200 319 C210 318 220 310 232 292 C245 270 251 238 249 204" />
                <path className="pt-line pt-thin pt-faint pt-draw" pathLength={1} style={o(1.3)} d="M193 310 C197 312 203 312 207 310" />

                {/* brows: thick, gently arched, tapered */}
                <g className="pt-brows">
                  <path className="pt-brow pt-fill" d="M157 205 C164 195 180 191 194 197 L193 201 C180 196 168 199 160 208 Z" />
                  <path className="pt-brow pt-fill" d="M206 197 C220 191 236 195 243 205 L240 208 C232 199 220 196 207 201 Z" />
                </g>

                {/* eyes: a smile reaches them, so the lower lids lift */}
                <g className="pt-eyes">
                  <path className="pt-line pt-lid pt-draw" pathLength={1} style={o(0.95)} d="M164 229 C170 222 182 222 189 229 M211 229 C218 222 230 222 236 229" />
                  <g className="pt-irises">
                    <circle className="pt-iris pt-fill" cx="177" cy="229" r="4.2" />
                    <circle className="pt-iris pt-fill" cx="224" cy="229" r="4.2" />
                    <circle className="pt-catch pt-fill" cx="178.6" cy="227.4" r="1.1" />
                    <circle className="pt-catch pt-fill" cx="225.6" cy="227.4" r="1.1" />
                  </g>
                  <path className="pt-line pt-thin pt-draw" pathLength={1} style={o(1.0)} d="M167 234 C173 231 181 231 187 234 M214 234 C220 231 228 231 234 234" />
                  <path className="pt-line pt-hair-fine pt-faint pt-draw" pathLength={1} style={o(1.05)} d="M161 237 C164 240 168 241 172 240 M229 240 C233 241 237 240 240 237" />
                </g>

                {/* nose: a soft bridge, a rounded tip, the nostrils */}
                <path className="pt-line pt-thin pt-draw" pathLength={1} style={o(1.1)} d="M196 236 C195 248 193 256 190 262" />
                <path className="pt-line pt-draw" pathLength={1} style={o(1.15)} d="M189 264 C186 270 191 275 196 272 C198 274 202 274 204 272 C209 275 214 270 211 264" />

                {/* moustache: a light shadow of fine strokes */}
                <path
                  className="pt-line pt-hair-fine pt-faint pt-draw"
                  pathLength={1}
                  style={o(1.2)}
                  d="M186 282 l3 -3 M190 281 l3 -3 M194 280 l3 -3 M198 280 l3 -3 M202 280 l3 -3 M206 280 l3 -3 M210 281 l3 -3"
                />

                {/* mouth: a small smile with a little teeth; a wider one for hover */}
                <g className="pt-mouth pt-mouth--rest">
                  <path className="pt-teeth pt-fill" d="M187 289 C195 293 205 293 213 289 C206 295 194 295 187 289 Z" />
                  <path className="pt-line pt-draw" pathLength={1} style={o(1.25)} d="M181 286 C190 293 210 293 219 286" />
                  <path className="pt-line pt-thin pt-draw" pathLength={1} style={o(1.3)} d="M190 299 C196 302 204 302 210 299" />
                </g>
                <g className="pt-mouth pt-mouth--smile">
                  <path className="pt-teeth" d="M180 285 C190 298 210 298 220 285 C210 290 190 290 180 285 Z" />
                  <path className="pt-line" d="M178 284 C190 301 210 301 222 284 M180 285 C190 290 210 290 220 285" />
                  <path className="pt-line pt-thin" d="M190 304 C196 307 204 307 210 304" />
                </g>

                {/* hair: thick, short at the sides, swept up and over in strands */}
                <path
                  className="pt-hair pt-fill"
                  d="M150 206 C144 186 142 160 152 140 C160 122 172 110 188 104 C200 96 216 92 232 96 C250 98 264 108 270 122 C276 134 272 148 262 156 C256 170 254 188 252 206 C248 190 242 178 230 172 C214 164 196 168 182 164 C170 168 158 180 154 196 Z"
                />
                <path
                  className="pt-line pt-contour pt-draw"
                  pathLength={1}
                  style={o(0.05)}
                  d="M150 206 C144 186 142 160 152 140 C160 122 172 110 188 104 C200 96 216 92 232 96 C250 98 264 108 270 122 C276 134 272 148 262 156 C256 170 254 188 252 206"
                />
                <path
                  className="pt-strand pt-draw"
                  pathLength={1}
                  style={o(1.4)}
                  d="M162 170 C166 148 178 130 198 118 M172 166 C180 142 198 126 222 116 M186 166 C196 144 214 130 240 122 M200 168 C212 150 230 138 256 132 M214 170 C226 156 244 148 262 146 M156 184 C154 166 158 150 168 136 M226 106 C238 104 250 108 260 118 M196 110 C206 102 220 100 232 102"
                />
                <path
                  className="pt-strand pt-strand--soft pt-draw"
                  pathLength={1}
                  style={o(1.5)}
                  d="M178 150 C186 134 200 124 216 120 M206 156 C218 142 234 134 250 132 M152 196 l2 -12 M248 196 l-1 -14"
                />

                {/* glasses: big, softly squared, clear frames heavier along the top */}
                <g className="pt-glasses">
                  <rect className="pt-lens pt-fill" x="151" y="210" width="46" height="38" rx="11" />
                  <rect className="pt-lens pt-fill" x="203" y="210" width="46" height="38" rx="11" />
                  <path className="pt-frame pt-draw" pathLength={1} style={o(0.75)} d="M162 210 H186 Q197 210 197 221 V237 Q197 248 186 248 H162 Q151 248 151 237 V221 Q151 210 162 210 Z" />
                  <path className="pt-frame pt-draw" pathLength={1} style={o(0.8)} d="M214 210 H238 Q249 210 249 221 V237 Q249 248 238 248 H214 Q203 248 203 237 V221 Q203 210 214 210 Z" />
                  <path className="pt-frame pt-frame--top pt-draw" pathLength={1} style={o(0.85)} d="M154 212 Q162 209 186 210 Q195 210 197 216 M203 216 Q205 210 214 210 Q238 209 246 212" />
                  <path className="pt-frame pt-draw" pathLength={1} style={o(0.9)} d="M197 222 C199 218 201 218 203 222 M151 220 L145 218 M249 220 L255 218" />
                  <path className="pt-glint" d="M158 241 L172 216 M210 241 L224 216" />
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
