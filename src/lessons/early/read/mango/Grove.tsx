import { memo } from 'preact/compat'
import { useMemo } from 'preact/hooks'
import bird from '../../../../illustrations/bird.svg?raw'
import { StoryProp } from './StoryProp'
import { Spark } from '../../../../Sketch'
import type { Cue, Story } from '../../../../lib/mango'
import { shadyArt } from '../../../../lib/shady'
import { along, glyph, pathD, strokeLength } from '../../../../lib/strokes'

// Everything on the page uses the same clock, including Mango’s star.
// A still frame shows the end of the current instruction.
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v))
const pop = (v: number) => 1 + 2.4 * (clamp(v) - 1) ** 3 + 1.4 * (clamp(v) - 1) ** 2

const Grove = memo(function Grove() {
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
})

// Use the same letter shapes for the introduction, the flight and optional
// finger practice. Fit Ñ above the line and the tail of Ng below it.
function shape(text: string) {
  const g = glyph(text)!
  const top = Math.min(0, g.minY)
  const bottom = Math.max(100, g.maxY)
  const cx = (g.minX + g.maxX) / 2
  return { ...g, paths: g.strokes.map(pathD), lengths: g.strokes.map(strokeLength),
    offset: `translate(${-cx} ${-(bottom + top) / 2})`, height: bottom - top }
}
type Shape = ReturnType<typeof shape>

function Pair({ upper, lower, t }: { upper: Shape; lower: Shape; t: number }) {
  const wide = upper.text === 'Ng'
  return <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    {[upper, lower].map((g, i) => {
      // Keep the dot and tilde distinct and leave daylight between n and g.
      const thin = wide || ['i', 'j', 'ñ', 'Ñ'].includes(g.text)
      const weight = thin ? 11 : i ? 14 : 18
      const scale = (wide ? 1.19 : 1.76) * pop((t - .18 * i) * 4)
      const center = (g.maxY + Math.min(g.minY, 0)) / 2
      const y = 201 + (center - 50) * scale
      function separate(k: number) {
        if (wide) return `translate(${k < 2 ? -4 : 4} 0)`
        if (k === g.paths.length - 1 && thin) return 'translate(0 -10)'
      }
      return <g key={i} transform={`translate(${450 + (i ? 1 : -1) * (wide ? 85 : 78)} ${y}) scale(${scale}) ${g.offset}`}>
        {['#d58b27', '#153e37', i ? '#ffca42' : '#277e69'].map((color, j) =>
          <g key={color} stroke={color} stroke-width={weight + (j === 2 ? 0 : 4.5)} transform={j === 0 ? 'translate(2 4)' : undefined}>
            {g.paths.map((d, k) => <path key={k} d={d} transform={separate(k)}/>)}
          </g>)}
        <path d={g.paths[0]} transform={wide ? 'translate(-6 -2)' : 'translate(-2 -2)'} pathLength={1} stroke-dasharray=".25 .07 .045 1"
          stroke={i ? '#fff7b4' : '#97d9a8'} stroke-width="2.7"/>
      </g>
    })}
  </g>
}

// A value of 1.5 means stroke one is finished and stroke two is half drawn.
// The long second stroke of M has its own three narrated movements.
function progress(g: Shape, id: Cue['id'], t: number) {
  if (id === 'try') return g.strokes.length
  if (g.text !== 'M') return clamp((t - .04) / .9) * g.strokes.length
  const slant = (1 - g.lengths[0] / g.lengths[1]) / 2
  switch (id) {
    case 'down': return ease((t - .32) / .55)
    case 'lift': return 1
    case 'slant': return 1 + slant * ease(t)
    case 'up': return 1 + slant * (1 + ease(t))
    case 'finish': return 1 + 2 * slant + (1 - 2 * slant) * ease(t)
    default: return 0
  }
}

function Writing({ g, id, t, still }: { g: Shape; id: Cue['id']; t: number; still: boolean }) {
  const m = g.text === 'M'
  const n = progress(g, id, t)
  const i = id === 'lift' || id === 'down' ? 0 : Math.min(Math.floor(n), g.strokes.length - 1)
  const drawn = m ? n - i : ease((n - i) / .86)
  const [px, py] = along(g.strokes[i], drawn).at
  const [nx, ny] = g.strokes[i + 1]?.[0] ?? [px, py]
  const lift = m ? 0 : ease((n - i - .86) / .14)
  const back = ease((t - .2) / .7)
  const x = id === 'lift' ? px - 17 * Math.sin(back * Math.PI) : px + (nx - px) * lift
  const y = id === 'lift' ? 100 * (1 - back) : py + (ny - py) * lift
  const show = still || id === 'try'
  // During the final question the star makes one more pass over the full M.
  // Keep the guide visible so a child can take longer than the recording.
  const echo = id === 'try' && m && !still && t > .08 && t < .98
  const star = !echo ? [x, y] : t < .33 ? along(g.strokes[0], ease((t - .08) / .25)).at
    : t < .46 ? along(g.strokes[0], 1 - ease((t - .33) / .13)).at
    : along(g.strokes[1], clamp((t - .46) / .52)).at
  return <g transform={`translate(450 192) scale(${236 / g.height}) ${g.offset}`} stroke-linecap="round" stroke-linejoin="round">
    <g fill="none">
      <path d={g.paths.join(' ')} stroke="#fffefa" stroke-width="20"/>
      <path d={g.paths.join(' ')} stroke="#486e61" stroke-width="2.5" stroke-dasharray="1 5"/>
      {g.paths.map((d, j) => {
        const amount = j < i ? 1 : j === i ? drawn : 0
        return amount > 0 && <path key={j} d={d} pathLength={1} stroke="#14584a" stroke-width="12"
          stroke-dasharray="1 1" stroke-dashoffset={1 - amount}/>
      })}
    </g>
    {show && g.strokes.map((s, j) => {
      const fractions = m && j === 1 ? [.16, .46, .8] : [.43]
      return <g key={j}>
        {fractions.map(f => {
          const { at, angle } = along(s, f)
          return <path key={f} transform={`translate(${at.join(' ')}) rotate(${angle * 180 / Math.PI})`}
            d="M-3 -3L1 0L-3 3" stroke={j < n ? '#fffefa' : '#14584a'} stroke-width="2" fill="none"/>
        })}
      </g>
    })}
    <circle cx={g.strokes[0][0][0]} cy={g.strokes[0][0][1]} r="4.3" fill="#ffca42" stroke="#163a32" stroke-width="1.5"/>
    {(!show || echo) && <g transform={`translate(${star.join(' ')})`}>
      <circle r="12" fill="#ffcb50" opacity=".35"/>
      <path d="M0 -12L3 -4L12 0L3 3L0 12L-3 3L-12 0L-3 -4Z" fill="#ffcd49" stroke="#153e37" stroke-width="1.5"/>
      <circle r="2.5" fill="#fffbed"/>
    </g>}
  </g>
}

function Word({ story, y }: { story: Story; y: number }) {
  const { word, letter } = story
  const index = word.toLowerCase().indexOf(letter.toLowerCase())
  return <text text-anchor="middle" x="450" y={y} fill="#143f36" font-size={Math.min(82, 515 / word.length)}
    font-family="var(--title)" font-weight="800" stroke="#fffbea" stroke-width="8" paint-order="stroke">
    {word.slice(0, index)}<tspan fill="#a3361c" text-decoration="underline">{word.slice(index, index + letter.length)}</tspan>{word.slice(index + letter.length)}
  </text>
}

function Shady({ tilt, blink, talk, hum }: { tilt: number; blink: number; talk: number; hum: boolean }) {
  return <g class="m-cat">
    <ellipse cx="198" cy="338" rx="93" ry="12" fill="#658e50" opacity=".48"/>
    <g transform="translate(193 337) scale(-1 1) translate(-107 -278)">
      <use href={shadyArt + '#shady-body'}/>
      <g transform={`rotate(${-tilt} 108 136)`}>
        {/* Keep every layer mounted. Changing an external SVG fragment mid-blink can blank the whole head. */}
        <use href={shadyArt + '#shady-face'}/>
        <use href={shadyArt + '#shady-eyes'} transform={`translate(0 89) scale(1 ${1 - blink}) translate(0 -89)`}/>
        <path opacity={blink} d="M72 91Q81 79 94 88M122 88Q135 79 144 92" stroke="#201c19" stroke-width="3" stroke-linecap="round" fill="none"/>
        <ellipse cx="106" cy="115" rx="4" ry={talk} fill="#422e22"/>
      </g>
    </g>
    {hum && <g transform="translate(215 55) rotate(-6)">
      <path d="M-37 29Q-78 17 -61 -16C-44 -53 67 -37 61 1Q62 35 -13 32L-43 49Z" fill="#fffefa" stroke="#113f3e" stroke-width="3"/>
      <text text-anchor="middle" y="12" fill="#113f3e" font-family="var(--notes)" font-size="40">Mmm!</text>
    </g>}
  </g>
}

function MangoBird({ story, t, flap, blink, phase }: { story: Story; t: number; flap: number; blink: boolean; phase?: Cue['id'] }) {
  const enter = phase === 'look' && story.letter === 'M' ? 1 - ease((t - .2) / .5) : 0
  const act = phase === 'look' || phase === 'try'
  const bounce = act && story.motion === 'bounce'
  const rise = bounce ? 78 * Math.abs(Math.sin(t * Math.PI * 2)) : 12 * Math.sin(2 * Math.PI * t)
  const wing = (bounce ? 34 : 21) * flap
  const sway = act && (story.motion === 'wave' || story.motion === 'sway') ? 12 * Math.sin(4 * Math.PI * t) : 0
  const x = 703 + 210 * enter + sway
  const y = 225 - rise - 113 * Math.sin(Math.PI * enter)
  return <g class="m-bird">
    <ellipse cx="703" cy="330" rx={68 - rise * .35} ry="10" fill="#4e8550" opacity=".45"/>
    <g transform={`translate(${x} ${y}) rotate(${-6 + 15 * enter + rise / 4 + sway}) scale(1.1) translate(-88 -93)`}>
      {/* The cast stays the same even with a different preview helper selected. */}
      <g class={blink ? 'm-wings blink' : 'm-wings'} style={{ '--flap': wing + 'deg' }} dangerouslySetInnerHTML={{ __html: bird }}/>
    </g>
    {enter < .1 && !bounce && <g transform={`translate(0 ${-rise})`} fill="none" stroke="#a35419" stroke-width="5" stroke-linecap="round">
      <path d="M697 86L693 63M721 92L736 65M742 102L763 89"/>
    </g>}
  </g>
}

export function MangoScene({ story, cue, fraction, seconds, still }: { story: Story; cue?: Cue; fraction: number; seconds: number; still: boolean }) {
  const { letter } = story
  const [upper, lower] = useMemo(() => [shape(letter), shape(letter.toLowerCase())], [letter])
  const id = cue?.id
  const t = still ? 1 : fraction
  const moving = !!cue && !still
  const writing = id && ['write', 'down', 'lift', 'slant', 'up', 'finish', 'try'].includes(id)
  const hum = id === 'hum' || id === 'listen'
  // Ease the head in and out of the story without snapping at caption boundaries.
  const settle = moving ? ease((story.duration - seconds) / .6) : 0
  const tilt = settle * (2.2 * Math.sin(seconds * 1.8) + .55 * Math.sin(seconds * 3))
  const blink = settle * ease(1 - Math.abs(seconds % 5.3 - 3.4) / .19)
  const sparkle = moving ? 1 + .18 * Math.sin(5 * seconds) : 1
  const talk = moving && !hum ? 3.5 * Math.sin(8 * seconds) ** 2 * ease(t * 12) * ease((.8 - t) * 10) : 0
  return (
    <svg class={writing ? 'm-grove writing' : 'm-grove'} viewBox="0 0 900 400" preserveAspectRatio="xMidYMid slice"
      aria-hidden="true" data-phase={id ?? 'cover'}>
      <Grove/>
      <Shady tilt={tilt} blink={blink} talk={talk} hum={hum}/>
      <MangoBird story={story} t={moving ? t : 1} phase={id} flap={moving ? .8 + Math.sin(seconds * 11) : .4}
        blink={id === 'hum' || (moving && seconds % 3.3 > 3.12) || (id === 'look' && story.word === 'quiet')}/>
      <g class="m-center">
        {writing ? <Writing g={upper} id={id} t={t} still={still}/> : id === 'look' && letter !== 'M' ? <>
          <StoryProp story={story} t={t}/>
          <Word story={story} y={306}/>
        </> : id === 'word' || id === 'look' ? <>
          <path d="M312 222Q447 241 572 219L554 208M572 219L558 236" fill="none" stroke="#236552" stroke-width="5" stroke-linecap="round"/>
          <Word story={story} y={196}/>
        </> : <>
          <Spark x={458} y={46} size={.82 * sparkle} angle={14}/>
          <Spark x={487} y={65} size={.5 * sparkle} angle={-6} empty/>
          <Pair upper={upper} lower={lower} t={id === 'letter' ? t : 1}/>
        </>}
        <Spark x={304} y={68} size={.64 * sparkle} angle={-12}/>
        <Spark x={576} y={writing ? 257 : 80} size={.81 * sparkle} angle={12}/>
        <Spark x={599} y={writing ? 231 : 57} size={.46 * sparkle} angle={-15} empty/>
      </g>
    </svg>
  )
}
