import { Drawing, Mango } from './Art'

const strokes = {
  account: 'M16.5 7a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0M3 21Q3 14 12 14T21 21Z',
  progress: 'M3 21H21M5 16V12M12 16V7M19 16V3',
  picture: 'M3 4Q12 3 21 4L21 20Q12 21 3 20Z M3 16L9 10L14 15L17 12L21 16 M17 8A1.4 1.4 0 1 1 14.2 8A1.4 1.4 0 0 1 17 8Z',
  download: 'M12 2Q11.8 9 12 16M6 10L12 16 18 10M3 16V21Q12 20.6 21 21V16',
  sun: 'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12 M12 2V4M12 20V22M2 12H4M20 12H22 M5 5L6.5 6.5M17.5 17.5L19 19M5 19L6.5 17.5M17.5 6.5L19 5',
  moon: 'M20.8 14A9 9 0 1 1 10 3.2Q6.5 9 11 13Q15 17 20.8 14Z',
  auto: 'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12 M12 3V21M15 5V19M18 7V17',
  next: 'M2 12Q12 11 22 12M14 4L22 12 14 20',
  back: 'M22 12Q12 11 2 12M10 4L2 12 10 20',
  hamburger: 'M2 5Q10 4 22 5 M2 12Q10 12.5 21 12 M2 19Q12 18 22 19',
  close: 'M4 4Q9 10 20 20 M20 4Q10 13 4 20',
  globe: 'M11 2C0 2 -2 21 11 22C25 23 25 1 11 2M3 9Q11 10 21 9M3 15Q11 16 21 15M11 2Q3 11 11 22M13 2Q21 11 13 22',
  youtube: 'M3 7Q3 5 5 5H19Q21 5 21 7V17Q21 19 19 19H5Q3 19 3 17ZM10 9L16 12L10 15Z',
  print: 'M6 8V2L18 2V8 M6 18H2Q1 11 2 8Q13 7 22 8V18H18 M6 14Q14 13.5 18 14V22H6Z M18 11H19',
  check: 'M3 12L9 19Q17 8 22 5 M9 18Q15 12 20 5',
  speaker: 'M2 9H6L12 4V20L6 15H2ZM16 8Q21 12 16 16 M19.5 5Q27 12 19.5 19',
  book: 'M2 4Q8 3 12 7Q16 3 22 4V19Q17 18 12 21Q6 18 2 19Z M12 7V21',
  down: 'M4 9L12 17 20 9',
  pen: 'M3 16L15 3Q17 1 19 3L21 5Q22 6 20 8L8 20L2 22ZM13 6L18 10M3 16L8 20M4 18L5 20',
  replay: 'M6 3L2 9L9 10M3 8Q6 2 14 3A9 9 0 1 1 4 17',
  expand: 'M3 9V4H8M16 4H21V9M21 15V20H16M8 20H3V15',
  contract: 'M8 3V8H3M16 8V3H21M21 16H16V21M8 16V21H3',
}
export const Icon = ({ n }: { n: keyof typeof strokes }) => (
  <svg viewBox="0 0 24 24" class="draw-icon" aria-hidden="true">
    <path d={strokes[n]} />
  </svg>
)

export function Marker() {
  return (
    <svg aria-hidden="true" class="marker" viewBox="0 0 370 34" preserveAspectRatio="none">
      <path
        fill="#ffc33f"
        d="M4 17Q93 -1 238 4L219 3Q299 3 361 12L358 15L370 18L351 19L356 22Q283 17 179 22L194 20Q102 22 19 32L25 29L2 31L10 24L0 25L9 21Z"
      />
      <path fill="none" stroke="#ffbf2f" stroke-width="2" d="M1 16Q134 -7 343 8M7 28Q183 4 362 20M53 31Q167 16 312 23" />
    </svg>
  )
}
export function Spark({
  x,
  y,
  size,
  angle = 0,
  empty = false,
}: {
  x: number
  y: number
  size: number
  angle?: number
  empty?: boolean
}) {
  return (
    <g
      stroke="var(--ink)"
      stroke-width="2.8"
      fill={empty ? 'none' : '#ffd052'}
      transform={'translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + size + ')'}
    >
      <path d="M1 -21Q4 -7 17 -3Q5 -1 1 18Q-2 2 -17 0Q0 -7 1 -21Z" />
      <path d="M-12 -2Q-1 -5 2 -18L6 -9M2 16L-4 5" fill="none" stroke-width="1.4" />
    </g>
  )
}
export function Scene() {
  return (
    <div class="scene" aria-hidden="true">
      <svg class="scene-bg" style="overflow:visible" viewBox="0 0 600 490">
        <defs>
          <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(53)">
            <path d="M.5 -1L1.5 6" stroke="#2a655f" stroke-width="1.2" />
          </pattern>
        </defs>
        <g transform="rotate(-2 300 250)" opacity=".76">
          <path d="M103 427Q166 404 315 413T501 433Q404 451 237 448Q97 444 103 427" fill="#a9d4be" opacity=".68" />
          <path d="M89 421 Q300 398 496 429Q315 448 89 421Z" fill="url(#hatch)" opacity=".5" />
          <path
            fill="none"
            stroke="#14514f"
            stroke-width="1.7"
            d="M78 425Q169 420 234 422M88 431Q185 428 199 430 M377 432L458 429 420 432 M364 426Q447 423 522 430 M497 433L509 433"
          />
        </g>
        <g stroke="var(--leaf)" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path
            d="M175 177 C105 177 76 130 85 105 C98 58 167 62 192 72Q220 83 229 104Q247 135 210 158L220 189Z"
            transform="translate(-102 -32) rotate(-9 152 120)"
            fill="#fffdf3"
          />
          <path d="M90 144C2 155 -30 112 -15 79Q5 40 72 35" opacity=".67" stroke-width="1.7" />
          <path d="M128 113L130 94 M117 56Q102 36 69 36" opacity=".35" stroke-width="1.1" />
          <path
            d="M535 287C563 293 580 277 571 265C560 251 542 274 566 288Q593 304 575 346"
            stroke-dasharray="5 7"
            stroke-width="2.3"
          />
          <path d="M483 123L510 94M494 140L529 125M471 108L484 85" stroke="#e58b26" stroke-width="5" />
          <path d="M478 128L510 98M496 143L530 126M471 109L481 85" stroke="#e58b26" stroke-width="1.6" />
          <path d="M90 310L73 277 M106 301L104 279 M67 327L41 315" />
          <Spark x={91} y={215} size={0.95} angle={-12} />
          <Spark x={135} y={233} size={0.48} angle={8} empty />
          <Spark x={551} y={185} size={0.74} angle={8} />
          <Spark x={513} y={324} size={0.75} angle={-8} />
          <Spark x={537} y={349} size={0.38} angle={8} empty />
          <path
            transform="translate(14 -9)"
            d="M131 379L134 388 144 389 136 395 137 404 130 398 122 403 126 394 119 388 129 388Z"
            fill="#ffd153"
            stroke-width="1.8"
          />
        </g>
      </svg>
      <Drawing name="tall" />
      <Drawing name="bird" />
      <div class="mango-pair"><Mango /><Mango /></div>
      <span class="hello" lang="fil">
        Kumusta!
      </span>
    </div>
  )
}
