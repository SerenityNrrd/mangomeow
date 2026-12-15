// Drawings for the Grade 3 to 6 science lessons, made in code from a small spec ({ k: 'plant', mark: 'roots' }),
// so a question can point at any part, hide a stage, or change a circuit without a picture file.
// Outlines are the house brown; words inside a drawing sit on card-coloured boxes so they read in every theme.
import type { JSX } from 'preact'

export interface Fig { k: string; mark?: string; [x: string]: any }

const B = '#6b3f12'
const sw = { stroke: B, 'stroke-width': 2, 'stroke-linejoin': 'round' as const, 'stroke-linecap': 'round' as const }

/** The amber ring and arrow that point at one part. */
function Mark({ x, y, r = 16, from = 'right' }: { x: number; y: number; r?: number; from?: 'right' | 'left' | 'top' }) {
  const [dx, dy] = from === 'left' ? [-1, 0] : from === 'top' ? [0, -1] : [1, 0]
  const ex = x + dx * (r + 3), ey = y + dy * (r + 3), sx = x + dx * (r + 30), sy = y + dy * (r + 30)
  const a = Math.atan2(ey - sy, ex - sx)
  const head = (t: number) => `M${ex} ${ey} l${(-11 * Math.cos(a + t)).toFixed(1)} ${(-11 * Math.sin(a + t)).toFixed(1)}`
  return (
    <g class="s36-mark" aria-hidden="true">
      <circle cx={x} cy={y} r={r} fill="none" stroke-width="4" stroke-dasharray="6 4" />
      <path d={`M${sx} ${sy} L${ex} ${ey} ${head(0.5)} ${head(-0.5)}`} stroke-width="4" stroke-linecap="round" fill="none" />
    </g>
  )
}

function Svg({ w, h, y0 = 0, label, children, cls }: { w: number; h: number; y0?: number; label: string; children: any; cls?: string }) {
  return <svg class={'s36-svg' + (cls ? ' ' + cls : '')} viewBox={`0 ${y0} ${w} ${h}`} role="img" aria-label={label}>{children}</svg>
}

// ---------- plant ----------
const PLANT: Record<string, [number, number, 'right' | 'left' | 'top']> = {
  flower: [100, 40, 'left'], leaves: [70, 104, 'left'], stem: [100, 132, 'left'], fruit: [140, 128, 'right'], roots: [100, 186, 'right'],
}
function Plant({ mark }: Fig) {
  return (
    <Svg w={210} h={220} label={'A plant with roots, stem, leaves, a flower and a fruit' + (mark ? `, one part marked` : '')}>
      <rect x="10" y="152" width="190" height="62" rx="8" fill="#c99a5b" {...sw} stroke-width="1.5" />
      <path d="M100 152 v18 M100 160 l-22 22 M100 164 l24 26 M100 170 v30 M78 182 l-14 10 M124 190 l14 6" {...sw} stroke-width="3" fill="none" />
      <rect x="97" y="56" width="6" height="96" fill="#6dab55" {...sw} stroke-width="1.5" />
      <path d="M97 112 C80 92 56 96 48 108 C62 122 84 120 97 112 Z" fill="#7cc35f" {...sw} />
      <path d="M103 96 C118 78 142 80 150 92 C138 106 116 106 103 96 Z" fill="#7cc35f" {...sw} />
      <path d="M103 122 q20 -2 34 0" {...sw} fill="none" />
      <circle cx="140" cy="130" r="11" fill="#e0603a" {...sw} />
      <path d="M140 119 v-4" {...sw} />
      {[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx={100 + 11 * Math.cos((a * Math.PI) / 180)} cy={40 + 11 * Math.sin((a * Math.PI) / 180)} rx="8" ry="8" fill="#ffc233" {...sw} stroke-width="1.5" />)}
      <circle cx="100" cy="40" r="6" fill="#e07a2a" {...sw} stroke-width="1.5" />
      {mark && PLANT[mark] && <Mark x={PLANT[mark][0]} y={PLANT[mark][1]} r={mark === 'roots' ? 22 : 16} from={PLANT[mark][2]} />}
    </Svg>
  )
}

// ---------- states of matter ----------
function Particles({ kind, x }: { kind: string; x: number }) {
  const dots: [number, number][] = []
  if (kind === 'solid') { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) dots.push([x + 22 + c * 12, 50 + r * 12]) }
  else if (kind === 'liquid') { [[18, 78], [30, 82], [43, 79], [56, 83], [68, 78], [24, 92], [37, 94], [50, 92], [63, 95], [30, 66], [48, 68], [62, 66]].forEach(([a, b]) => dots.push([x + a, b])) }
  else { [[18, 36], [60, 30], [38, 58], [70, 66], [22, 88], [52, 94]].forEach(([a, b]) => dots.push([x + a, b])) }
  return (
    <g>
      <rect x={x + 6} y="20" width="76" height="84" rx="6" fill="none" {...sw} />
      {kind === 'liquid' && <path d={`M${x + 8} 60 h72 v42 h-72 z`} fill="#bfe3d8" opacity=".7" />}
      {dots.map(([a, b], i) => <circle key={i} cx={a} cy={b} r="5" fill={kind === 'gas' ? '#f3b25a' : kind === 'liquid' ? '#6fb3a0' : '#c98a2a'} {...sw} stroke-width="1.2" />)}
    </g>
  )
}
function States({ mark, order }: Fig) {
  const o: string[] = order ?? ['solid', 'liquid', 'gas']
  const i = mark ? o.indexOf(mark) : -1
  return (
    <Svg w={280} h={120} label={'Three boxes of tiny particles' + (mark ? ', one box marked' : '')}>
      {o.map((k, j) => <Particles key={k} kind={k} x={8 + j * 90} />)}
      {i >= 0 && <rect class="s36-markbox" x={8 + i * 90 + 1} y="14" width="86" height="96" rx="10" fill="none" stroke-width="4" stroke-dasharray="7 4" />}
    </Svg>
  )
}

// ---------- push and pull ----------
function Kid({ x, face }: { x: number; face: 1 | -1 }) {
  return (
    <g {...sw} fill="none">
      <circle cx={x} cy="30" r="9" fill="#f3c48a" />
      <path d={`M${x} 39 l${face * 6} 24 M${x + face * 6} 63 l${face * 6} 22 M${x + face * 6} 63 l${-face * 6} 22 M${x + face * 2} 46 l${face * 20} 10`} stroke-width="3" />
    </g>
  )
}
function Force({ dir, flip }: Fig) {
  // The cart always moves the way the arrow points. Push: the child is behind it. Pull: the child is in front, with a rope.
  const f = flip ? -1 : 1
  const cx = 110
  const kidX = dir === 'push' ? cx - f * 57 : cx + f * 78
  return (
    <Svg w={220} h={112} label={dir === 'push' ? 'A child behind a cart, hands on it, with an arrow' : 'A child in front of a cart, holding a rope tied to it, with an arrow'}>
      <path d="M6 96 H214" {...sw} />
      <rect x={cx - 34} y="50" width="68" height="34" rx="4" fill="#e8a64a" {...sw} />
      <circle cx={cx - 20} cy="88" r="7" fill="#fffaee" {...sw} /><circle cx={cx + 20} cy="88" r="7" fill="#fffaee" {...sw} />
      <g transform={`translate(${kidX} 10)`}><Kid x={0} face={(dir === 'push' ? f : -f) as 1 | -1} /></g>
      {dir === 'pull' && <path d={`M${cx + f * 34} 62 L${kidX - f * 20} 66`} {...sw} stroke-width="2.5" fill="none" />}
      <g class="s36-arrow"><path d={`M${cx - f * 26} 36 H${cx + f * 26}`} stroke-width="4" fill="none" /><path d={`M${cx + f * 26} 36 l${-f * 10} -7 M${cx + f * 26} 36 l${-f * 10} 7`} stroke-width="4" fill="none" stroke-linecap="round" /></g>
    </Svg>
  )
}

// ---------- weather ----------
const cloud = (x: number, y: number, s = 1, fill = '#e9e1d2') => (
  <path d={`M${x - 26 * s} ${y + 10 * s} a12 12 0 0 1 4 -22 a16 16 0 0 1 30 -8 a13 13 0 0 1 22 10 a10 10 0 0 1 -2 20 z`} fill={fill} {...sw} transform={s !== 1 ? `translate(${x * (1 - s)} ${y * (1 - s)}) scale(${s})` : undefined} />
)
function Sky({ w: kind }: Fig) {
  const sun = (x: number, y: number) => (
    <g>{[0, 45, 90, 135, 180, 225, 270, 315].map(a => <line key={a} x1={x + 20 * Math.cos(a * Math.PI / 180)} y1={y + 20 * Math.sin(a * Math.PI / 180)} x2={x + 28 * Math.cos(a * Math.PI / 180)} y2={y + 28 * Math.sin(a * Math.PI / 180)} {...sw} stroke-width="3" />)}<circle cx={x} cy={y} r="15" fill="#ffc233" {...sw} /></g>
  )
  const rain = (heavy: boolean) => [44, 56, 68, 80, ...(heavy ? [50, 62, 74] : [])].map((x, i) => <line key={i} x1={x} y1={i > 3 ? 70 : 60} x2={x - 5} y2={i > 3 ? 82 : 72} stroke="#4f8fa0" stroke-width="3" stroke-linecap="round" />)
  const wind = (y: number) => <path d={`M14 ${y} h56 a8 8 0 1 0 -8 -8 M22 ${y + 12} h70 a7 7 0 1 1 -7 7`} {...sw} fill="none" stroke-width="2.5" />
  const body = kind === 'sunny' ? sun(60, 44)
    : kind === 'cloudy' ? <>{cloud(48, 36)}{cloud(78, 52)}</>
      : kind === 'rainy' ? <>{cloud(62, 34)}{rain(false)}</>
        : kind === 'windy' ? <>{wind(30)}{wind(62)}<path d="M96 22 q10 -8 16 2 q-8 8 -16 -2 z" fill="#7cc35f" {...sw} stroke-width="1.5" /></>
          : <>{cloud(62, 32, 1, '#8c8478')}{rain(true)}<path d="M74 44 l-8 14 h8 l-6 14" stroke="#e0a013" stroke-width="3.5" fill="none" stroke-linejoin="round" />{wind(84)}</>
  return <Svg w={120} h={112} label={`A weather picture`}>{body}</Svg>
}

// ---------- cycle: stages in a ring, with arrows ----------
/** A stage name on one or two lines: "larva (caterpillar)" → larva / (caterpillar); long names break at a middle space. */
const split = (s: string) => {
  const i = s.indexOf(' (')
  if (i > 0) return [s.slice(0, i), s.slice(i + 1)]
  if (s.length <= 12 || !s.includes(' ')) return [s]
  const sp = [...s].map((c, j) => (c === ' ' ? j : -1)).filter(j => j > 0)
  const j = sp.reduce((b, x) => (Math.abs(x - s.length / 2) < Math.abs(b - s.length / 2) ? x : b), sp[0])
  return [s.slice(0, j), s.slice(j + 1)]
}
function Cycle({ stages, hole, mark }: Fig) {
  const n = (stages as string[]).length
  const W = 330, H = 300, R = n > 4 ? 108 : 100, cx = W / 2, cy = H / 2
  const pts = (stages as string[]).map((_, i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return [cx + R * Math.cos(a), cy + R * Math.sin(a)] })
  return (
    <Svg w={W} h={H} label={`A cycle of ${n} stages with arrows${hole !== undefined ? ', one stage hidden' : ''}`}>
      {pts.map(([x, y], i) => {
        const [x2, y2] = pts[(i + 1) % n]
        const d = Math.hypot(x2 - x, y2 - y), ux = (x2 - x) / d, uy = (y2 - y) / d
        const ax = x + ux * 46, ay = y + uy * 30, bx = x2 - ux * 46, by = y2 - uy * 30
        const ang = Math.atan2(by - ay, bx - ax)
        return (
          <g key={'a' + i} class="s36-arrow">
            <line x1={ax} y1={ay} x2={bx} y2={by} stroke-width="3" />
            <path d={`M${bx} ${by} l${-10 * Math.cos(ang - 0.5)} ${-10 * Math.sin(ang - 0.5)} M${bx} ${by} l${-10 * Math.cos(ang + 0.5)} ${-10 * Math.sin(ang + 0.5)}`} stroke-width="3" fill="none" stroke-linecap="round" />
          </g>
        )
      })}
      {pts.map(([x, y], i) => {
        const s: string = stages[i]
        const lines = i === hole ? ['?'] : split(s)
        return (
          <g key={i}>
            <rect class={'s36-box' + (i === hole ? ' hole' : '') + (stages[i] === mark ? ' on' : '')} x={x - 54} y={y - 22} width="108" height="44" rx="10" />
            {lines.map((l, j) => <text key={j} x={x} y={y + (lines.length === 1 ? 5 : j === 0 ? -3 : 13)} text-anchor="middle" class={i === hole ? 's36-tq' : lines.length > 1 && s.includes(' (') && j ? 's36-t2' : 's36-t'}>{l}</text>)}
          </g>
        )
      })}
    </Svg>
  )
}

// ---------- soil layers ----------
const SOIL: [string, number, number, string][] = [['humus', 22, 36, '#4a2f17'], ['topsoil', 36, 80, '#7a4b22'], ['subsoil', 80, 128, '#b98a52'], ['bedrock', 128, 190, '#9b9286']]
function Soil({ mark }: Fig) {
  return (
    <Svg w={200} h={196} label={'A cut through the ground showing its layers' + (mark ? ', one layer marked' : '')}>
      {SOIL.map(([k, y1, y2, c]) => <rect key={k} x="10" y={y1} width="150" height={y2 - y1} fill={c} {...sw} stroke-width="1.5" />)}
      {[[20, 14], [40, 10], [60, 15], [90, 11], [120, 14], [146, 10]].map(([x, h], i) => <path key={i} d={`M${x} 22 l3 ${-h} l3 ${h}`} fill="#7cc35f" {...sw} stroke-width="1.2" />)}
      <path d="M44 36 v22 l-8 10 M44 50 l10 12 M110 36 v16 l8 10" stroke="#f3d7a8" stroke-width="2" fill="none" />
      {[[30, 100, 6], [80, 110, 8], [130, 96, 5], [60, 92, 4]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r + 2} ry={r} fill="#d8cbb4" {...sw} stroke-width="1.2" />)}
      <path d="M40 140 l14 20 l-6 18 M110 136 l-10 26 M140 150 l-16 18" {...sw} stroke-width="1.5" fill="none" />
      {mark && SOIL.find(s => s[0] === mark) && (() => { const s = SOIL.find(x => x[0] === mark)!; return <rect class="s36-markbox" x="6" y={s[1] - 3} width="158" height={s[2] - s[1] + 6} rx="6" fill="none" stroke-width="4" stroke-dasharray="7 4" /> })()}
      {mark && <path class="s36-arrow" d={`M196 ${(SOIL.find(s => s[0] === mark)?.[1] ?? 0) / 2 + (SOIL.find(s => s[0] === mark)?.[2] ?? 0) / 2} h-28 m8 -7 l-8 7 l8 7`} stroke-width="4" fill="none" stroke-linecap="round" />}
    </Svg>
  )
}

// ---------- the body ----------
const BODY: Record<string, [number, number, number, 'right' | 'left']> = {
  brain: [80, 30, 16, 'right'], lungs: [60, 104, 16, 'left'], heart: [90, 112, 11, 'right'], stomach: [98, 148, 13, 'right'],
  'small intestine': [80, 180, 14, 'right'], 'large intestine': [58, 180, 12, 'left'],
}
function Body({ mark }: Fig) {
  return (
    <Svg w={170} h={240} label={'An outline of a body showing the brain, lungs, heart, stomach and intestines' + (mark ? ', one organ marked' : '')}>
      <circle cx="80" cy="34" r="26" fill="#f7dcc0" {...sw} />
      <path d="M70 58 v8 h20 v-8 M48 72 q32 -12 64 0 l8 120 q-40 22 -80 0 z" fill="#f7dcc0" {...sw} />
      <path d="M48 74 l-22 70 M112 74 l22 70" {...sw} stroke-width="8" stroke="#f0c9a2" />
      <path d="M48 74 l-22 70 M112 74 l22 70" {...sw} fill="none" />
      <path d="M62 22 q18 -16 36 0 q8 8 0 16 q-18 10 -36 0 q-8 -8 0 -16 z" fill="#f2a7a0" {...sw} stroke-width="1.5" />
      <path d="M80 60 v26" stroke="#c98a8a" stroke-width="4" />
      <ellipse cx="62" cy="106" rx="13" ry="22" fill="#f08a6c" {...sw} stroke-width="1.5" />
      <ellipse cx="98" cy="106" rx="13" ry="22" fill="#f08a6c" {...sw} stroke-width="1.5" />
      <path d="M90 104 q8 -8 10 2 q-2 10 -10 16 q-8 -6 -10 -16 q2 -10 10 -2 z" fill="#c0392b" {...sw} stroke-width="1.5" />
      <path d="M96 136 q14 0 12 16 q-4 14 -20 10 q8 -4 6 -12 q-4 -4 2 -14 z" fill="#f3b25a" {...sw} stroke-width="1.5" />
      <path d="M58 194 v-30 h44 v30" stroke="#c98a2a" stroke-width="7" fill="none" stroke-linejoin="round" />
      <path d="M58 194 v-30 h44 v30" {...sw} stroke-width="1.2" fill="none" />
      <path d="M68 174 q6 -6 12 0 t12 0 M68 182 q6 6 12 0 t12 0 M68 190 q6 -6 12 0 t12 0" stroke="#e8a64a" stroke-width="4" fill="none" stroke-linecap="round" />
      {mark && BODY[mark] && <Mark x={BODY[mark][0]} y={BODY[mark][1]} r={BODY[mark][2]} from={BODY[mark][3]} />}
    </Svg>
  )
}

// ---------- a simple circuit ----------
const CIRC: Record<string, [number, number, 'right' | 'left' | 'top']> = { battery: [34, 92, 'right'], bulb: [130, 18, 'right'], switch: [226, 92, 'left'], wire: [80, 150, 'top'] }
function Circuit({ mark, open, gap, cut, nobat, lit }: Fig) {
  // Wires: a rectangle. The bottom wire may have a gap (cut) or an object bridging the gap.
  const bottom = gap || cut ? <><path d="M34 150 H108" {...sw} stroke-width="3" fill="none" /><path d="M152 150 H226" {...sw} stroke-width="3" fill="none" /><circle cx="108" cy="150" r="3" fill={B} /><circle cx="152" cy="150" r="3" fill={B} /></> : <path d="M34 150 H226" {...sw} stroke-width="3" fill="none" />
  return (
    <Svg w={260} h={214} y0={-20} label={`A circuit with ${nobat ? 'no battery' : 'a battery'}, a bulb and a switch that is ${open ? 'open' : 'closed'}${gap ? `, with ${gap} across a gap in the wire` : cut ? ', and the bottom wire is cut' : ''}`}>
      <path d={nobat ? 'M34 150 V26 H112 M148 26 H226 V80' : 'M34 150 V118 M34 66 V26 H112 M148 26 H226 V80'} {...sw} stroke-width="3" fill="none" />
      <path d="M226 106 V150" {...sw} stroke-width="3" fill="none" />
      {bottom}
      {!nobat && <g><rect x="22" y="66" width="24" height="52" rx="4" fill="#e8a64a" {...sw} /><rect x="29" y="60" width="10" height="6" fill="#c98a2a" {...sw} stroke-width="1.5" /><path d="M30 80 h8 M34 76 v8 M30 106 h8" {...sw} stroke-width="2" /></g>}
      {/* bulb */}
      {lit && [0, 40, 80, 100, 140, 180].map(a => <line key={a} x1={130 + 22 * Math.cos(-a * Math.PI / 180)} y1={16 + 22 * Math.sin(-a * Math.PI / 180)} x2={130 + 30 * Math.cos(-a * Math.PI / 180)} y2={16 + 30 * Math.sin(-a * Math.PI / 180)} stroke="#e0a013" stroke-width="3" stroke-linecap="round" />)}
      <circle cx="130" cy="14" r="15" fill={lit ? '#ffd75a' : '#fffaee'} {...sw} />
      <rect x="112" y="22" width="36" height="10" rx="2" fill="#b9b2a6" {...sw} stroke-width="1.5" />
      <path d="M124 22 l3 -10 h6 l3 10" {...sw} stroke-width="1.2" fill="none" />
      {/* switch */}
      <circle cx="226" cy="80" r="3.5" fill={B} /><circle cx="226" cy="106" r="3.5" fill={B} />
      <path d={open ? 'M226 106 L246 84' : 'M226 106 L226 80'} {...sw} stroke-width="4" />
      {gap && <g><rect x="104" y="142" width="52" height="16" rx="5" fill="#f3d7a8" {...sw} /><rect class="s36-lb" x="78" y="166" width="104" height="22" rx="6" /><text x="130" y="182" text-anchor="middle" class="s36-t">{gap}</text></g>}
      {mark && CIRC[mark] && <Mark x={CIRC[mark][0]} y={CIRC[mark][1]} r={mark === 'battery' ? 30 : 18} from={CIRC[mark][2]} />}
    </Svg>
  )
}

// ---------- the solar system (not to scale) ----------
export const PLANETS: [string, number, number, string][] = [
  ['Mercury', 50, 3.5, '#a89f94'], ['Venus', 66, 6, '#f1d08a'], ['Earth', 85, 6.5, '#5f9fa8'], ['Mars', 103, 5, '#d0683e'],
  ['Jupiter', 136, 17, '#d9a866'], ['Saturn', 188, 13, '#e8c76a'], ['Uranus', 236, 9, '#a9d3cc'], ['Neptune', 270, 9, '#6f9fb0'],
]
function Solar({ mark }: Fig) {
  const m = PLANETS.find(p => p[0] === mark)
  return (
    <Svg w={292} h={110} label={'The Sun and the eight planets in order, not to scale' + (mark ? ', one marked' : '')}>
      <circle cx="-14" cy="55" r="44" fill="#ffc233" {...sw} />
      {PLANETS.map(([k, x, r, c]) => (
        <g key={k}>
          {k === 'Saturn' && <ellipse cx={x} cy="55" rx={r + 10} ry="4" fill="none" stroke="#c9a24a" stroke-width="3" />}
          <circle cx={x} cy="55" r={r} fill={c} {...sw} stroke-width="1.2" />
          {k === 'Jupiter' && <path d={`M${x - 15} 50 h30 M${x - 16} 58 h32`} stroke="#b07a3a" stroke-width="2" />}
          {k === 'Uranus' && <ellipse cx={x} cy="55" rx="2.5" ry={r + 6} fill="none" stroke="#7fb0a8" stroke-width="1.5" />}
        </g>
      ))}
      {m && <g class="s36-mark"><circle cx={m[1]} cy="55" r={m[2] + (m[0] === 'Saturn' ? 13 : 5)} fill="none" stroke-width="3.5" stroke-dasharray="5 3" /><path d={`M${m[1]} 104 V${55 + m[2] + 9} m-6 8 l6 -8 l6 8`} stroke-width="3.5" fill="none" stroke-linecap="round" /></g>}
    </Svg>
  )
}

// ---------- a volcano, cut open ----------
const VOLC: Record<string, [number, number, number, 'right' | 'left' | 'top']> = {
  'ash cloud': [110, 26, 20, 'right'], crater: [110, 66, 12, 'left'], vent: [110, 118, 10, 'left'], 'magma chamber': [110, 180, 20, 'right'], lava: [150, 112, 12, 'right'],
}
function Volcano({ mark }: Fig) {
  return (
    <Svg w={230} h={210} label={'A volcano cut open: ash cloud, crater, vent, lava and magma chamber' + (mark ? ', one part marked' : '')}>
      <rect x="6" y="150" width="210" height="56" rx="6" fill="#b98a52" {...sw} stroke-width="1.5" />
      <path d="M20 150 L96 66 Q110 74 124 66 L200 150 Z" fill="#9b8a76" {...sw} />
      <ellipse cx="110" cy="180" rx="44" ry="16" fill="#e0603a" {...sw} />
      <path d="M105 166 V70 M115 166 V70" {...sw} stroke-width="1.5" fill="none" />
      <rect x="105" y="70" width="10" height="96" fill="#e0603a" />
      <path d="M124 68 q10 18 22 30 q8 12 12 30 q-8 -6 -14 -16 q-10 -18 -20 -44 z" fill="#f08a3a" {...sw} stroke-width="1.5" />
      <g>{cloud(96, 30, 1, '#a39c90')}{cloud(126, 20, 0.8, '#b8b0a3')}</g>
      {mark && VOLC[mark] && <Mark x={VOLC[mark][0]} y={VOLC[mark][1]} r={VOLC[mark][2]} from={VOLC[mark][3]} />}
    </Svg>
  )
}

// ---------- floating and sinking ----------
function Float() {
  return (
    <Svg w={220} h={130} label="A basin of water: a leaf, a cork and a bottle cap float on top; a coin, a stone and a spoon lie on the bottom">
      <path d="M14 30 L26 120 H194 L206 30" {...sw} fill="none" stroke-width="3" />
      <path d="M17 52 H203 L194 118 H26 Z" fill="#bfe3d8" opacity=".75" />
      <path d="M17 52 H203" stroke="#4f8fa0" stroke-width="2" />
      <ellipse cx="50" cy="50" rx="16" ry="5" fill="#7cc35f" {...sw} stroke-width="1.5" />
      <rect x="92" y="42" width="18" height="12" rx="3" fill="#d9a866" {...sw} stroke-width="1.5" />
      <rect x="146" y="44" width="16" height="9" rx="2" fill="#e0603a" {...sw} stroke-width="1.5" />
      <ellipse cx="54" cy="113" rx="10" ry="4" fill="#e8c76a" {...sw} stroke-width="1.5" />
      <ellipse cx="104" cy="110" rx="14" ry="8" fill="#9b9286" {...sw} stroke-width="1.5" />
      <path d="M140 114 h30 q8 -6 14 0 q-6 6 -14 0" fill="#b9b2a6" {...sw} stroke-width="1.5" />
    </Svg>
  )
}

// ---------- a filter: sand stays, water drips through ----------
function Filter() {
  return (
    <Svg w={160} h={170} label="A funnel lined with filter paper over a glass: the sand stays in the paper and clear water drips into the glass">
      <path d="M30 20 H130 L88 76 V96 H72 V76 Z" fill="#fffaee" {...sw} />
      <path d="M42 24 H118 L84 68 H76 Z" fill="#c99a5b" {...sw} stroke-width="1.2" />
      <path d="M80 102 v8 M80 116 v6" stroke="#4f8fa0" stroke-width="3" stroke-linecap="round" />
      <path d="M44 100 L52 164 H108 L116 100" {...sw} fill="none" />
      <path d="M48 132 H112 L108 162 H52 Z" fill="#bfe3d8" opacity=".8" />
    </Svg>
  )
}

// ---------- a shadow ----------
function Shadow() {
  return (
    <Svg w={240} h={120} label="A flashlight shining on a ball, and the ball's dark shadow on the wall behind it">
      <rect x="10" y="48" width="40" height="22" rx="4" fill="#e8a64a" {...sw} />
      <path d="M50 44 L60 38 V80 L50 74 Z" fill="#b9b2a6" {...sw} stroke-width="1.5" />
      <path d="M60 40 L214 10 M60 78 L214 110" stroke="#e0a013" stroke-width="1.5" stroke-dasharray="5 4" />
      <circle cx="120" cy="59" r="16" fill="#e0603a" {...sw} />
      <rect x="214" y="4" width="18" height="112" fill="#e9e1d2" {...sw} stroke-width="1.5" />
      <ellipse cx="214" cy="59" rx="4" ry="30" fill="#4a3a2a" />
    </Svg>
  )
}

// ---------- typhoon wind signals: higher number, stronger wind ----------
function Signals() {
  return (
    <Svg w={240} h={130} label="Five bars for wind signals 1 to 5, each taller than the one before: the higher the signal, the stronger the wind">
      {[1, 2, 3, 4, 5].map(n => (
        <g key={n}>
          <rect x={14 + (n - 1) * 44} y={104 - n * 18} width="32" height={n * 18} rx="4" fill={['#ffe08a', '#ffc233', '#f3a03a', '#e0603a', '#b9472d'][n - 1]} {...sw} stroke-width="1.5" />
          <text x={30 + (n - 1) * 44} y="122" text-anchor="middle" class="s36-t">{n}</text>
        </g>
      ))}
    </Svg>
  )
}

const FIGS: Record<string, (f: Fig) => JSX.Element> = {
  plant: Plant, states: States, force: Force, sky: Sky, cycle: Cycle, soil: Soil, body: Body, circuit: Circuit, solar: Solar,
  volcano: Volcano, float: Float, filter: Filter, shadow: Shadow, signals: Signals, chain: Chain,
}

/** A food chain or a path (mouth to large intestine): boxes top to bottom with arrows. Plain HTML, so long names wrap. */
function Chain({ stages, hole, mark, arrow }: Fig) {
  return (
    <ol class="s36-chain" aria-label={`A chain of ${stages.length} steps${hole !== undefined ? ', one hidden' : ''}`}>
      {(stages as string[]).map((s, i) => (
        <li key={i} class={(i === hole ? 'hole' : '') + (s === mark ? ' on' : '')}>
          <span>{i === hole ? '?' : s}</span>
          {i < stages.length - 1 && <i aria-hidden="true">{arrow ?? '↓'}</i>}
        </li>
      ))}
    </ol>
  )
}

export function Figure({ f, small }: { f: Fig; small?: boolean }) {
  const F = FIGS[f.k]
  return F ? <div class={'s36-fig' + (small ? ' small' : '') + ' k-' + f.k}><F {...f} /></div> : <></>
}
