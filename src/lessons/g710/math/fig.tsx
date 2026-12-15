// Figures for the Grade 7 to 10 math lessons, drawn as SVG from the numbers in each question:
// number lines, angle pairs, parallel lines cut by a transversal, dot plots, the coordinate plane (lines,
// parabolas, circles), right triangles, circles with chords and angles, spinners, marbles, area models and
// synthetic division. Colours come from CSS classes in m710.css, so dark mode and high contrast work.
import type { JSX } from 'preact'

const MINUS = '−'
const num = (v: number) => (v < 0 ? MINUS + String(-v) : String(v))
const rad = (d: number) => (d * Math.PI) / 180
const f1 = (v: number) => Math.round(v * 10) / 10

export type Fig =
  | { t: 'nl'; min: number; max: number; pts?: { x: number; l?: string }[]; jumps?: { from: number; to: number }[]; ray?: { x: number; dir: 1 | -1; open: boolean } }
  | { t: 'pair'; kind: 'comp' | 'supp'; a: number; la: string; lb: string }
  | { t: 'cross'; a: number; labels: string[] }
  | { t: 'par'; phi: number; labels: Record<number, string> }
  | { t: 'dots'; data: number[] }
  | { t: 'plane'; lo: number; hi: number; lines?: { p: number[]; q: number[] }[]; pts?: { x: number; y: number; l?: string }[]; para?: { a: number; h: number; k: number }; circ?: { h: number; k: number; r: number }; segs?: number[][]; legs?: number[] }
  | { t: 'tri'; deg: number; ang: string; opp?: string; adj?: string; hyp?: string; verts?: string[] }
  | { t: 'circ'; pts: { a: number; l: string }[]; center?: string; segs?: string[][]; arcs?: { from: string; to: string; l: string }[]; marks?: { at: string; to: string[]; l: string; right?: boolean }[]; ext?: { l: string; a: number; d: number }; cross?: string[]; lens?: { from: string; to: string; l: string }[] }
  | { t: 'spin'; labels: string[] }
  | { t: 'rect'; w: string; h: string; ratio?: number }
  | { t: 'area'; p: number; q: number }
  | { t: 'synth'; a: number; top: number[]; mid: number[]; bot: number[] }
  | { t: 'bag'; groups: { l: string; n: number; c: string }[] }

const T = (p: { x: number; y: number; children: any; a?: 'start' | 'middle' | 'end'; size?: number; cls?: string }) => (
  <text x={f1(p.x)} y={f1(p.y)} text-anchor={p.a ?? 'middle'} dominant-baseline="central" font-size={p.size ?? 14} class={p.cls ?? 'tx'}>{p.children}</text>
)

export function Figure({ f, small }: { f: Fig; small?: boolean }): JSX.Element {
  const cls = 'm710-fig' + (small ? ' small' : '')
  switch (f.t) {
    case 'nl': return <NumberLine f={f} cls={cls} />
    case 'pair': return <Pair f={f} cls={cls} />
    case 'cross': return <Cross f={f} cls={cls} />
    case 'par': return <Parallel f={f} cls={cls} />
    case 'dots': return <Dots f={f} cls={cls} />
    case 'plane': return <Plane f={f} cls={cls} />
    case 'tri': return <Tri f={f} cls={cls} />
    case 'circ': return <Circ f={f} cls={cls} />
    case 'spin': return <Spin f={f} cls={cls} />
    case 'rect': return <Rect f={f} cls={cls} />
    case 'area': return <Area f={f} cls={cls} />
    case 'synth': return <Synth f={f} />
    case 'bag': return <Bag f={f} cls={cls} />
  }
}

type F<K extends Fig['t']> = Extract<Fig, { t: K }>

function NumberLine({ f, cls }: { f: F<'nl'>; cls: string }) {
  const W = 340, pad = 20, span = f.max - f.min
  const X = (v: number) => pad + ((v - f.min) / span) * (W - 2 * pad)
  const every = span > 24 ? 5 : span > 12 ? 2 : 1
  const ticks: number[] = []
  for (let v = f.min; v <= f.max; v++) ticks.push(v)
  const label = f.ray ? `Number line: ${f.ray.open ? 'open' : 'closed'} circle at ${num(f.ray.x)}, shaded to the ${f.ray.dir > 0 ? 'right' : 'left'}`
    : `Number line from ${num(f.min)} to ${num(f.max)}${f.pts?.length ? ', points at ' + f.pts.map(p => num(p.x)).join(', ') : ''}`
  return (
    <svg class={cls + ' nl'} viewBox={`0 0 ${W} ${f.jumps?.length ? 92 : 64}`} role="img" aria-label={label}>
      <g transform={`translate(0 ${f.jumps?.length ? 30 : 4})`}>
        <path d={`M6 20 H${W - 6} M14 14 L6 20 L14 26 M${W - 14} 14 L${W - 6} 20 L${W - 14} 26`} class="ln" />
        {ticks.map(v => (
          <g key={v}>
            <path d={`M${X(v)} ${v % every === 0 ? 13 : 16} V${v % every === 0 ? 27 : 24}`} class="ln" />
            {v % every === 0 && <T x={X(v)} y={42} size={12}>{num(v)}</T>}
          </g>
        ))}
        {f.ray && (
          <g>
            <path d={`M${X(f.ray.x)} 20 H${f.ray.dir > 0 ? W - 8 : 8}`} class="hl thick" />
            <circle cx={X(f.ray.x)} cy={20} r={6} class={f.ray.open ? 'dot open' : 'dot'} />
          </g>
        )}
        {f.jumps?.map((j, i) => {
          const a = X(j.from), b = X(j.to), mid = (a + b) / 2, h = Math.min(26, Math.abs(b - a) / 2 + 8)
          return (
            <g key={i}>
              <path d={`M${a} 16 Q${mid} ${16 - 2 * h} ${b} 16`} class="hl" fill="none" />
              <path d={`M${b} 16 l${b > a ? -7 : 7} -6 M${b} 16 l${b > a ? -2 : 2} -9`} class="hl" />
              <T x={mid} y={16 - h - 8} size={12} cls="tx hlt">{(j.to - j.from > 0 ? '+' : MINUS) + Math.abs(j.to - j.from)}</T>
            </g>
          )
        })}
        {f.pts?.map((p, i) => (
          <g key={i}>
            <circle cx={X(p.x)} cy={20} r={5} class="dot" />
            {p.l && <T x={X(p.x)} y={2} size={13} cls="tx b">{p.l}</T>}
          </g>
        ))}
      </g>
    </svg>
  )
}

/** Angle arc from direction a to b (degrees, counter-clockwise, y up) around (cx, cy). */
function arc(cx: number, cy: number, r: number, a: number, b: number) {
  const x1 = cx + r * Math.cos(rad(a)), y1 = cy - r * Math.sin(rad(a))
  const x2 = cx + r * Math.cos(rad(b)), y2 = cy - r * Math.sin(rad(b))
  return `M${f1(x1)} ${f1(y1)} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 0 ${f1(x2)} ${f1(y2)}`
}
const at = (cx: number, cy: number, r: number, a: number) => ({ x: cx + r * Math.cos(rad(a)), y: cy - r * Math.sin(rad(a)) })
const ray = (cx: number, cy: number, r: number, a: number) => { const e = at(cx, cy, r, a); return `M${cx} ${cy} L${f1(e.x)} ${f1(e.y)}` }

function Pair({ f, cls }: { f: F<'pair'>; cls: string }) {
  const cx = f.kind === 'comp' ? 70 : 160, cy = 150, R = 120
  const end = f.kind === 'comp' ? 90 : 180
  const p1 = at(cx, cy, 52, f.a / 2), p2 = at(cx, cy, 52, (f.a + end) / 2)
  return (
    <svg class={cls} viewBox="0 0 320 170" role="img" aria-label={`${f.kind === 'comp' ? 'A right angle' : 'A straight angle'} split into two angles: ${f.la} and ${f.lb}`}>
      <path d={`${ray(cx, cy, R, 0)} ${ray(cx, cy, f.kind === 'comp' ? 130 : R, end)}`} class="ln thick" />
      <path d={ray(cx, cy, R, f.a)} class="ln thick" />
      {f.kind === 'comp' && <path d={`M${cx + 14} ${cy} V${cy - 14} H${cx}`} class="ln" fill="none" />}
      <path d={arc(cx, cy, 30, 0, f.a)} class="hl" fill="none" />
      <path d={arc(cx, cy, 38, f.a, end)} class="hl2" fill="none" />
      <T x={p1.x + 14} y={p1.y} cls="tx b">{f.la}</T>
      <T x={p2.x} y={p2.y - 6} cls="tx b">{f.lb}</T>
    </svg>
  )
}

function Cross({ f, cls }: { f: F<'cross'>; cls: string }) {
  const cx = 160, cy = 85, R = 130
  const mids = [f.a / 2, (f.a + 180) / 2, 180 + f.a / 2, (180 + f.a + 360) / 2]
  return (
    <svg class={cls} viewBox="0 0 320 170" role="img" aria-label={`Two lines crossing. The angles, going round: ${f.labels.map(l => l || 'unmarked').join(', ')}`}>
      <path d={`${ray(cx, cy, R, 0)} ${ray(cx, cy, R, 180)}`} class="ln thick" />
      <path d={`${ray(cx, cy, 95, f.a)} ${ray(cx, cy, 95, 180 + f.a)}`} class="ln thick" />
      {mids.map((m, i) => f.labels[i] ? <T key={i} x={at(cx, cy, 44, m).x} y={at(cx, cy, 36, m).y} cls={f.labels[i] === '?' ? 'tx b hlt' : 'tx b'}>{f.labels[i]}</T> : null)}
    </svg>
  )
}

function Parallel({ f, cls }: { f: F<'par'>; cls: string }) {
  const W = 320, y1 = 55, y2 = 135
  const dx = (y2 - y1) / Math.tan(rad(f.phi))
  const x1 = W / 2 + dx / 2, x2 = W / 2 - dx / 2
  const ext = 40 / Math.sin(rad(f.phi))
  const d = { x: Math.cos(rad(f.phi)), y: -Math.sin(rad(f.phi)) }
  const mids = [(f.phi + 180) / 2, f.phi / 2, 180 + f.phi / 2, (540 + f.phi) / 2]
  const lab = (cx: number, cy: number, base: number) => mids.map((m, i) => {
    const t = f.labels[base + i]
    if (!t) return null
    const r = t.length > 2 ? 30 : 22
    return <T key={base + i} x={at(cx, cy, r, m).x} y={at(cx, cy, r * 0.8, m).y} size={13} cls={t === '?' ? 'tx b hlt' : 'tx b'}>{t}</T>
  })
  return (
    <svg class={cls} viewBox={`0 0 ${W} 190`} role="img" aria-label={`Two parallel lines cut by a transversal. Marked angles: ${Object.entries(f.labels).map(([k, v]) => `angle ${k}: ${v}`).join(', ')}`}>
      <path d={`M10 ${y1} H${W - 10} M10 ${y2} H${W - 10}`} class="ln thick" />
      <path d={`M${W - 40} ${y1 - 6} l8 6 l-8 6 M${W - 40} ${y2 - 6} l8 6 l-8 6`} class="ln" fill="none" />
      <path d={`M${f1(x1 + d.x * ext)} ${f1(y1 + d.y * ext)} L${f1(x2 - d.x * ext)} ${f1(y2 - d.y * ext)}`} class="ln thick" />
      {lab(x1, y1, 1)}
      {lab(x2, y2, 5)}
    </svg>
  )
}

function Dots({ f, cls }: { f: F<'dots'>; cls: string }) {
  const lo = Math.min(...f.data), hi = Math.max(...f.data)
  const span = Math.max(hi - lo, 4), W = 320, pad = 24
  const X = (v: number) => pad + ((v - lo) / span) * (W - 2 * pad)
  const count: Record<number, number> = {}
  const top = Math.max(...f.data.map(v => (count[v] = (count[v] ?? 0) + 1)))
  const H = 40 + top * 16
  const seen: Record<number, number> = {}
  const vals: number[] = []
  for (let v = lo; v <= lo + span; v++) vals.push(v)
  return (
    <svg class={cls} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Dot plot: ${vals.filter(v => count[v]).map(v => `${count[v]} at ${v}`).join(', ')}`}>
      <path d={`M${pad - 10} ${H - 28} H${W - pad + 10}`} class="ln" />
      {vals.map(v => <g key={v}><path d={`M${X(v)} ${H - 32} V${H - 24}`} class="ln" /><T x={X(v)} y={H - 12} size={12}>{num(v)}</T></g>)}
      {f.data.map((v, i) => { seen[v] = (seen[v] ?? 0) + 1; return <circle key={i} cx={X(v)} cy={H - 28 - seen[v] * 15} r={6} class="dot" /> })}
    </svg>
  )
}

function Plane({ f: given, cls }: { f: F<'plane'>; cls: string }) {
  // Grow the grid, evenly on both sides, so every marked point fits with a square to spare.
  const far = Math.max(given.hi, -given.lo, ...(given.pts ?? []).flatMap(q => [Math.abs(q.x) + 1, Math.abs(q.y) + 1]))
  const f = far > given.hi || -far < given.lo ? { ...given, lo: -Math.ceil(far), hi: Math.ceil(far) } : given
  const S = 300, span = f.hi - f.lo, u = S / span
  const X = (x: number) => (x - f.lo) * u, Y = (y: number) => (f.hi - y) * u
  const every = span > 14 ? 2 : 1
  const grid: number[] = []
  for (let v = f.lo; v <= f.hi; v++) grid.push(v)
  const id = 'c' + Math.random().toString(36).slice(2, 8)
  const parts: string[] = []
  if (f.lines?.length) parts.push(`${f.lines.length} line${f.lines.length > 1 ? 's' : ''} through ${f.lines.map(l => `(${num(l.p[0])}, ${num(l.p[1])}) and (${num(l.q[0])}, ${num(l.q[1])})`).join('; ')}`)
  if (f.para) parts.push(`a parabola opening ${f.para.a > 0 ? 'up' : 'down'} with vertex (${num(f.para.h)}, ${num(f.para.k)})`)
  if (f.circ) parts.push(`a circle with centre (${num(f.circ.h)}, ${num(f.circ.k)}) and radius ${f.circ.r}`)
  if (f.pts?.length) parts.push('points ' + f.pts.map(p => `${p.l ?? ''}(${num(p.x)}, ${num(p.y)})`).join(', '))
  let para = ''
  if (f.para) {
    const { a, h, k } = f.para
    for (let i = 0; i <= 120; i++) { const x = f.lo + (span * i) / 120, y = a * (x - h) ** 2 + k; if (y > f.hi + 4 || y < f.lo - 4) continue; para += (para ? ' L' : 'M') + f1(X(x)) + ' ' + f1(Y(y)) }
  }
  return (
    <svg class={cls + ' plane'} viewBox={`-14 -14 ${S + 28} ${S + 28}`} role="img" aria-label={`Coordinate plane with ${parts.join('; ') || 'axes'}`}>
      <defs><clipPath id={id}><rect x={0} y={0} width={S} height={S} /></clipPath></defs>
      {grid.map(v => <path key={'g' + v} d={`M${X(v)} 0 V${S} M0 ${Y(v)} H${S}`} class="grid" />)}
      {f.lo < 0 && f.hi > 0 && <path d={`M${X(0)} 0 V${S} M0 ${Y(0)} H${S}`} class="ln" />}
      {grid.filter(v => v !== 0 && v % every === 0 && v !== f.lo && v !== f.hi).map(v => (
        <g key={'t' + v}>
          <T x={X(v)} y={Y(0) + 11} size={10} cls="tx soft">{num(v)}</T>
          <T x={X(0) - 4} y={Y(v)} size={10} a="end" cls="tx soft">{num(v)}</T>
        </g>
      ))}
      <T x={S + 6} y={Y(0) - 10} size={13} cls="tx b">x</T>
      <T x={X(0) + 12} y={-4} size={13} cls="tx b">y</T>
      <g clip-path={`url(#${id})`}>
        {f.lines?.map((l, i) => {
          const dx = l.q[0] - l.p[0], dy = l.q[1] - l.p[1], k = 4 * span / Math.hypot(dx, dy)
          return <path key={'l' + i} d={`M${X(l.p[0] - dx * k)} ${Y(l.p[1] - dy * k)} L${X(l.p[0] + dx * k)} ${Y(l.p[1] + dy * k)}`} class={i ? 'hl2 thick' : 'hl thick'} />
        })}
        {para && <path d={para} class="hl thick" fill="none" />}
        {f.circ && <circle cx={X(f.circ.h)} cy={Y(f.circ.k)} r={f.circ.r * u} class="hl thick" fill="none" />}
        {f.segs?.map((s, i) => <path key={'s' + i} d={`M${X(s[0])} ${Y(s[1])} L${X(s[2])} ${Y(s[3])}`} class="hl thick" />)}
        {f.legs && <path d={`M${X(f.legs[0])} ${Y(f.legs[1])} H${X(f.legs[2])} V${Y(f.legs[3])}`} class="ln dash" fill="none" />}
      </g>
      {f.pts?.map((p, i) => (
        <g key={'p' + i}>
          <circle cx={X(p.x)} cy={Y(p.y)} r={4.5} class="dot" />
          {p.l && <T x={X(p.x) + 8} y={Y(p.y) - 11} size={13} a="start" cls="tx b halo">{p.l}</T>}
        </g>
      ))}
    </svg>
  )
}

function Tri({ f, cls }: { f: F<'tri'>; cls: string }) {
  const d = Math.min(62, Math.max(28, f.deg))
  const base = 220, h = Math.min(150, base * Math.tan(rad(d)))
  const b = h === 150 ? 150 / Math.tan(rad(d)) : base
  const A = { x: 30, y: 170 }, C = { x: 30 + b, y: 170 }, B = { x: 30 + b, y: 170 - h }
  const v = f.verts ?? []
  return (
    <svg class={cls} viewBox="0 0 300 200" role="img" aria-label={`Right triangle. Angle ${f.ang} at the bottom left.${f.opp ? ` Side opposite it: ${f.opp}.` : ''}${f.adj ? ` Side next to it: ${f.adj}.` : ''}${f.hyp ? ` Hypotenuse: ${f.hyp}.` : ''}`}>
      <path d={`M${A.x} ${A.y} L${f1(C.x)} ${C.y} L${f1(B.x)} ${f1(B.y)} Z`} class="ln thick shape" />
      <path d={`M${f1(C.x - 14)} ${C.y} V${C.y - 14} H${f1(C.x)}`} class="ln" fill="none" />
      <path d={arc(A.x, A.y, 34, 0, d)} class="hl" fill="none" />
      <T x={A.x + 50} y={A.y - 13} cls="tx b hlt">{f.ang}</T>
      {f.adj && <T x={(A.x + C.x) / 2} y={A.y + 16} cls="tx b">{f.adj}</T>}
      {f.opp && <T x={C.x + 8} y={(C.y + B.y) / 2} a="start" cls="tx b">{f.opp}</T>}
      {f.hyp && <T x={(A.x + B.x) / 2 - 14} y={(A.y + B.y) / 2 - 12} a="end" cls="tx b">{f.hyp}</T>}
      {v[0] && <T x={A.x - 12} y={A.y + 4} cls="tx soft">{v[0]}</T>}
      {v[1] && <T x={B.x + 10} y={B.y - 8} cls="tx soft">{v[1]}</T>}
      {v[2] && <T x={C.x + 10} y={C.y + 8} cls="tx soft">{v[2]}</T>}
    </svg>
  )
}

function Circ({ f, cls }: { f: F<'circ'>; cls: string }) {
  const R = 80
  const P: Record<string, { x: number; y: number }> = {}
  for (const p of f.pts) P[p.l] = { x: R * Math.cos(rad(p.a)), y: -R * Math.sin(rad(p.a)) }
  P[f.center ?? 'O'] = { x: 0, y: 0 }
  if (f.ext) P[f.ext.l] = { x: f.ext.d * R * Math.cos(rad(f.ext.a)), y: -f.ext.d * R * Math.sin(rad(f.ext.a)) }
  if (f.cross) {
    const [a, b, c, d] = f.cross.map(k => P[k])
    const den = (a.x - b.x) * (c.y - d.y) - (a.y - b.y) * (c.x - d.x)
    const t = ((a.x - c.x) * (c.y - d.y) - (a.y - c.y) * (c.x - d.x)) / (den || 1)
    P.E = { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) }
  }
  const xs = Object.values(P).map(q => q.x), ys = Object.values(P).map(q => q.y)
  const x0 = Math.min(-R, ...xs) - 30, x1 = Math.max(R, ...xs) + 30, y0 = Math.min(-R, ...ys) - 26, y1 = Math.max(R, ...ys) + 26
  const out = (q: { x: number; y: number }, r: number) => { const l = Math.hypot(q.x, q.y) || 1; return { x: q.x + (q.x / l) * r, y: q.y + (q.y / l) * r } }
  const ptA = (l: string) => f.pts.find(p => p.l === l)!.a
  const names = (f.segs ?? []).map(s => s.join('')).join(', ')
  return (
    <svg class={cls} viewBox={`${f1(x0)} ${f1(y0)} ${f1(x1 - x0)} ${f1(y1 - y0)}`} role="img" aria-label={`Circle with centre ${f.center ?? 'O'}${f.pts.length ? ', points ' + f.pts.map(p => p.l).join(', ') + ' on it' : ''}${names ? ', segments ' + names : ''}. ${(f.arcs ?? []).map(a => `Arc ${a.from}${a.to}: ${a.l}.`).join(' ')} ${(f.marks ?? []).map(m => `Angle at ${m.at}: ${m.l}.`).join(' ')} ${(f.lens ?? []).map(m => `${m.from}${m.to} = ${m.l}.`).join(' ')}`}>
      <circle cx={0} cy={0} r={R} class="ln thick shape" />
      {(f.arcs ?? []).map((a, i) => {
        const s = ptA(a.from)
        let e = ptA(a.to)
        if (e < s) e += 360
        const m = at(0, 0, R + 18, (s + e) / 2)
        return <g key={'a' + i}><path d={arc(0, 0, R, s, e)} class="hl arcw" fill="none" /><T x={m.x} y={m.y} cls="tx b hlt" size={13}>{a.l}</T></g>
      })}
      {(f.segs ?? []).map((s, i) => P[s[0]] && P[s[1]] ? <path key={'s' + i} d={`M${f1(P[s[0]].x)} ${f1(P[s[0]].y)} L${f1(P[s[1]].x)} ${f1(P[s[1]].y)}`} class="ln" /> : null)}
      {(f.marks ?? []).map((m, i) => {
        const v = P[m.at], u = m.to.map(k => { const q = P[k]; const l = Math.hypot(q.x - v.x, q.y - v.y) || 1; return { x: (q.x - v.x) / l, y: (q.y - v.y) / l } })
        const bx = u[0].x + u[1].x, by = u[0].y + u[1].y, bl = Math.hypot(bx, by) || 1
        const r = m.right ? 16 : 26
        return (
          <g key={'m' + i}>
            {m.right
              ? <path d={`M${f1(v.x + u[0].x * 11)} ${f1(v.y + u[0].y * 11)} l${f1(u[1].x * 11)} ${f1(u[1].y * 11)} l${f1(-u[0].x * 11)} ${f1(-u[0].y * 11)}`} class="ln" fill="none" />
              : <T x={v.x + (bx / bl) * r} y={v.y + (by / bl) * r} size={12} cls={m.l === '?' ? 'tx b hlt' : 'tx b'}>{m.l}</T>}
          </g>
        )
      })}
      {(f.lens ?? []).map((m, i) => {
        const a = P[m.from], b = P[m.to], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2
        const nx = -(b.y - a.y), ny = b.x - a.x, l = Math.hypot(nx, ny) || 1
        return <T key={'n' + i} x={mx + (nx / l) * 11} y={my + (ny / l) * 11} size={12} cls={m.l === '?' ? 'tx b hlt halo' : 'tx b halo'}>{m.l}</T>
      })}
      {Object.entries(P).map(([l, q]) => {
        const isCenter = l === (f.center ?? 'O')
        const o = isCenter ? { x: q.x - 10, y: q.y + 12 } : l === 'E' ? { x: q.x + 10, y: q.y - 10 } : out(q, 13)
        if (isCenter && !(f.segs ?? []).some(s => s.includes(l)) && !f.center) return <circle key={l} cx={0} cy={0} r={2.5} class="dot" />
        return <g key={l}><circle cx={f1(q.x)} cy={f1(q.y)} r={3} class="dot" /><T x={o.x} y={o.y} size={13} cls="tx soft">{l}</T></g>
      })}
    </svg>
  )
}

function Spin({ f, cls }: { f: F<'spin'>; cls: string }) {
  const k = f.labels.length, R = 70
  return (
    <svg class={cls} viewBox="-90 -90 180 180" role="img" aria-label={`Spinner with ${k} equal parts: ${f.labels.join(', ')}`}>
      {f.labels.map((l, i) => {
        const a = 90 - (360 / k) * i, b = a - 360 / k
        const p = at(0, 0, R, a), q = at(0, 0, R, b), m = at(0, 0, R * 0.64, (a + b) / 2)
        return (
          <g key={i}>
            <path d={`M0 0 L${f1(p.x)} ${f1(p.y)} A${R} ${R} 0 0 1 ${f1(q.x)} ${f1(q.y)} Z`} class={'sec s' + (i % 3)} />
            <T x={m.x} y={m.y} size={k > 8 ? 12 : 15} cls="tx b dark">{l}</T>
          </g>
        )
      })}
      <path d="M0 0 L-6 -4 L0 -48 L6 -4 Z" class="needle" />
      <circle cx={0} cy={0} r={5} class="needle" />
    </svg>
  )
}

function Rect({ f, cls }: { f: F<'rect'>; cls: string }) {
  const r = Math.min(2.4, Math.max(1.2, f.ratio ?? 1.8))
  const w = 200, h = w / r
  return (
    <svg class={cls} viewBox={`0 0 ${w + 120} ${h + 56}`} role="img" aria-label={`Rectangle, length ${f.w}, width ${f.h}`}>
      <rect x={20} y={14} width={w} height={h} class="ln thick shape" />
      <T x={20 + w / 2} y={14 + h + 18} cls="tx b">{f.w}</T>
      <T x={20 + w + 10} y={14 + h / 2} a="start" cls="tx b">{f.h}</T>
    </svg>
  )
}

/** x² + (p + q)x + pq as a rectangle (x + p) by (x + q): one big square, two strips, and small squares. */
function Area({ f, cls }: { f: F<'area'>; cls: string }) {
  const X = 120, s = 16, W = X + f.q * s, H = X + f.p * s
  return (
    <svg class={cls} viewBox={`-30 -30 ${W + 50} ${H + 50}`} role="img" aria-label={`Area model: a rectangle x plus ${f.q} wide and x plus ${f.p} tall, made of x squared, ${f.p + f.q} x-strips and ${f.p * f.q} unit squares`}>
      <rect x={0} y={0} width={X} height={X} class="tile big" />
      <T x={X / 2} y={X / 2} size={18} cls="tx b dark">x²</T>
      {Array.from({ length: f.q }, (_, i) => <rect key={'q' + i} x={X + i * s} y={0} width={s} height={X} class="tile mid" />)}
      {Array.from({ length: f.p }, (_, i) => <rect key={'p' + i} x={0} y={X + i * s} width={X} height={s} class="tile mid" />)}
      {Array.from({ length: f.p * f.q }, (_, i) => <rect key={'u' + i} x={X + (i % f.q) * s} y={X + Math.floor(i / f.q) * s} width={s} height={s} class="tile one" />)}
      <T x={X / 2} y={-14} cls="tx b">x</T><T x={X + (f.q * s) / 2} y={-14} cls="tx b">{f.q}</T>
      <T x={-14} y={X / 2} cls="tx b">x</T><T x={-14} y={X + (f.p * s) / 2} cls="tx b">{f.p}</T>
    </svg>
  )
}

/** Synthetic division, the way it is written on the board. */
function Synth({ f }: { f: F<'synth'> }) {
  const w = f.top.length
  return (
    <table class="m710-synth" aria-label={`Synthetic division by ${num(f.a)}`}>
      <tbody>
        <tr><th class="by">{num(f.a)}</th>{f.top.map((v, i) => <td key={i}>{num(v)}</td>)}</tr>
        <tr><th />{Array.from({ length: w }, (_, i) => <td key={i}>{i === 0 ? '' : f.mid[i - 1] === undefined ? '' : num(f.mid[i - 1])}</td>)}</tr>
        <tr class="sum"><th />{f.bot.map((v, i) => <td key={i} class={i === w - 1 ? 'rem' : ''}>{num(v)}</td>)}</tr>
      </tbody>
    </table>
  )
}

function Bag({ f, cls }: { f: F<'bag'>; cls: string }) {
  const all = f.groups.flatMap(g => Array.from({ length: g.n }, () => g))
  const per = Math.min(10, Math.max(5, Math.ceil(Math.sqrt(all.length * 2))))
  const rows = Math.ceil(all.length / per)
  return (
    <svg class={cls} viewBox={`0 0 ${per * 28 + 30} ${rows * 28 + 30}`} role="img" aria-label={'Marbles: ' + f.groups.map(g => `${g.n} ${g.l}`).join(', ')}>
      <rect x={4} y={4} width={per * 28 + 22} height={rows * 28 + 22} rx={18} class="ln shape" />
      {all.map((g, i) => (
        <g key={i}>
          <circle cx={28 + (i % per) * 28} cy={28 + Math.floor(i / per) * 28} r={11} class={'mb ' + g.c} />
          <T x={28 + (i % per) * 28} y={28 + Math.floor(i / per) * 28} size={11} cls="tx b dark">{g.l[0].toUpperCase()}</T>
        </g>
      ))}
    </svg>
  )
}
