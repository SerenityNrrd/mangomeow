import type { Story } from '../../../../lib/mango'
import { mascotArt } from '../../../../lib/mascot'

// Bundle just the small pictures used here. They also work on the first
// classroom screen, before a teacher has transferred any picture packs.
const pictures = import.meta.glob<string>(
  '../../../../../packs/media/pics/read/{airplane,apple,ball,banana,boat,boy,clock,duck,egg,fish,flower,goat,hand,horse,insect,moon,nose,star,sun,tree}.svg',
  { eager: true, query: '?inline', import: 'default' },
)
const props: Record<string, string> = {
  araw: 'sun', bola: 'ball', Cebu: 'boat', eroplano: 'airplane', Filipino: 'hand', gabi: 'moon',
  isda: 'fish', kamay: 'hand', Niño: 'boy', orasan: 'clock', Quezon: 'hand', rosas: 'flower',
  saging: 'banana', tala: 'star', Vigan: 'horse', 'X-ray': 'hand', Zamboanga: 'boat', wave: 'boat',
}

// Small ink drawings around a 100-unit square. The animation and text share
// one clock, including moments of rest between bounces.
function Prop({ word, t }: { word: string; t: number }) {
  const pic = pictures[`../../../../../packs/media/pics/read/${props[word] ?? word}.svg`]
  if (pic) return <image href={pic} width="100" height="100"/>
  switch (word) {
    case 'cat': case 'pusa': return <use href={mascotArt + '#portrait'} transform="translate(-14 0) scale(.6)"/>
    case 'zigzag': return <path d="M6 45L26 21L49 76L72 21L94 52" stroke-width="10" stroke="#156859"/>
    case 'hug': case 'yakap': return <path fill="#ff8c6d" d="M50 34C19 -18 -26 42 50 88C126 42 81 -18 50 34Z"/>
    case 'ngiti': return <g><circle cx="50" cy="50" r="41" fill="#ffd463"/><path d="M27 40Q33 28 39 40M61 40Q67 28 73 40M24 57Q50 91 76 57" stroke-width="5"/></g>
    case 'rain': case 'ulan': case 'umbrella': return <g>
      {[12, 35, 62, 84].map(x => <path key={x} transform={`translate(${x} ${(t * 185 + x * 4) % 75})`} d="M0 0L-4 10" stroke="#196880" stroke-width="4"/>)}
      {word === 'umbrella' ? <><path d="M51 20V80Q45 100 36 82"/><path fill="#ff9970" d="M6 56Q45 -9 94 56Q86 50 74 59Q53 49 28 59Q19 50 6 56Z"/></>
        : <path fill="#c6ecfa" d="M18 44Q-7 26 22 21Q38 -7 58 15Q84 8 84 24Q107 39 81 44Z"/>}
    </g>
    case 'jump': return <path stroke-width="7" d="M11 85Q45 -45 87 84L62 68M87 84L92 60"/>
    case 'leaf': case 'dahon': return <g><path fill="#74c17b" d="M12 82Q5 12 87 9Q85 86 12 82Z"/><path d="M4 91L70 26M32 60L29 39M46 47L66 48"/></g>
    case 'fox': return <g><path fill="#ff8e49" d="M6 12L35 29L65 29L94 12L88 65L50 91L12 65Z"/><path fill="#fff5da" d="M12 65Q33 52 50 77Q67 52 88 65L50 91Z"/><path stroke-width="7" d="M32 49v3M68 49v3M46 80h8"/></g>
    case 'octopus': return <g>
      {['#153e37','#f79980'].map((color, layer) => <g key={color} stroke={color} stroke-width={layer ? 6 : 11}>
        {Array.from({ length: 8 }, (_, i) => {
          const x = 8 + 12 * i
          return <path key={i} d={`M${28 + 6 * i} 51 Q${x} 65 ${x} ${74 + 9 * Math.sin(t * 10 + i)}`}/>
        })}
      </g>)}
      <ellipse cx="50" cy="36" rx="33" ry="29" fill="#f79980"/>
      <path d="M36 32v3M64 32v3" stroke-width="6"/>
      <path d="M43 44Q50 51 57 44"/>
    </g>
    case 'paws': return <g fill="#f69272"><path d="M16 72Q50 10 84 72Q89 93 50 85Q11 93 16 72Z"/>{[15, 37, 63, 85].map(x => <ellipse key={x} cx={x} cy={x < 30 || x > 70 ? 43 : 23} rx="9" ry="13"/>)}</g>
    case 'kite': return <g><path d="M50 69Q97 92 34 95"/><path fill="#ffcb42" d="M50 5L86 29L50 73L14 29Z"/><path fill="#fa9270" d="M14 29H86L50 73V5Z"/></g>
    case 'quiet': case 'yawn': return <text x="48" text-anchor="middle" y="70" fill="#245849" stroke="none" font-family="var(--notes)" font-size="53">Zzz</text>
    case 'violin': return <g transform="rotate(32 50 50)"><path fill="#e89453" d="M48 35C16 30 43 55 32 62C0 98 100 98 68 62C57 55 84 30 52 35Z"/>
      <path d="M48 7V72H52V7ZM42 10H58"/><path d={`M${7 + t * 22} 52h64`} stroke-width="5"/></g>
    case 'jeep': return <g><path fill="#65baad" d="M8 25H68L77 48H96V73H8Z"/><path fill="#fffafa" d="M15 31H63L69 47H15Z"/><path d="M32 31V47M50 31V47M12 60H88" stroke="#864322"/>
      {[25, 75].map(x => <circle key={x} cx={x} cy="74" r="11" fill="#364e4b"/>)}</g>
    case 'lapis': return <path fill="#ffd666" d="M8 92L16 64L72 8L92 28L36 84ZM16 64L36 84M62 18L82 38"/>
    case 'niyog': return <g fill="#ba7950">{[0, 1, 2].map(i => <g key={i} transform={`translate(${[51, 26, 74][i]} ${i ? 69 : 30})`}><circle r="22"/><path stroke-width="5" d="M-5 -5h1M5 -5h1M0 4h1"/></g>)}</g>
    case 'watawat': return <g><path d="M12 9V94"/><path fill="#5c9bd6" d="M13 15C44 0 53 32 91 15V66C53 83 44 51 13 66Z"/><path fill="#ff8376" d="M13 40C44 25 53 57 91 40V66C53 83 44 51 13 66Z"/><path fill="#fffdf5" d="M13 15L46 37L13 66Z"/></g>
    default: return <path d="M5 42H58C92 42 64 6 48 24M21 56H80Q104 55 84 36M9 68H50C88 68 60 104 42 81" stroke-width="5"/>
  }
}

export function StoryProp({ story, t }: { story: Story; t: number }) {
  const { motion, word } = story
  const beat = Math.sin(t * 2 * Math.PI)
  const bounce = Math.abs(beat)
  const x = motion === 'wave' || motion === 'float' || motion === 'flutter' ? 53 * beat : 0
  const y = motion === 'bounce' ? -46 * bounce : motion === 'float' ? 64 * (t - .5) :
    motion === 'flutter' || motion === 'wave' ? 15 * Math.sin(4 * Math.PI * t) : 0
  const angle = motion === 'spin' ? 360 * t : motion === 'sway' || motion === 'float' || motion === 'wave' ? 18 * beat : 0
  const size = motion === 'twinkle' || motion === 'hug' ? 1 + .16 * beat : motion === 'peek' ? Math.min(1, .25 + t * 2) : 1
  return <g transform={`translate(${450 + x} ${147 + y}) rotate(${angle}) scale(${1.6 * size}) translate(-50 -50)`}
    stroke="#153e37" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <Prop word={word} t={t}/>
  </g>
}
