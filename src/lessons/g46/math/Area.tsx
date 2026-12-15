// Area and perimeter (Grade 4): rectangles and squares, a missing side, L-shaped (composite) figures split into
// two rectangles, and word problems (garden plots, fences, floor tiles, frames). Practice draws the unit squares;
// the test shows the plain labeled figure.
import { choices, engine46, fmt, near, peso, pick, rand, T, names2, type D46, type Draw } from './kit'
import type { Item } from '../../parts'

type Kind = 'rectA' | 'rectP' | 'square' | 'missing' | 'compA' | 'compP' | 'word'
interface Story { op: 'area' | 'perim' | 'sideA' | 'sideP' | 'cost'; en: string; unit: 'cm' | 'm'; l: [number, number]; w: [number, number]; price?: [number, number] }
export interface AreaContent { kinds: Kind[]; cue: Record<string, string>; names: string[]; stories: Story[] }

const sq = (u: string) => `square ${u === 'cm' ? 'centimeters' : 'meters'} (${u}²)`

interface Fig { t: 'rect' | 'L'; W: number; H: number; cw?: number; ch?: number; u: string; hide?: string[]; q?: string }

function make(skill: string, c: AreaContent, force?: string): Item {
  const kind = (force ?? pick(c.kinds)) as Kind
  const fil = c.cue[kind]
  const u = Math.random() < 0.6 ? 'cm' : 'm'
  if (kind === 'rectA' || kind === 'rectP' || kind === 'square') {
    const isSq = kind === 'square'
    const l = rand(isSq ? 3 : 4, isSq ? 15 : 16)
    let w = isSq ? l : rand(2, 12)
    while (w === l && !isSq) w = rand(2, 12)
    const area = kind === 'rectA' || (isSq && Math.random() < 0.5)
    const ans = area ? l * w : 2 * (l + w)
    const wrong = area ? [2 * (l + w), l + w, l * w + l, l * w - w, ...near(ans, 2)] : [l * w, l + w, 2 * l + w, l + 2 * w, ...near(ans, 2)]
    const what = isSq ? 'square' : 'rectangle'
    const d: D46 = {
      kind, q: area ? `What is the area of the ${what}, in ${sq(u)}?` : `What is the perimeter of the ${what}, in ${u === 'cm' ? 'centimeters' : 'meters'}?`, fil: c.cue[area ? 'area' : 'perim'] ?? fil,
      fig: { t: 'rect', W: l, H: w, u, hide: isSq ? ['H'] : [] } satisfies Fig, figTest: true, unit: area ? `${u}²` : u,
      hint: area ? `Area counts the squares inside: length × width = ${l} × ${w}.` : `Perimeter is the distance all the way around: add all four sides.`,
      steps: area ? [`Area = length × width`, `= ${l} × ${w} = ${fmt(l * w)} ${u}²`] : [`Perimeter = ${l} + ${w} + ${l} + ${w}`, `= 2 × (${l} + ${w}) = ${ans} ${u}`],
      txt: area ? `Area of a ${what} ${l} ${u} by ${w} ${u} = ? ${u}²` : `Perimeter of a ${what} ${l} ${u} by ${w} ${u} = ? ${u}`,
      v: { l, w, area },
    }
    return { skill, key: `${kind}${l}x${w}${area}`, answer: ans, options: choices(ans, wrong, v => v > 0), data: d }
  }
  if (kind === 'missing') {
    const l = rand(5, 15), w = rand(2, l - 1)
    const byArea = Math.random() < 0.5
    const given = byArea ? l * w : 2 * (l + w)
    const ans = w
    const wrong = byArea ? [given - l, given / 2 - l, l, w + 1, w - 1, ...near(w)] : [given / 2 - l + 1, given - 2 * l, given - l, l, w + 1, ...near(w)]
    const d: D46 = {
      kind, q: byArea ? `A rectangle has an area of ${given} ${u}². Its length is ${l} ${u}. What is its width?` : `A rectangle has a perimeter of ${given} ${u}. Its length is ${l} ${u}. What is its width?`, fil,
      fig: { t: 'rect', W: l, H: w, u, hide: ['H'], q: 'H' } satisfies Fig, unit: u,
      hint: byArea ? `Length × width = area, so the width is ${given} ÷ ${l}.` : `Length + width is half the perimeter: ${given} ÷ 2 = ${given / 2}. Then take away the length.`,
      steps: byArea ? [`${l} × ? = ${fmt(given)}`, `? = ${fmt(given)} ÷ ${l} = ${w} ${u}`] : [`Length + width = ${given} ÷ 2 = ${given / 2}`, `Width = ${given / 2} − ${l} = ${w} ${u}`],
      v: { l, w, byArea },
    }
    return { skill, key: `m${l}x${w}${byArea}`, answer: ans, options: choices(ans, wrong, v => v > 0 && Number.isInteger(v)), data: d }
  }
  if (kind === 'compA' || kind === 'compP') {
    const W = rand(6, 16), H = rand(5, 12), cw = rand(2, W - 3), ch = rand(2, H - 2)
    const area = W * H - cw * ch, per = 2 * (W + H)
    const isA = kind === 'compA'
    const ans = isA ? area : per
    const wrong = isA ? [W * H, per, W * H - cw - ch, (W - cw) * H + cw * ch, area + cw * ch - cw, ...near(area, 2)] : [area, W + H + (W - cw) + (H - ch), per - cw - ch, per + 2 * cw, ...near(per, 2)]
    const d: D46 = {
      kind, q: isA ? `What is the area of this figure, in ${sq(u)}?` : `What is the perimeter of this figure, in ${u === 'cm' ? 'centimeters' : 'meters'}?`, fil,
      fig: { t: 'L', W, H, cw, ch, u, hide: isA ? [] : ['cw', 'ch'] } satisfies Fig, figTest: true, unit: isA ? `${u}²` : u,
      hint: isA ? 'Cut the figure into two rectangles. Find the area of each, then add.' : 'Find the two sides with no label first: compare them with the sides across from them. Then add all six sides.',
      steps: isA
        ? [`Cut it into two rectangles: ${W - cw} × ${H} and ${cw} × ${H - ch}.`, `${W - cw} × ${H} = ${fmt((W - cw) * H)} and ${cw} × ${H - ch} = ${fmt(cw * (H - ch))}`, `${fmt((W - cw) * H)} + ${fmt(cw * (H - ch))} = ${fmt(area)} ${u}²`]
        : [`The missing sides: ${W} − ${W - cw} = ${cw} and ${H} − ${H - ch} = ${ch}.`, `${W} + ${H} + ${W - cw} + ${ch} + ${cw} + ${H - ch} = ${per} ${u}`],
      txt: `${isA ? 'Area' : 'Perimeter'} of the L-shaped figure:`,
      v: { W, H, cw, ch },
    }
    return { skill, key: `${kind}${W}-${H}-${cw}-${ch}`, answer: ans, options: choices(ans, wrong, v => v > 0), data: d }
  }
  const si = rand(0, c.stories.length - 1)
  const s = c.stories[si]
  const [name] = names2(c.names)
  const l = rand(s.l[0], s.l[1])
  let w = rand(s.w[0], Math.min(s.w[1], l))
  if (w === l && s.op !== 'area' && s.op !== 'perim') w = l - 1
  const price = s.price ? rand(s.price[0], s.price[1]) : 0
  const A = l * w, P = 2 * (l + w)
  const U = s.unit
  let ans: number, wrong: number[], steps: string[], hint: string, vals: Record<string, string | number>, fig: Fig, money = false, unit: string
  switch (s.op) {
    case 'area': ans = A; wrong = [P, l + w, A + l, ...near(A, 2)]; steps = [`Area = ${l} × ${w} = ${fmt(A)} ${U}²`]; hint = 'The space inside is the area: length × width.'; vals = { name, l, w }; fig = { t: 'rect', W: l, H: w, u: U }; unit = `${U}²`; break
    case 'perim': ans = P; wrong = [A, l + w, 2 * l + w, ...near(P, 2)]; steps = [`Perimeter = 2 × (${l} + ${w}) = ${P} ${U}`]; hint = 'All the way around the edge is the perimeter: add all four sides.'; vals = { name, l, w }; fig = { t: 'rect', W: l, H: w, u: U }; unit = U; break
    case 'sideA': ans = w; wrong = [A - l, l, w + 1, w - 1, ...near(w)]; steps = [`${l} × ? = ${fmt(A)}`, `? = ${fmt(A)} ÷ ${l} = ${w} ${U}`]; hint = `Area ÷ length = width.`; vals = { name, l, a: A }; fig = { t: 'rect', W: l, H: w, u: U, hide: ['H'], q: 'H' }; unit = U; break
    case 'sideP': ans = w; wrong = [P - 2 * l, P / 2, P - l, w + 1, ...near(w)]; steps = [`Length + width = ${P} ÷ 2 = ${P / 2}`, `Width = ${P / 2} − ${l} = ${w} ${U}`]; hint = 'Half the perimeter is one length and one width.'; vals = { name, l, p: P }; fig = { t: 'rect', W: l, H: w, u: U, hide: ['H'], q: 'H' }; unit = U; break
    default: ans = P * price; money = true; wrong = [A * price, (l + w) * price, P * price + price, P + price, ...near(ans, price)]; steps = [`Perimeter = 2 × (${l} + ${w}) = ${P} ${U}`, `Cost = ${P} × ${peso(price)} = ${peso(ans)}`]; hint = `First find the length of fence (the perimeter), then multiply by ${peso(price)}.`; vals = { name, l, w, p: peso(price) }; fig = { t: 'rect', W: l, H: w, u: U }; unit = ''
  }
  const d: D46 = { kind, q: T(s.en, vals), fil: c.cue[s.op] ?? fil, fig, hint, steps, money, unit: unit || undefined, v: { si } }
  return { skill, key: `w${si}-${l}-${w}-${price}`, answer: ans, options: choices(ans, wrong, v => v > 0 && Number.isInteger(v)), data: d }
}

/** A rectangle or an L-shape drawn to scale with its sides labeled. Practice adds the unit squares. */
function Shape({ f, grid }: { f: Fig; grid: boolean }) {
  const { W, H, u } = f
  const s = Math.min(240 / W, 150 / H), pad = 40
  const w = W * s, h = H * s
  const cw = (f.cw ?? 0) * s, ch = (f.ch ?? 0) * s
  const pts = f.t === 'L' ? `0,0 ${w - cw},0 ${w - cw},${ch} ${w},${ch} ${w},${h} 0,${h}` : `0,0 ${w},0 ${w},${h} 0,${h}`
  const lab = (k: string, v: number) => (f.q === k ? '?' : f.hide?.includes(k) ? '' : `${fmt(v)} ${u}`)
  const txt = (x: number, y: number, t: string, a: 'middle' | 'start' | 'end' = 'middle') => t && <text x={x} y={y} text-anchor={a} font-size="13" font-weight="700" fill="currentColor">{t}</text>
  const small = W <= 16 && H <= 12
  return (
    <svg class="m46-fig" viewBox={`${-pad - 10} ${-24} ${w + 2 * pad + 20} ${h + 48}`} role="img" aria-label={f.t === 'L' ? 'An L-shaped figure with its sides labeled' : `A rectangle ${W} ${u} by ${H} ${u}`}>
      <polygon points={pts} fill="#fff6e0" stroke="#6b3f12" stroke-width="2.5" />
      {grid && small && <g stroke="#d9b98a" stroke-width="1">
        {Array.from({ length: W - 1 }, (_, i) => <path key={'v' + i} d={`M${(i + 1) * s} ${f.t === 'L' && (i + 1) * s > w - cw ? ch : 0} V${h}`} />)}
        {Array.from({ length: H - 1 }, (_, i) => <path key={'h' + i} d={`M0 ${(i + 1) * s} H${f.t === 'L' && (i + 1) * s < ch ? w - cw : w}`} />)}
      </g>}
      {f.t === 'L' && grid && <path d={`M${w - cw} ${ch} V${h}`} stroke="#c06a2b" stroke-width="2" stroke-dasharray="5 4" />}
      <polygon points={pts} fill="none" stroke="#6b3f12" stroke-width="2.5" />
      {f.t === 'rect' ? <>
        {txt(w / 2, -8, lab('W', W))}
        {txt(-8, h / 2 + 5, lab('H', H), 'end')}
      </> : <>
        {txt(w / 2, h + 18, lab('W', W))}
        {txt(-8, h / 2 + 5, lab('H', H), 'end')}
        {txt((w - cw) / 2, -8, lab('top', W - (f.cw ?? 0)))}
        {txt(w + 8, ch + (h - ch) / 2 + 5, lab('right', H - (f.ch ?? 0)), 'start')}
        {txt(w - cw / 2, ch + 17, lab('cw', f.cw ?? 0))}
        {txt(w - cw + 6, ch / 2 + 5, lab('ch', f.ch ?? 0), 'start')}
      </>}
    </svg>
  )
}

const Draw: Draw = ({ fig, practice }) => <Shape f={fig} grid={practice} />

export const areaEngine = engine46({
  make,
  Draw,
  teach: (c: AreaContent) => ['rectA', 'rectP', 'compA'].filter(k => c.kinds.includes(k as Kind)),
  intro: () => ({
    title: 'Inside and around',
    lines: [
      'Cover a notebook with paper squares, each 1 cm on a side, and count them. That count is the area, in square centimeters (cm²).',
      'A rectangle 6 cm long and 4 cm wide holds 4 rows of 6 squares: 6 × 4 = 24 cm².',
      'Now run your finger around the edge: 6 + 4 + 6 + 4 = 20 cm. That is the perimeter, a length, in cm.',
      'An L-shaped figure can be cut into two rectangles. Add their areas.',
    ],
    fig: { t: 'rect', W: 6, H: 4, u: 'cm' },
  }),
  how: 'Find the area or perimeter. Write the unit. Isulat ang yunit.',
})
