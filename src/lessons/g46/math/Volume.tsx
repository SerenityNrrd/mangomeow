// Volume of cubes and rectangular prisms (Grade 5): counting unit cubes in a drawn box (layers), length × width × height,
// a cube's side × side × side, a missing edge, and word problems (balikbayan box, fish tank, water tank, liters).
// The box is drawn from its numbers: practice shows the unit cubes, the test the plain labeled box.
import { choices, engine46, fmt, near, pick, rand, range, T, names2, type D46, type Draw } from './kit'
import type { Item } from '../../parts'

type Kind = 'count' | 'prism' | 'cube' | 'missing' | 'word'
interface Story { op: 'vol' | 'height' | 'liters' | 'cubes'; en: string; unit: 'cm' | 'm'; l: [number, number]; w: [number, number]; h: [number, number]; step?: number }
export interface VolumeContent { kinds: Kind[]; cue: Record<string, string>; names: string[]; stories: Story[] }

interface Box { l: number; w: number; h: number; u?: string; hide?: 'l' | 'w' | 'h'; cubes?: boolean }

function make(skill: string, c: VolumeContent, force?: string): Item {
  const kind = (force ?? pick(c.kinds)) as Kind
  const fil = c.cue[kind]
  const u = pick(['cm', 'cm', 'm'])
  if (kind === 'count') {
    const l = rand(2, 6), w = rand(2, 4), h = rand(2, 5)
    const V = l * w * h
    const seen = l * h + l * w + w * h - l - w - h + 1
    const wrong = [seen, l * h, l * w * (h - 1), l + w + h, V + l * w, ...near(V, 2)].filter(v => v !== V && v > 0)
    const d: D46 = { kind, q: 'The box is filled with 1-cm cubes. How many cubes are in it?', fil, fig: { l, w, h, cubes: true } satisfies Box, figTest: true, unit: 'cubes', hint: `Count one layer first: ${l} cubes along the front, ${w} rows back. Then count the layers.`, steps: [`One layer has ${l} × ${w} = ${l * w} cubes.`, `There are ${h} layers: ${l * w} × ${h} = ${V} cubes.`, `So the volume is ${V} cm³.`], v: { l, w, h } }
    return { skill, key: `c${l}${w}${h}`, answer: V, options: choices(V, wrong), data: d }
  }
  if (kind === 'prism' || kind === 'cube') {
    const cube = kind === 'cube'
    const l = rand(2, cube ? 12 : 15), w = cube ? l : rand(2, 10), h = cube ? l : rand(2, 12)
    const V = l * w * h
    const wrong = cube ? [3 * l, l * l, 6 * l * l, l * l * 2, ...near(V, l)] : [l + w + h, l * w, 2 * (l * w + w * h + l * h), V + l * w, V - l * w, ...near(V, 10)]
    const d: D46 = {
      kind, q: `What is the volume of the ${cube ? 'cube' : 'rectangular prism'}, in cubic ${u === 'cm' ? 'centimeters' : 'meters'} (${u}³)?`, fil,
      fig: { l, w, h, u, cubes: l <= 6 && w <= 6 && h <= 6 } satisfies Box, figTest: true, unit: `${u}³`,
      hint: cube ? `Volume of a cube = side × side × side = ${l} × ${l} × ${l}.` : `Volume = length × width × height. Find the bottom layer (${l} × ${w}), then multiply by the height.`,
      steps: cube ? [`V = ${l} × ${l} × ${l} = ${l}³`, `${l} × ${l} = ${l * l}, and ${l * l} × ${l} = ${fmt(V)} ${u}³`] : [`V = l × w × h`, `${l} × ${w} = ${l * w} (one layer)`, `${l * w} × ${h} = ${fmt(V)} ${u}³`],
      txt: cube ? `Volume of a cube with edges of ${l} ${u} = ? ${u}³` : `Volume of a box ${l} ${u} long, ${w} ${u} wide and ${h} ${u} high = ? ${u}³`,
      v: { l, w, h },
    }
    return { skill, key: `${kind}${l}-${w}-${h}`, answer: V, options: choices(V, wrong, v => v > 0), data: d }
  }
  if (kind === 'missing') {
    const l = rand(2, 12), w = rand(2, 10), h = rand(2, 12)
    const V = l * w * h
    const wrong = [V - l * w, V / l, h + 1, h - 1, l * w, ...near(h)].filter(v => v > 0 && v !== h && Number.isInteger(v))
    const d: D46 = { kind, q: `A box has a volume of ${fmt(V)} ${u}³. It is ${l} ${u} long and ${w} ${u} wide. How high is it?`, fil, fig: { l, w, h, u, hide: 'h' } satisfies Box, unit: u, hint: `The bottom layer is ${l} × ${w} = ${l * w}. How many layers make ${fmt(V)}?`, steps: [`${l} × ${w} × ? = ${fmt(V)}`, `${l * w} × ? = ${fmt(V)}`, `? = ${fmt(V)} ÷ ${l * w} = ${h} ${u}`], v: { l, w, h } }
    return { skill, key: `m${l}-${w}-${h}`, answer: h, options: choices(h, wrong), data: d }
  }
  const si = rand(0, c.stories.length - 1)
  const s = c.stories[si]
  const st = s.step ?? 1
  const r = (a: [number, number]) => st * rand(Math.ceil(a[0] / st), Math.floor(a[1] / st))
  const l = r(s.l), w = r(s.w), h = r(s.h)
  const V = l * w * h
  const [name] = names2(c.names)
  let ans: number, wrong: number[], steps: string[], hint: string, unit: string, hide: Box['hide']
  if (s.op === 'height') {
    ans = h; wrong = [V - l * w, h + st, h - st, l * w, ...near(h, st)].filter(v => v > 0 && v !== h); unit = s.unit; hide = 'h'
    steps = [`${l} × ${w} = ${fmt(l * w)}`, `${fmt(V)} ÷ ${fmt(l * w)} = ${h} ${s.unit}`]; hint = 'Volume ÷ (length × width) = height.'
  } else if (s.op === 'liters') {
    ans = V / 1000; wrong = [V, V / 100, V / 10, ans * 2, ...near(ans, 5)].filter(v => v > 0 && v !== ans && Number.isInteger(v)); unit = 'L'
    steps = [`V = ${l} × ${w} × ${h} = ${fmt(V)} cm³`, `1,000 cm³ = 1 liter, so ${fmt(V)} ÷ 1,000 = ${fmt(ans)} L`]; hint = 'Find the volume in cm³ first. Every 1,000 cm³ is 1 liter.'
    if (!Number.isInteger(ans)) return make(skill, c, force)
  } else {
    ans = V; wrong = [l + w + h, l * w, 2 * (l * w + w * h + l * h), V + l * w, ...near(V, 10)].filter(v => v > 0 && v !== V); unit = s.op === 'cubes' ? 'cubes' : `${s.unit}³`
    steps = [`V = ${l} × ${w} × ${h}`, `${l} × ${w} = ${fmt(l * w)}`, `${fmt(l * w)} × ${h} = ${fmt(V)}${s.op === 'cubes' ? ' cubes' : ` ${s.unit}³`}`]; hint = 'Volume = length × width × height.'
  }
  const d: D46 = { kind, q: T(s.en, { name, l, w, h, v: V }), fil: c.cue[s.op] ?? fil, fig: { l, w, h, u: s.unit, hide } satisfies Box, hint, steps, unit, v: { si } }
  return { skill, key: `w${si}-${l}-${w}-${h}`, answer: ans, options: choices(ans, wrong), data: d }
}

/** A box drawn at an angle: front, top and right faces. With `cubes`, each face is cut into unit squares. */
function Prism({ b }: { b: Box }) {
  const { l, w, h } = b
  const big = Math.max(l, h + w * 0.4)
  const s = Math.min(26, 200 / big, 120 / (h + w * 0.35))
  const dx = s * 0.55, dy = s * 0.38
  const ox = 40, oy = h * s + w * dy + 12
  const P = (x: number, z: number, y: number) => `${ox + x * s + y * dx},${oy - z * s - y * dy}`
  const face = (pts: string[], fill: string) => <polygon points={pts.join(' ')} fill={fill} stroke="#6b3f12" stroke-width="2" stroke-linejoin="round" />
  const ln = (a: string, c: string, k: string) => <path key={k} d={`M${a} L${c}`} stroke="#6b3f12" stroke-width=".9" />
  const lab = (x: number, y: number, t: string, a: 'middle' | 'end' | 'start' = 'middle') => <text x={x} y={y} text-anchor={a} font-size="13" font-weight="700" fill="currentColor">{t}</text>
  const L = (k: 'l' | 'w' | 'h', v: number) => (b.hide === k ? '?' : b.u ? `${fmt(v)} ${b.u}` : '')
  const W = ox + l * s + w * dx + 70, H = oy + 26
  return (
    <svg class="m46-fig" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A box ${l} long, ${w} wide and ${h} high${b.cubes ? ', made of unit cubes' : ''}`}>
      {face([P(0, 0, 0), P(l, 0, 0), P(l, h, 0), P(0, h, 0)], '#ffc233')}
      {face([P(0, h, 0), P(l, h, 0), P(l, h, w), P(0, h, w)], '#ffe08a')}
      {face([P(l, 0, 0), P(l, 0, w), P(l, h, w), P(l, h, 0)], '#e8a64a')}
      {b.cubes && <g>
        {range(l - 1).map(i => ln(P(i + 1, 0, 0), P(i + 1, h, 0), 'fv' + i))}
        {range(h - 1).map(i => ln(P(0, i + 1, 0), P(l, i + 1, 0), 'fh' + i))}
        {range(l - 1).map(i => ln(P(i + 1, h, 0), P(i + 1, h, w), 'tv' + i))}
        {range(w - 1).map(i => ln(P(0, h, i + 1), P(l, h, i + 1), 'th' + i))}
        {range(w - 1).map(i => ln(P(l, 0, i + 1), P(l, h, i + 1), 'rv' + i))}
        {range(h - 1).map(i => ln(P(l, i + 1, 0), P(l, i + 1, w), 'rh' + i))}
      </g>}
      {b.u && <>
        {lab(ox + (l * s) / 2, oy + 18, L('l', l))}
        {lab(ox - 6, oy - (h * s) / 2 + 5, L('h', h), 'end')}
        {lab(ox + l * s + (w * dx) / 2 + 8, oy - (w * dy) / 2 + 12, L('w', w), 'start')}
      </>}
    </svg>
  )
}

const Draw: Draw = ({ fig, practice }) => <Prism b={{ ...fig, cubes: fig.cubes || (practice && fig.l <= 8 && fig.w <= 8 && fig.h <= 8) }} />

export const volumeEngine = engine46({
  make,
  Draw,
  teach: () => ['count', 'prism', pick(['cube', 'missing'])],
  intro: () => ({
    title: 'How much space inside',
    lines: [
      'Fill a small box with dice or sugar cubes. Count the bottom layer, then count how many layers fit.',
      'Here the bottom layer is 4 × 3 = 12 cubes, and there are 2 layers: 12 × 2 = 24 cubes.',
      'If each cube is 1 cm on every side, the volume is 24 cubic centimeters (24 cm³).',
      'So: volume = length × width × height. For a cube, all three are the same: side × side × side.',
    ],
    fig: { l: 4, w: 3, h: 2, u: 'cm', cubes: true },
  }),
  how: 'Find the volume. Write the unit. Isulat ang yunit.',
})
