import { Mango } from '../../../../Art'
import { Spark } from '../../../../Sketch'
import type { Cue } from '../../../../lib/mango'
import { along, glyph, pathD, strokeLength } from '../../../../lib/strokes'
import type { Lang } from '../../../../lib/voice'

// Everything on the page uses the same clock, including the pencil tip.
// A still frame shows the end of the current instruction.
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v))
const pop = (v: number) => 1 + 2.4 * (clamp(v) - 1) ** 3 + 1.4 * (clamp(v) - 1) ** 2

function Grove() {
  return (
    <g stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <g id="mm-leaves" stroke="#174e42" stroke-width="2.4">
          <path fill="#50a67b" d="M-7 3Q-36 72 91 88Q62 10 -7 3Z"/>
          <path fill="#92cf7e" d="M0 0Q64 -35 137 23Q42 53 0 0Z"/>
          <path fill="#82be76" d="M-7 0Q-44 31 -10 126Q34 43 -7 0Z"/>
          <path fill="none" stroke-width="1.6" d="M-5 8Q26 48 77 79M6 3Q38 13 119 21M-6 3L-9 110M23 37L44 39M34 48L36 65M57 14L67 5M-8 63L-17 48"/>
        </g>
        <g id="mm-flower" stroke="#194e41" stroke-width="2">
          <path fill="#fffdf1" d="M-2 -6C-24 -28 -24 8 -9 4C-24 24 8 20 3 7C21 25 28 -3 10 -1C27 -18 5 -24 3 -10Q3 -16 -2 -6Z"/>
          <circle r="5" fill="#ffbd36"/>
        </g>
        <g id="mm-grass" fill="none" stroke="#20634c" stroke-width="2.2">
          <path d="M0 0L-7 -10M5 -2L7 -15M11 -1L17 -8"/>
        </g>
      </defs>
      <path fill="#fff3c4" d="M-5 -2H905V405H-5Z"/>
      <path fill="#fffbe8" d="M221 285C248 153 399 27 527 40C688 55 762 221 745 314L470 389Z"/>
      <g fill="#fffdf5" stroke="#c09c51" stroke-width="1.8">
        <path d="M116 87Q120 70 142 75C142 49 177 36 194 66Q219 53 231 86Q184 91 116 87Z"/>
        <path d="M634 64Q643 44 665 52C673 25 701 23 713 44Q735 35 741 56L758 64Q691 67 634 64Z"/>
      </g>
      <path d="M-5 249Q90 192 235 269T588 276Q799 166 911 208V408H-5Z" fill="#c5dfa0" stroke="#688f5d" stroke-width="2"/>
      <path d="M-4 306Q146 262 424 305T910 259V410H-4Z" fill="#a7dca7" stroke="#45775b" stroke-width="2"/>
      <path d="M-9 369Q271 306 485 321T911 349V409H-9Z" fill="#e4edac" stroke="#49825a" stroke-width="2"/>
      <path d="M160 381Q376 331 673 358M263 371Q420 346 519 356M614 372L713 379" fill="none" stroke="#abc886" stroke-width="3"/>
      <g fill="#78be88" stroke="#225b49" stroke-width="2.2">
        <path d="M-8 186Q35 151 50 222Q86 190 99 254Q150 241 144 307L-8 333Z"/>
        <path d="M911 149Q866 136 856 191Q800 171 804 243Q759 216 747 293L910 283Z"/>
      </g>
      <use class="m-canopy-l" href="#mm-leaves" transform="translate(2 -5) rotate(-12) scale(1.46)"/>
      <use class="m-canopy-r" href="#mm-leaves" transform="translate(893 -4) rotate(9) scale(-1.24 1.24)"/>
      <use href="#mm-leaves" transform="translate(29 397) rotate(-86) scale(1.24)"/>
      <use href="#mm-leaves" transform="translate(880 408) rotate(74) scale(-1.48 1.48)"/>
      <use href="#mm-leaves" transform="translate(144 401) rotate(-108) scale(.72)"/>
      <use href="#mm-leaves" transform="translate(743 413) rotate(-82) scale(.7)"/>
      <use href="#mm-flower" transform="translate(94 353) scale(1.12)"/>
      <use href="#mm-flower" transform="translate(135 378) rotate(25) scale(.68)"/>
      <use href="#mm-flower" transform="translate(795 331) rotate(-20) scale(1.15)"/>
      <use href="#mm-flower" transform="translate(831 300) scale(.64)"/>
      <use href="#mm-grass" x="230" y="367"/>
      <use href="#mm-grass" x="336" y="338"/>
      <use href="#mm-grass" x="657" y="369"/>
      <use href="#mm-grass" x="583" y="351"/>
      <use href="#mm-grass" x="768" y="272"/>
    </g>
  )
}

// The same M as the tracing checker. Stroke two has two equal slants,
// then a vertical the length of stroke one.
const [left, rest] = glyph('M')!.strokes
const paths = [pathD(left), pathD(rest)]
const slant = (1 - strokeLength(left) / strokeLength(rest)) / 2

function Writing({ id, t, still }: { id: Cue['id']; t: number; still: boolean }) {
  const first = id === 'write' ? 0 : id === 'down' ? ease((t - .43) / .48) : 1
  const second = id === 'slant' ? ease(t) * slant : id === 'up' ? (1 + ease(t)) * slant
    : id === 'finish' ? 2 * slant + ease(t) * (1 - 2 * slant) : id === 'try' ? 1 : 0
  const lift = id === 'lift' ? ease((t - .22) / .62) : 0
  const [x, y] = second > 0 ? along(rest, second).at : along(left, first * (1 - lift)).at
  return (
    <g transform="translate(450 219) scale(2.12) translate(-36 -50)" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-38 -31L109 -33L113 118L-36 120Z" fill="#396751" opacity=".22"/>
      <path d="M-41 -34L108 -36L110 115L-38 117Z" fill="#fffefa" stroke="#153e37" stroke-width="1.3"/>
      <path fill="#ffca53" opacity=".8" d="M5 -38L65 -43L64 -30L6 -26Z"/>
      <path d="M-36 0H104M-34 100H105" stroke="#759c96"/>
      <path d="M-35 50H104" stroke="#759c96" stroke-dasharray="4 4"/>
      {paths.map((d, i) => <path key={i} d={d} stroke="#dbe7d9" stroke-width="14" fill="none"/>)}
      {paths.map((d, i) => <path key={i} d={d} stroke="#546f60" stroke-width="1.6" stroke-dasharray="2 4" fill="none"/>)}
      {[first, second].map((amount, i) => amount > 0 &&
        <path key={i} d={paths[i]} pathLength={1} stroke-dasharray="1 1" stroke-dashoffset={1 - amount} stroke="#105b50" stroke-width="10" fill="none"/>)}
      <circle cx="10" cy="0" r="5" stroke="#13473d" stroke-width="1.5" fill="#7fd58a"/>
      {still && <g stroke="#143b35" stroke-width="2" fill="none">
        <path d="M-4 18V74L-10 67M-4 74L2 67M28 9L39 37L32 33M39 37L42 29M48 45L57 20L50 24M57 20L59 28M77 18V74L71 67M77 74L83 67"/>
        <g font-size="14" font-weight="700" stroke="none" fill="#153e37"><text x="-10" y="11">1</text><text x="23" y="3">2</text></g>
      </g>}
      {!still && id !== 'try' &&
        <g transform={`translate(${x + 18 * Math.sin(lift * Math.PI)} ${y - 9 * Math.sin(lift * Math.PI)}) rotate(${38 + 12 * Math.sin(lift * Math.PI)})`} stroke="#20271b" stroke-width="1.2">
          <path fill="#ffae97" d="M-5 -48V-56Q0 -60 5 -56V-48Z"/>
          <path fill="#ffcb4b" d="M-5 -48H5V-12L0 0L-5 -12Z"/>
          <path fill="#ffeaaf" d="M-5 -12L-2 -14L0 -12L3 -14L5 -12L0 0Z"/>
          <path d="M-2 -5H2L0 0Z" fill="#113f3e"/>
          <path d="M-2 -46V-14M3 -46V-14" stroke-width=".7"/>
          <path fill="#9dd5bc" d="M-6 -50H6V-44H-6Z"/>
        </g>}
    </g>
  )
}

function Letters({ id, t, lang }: { id: string; t: number; lang: Lang }) {
  const word = id === 'word'
  const reveal = id === 'letter'
  return (
    <g transform="translate(450 200)">
      {word ? <text text-anchor="middle" y="32" fill="#143f36" font-size={lang === 'fil' ? 72 : 85} font-family="var(--title)" font-weight="800">
        <tspan fill="#a3361c" text-decoration="underline">m</tspan>{lang === 'fil' ? 'angga' : 'ango'}
      </text> : <g stroke-linecap="round" stroke-linejoin="round" fill="none">
        <g transform={`translate(-76 -5) scale(${reveal ? pop(t * 3.6) : 1})`}>
          {['#e19b23', '#113f3e', '#277e69'].map((c, i) =>
            <path key={c} d="M-51 72V-78L0 27L51 -78V72" stroke={c} stroke-width={i === 2 ? 31 : 40} transform={i === 0 ? 'translate(4 7)' : undefined}/>)}
          <path d="M-59 32V-58M-58 47V52M33 -21L43 -41" stroke="#97d9a8" stroke-width="5"/>
        </g>
        <g transform={`translate(79 20) scale(${reveal ? pop((t - .24) * 3) : 1})`}>
          {['#df9523', '#113f3e', '#ffca42'].map((c, i) =>
            <path key={c} d="M-54 47V-37M-54 4C-54 -52 1 -52 1 -10V47M1 2C1 -52 56 -52 56 -10V47" stroke={c} stroke-width={i === 2 ? 25 : 34} transform={i === 0 ? 'translate(3 6)' : undefined}/>)}
          <path d="M-60 -36V13M13 -23Q27 -36 39 -29" stroke="#fff3aa" stroke-width="4"/>
        </g>
      </g>}
    </g>
  )
}

export function MangoScene({ cue, fraction, lang, still }: { cue?: Cue; fraction: number; lang: Lang; still: boolean }) {
  const id = cue?.id
  const t = still ? 1 : fraction
  const motion = !still && !!id
  const write = id !== undefined && ['write', 'down', 'lift', 'slant', 'up', 'finish', 'try'].includes(id)
  const hum = id === 'hum' || id === 'listen'
  const blink = motion && !hum && t > .43 && t < .49
  const tilt = motion ? (hum ? 7 : 4) * Math.sin(t * Math.PI * 2) : 0
  const drop = id === 'look' && motion ? t : 1
  const fruitY = drop < .48 ? -316 * (1 - (drop / .48) ** 2) : drop < .8 ? -54 * Math.sin(Math.PI * (drop - .48) / .32) : -9 * Math.sin(Math.PI * (drop - .8) / .2)
  const sparkle = motion ? 1 + .18 * Math.sin(4 * Math.PI * t) : 1
  return (
    <svg class={write ? 'm-grove writing' : 'm-grove'} viewBox="0 0 900 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <Grove/>
      <g class="m-cat">
        <ellipse cx="198" cy="338" rx="93" ry="12" fill="#658e50" opacity=".48"/>
        <g transform="translate(193 337) scale(-1 1) translate(-107 -278)">
          <use href="/icon.svg#shady-body"/>
          <g transform={`rotate(${-tilt} 108 136)`}>
            <use href={blink ? '/icon.svg#shady-face' : '/icon.svg#portrait'}/>
            {blink && <path d="M72 91Q81 79 94 88M122 88Q135 79 144 92" stroke="#201c19" stroke-width="3" stroke-linecap="round" fill="none"/>}
            {motion && !hum && t < .76 && <ellipse cx="106" cy="115" rx="3.4" ry={1 + 3 * Math.sin(10 * t * Math.PI) ** 2} fill="#422e22"/>}
          </g>
        </g>
        {hum && <g transform={`translate(218 49) scale(${id === 'hum' ? sparkle : 1}) rotate(-6)`}>
          <path d="M-37 29Q-78 17 -61 -16C-44 -53 67 -37 61 1Q62 35 -13 32L-43 49Z" fill="#fffefa" stroke="#113f3e" stroke-width="3"/>
          <text text-anchor="middle" y="12" fill="#113f3e" font-family="var(--notes)" font-size="40">Mmm!</text>
        </g>}
      </g>
      <g class="m-fruit">
        <ellipse cx="697" cy="317" rx={74 + fruitY * .17} ry="10" fill="#4e8550" opacity=".46"/>
        <g transform={`translate(712 ${204 + fruitY}) rotate(${fruitY / 6 - tilt}) scale(${id === 'word' ? 2.02 : 1.85}) translate(-54 -54)`}>
          <Mango size={108}/>
        </g>
        {drop > .49 && !write && <g stroke="#9b5518" stroke-linecap="round" fill="none">
          <path d="M599 139L575 121M613 116L599 85M636 102L635 81" stroke-width="5"/>
          <path d="M592 135L576 125M612 117L596 89M638 100L638 89" stroke-width="1.5"/>
        </g>}
        <Spark x={777} y={248} size={sparkle} angle={7}/>
        <Spark x={755} y={279} size={.55 * sparkle} angle={-9} empty/>
      </g>
      <g class="m-center">
        {write ? <Writing id={id} t={t} still={still}/> : id === 'look' ? (
          <path d="M337 199C409 135 455 248 400 250C339 252 435 137 550 206L528 175M551 206L515 212" fill="none" stroke="#175749" stroke-width="5" stroke-dasharray="9 12" stroke-linecap="round"/>
        ) : <>
          <Spark x={431} y={74} size={.82 * sparkle} angle={14}/>
          <Spark x={475} y={103} size={.47 * sparkle} angle={-6} empty/>
          <Letters id={id ?? ''} t={t} lang={lang}/>
        </>}
      </g>
    </svg>
  )
}
