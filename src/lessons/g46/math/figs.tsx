// Figures shared by several Grade 4 to 6 engines: bar models made of equal units, and the area model.
import { BarModel } from '../../g23/math/Bar'
import { fmt, range } from './kit'

type Cls = 'p1' | 'p2' | 'gone' | 'gap'
interface Seg { v: number; lab: string; cls: Cls }
export interface URow { who?: string; n: number; lab?: string; cls?: Cls; /** Labels for single units (by index), e.g. '?' on one unit. */ at?: Record<number, string>; total?: string; /** Extra units in a second colour after the first n. */ more?: number; moreLab?: string }

/** A row of `n` equal units. Long rows show the first units, "…", and the last one, so they still fit a phone. */
function segs(r: URow): Seg[] {
  const one = (i: number, cls: Cls): Seg => ({ v: 1, lab: r.at?.[i] ?? (i === 0 ? r.lab ?? '' : ''), cls })
  const row = (n: number, cls: Cls, from: number): Seg[] => n <= 12 ? range(n).map(i => one(from + i, cls)) : [one(from, cls), one(from + 1, cls), one(from + 2, cls), { v: 3, lab: `… ${fmt(n)} in all`, cls: 'gap' }, one(from + n - 1, cls)]
  const out = row(r.n, r.cls ?? 'p1', 0)
  if (r.more) out.push(...(r.more <= 12 ? range(r.more).map(i => ({ v: 1, lab: i === 0 ? r.moreLab ?? '' : '', cls: 'p2' as Cls })) : [{ v: r.more, lab: r.moreLab ?? '', cls: 'p2' as Cls }]))
  return out
}

/** Singapore bar model in equal units: one bar or several to compare, with the whole above. */
export function Units({ rows, whole }: { rows: URow[]; whole?: string }) {
  return <BarModel whole={whole} rows={rows.map(r => ({ who: r.who, segs: segs(r), total: r.total }))} />
}

/** Area model for a × b: each number split into tens and ones, one box per part. `show` writes each part's product. */
export function AreaModel({ a, b, show }: { a: number; b: number; show?: boolean }) {
  const split = (n: number) => (n >= 10 && n % 10 ? [n - (n % 10), n % 10] : [n])
  const A = split(a), B = split(b)
  const W = 300, H = B.length > 1 ? 150 : 84, left = 34, top = 22
  const w = (x: number) => Math.max(70, ((W - left) * x) / a)
  const ws = A.map(w), tw = ws.reduce((s, x) => s + x, 0)
  const sx = (W - left) / tw
  const hs = B.map(x => Math.max(40, ((H - top) * x) / b))
  const th = hs.reduce((s, x) => s + x, 0), sy = (H - top) / th
  let x0 = left
  const cols = A.map((v, i) => { const c = { v, x: x0, w: ws[i] * sx }; x0 += c.w; return c })
  let y0 = top
  const rows = B.map((v, i) => { const r = { v, y: y0, h: hs[i] * sy }; y0 += r.h; return r })
  const fills = ['#ffc233', '#6dc08b', '#f08a6c', '#e8a64a']
  return (
    <svg class="m46-fig" viewBox={`0 0 ${W + 4} ${H + 4}`} role="img" aria-label={`Area model for ${a} times ${b}: ${A.join(' and ')} by ${B.join(' and ')}`}>
      {cols.map((c, i) => <text key={'c' + i} x={c.x + c.w / 2} y={top - 6} text-anchor="middle" font-size="14" font-weight="700" fill="currentColor">{fmt(c.v)}</text>)}
      {rows.map((r, j) => <text key={'r' + j} x={left - 6} y={r.y + r.h / 2 + 5} text-anchor="end" font-size="14" font-weight="700" fill="currentColor">{fmt(r.v)}</text>)}
      {rows.map((r, j) => cols.map((c, i) => (
        <g key={i + '-' + j}>
          <rect x={c.x} y={r.y} width={c.w} height={r.h} fill={fills[(i + 2 * j) % 4]} stroke="#6b3f12" stroke-width="2" />
          <text x={c.x + c.w / 2} y={r.y + r.h / 2 + 5} text-anchor="middle" font-size="13" font-weight="600" fill="#2b2118">{show ? fmt(c.v * r.v) : `${fmt(c.v)} × ${fmt(r.v)}`}</text>
        </g>
      )))}
    </svg>
  )
}

const SHADE = ['#ffc233', '#6dc08b', '#f08a6c']
/** Fraction strips, one row each: whole ones as small full blocks, then a strip cut into `d` parts with `n` shaded.
 *  `n` may be more than `d` (a mixed number). `cross` crosses out the last shaded parts (taking away). */
export function Strips({ rows, w = 200 }: { rows: { label: string; n: number; d: number; c?: number; cross?: number }[]; w?: number }) {
  const left = 64, rowH = 40, block = 26
  const W = left + Math.max(...rows.map(r => Math.floor(r.n / r.d) * (block + 6))) + w + 6
  return (
    <svg class="m46-fig" viewBox={`0 0 ${W} ${rows.length * rowH + 4}`} role="img" aria-label={rows.map(r => `${r.label}: ${r.n} of ${r.d} parts`).join('; ')}>
      {rows.map((r, i) => {
        const y = i * rowH + 6, h = rowH - 12
        const wholes = Math.floor(r.n / r.d), part = r.n - wholes * r.d
        const fill = SHADE[r.c ?? i % 3]
        const x0 = left + wholes * (block + 6)
        const pw = w / r.d
        return (
          <g key={i}>
            <text x={left - 8} y={y + h / 2 + 5} text-anchor="end" font-size="14" font-weight="700" fill="currentColor">{r.label}</text>
            {range(wholes).map(k => (
              <g key={'w' + k}>
                <rect x={left + k * (block + 6)} y={y} width={block} height={h} fill={fill} stroke="#6b3f12" stroke-width="2" rx="3" />
                <text x={left + k * (block + 6) + block / 2} y={y + h / 2 + 5} text-anchor="middle" font-size="13" font-weight="700" fill="#2b2118">1</text>
              </g>
            ))}
            {(part > 0 || wholes === 0) && range(r.d).map(k => (
              <rect key={k} x={x0 + k * pw} y={y} width={pw} height={h} fill={k < part ? fill : '#fff6e0'} stroke="#6b3f12" stroke-width="1.5" />
            ))}
            {r.cross ? range(r.cross).map(k => {
              const x = x0 + (part - 1 - k) * pw
              return <path key={'x' + k} d={`M${x + 3} ${y + 3} L${x + pw - 3} ${y + h - 3} M${x + pw - 3} ${y + 3} L${x + 3} ${y + h - 3}`} stroke="#6b3f12" stroke-width="2" />
            }) : null}
          </g>
        )
      })}
    </svg>
  )
}
