// Figures for the Grade 7 to 10 science lessons, drawn in code from the numbers of each question:
// cells, atoms, a small periodic table, Punnett squares, line graphs, waves, plate boundaries, faults,
// food chains, electron-dot structures, a latitude and longitude grid, and force arrows.
// Shapes use warm fills with the brown outline; text, axes and grid lines use the page colors, so they work
// in dark mode and in high contrast.
import type { JSX } from 'preact'

const BROWN = '#6b3f12'
const FILL = { sun: '#ffc233', leaf: '#6dc08b', clay: '#f08a6c', amber: '#e8a64a', tan: '#c98a2a', cream: '#fff1c9', pale: '#fde6b0', rose: '#f5b7a2' }
const font = { 'font-family': 'system-ui, sans-serif', fill: 'currentColor' }

export type CellPart = 'cell wall' | 'cell membrane' | 'nucleus' | 'cytoplasm' | 'mitochondrion' | 'chloroplast' | 'vacuole'
export type PlateKind = 'div' | 'oc' | 'oo' | 'cc' | 'tr'
export type FaultKind = 'normal' | 'reverse' | 'strike-slip'

export type Fig =
  | { f: 'cell'; kind: 'plant' | 'animal'; labels?: Partial<Record<CellPart, string>>; hi?: CellPart }
  | { f: 'atom'; top: string; bottom: string; shells: number[] }
  | { f: 'ptable'; mark: number; hideMark?: boolean }
  | { f: 'punnett'; top: [string, string]; side: [string, string]; boxes: string[]; mark?: number }
  | { f: 'line'; xs: number[]; series: { name: string; ys: number[] }[]; xlab: string; ylab: string; xstep: number; ystep: number; ymax: number; tags?: { at: number; t: string }[] }
  | { f: 'bars'; cats: string[]; vals: number[]; ylab: string; ystep: number; ymax: number }
  | { f: 'wave'; amp: number; wl: number; waves: number; unit: string; per: number }
  | { f: 'plate'; kind: PlateKind }
  | { f: 'fault'; kind: FaultKind }
  | { f: 'chain'; names: string[]; mark?: number }
  | { f: 'dots'; sym: string; n: number }
  | { f: 'grid'; lat0: number; lon0: number; step: number; size: number; pts: { k: string; lat: number; lon: number }[] }
  | { f: 'forces'; left: number; right: number; obj: string }
  | { f: 'strip'; names: string[]; mark?: number[] }

/** Symbols for elements 1 to 20, used by the small periodic table. */
export const SYMS = ['', 'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca']
/** Where element Z sits: period (row) and group (1, 2, 13 to 18). */
export function place(z: number): { period: number; group: number } {
  if (z <= 2) return { period: 1, group: z === 1 ? 1 : 18 }
  const period = z <= 10 ? 2 : z <= 18 ? 3 : 4
  const i = z - (period === 2 ? 3 : period === 3 ? 11 : 19)
  return { period, group: i < 2 ? i + 1 : i + 11 }
}

/** A letter in a circle, pointing at a part of a drawing. */
function Callout({ ax, ay, lx, ly, t }: { ax: number; ay: number; lx: number; ly: number; t: string }) {
  return (
    <g class="s710-call">
      <path d={`M${lx} ${ly} L${ax} ${ay}`} stroke="currentColor" stroke-width="1.3" />
      <circle cx={ax} cy={ay} r="2.6" fill="currentColor" />
      <circle cx={lx} cy={ly} r="10" class="s710-tagc" stroke="currentColor" stroke-width="1.5" />
      <text x={lx} y={ly + 4.5} text-anchor="middle" font-size="13" font-weight="700" {...font}>{t}</text>
    </g>
  )
}

const CELL_AT: Record<'plant' | 'animal', Partial<Record<CellPart, [number, number, number, number]>>> = {
  plant: {
    'cell wall': [61, 38, 18, 30], 'mitochondrion': [80, 100, 18, 85], 'cell membrane': [67, 128, 18, 132], 'nucleus': [80, 158, 18, 178],
    'chloroplast': [222, 70, 284, 34], 'vacuole': [200, 95, 284, 90], 'cytoplasm': [212, 120, 284, 140],
  },
  animal: { 'cell membrane': [56, 104, 18, 112], 'nucleus': [110, 86, 18, 50], 'mitochondrion': [198, 68, 284, 50], 'cytoplasm': [170, 118, 284, 140] },
}
export const cellParts = (kind: 'plant' | 'animal') => Object.keys(CELL_AT[kind]) as CellPart[]

export function Cell({ kind, labels = {}, hi }: { kind: 'plant' | 'animal'; labels?: Partial<Record<CellPart, string>>; hi?: CellPart }) {
  const s = (p: CellPart) => ({ stroke: hi === p ? 'currentColor' : BROWN, 'stroke-width': hi === p ? 4 : 1.5 })
  const named = Object.keys(labels) as CellPart[]
  return (
    <svg class="s710-fig" viewBox="0 0 300 200" role="img" aria-label={`A ${kind} cell${named.length ? ', with parts labelled ' + named.map(p => labels[p]).sort().join(', ') : ''}`}>
      {kind === 'plant' ? (
        <>
          <rect x="58" y="18" width="184" height="164" rx="6" fill={FILL.leaf} {...s('cell wall')} />
          <rect x="66" y="26" width="168" height="148" rx="4" fill={FILL.cream} {...s('cell membrane')} />
          {hi === 'cytoplasm' && <rect x="66" y="26" width="168" height="148" rx="4" fill={FILL.sun} opacity=".45" />}
          <rect x="108" y="48" width="92" height="98" rx="22" fill={FILL.pale} {...s('vacuole')} />
          <circle cx="88" cy="150" r="15" fill={FILL.amber} {...s('nucleus')} /><circle cx="91" cy="147" r="5" fill={FILL.tan} />
          <ellipse cx="88" cy="100" rx="11" ry="6" fill={FILL.clay} {...s('mitochondrion')} />
          <path d="M80 100 q4 -4 8 0 t8 0" fill="none" stroke={BROWN} stroke-width="1" />
          {[[90, 52], [222, 70], [222, 150], [150, 162]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="10" ry="6" fill="#3f9c66" {...s('chloroplast')} />)}
        </>
      ) : (
        <>
          <ellipse cx="150" cy="100" rx="94" ry="74" fill={hi === 'cytoplasm' ? FILL.sun : FILL.cream} {...s('cell membrane')} />
          <circle cx="125" cy="96" r="22" fill={FILL.amber} {...s('nucleus')} /><circle cx="129" cy="92" r="7" fill={FILL.tan} />
          {[[192, 68], [186, 138], [92, 140]].map(([x, y], i) => (
            <g key={i}><ellipse cx={x} cy={y} rx="12" ry="7" fill={FILL.clay} {...s('mitochondrion')} /><path d={`M${x - 8} ${y} q4 -4 8 0 t8 0`} fill="none" stroke={BROWN} stroke-width="1" /></g>
          ))}
        </>
      )}
      {named.map(p => { const a = CELL_AT[kind][p]; return a ? <Callout key={p} ax={a[0]} ay={a[1]} lx={a[2]} ly={a[3]} t={labels[p]!} /> : null })}
    </svg>
  )
}

/** A Bohr model: nucleus with two lines of text (protons, neutrons), electrons on shells. */
export function Atom({ top, bottom, shells }: { top: string; bottom: string; shells: number[] }) {
  const R = [44, 66, 86, 104]
  return (
    <svg class="s710-fig s710-sq" viewBox="0 0 220 220" role="img" aria-label={`Atom model. Nucleus: ${top}, ${bottom}. Electrons by shell: ${shells.join(', ') || 'not shown'}.`}>
      {shells.map((_, i) => <circle key={i} cx="110" cy="110" r={R[i]} fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="3 3" />)}
      <circle cx="110" cy="110" r="27" fill={FILL.clay} stroke={BROWN} stroke-width="1.5" />
      <text x="110" y="106" text-anchor="middle" font-size="12" font-weight="700" font-family="system-ui, sans-serif" fill="#2b2118">{top}</text>
      <text x="110" y="122" text-anchor="middle" font-size="12" font-weight="700" font-family="system-ui, sans-serif" fill="#2b2118">{bottom}</text>
      {shells.flatMap((n, i) => Array.from({ length: n }, (_, j) => {
        const t = (j / n) * 2 * Math.PI - Math.PI / 2 + i * 0.3
        return <circle key={i + '-' + j} cx={110 + R[i] * Math.cos(t)} cy={110 + R[i] * Math.sin(t)} r="5" fill={FILL.sun} stroke={BROWN} stroke-width="1.2" />
      }))}
    </svg>
  )
}

/** Periods 1 to 4 and groups 1, 2, 13 to 18 (the first 20 elements). `mark` is outlined; with hideMark it shows "?". */
export function PTable({ mark, hideMark }: { mark: number; hideMark?: boolean }) {
  const col = (g: number) => (g <= 2 ? g - 1 : g - 10)
  const W = 34
  return (
    <svg class="s710-fig" viewBox={`0 0 ${9 * W + 40} ${4 * W + 30}`} role="img" aria-label={`Part of the periodic table, periods 1 to 4. One box is marked${hideMark ? ' with a question mark' : `: ${SYMS[mark]}`}.`}>
      {[1, 2, 13, 14, 15, 16, 17, 18].map(g => <text key={g} x={34 + col(g) * W + W / 2} y="14" text-anchor="middle" font-size="10" {...font}>{g}</text>)}
      {[1, 2, 3, 4].map(p => <text key={p} x="14" y={22 + (p - 1) * W + W / 2 + 4} text-anchor="middle" font-size="10" {...font}>{p}</text>)}
      {SYMS.slice(1).map((sym, i) => {
        const z = i + 1, { period, group } = place(z), on = z === mark
        const x = 34 + col(group) * W, y = 20 + (period - 1) * W
        return (
          <g key={z}>
            <rect x={x + 1} y={y + 1} width={W - 2} height={W - 2} rx="3" fill={on ? FILL.sun : group <= 2 ? FILL.rose : group === 18 ? FILL.pale : FILL.cream} stroke={on ? 'currentColor' : BROWN} stroke-width={on ? 3 : 1} />
            <text x={x + W / 2} y={y + W / 2 + 5} text-anchor="middle" font-size="13" font-weight="700" font-family="system-ui, sans-serif" fill="#2b2118">{on && hideMark ? '?' : sym}</text>
          </g>
        )
      })}
    </svg>
  )
}

/** A 2 by 2 Punnett square. `boxes` in reading order; an empty string leaves a box blank. `mark` gets a "?". */
export function Punnett({ top, side, boxes, mark }: { top: [string, string]; side: [string, string]; boxes: string[]; mark?: number }) {
  const C = 60
  return (
    <svg class="s710-fig s710-sq" viewBox="0 0 180 180" role="img" aria-label={`Punnett square. Parent alleles across the top: ${top.join(' and ')}. Down the side: ${side.join(' and ')}.${mark !== undefined ? ` One box is marked with a question mark.` : ''}`}>
      {top.map((a, i) => <text key={'t' + i} x={60 + C * i + C / 2} y="40" text-anchor="middle" font-size="22" font-weight="700" {...font}>{a}</text>)}
      {side.map((a, i) => <text key={'s' + i} x="30" y={60 + C * i + C / 2 + 8} text-anchor="middle" font-size="22" font-weight="700" {...font}>{a}</text>)}
      {boxes.map((b, i) => {
        const x = 60 + (i % 2) * C, y = 60 + Math.floor(i / 2) * C
        return (
          <g key={i}>
            <rect x={x} y={y} width={C} height={C} fill={mark === i ? FILL.sun : FILL.cream} stroke={BROWN} stroke-width="2" />
            <text x={x + C / 2} y={y + C / 2 + 8} text-anchor="middle" font-size="22" font-weight="700" font-family="system-ui, sans-serif" fill="#2b2118">{mark === i ? '?' : b}</text>
          </g>
        )
      })}
    </svg>
  )
}

const LINE_COLORS = ['#c0571f', '#1f7a4a', '#96590f']

/** A line graph with grid lines every `xstep` and `ystep`. Points sit on the grid so they can be read. */
export function LineGraph({ xs, series, xlab, ylab, xstep, ystep, ymax, tags = [] }: Extract<Fig, { f: 'line' }>) {
  const W = 340, H = 230, L = 46, B = 44, T = 12, R = 12
  const xmax = xs[xs.length - 1], pw = W - L - R, ph = H - B - T
  const X = (v: number) => L + (v / xmax) * pw, Y = (v: number) => T + ph - (v / ymax) * ph
  const xt = Array.from({ length: Math.round(xmax / xstep) + 1 }, (_, i) => i * xstep)
  const yt = Array.from({ length: Math.round(ymax / ystep) + 1 }, (_, i) => i * ystep)
  const every = yt.length > 12 ? 2 : 1
  return (
    <svg class="s710-fig s710-wide" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Line graph of ${ylab} against ${xlab}. ${series.map(s => `${s.name ? s.name + ': ' : ''}${xs.map((x, i) => `${x}, ${s.ys[i]}`).join('; ')}`).join('. ')}`}>
      {yt.map((v, i) => <g key={'y' + v}><path d={`M${L} ${Y(v)} H${W - R}`} stroke="currentColor" stroke-opacity={v ? 0.25 : 1} stroke-width={v ? 1 : 1.6} />{i % every === 0 && <text x={L - 5} y={Y(v) + 4} text-anchor="end" font-size="10" {...font}>{v}</text>}</g>)}
      {xt.map(v => <g key={'x' + v}><path d={`M${X(v)} ${T} V${T + ph}`} stroke="currentColor" stroke-opacity={v ? 0.25 : 1} stroke-width={v ? 1 : 1.6} /><text x={X(v)} y={T + ph + 14} text-anchor="middle" font-size="10" {...font}>{v}</text></g>)}
      <text x={L + pw / 2} y={H - 6} text-anchor="middle" font-size="11" font-weight="600" {...font}>{xlab}</text>
      <text x="11" y={T + ph / 2} text-anchor="middle" font-size="11" font-weight="600" transform={`rotate(-90 11 ${T + ph / 2})`} {...font}>{ylab}</text>
      {series.map((s, k) => (
        <g key={k}>
          <path d={xs.map((x, i) => `${i ? 'L' : 'M'}${X(x)} ${Y(s.ys[i])}`).join(' ')} fill="none" stroke={LINE_COLORS[k % 3]} stroke-width="3" stroke-dasharray={k ? '7 4' : undefined} />
          {xs.map((x, i) => <circle key={i} cx={X(x)} cy={Y(s.ys[i])} r="3.6" fill={LINE_COLORS[k % 3]} />)}
          {s.name && <text x={X(xs[xs.length - 1]) - 4} y={Y(s.ys[s.ys.length - 1]) - 8} text-anchor="end" font-size="11" font-weight="700" {...font}>{s.name}</text>}
        </g>
      ))}
      {tags.map(t => {
        const i = Math.floor(t.at), s = series[0]
        const mx = (X(xs[i]) + X(xs[i + 1])) / 2, my = (Y(s.ys[i]) + Y(s.ys[i + 1])) / 2
        return <g key={t.t}><circle cx={mx} cy={my - 14} r="9" class="s710-tagc" stroke="currentColor" stroke-width="1.3" /><text x={mx} y={my - 10} text-anchor="middle" font-size="11" font-weight="700" {...font}>{t.t}</text></g>
      })}
    </svg>
  )
}

/** A bar graph with grid lines every `ystep`. */
export function Bars({ cats, vals, ylab, ystep, ymax }: Extract<Fig, { f: 'bars' }>) {
  const W = 340, H = 220, L = 46, B = 30, T = 10
  const ph = H - B - T, bw = (W - L - 8) / cats.length
  const Y = (v: number) => T + ph - (v / ymax) * ph
  const yt = Array.from({ length: Math.round(ymax / ystep) + 1 }, (_, i) => i * ystep)
  return (
    <svg class="s710-fig s710-wide" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Bar graph of ${ylab}. ${cats.map((c, i) => `${c}: ${vals[i]}`).join(', ')}`}>
      {yt.map(v => <g key={v}><path d={`M${L} ${Y(v)} H${W - 6}`} stroke="currentColor" stroke-opacity={v ? 0.25 : 1} stroke-width={v ? 1 : 1.6} /><text x={L - 5} y={Y(v) + 4} text-anchor="end" font-size="10" {...font}>{v}</text></g>)}
      <text x="11" y={T + ph / 2} text-anchor="middle" font-size="11" font-weight="600" transform={`rotate(-90 11 ${T + ph / 2})`} {...font}>{ylab}</text>
      {cats.map((c, i) => {
        const x = L + i * bw + bw * 0.18, w = bw * 0.64
        return <g key={c}><rect x={x} y={Y(vals[i])} width={w} height={T + ph - Y(vals[i])} fill={i % 2 ? FILL.amber : FILL.sun} stroke={BROWN} stroke-width="1.3" /><text x={x + w / 2} y={H - 12} text-anchor="middle" font-size="11" font-weight="600" {...font}>{c}</text></g>
      })}
    </svg>
  )
}

/** A transverse wave on squared paper. Each square is `per` `unit`. */
export function Wave({ amp, wl, waves, unit, per }: Extract<Fig, { f: 'wave' }>) {
  const S = 16, cols = wl * waves + 2, rows = amp * 2 + 2
  const W = cols * S, H = rows * S, mid = H / 2
  const pts = Array.from({ length: wl * waves * 8 + 1 }, (_, i) => { const x = i / 8; return `${i ? 'L' : 'M'}${S + x * S} ${mid - Math.sin((x / wl) * 2 * Math.PI) * amp * S}` }).join(' ')
  return (
    <svg class="s710-fig s710-wide" viewBox={`0 0 ${W} ${H + 18}`} role="img" aria-label={`A wave on squared paper. Each square is ${per} ${unit}. The wave shows ${waves} complete waves.`}>
      {Array.from({ length: cols + 1 }, (_, i) => <path key={'c' + i} d={`M${i * S} 0 V${H}`} stroke="currentColor" stroke-opacity=".2" />)}
      {Array.from({ length: rows + 1 }, (_, i) => <path key={'r' + i} d={`M0 ${i * S} H${W}`} stroke="currentColor" stroke-opacity=".2" />)}
      <path d={`M0 ${mid} H${W}`} stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 3" />
      <path d={pts} fill="none" stroke="#c0571f" stroke-width="3" />
      <text x={W / 2} y={H + 14} text-anchor="middle" font-size="11" font-weight="600" {...font}>Each square: {per} {unit}</text>
    </svg>
  )
}

const arrow = (x1: number, y1: number, x2: number, y2: number, k: string) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 9
  return <g key={k}><path d={`M${x1} ${y1} L${x2} ${y2}`} stroke="currentColor" stroke-width="3" /><path d={`M${x2} ${y2} L${x2 - h * Math.cos(a - 0.45)} ${y2 - h * Math.sin(a - 0.45)} L${x2 - h * Math.cos(a + 0.45)} ${y2 - h * Math.sin(a + 0.45)} Z`} fill="currentColor" /></g>
}

/** Cross-sections of plate boundaries (transform is seen from above). No feature names: those are the questions. */
export function Plate({ kind }: { kind: PlateKind }) {
  const ocean = FILL.tan, land = FILL.amber, mantle = FILL.rose, magma = FILL.clay
  const st = { stroke: BROWN, 'stroke-width': 1.5 }
  const lbl = (x: number, y: number, t: string) => <text x={x} y={y} text-anchor="middle" font-size="11" font-weight="600" {...font}>{t}</text>
  let body: JSX.Element
  if (kind === 'tr') {
    body = (
      <>
        <rect x="20" y="20" width="140" height="150" fill={land} {...st} /><rect x="160" y="20" width="140" height="150" fill={ocean} {...st} />
        <path d="M30 70 H160 M160 120 H290" stroke={BROWN} stroke-width="4" stroke-dasharray="10 6" />
        {arrow(90, 150, 90, 100, 'a')}{arrow(230, 40, 230, 90, 'b')}
        {lbl(160, 188, 'Seen from above')}
      </>
    )
  } else if (kind === 'div') {
    body = (
      <>
        <rect x="10" y="120" width="300" height="60" fill={mantle} {...st} />
        <path d="M10 80 H140 L155 70 L160 100 L165 70 L180 80 H310 V120 H10 Z" fill={ocean} {...st} />
        <path d="M150 180 Q160 130 160 100 Q160 130 170 180 Z" fill={magma} {...st} />
        <path d="M10 66 H310" stroke="currentColor" stroke-dasharray="5 4" />
        {arrow(120, 100, 60, 100, 'a')}{arrow(200, 100, 260, 100, 'b')}
        {lbl(60, 60, 'Ocean plate')}{lbl(260, 60, 'Ocean plate')}
      </>
    )
  } else if (kind === 'cc') {
    body = (
      <>
        <rect x="10" y="140" width="300" height="40" fill={mantle} {...st} />
        <path d="M10 90 H120 L140 60 L160 35 L180 60 L200 90 H310 V140 H10 Z" fill={land} {...st} />
        <path d="M160 140 V95" stroke={BROWN} stroke-width="1.5" stroke-dasharray="4 3" />
        {arrow(40, 115, 100, 115, 'a')}{arrow(280, 115, 220, 115, 'b')}
        {lbl(60, 80, 'Continent')}{lbl(260, 80, 'Continent')}
      </>
    )
  } else {
    const right = kind === 'oc' ? land : ocean
    body = (
      <>
        <rect x="10" y="140" width="300" height="40" fill={mantle} {...st} />
        <path d="M10 90 H150 L250 175 L230 180 L140 108 H10 Z" fill={ocean} {...st} />
        <path d={kind === 'oc' ? 'M158 92 L180 70 H215 L228 52 L240 70 H310 V140 L250 140 L158 92 Z' : 'M158 92 L180 86 H212 L226 66 L240 86 H310 V125 L245 125 L158 92 Z'} fill={right} {...st} />
        <path d="M228 55 Q232 100 236 138" stroke={magma} stroke-width="5" fill="none" />
        <path d="M10 78 H310" stroke="currentColor" stroke-dasharray="5 4" />
        {arrow(40, 124, 105, 124, 'a')}{arrow(290, kind === 'oc' ? 110 : 108, 255, kind === 'oc' ? 110 : 108, 'b')}
        {lbl(60, 62, 'Ocean plate')}{lbl(275, 62, kind === 'oc' ? 'Continent' : 'Ocean plate')}
      </>
    )
  }
  const name = { div: 'two ocean plates', cc: 'two continental plates', oc: 'an ocean plate and a continental plate', oo: 'two ocean plates', tr: 'two plates, seen from above' }[kind]
  const move = { div: 'moving apart', cc: 'pushing together', oc: 'pushing together; the ocean plate goes down under the continent', oo: 'pushing together; one ocean plate goes down under the other', tr: 'sliding past each other' }[kind]
  return <svg class="s710-fig s710-wide" viewBox="0 0 320 195" role="img" aria-label={`Plate boundary: ${name}, ${move}.`}>{body}</svg>
}

/** A fault: two blocks of rock in cross-section (normal, reverse) or from above (strike-slip), with arrows. */
export function Fault({ kind }: { kind: FaultKind }) {
  const st = { stroke: BROWN, 'stroke-width': 1.5 }
  const layers = (y: number) => [0, 1, 2].map(i => <path key={i} d={`M20 ${y + 22 + i * 26} H300`} stroke={BROWN} stroke-opacity=".5" />)
  if (kind === 'strike-slip') {
    return (
      <svg class="s710-fig s710-wide" viewBox="0 0 320 190" role="img" aria-label="A fault seen from above. Two blocks slide past each other sideways; a road across the fault is broken and shifted.">
        <rect x="20" y="20" width="280" height="70" fill={FILL.amber} {...st} /><rect x="20" y="90" width="280" height="70" fill={FILL.tan} {...st} />
        <path d="M130 20 V90 M170 90 V160" stroke="#2b2118" stroke-width="10" /><path d="M130 20 V90 M170 90 V160" stroke={FILL.sun} stroke-width="2" stroke-dasharray="6 6" />
        {arrow(240, 55, 180, 55, 'a')}{arrow(80, 125, 140, 125, 'b')}
        <text x="160" y="182" text-anchor="middle" font-size="11" font-weight="600" {...font}>Seen from above</text>
      </svg>
    )
  }
  // The hanging wall (right block) slides along the slanted fault: down and away for normal, up and in for reverse.
  const d = kind === 'normal' ? 26 : -26, dx = (d * 40) / 130
  return (
    <svg class="s710-fig s710-wide" viewBox="0 0 320 190" role="img" aria-label={`A fault in cross-section. The block on the right, above the slanted fault, has moved ${kind === 'normal' ? 'down' : 'up'}. Arrows show the blocks being ${kind === 'normal' ? 'pulled apart' : 'pushed together'}.`}>
      <path d="M20 40 H140 L180 170 H20 Z" fill={FILL.amber} {...st} />
      <g transform={`translate(${dx} ${d})`}><path d="M140 40 H300 V170 H180 Z" fill={FILL.tan} {...st} /></g>
      <clipPath id={'s710fl' + kind}><path d="M20 40 H140 L180 170 H20 Z" /></clipPath>
      <g clip-path={`url(#s710fl${kind})`}>{layers(40)}</g>
      <g transform={`translate(${dx} ${d})`}><clipPath id={'s710fr' + kind}><path d="M140 40 H300 V170 H180 Z" /></clipPath><g clip-path={`url(#s710fr${kind})`}>{layers(40)}</g></g>
      {kind === 'normal' ? <>{arrow(70, 22, 20, 22, 'a')}{arrow(250, 22, 300, 22, 'b')}</> : <>{arrow(20, 22, 70, 22, 'a')}{arrow(300, 22, 250, 22, 'b')}</>}
      {arrow(235, kind === 'normal' ? 100 : 150, 235, kind === 'normal' ? 140 : 110, 'c')}
    </svg>
  )
}

/** Organisms in a row; arrows show where the energy goes (what eats what). */
export function Chain({ names, mark }: { names: string[]; mark?: number }) {
  return (
    <ol class="s710-chain" aria-label={`Food chain: ${names.join(', then ')}`}>
      {names.map((n, i) => <li key={i} class={mark === i ? 'on' : ''}>{i > 0 && <span class="s710-arr" aria-hidden="true">→</span>}<b>{n}</b></li>)}
    </ol>
  )
}

/** Boxes in order, such as the bands of the electromagnetic spectrum. */
export function Strip({ names, mark = [] }: { names: string[]; mark?: number[] }) {
  return <ol class="s710-strip">{names.map((n, i) => <li key={i} class={mark.includes(i) ? 'on' : ''}>{n}</li>)}</ol>
}

/** An electron-dot (Lewis) structure: the symbol with its valence electrons around it, one per side before pairing. */
export function Dots({ sym, n }: { sym: string; n: number }) {
  const sides: [number, number, number, number][] = [[60, 22, 8, 0], [98, 60, 0, 8], [60, 98, 8, 0], [22, 60, 0, 8]]
  const per = [0, 0, 0, 0]
  for (let i = 0; i < n; i++) per[i % 4]++
  return (
    <svg class="s710-fig s710-sm" viewBox="0 0 120 120" role="img" aria-label={`Electron-dot structure: ${sym} with ${n} dots`}>
      <text x="60" y="72" text-anchor="middle" font-size="34" font-weight="700" {...font}>{sym}</text>
      {sides.flatMap(([x, y, dx, dy], s) => Array.from({ length: per[s] }, (_, j) => {
        const off = per[s] === 2 ? (j ? 1 : -1) : 0
        return <circle key={s + '-' + j} cx={x + dx * off} cy={y + dy * off} r="4.5" fill="currentColor" />
      }))}
    </svg>
  )
}

/** A latitude and longitude grid (north and east), with lettered points where lines cross. */
export function Grid({ lat0, lon0, step, size, pts }: Extract<Fig, { f: 'grid' }>) {
  const C = 46, L = 46, T = 14, n = size
  const X = (lon: number) => L + ((lon - lon0) / step) * C, Y = (lat: number) => T + (n - (lat - lat0) / step) * C
  return (
    <svg class="s710-fig s710-wide" viewBox={`0 0 ${L + n * C + 14} ${T + n * C + 34}`} role="img" aria-label={`Grid of latitude ${lat0} to ${lat0 + n * step} degrees north and longitude ${lon0} to ${lon0 + n * step} degrees east, with points ${pts.map(p => p.k).join(', ')}`}>
      {Array.from({ length: n + 1 }, (_, i) => (
        <g key={i}>
          <path d={`M${L} ${Y(lat0 + i * step)} H${L + n * C}`} stroke="currentColor" stroke-opacity=".35" />
          <text x={L - 4} y={Y(lat0 + i * step) + 4} text-anchor="end" font-size="10" {...font}>{lat0 + i * step}°N</text>
          <path d={`M${X(lon0 + i * step)} ${T} V${T + n * C}`} stroke="currentColor" stroke-opacity=".35" />
          <text x={X(lon0 + i * step)} y={T + n * C + 14} text-anchor="middle" font-size="10" {...font}>{lon0 + i * step}°E</text>
        </g>
      ))}
      <text x={L + (n * C) / 2} y={T + n * C + 30} text-anchor="middle" font-size="10" font-weight="600" {...font}>Longitude (east) · Latitude (north) on the left</text>
      {pts.map(p => (
        <g key={p.k}>
          <circle cx={X(p.lon)} cy={Y(p.lat)} r="5" fill={FILL.clay} stroke={BROWN} stroke-width="1.5" />
          <text x={X(p.lon) + 8} y={Y(p.lat) - 6} font-size="13" font-weight="700" {...font}>{p.k}</text>
        </g>
      ))}
    </svg>
  )
}

/** A box pushed from both sides, with the size of each force. */
export function Forces({ left, right, obj }: { left: number; right: number; obj: string }) {
  return (
    <svg class="s710-fig s710-wide" viewBox="0 0 320 110" role="img" aria-label={`${obj}: a force of ${left} newtons pushes to the right from the left side, and ${right} newtons pushes to the left from the right side.`}>
      <rect x="120" y="30" width="80" height="56" rx="6" fill={FILL.amber} stroke={BROWN} stroke-width="1.5" />
      <text x="160" y="63" text-anchor="middle" font-size="11" font-weight="700" font-family="system-ui, sans-serif" fill="#2b2118">{obj}</text>
      {left > 0 && <>{arrow(30, 58, 116, 58, 'l')}<text x="70" y="48" text-anchor="middle" font-size="13" font-weight="700" {...font}>{left} N</text></>}
      {right > 0 && <>{arrow(290, 58, 204, 58, 'r')}<text x="250" y="48" text-anchor="middle" font-size="13" font-weight="700" {...font}>{right} N</text></>}
      <path d="M20 87 H300" stroke="currentColor" stroke-width="1.5" />
    </svg>
  )
}

/** Any figure from its description. */
export function FigView({ fig }: { fig: Fig }) {
  switch (fig.f) {
    case 'cell': return <Cell kind={fig.kind} labels={fig.labels} hi={fig.hi} />
    case 'atom': return <Atom {...fig} />
    case 'ptable': return <PTable mark={fig.mark} hideMark={fig.hideMark} />
    case 'punnett': return <Punnett {...fig} />
    case 'line': return <LineGraph {...fig} />
    case 'bars': return <Bars {...fig} />
    case 'wave': return <Wave {...fig} />
    case 'plate': return <Plate kind={fig.kind} />
    case 'fault': return <Fault kind={fig.kind} />
    case 'chain': return <Chain names={fig.names} mark={fig.mark} />
    case 'dots': return <Dots sym={fig.sym} n={fig.n} />
    case 'grid': return <Grid {...fig} />
    case 'forces': return <Forces {...fig} />
    case 'strip': return <Strip names={fig.names} mark={fig.mark} />
  }
}

/** The figure in words, for the missed-questions list and worksheet answer keys. */
export function figText(fig: Fig): string {
  switch (fig.f) {
    case 'cell': { const l = Object.entries(fig.labels ?? {}); return `(${fig.kind} cell${l.length ? ' with labels ' + l.map(([, v]) => v).sort().join(', ') : ''})` }
    case 'atom': return `(atom: ${fig.top}, ${fig.bottom}${fig.shells.length ? `, electrons ${fig.shells.join(', ')}` : ''})`
    case 'ptable': return `(periodic table, ${fig.hideMark ? 'box marked ?' : 'marked ' + SYMS[fig.mark]})`
    case 'punnett': return `(Punnett square ${fig.top.join('')} × ${fig.side.join('')})`
    case 'line': return `(graph: ${fig.series.map(s => fig.xs.map((x, i) => `${x}→${s.ys[i]}`).join(', ')).join('; ')})`
    case 'bars': return `(graph: ${fig.cats.map((c, i) => `${c} ${fig.vals[i]}`).join(', ')})`
    case 'wave': return `(wave, each square ${fig.per} ${fig.unit}: amplitude ${fig.amp} squares, wavelength ${fig.wl} squares)`
    case 'plate': return ''
    case 'fault': return ''
    case 'chain': return `(${fig.names.join(' → ')})`
    case 'dots': return `(${fig.sym} with ${fig.n} dots)`
    case 'grid': return `(grid: ${fig.pts.map(p => `${p.k} ${p.lat}°N ${p.lon}°E`).join(', ')})`
    case 'forces': return `(${fig.left} N pushing right, ${fig.right} N pushing left)`
    case 'strip': return `(${fig.names.join(', ')})`
  }
}
