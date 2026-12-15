// Multiplying and dividing fractions (Grade 5): a fraction of a whole number with a bar model (3/4 of 20),
// fraction × fraction with the area model, whole × fraction, how many halves or thirds fit in a whole number,
// sharing a fraction, fraction ÷ fraction, and word problems (rice, sugar, allowance, bibingka).
import { Strips, Units } from './figs'
import { choices, div, engine46, fmt, fracWrong, fs, gcd, mul, names2, near, peso, pick, rand, range, raw, T, type D46, type Draw, type F } from './kit'
import type { Item } from '../../parts'

type Kind = 'ofwhole' | 'mul' | 'mulwhole' | 'divwhole' | 'divfrac' | 'divff' | 'word'
interface Story { op: 'of' | 'mul' | 'mulwhole' | 'divwhole' | 'divfrac'; en: string; unit?: string; money?: boolean; /** Whole amounts to take a part of (pesos, kilos). */ wholes?: [number, number] }
export interface FracMulContent { kinds: Kind[]; cue: Record<string, string>; names: string[]; stories: Story[] }

const DEN = [2, 3, 4, 5, 6, 8, 10]
const top = (d: number) => { for (;;) { const n = rand(1, d - 1); if (gcd(n, d) === 1) return n } }
const fr = (d?: number): F => { const b = d ?? pick(DEN); return [top(b), b] }

interface Gen { ans: string | number; wrong: (string | number)[]; big: string; steps: string[]; hint: string; fig?: any; key: string; vals: Record<string, string | number> }

function ofWhole(range_?: [number, number]): Gen {
  for (;;) {
    const [a, b] = fr()
    const k = rand(2, 12)
    const w = b * k
    if (range_ && (w < range_[0] || w > range_[1])) {
      // Fit the story's amounts: pick a multiple of b inside the range.
      const lo = Math.ceil(range_[0] / b), hi = Math.floor(range_[1] / b)
      if (lo > hi) continue
      const k2 = rand(lo, hi), w2 = b * k2
      return ofGen(a, b, k2, w2)
    }
    return ofGen(a, b, k, w)
  }
}
function ofGen(a: number, b: number, k: number, w: number): Gen {
  const ans = a * k
  return {
    ans, wrong: [k, w - ans, ans + k, ans - k, w * a, ...near(ans)].filter(x => x > 0 && x !== ans), big: `${a}/${b} of ${fmt(w)} = ?`, key: `of${a}/${b}-${w}`,
    steps: [`Cut ${fmt(w)} into ${b} equal units: ${fmt(w)} ÷ ${b} = ${fmt(k)}.`, `${a} unit${a > 1 ? 's' : ''}: ${a} × ${fmt(k)} = ${fmt(ans)}.`],
    hint: `Divide by the denominator to find one unit, then multiply by the numerator.`,
    fig: { t: 'units', b, a, whole: w, k }, vals: { f: `${a}/${b}`, w },
  }
}

function make(skill: string, c: FracMulContent, force?: string): Item {
  const kind = (force ?? pick(c.kinds)) as Kind
  let G: Gen
  let q = '', money = false, unit: string | undefined, si = -1, fil = c.cue[kind]
  const op = kind === 'word' ? (si = rand(0, c.stories.length - 1), c.stories[si].op) : kind
  const story = si >= 0 ? c.stories[si] : undefined
  switch (op) {
    case 'ofwhole': case 'of': {
      G = ofWhole(story?.wholes)
      q = 'Find the fraction of the number.'
      money = !!story?.money
      break
    }
    case 'mul': {
      const f = fr(), g = fr()
      const ans = mul(f, g)
      G = {
        ans: fs(ans), wrong: fracWrong(ans, [[f[0] + g[0], f[1] + g[1]], [f[0] * g[0], f[1]], [f[0] * g[1], f[1] * g[0]], [f[0] * g[0], f[1] + g[1]], [f[0] * g[0] + 1, f[1] * g[1]]]),
        big: `${raw(f)} × ${raw(g)} = ?`, key: `m${raw(f)}${raw(g)}`,
        steps: [`Multiply the numerators: ${f[0]} × ${g[0]} = ${f[0] * g[0]}.`, `Multiply the denominators: ${f[1]} × ${g[1]} = ${f[1] * g[1]}.`, ...(gcd(f[0] * g[0], f[1] * g[1]) > 1 ? [`${f[0] * g[0]}/${f[1] * g[1]} = ${fs(ans)} in simplest form.`] : [])],
        hint: 'Multiply top × top and bottom × bottom. The answer is smaller than both fractions.',
        fig: { t: 'farea', f, g }, vals: { f: raw(f), g: raw(g) },
      }
      q = 'Multiply. Write the answer in simplest form.'
      break
    }
    case 'mulwhole': {
      const f = fr([3, 4, 5, 6, 8][rand(0, 4)]), n = rand(2, 9)
      const ans = mul([n, 1], f)
      G = {
        ans: fs(ans), wrong: fracWrong(ans, [[n * f[0], n * f[1]], [f[0], n * f[1]], [n + f[0], f[1]], [n * f[0] + 1, f[1]], [n * f[1], f[0]]]),
        big: `${n} × ${raw(f)} = ?`, key: `mw${n}${raw(f)}`,
        steps: [`${n} groups of ${raw(f)}: ${n} × ${f[0]} = ${n * f[0]}, so ${n * f[0]}/${f[1]}.`, ...(n * f[0] >= f[1] ? [`${n * f[0]}/${f[1]} = ${fs(ans)}.`] : [])],
        hint: 'Multiply the whole number by the numerator only. The denominator stays: the parts are still the same size.',
        fig: { t: 'strips', rows: range(Math.min(n, 4)).map(i => ({ label: i === 3 && n > 4 ? `… ${n}` : raw(f), n: f[0], d: f[1], c: 0 })) }, vals: { n, f: raw(f) },
      }
      q = 'Multiply. Write the answer as a mixed number in simplest form.'
      break
    }
    case 'divwhole': {
      const b = pick([2, 3, 4, 5, 6, 8]), a = Math.random() < 0.6 ? 1 : top(b)
      // Whole ÷ a/b comes out whole: the whole is a multiple of a.
      const w = a * rand(1, a === 1 ? 6 : 4)
      const ans = (w * b) / a
      G = {
        ans: String(ans), wrong: [...new Set([fs([w * a, b]), fs([w, b]), String(w * b), String(ans + b), fs([a * b, w])])].filter(x => x !== String(ans)),
        big: `${w} ÷ ${a}/${b} = ?`, key: `dw${w}/${a}/${b}`,
        steps: a === 1 ? [`Each whole has ${b} pieces of 1/${b}.`, `${w} wholes have ${w} × ${b} = ${ans} pieces.`] : [`Each whole has ${b} pieces of 1/${b}, so ${w} wholes have ${w * b}.`, `Groups of ${a} pieces: ${w * b} ÷ ${a} = ${ans}.`, `Short way: ${w} × ${b}/${a} = ${ans}.`],
        hint: `How many ${raw([a, b])}s fit in ${w}? Each whole holds ${b} pieces of 1/${b}.`,
        fig: { t: 'cut', w, b, a }, vals: { w, f: raw([a, b]) },
      }
      q = 'Divide.'
      break
    }
    case 'divfrac': {
      const f = fr(pick([2, 3, 4, 5])), n = rand(2, 5)
      const ans = div(f, [n, 1])
      G = {
        ans: fs(ans), wrong: fracWrong(ans, [[f[0] * n, f[1]], [f[0], f[1] + n], [f[1] * n, f[0]], [f[0] + 1, f[1] * n]]),
        big: `${raw(f)} ÷ ${n} = ?`, key: `df${raw(f)}/${n}`,
        steps: [`Share ${raw(f)} into ${n} equal parts: cut each 1/${f[1]} piece into ${n}.`, `${raw(f)} ÷ ${n} = ${raw(f)} × 1/${n} = ${f[0]}/${f[1] * n}${gcd(f[0], f[1] * n) > 1 ? ` = ${fs(ans)}` : ''}.`],
        hint: `Dividing by ${n} is the same as taking 1/${n} of it: multiply by 1/${n}.`,
        fig: { t: 'strips', rows: [{ label: raw(f), n: f[0], d: f[1] }], solved: [{ label: raw(f), n: f[0], d: f[1] }, { label: '= ' + fs(ans), n: f[0], d: f[1] * n, c: 1 }] }, vals: { f: raw(f), n },
      }
      q = 'Divide. Write the answer in simplest form.'
      break
    }
    default: {
      const f = fr(pick([2, 3, 4, 5, 6, 8])), g = fr(pick([2, 3, 4, 6, 8]))
      const ans = div(f, g)
      G = {
        ans: fs(ans), wrong: fracWrong(ans, [mul(f, g), [g[0] * f[1], g[1] * f[0]], [f[0] * g[0], f[1] + g[1]], [Math.max(1, Math.abs(f[0] - g[0])), Math.max(1, Math.abs(f[1] - g[1]))]]),
        big: `${raw(f)} ÷ ${raw(g)} = ?`, key: `dd${raw(f)}${raw(g)}`,
        steps: [`Keep ${raw(f)}, change ÷ to ×, and flip ${raw(g)} to ${g[1]}/${g[0]}.`, `${raw(f)} × ${g[1]}/${g[0]} = ${f[0] * g[1]}/${f[1] * g[0]}${fs(ans) !== `${f[0] * g[1]}/${f[1] * g[0]}` ? ` = ${fs(ans)}` : ''}.`],
        hint: 'Keep the first fraction, change ÷ to ×, and flip the second fraction.',
        vals: { f: raw(f), g: raw(g) },
      }
      q = 'Divide. Write the answer in simplest form.'
    }
  }
  if (story) {
    const [name, name2] = names2(c.names)
    const m = (x: string | number) => (story.money && typeof x === 'number' ? peso(x) : typeof x === 'number' ? fmt(x) : x)
    q = T(story.en, { name, name2, ...Object.fromEntries(Object.entries(G.vals).map(([k, v]) => [k, m(v)])) })
    fil = c.cue[story.op] ?? fil
    unit = story.unit
  }
  const d: D46 = { kind, q, fil, big: story ? undefined : G.big, fig: G.fig, hint: G.hint, steps: G.steps, money, unit, v: { si } }
  const options = typeof G.ans === 'number' ? choices(G.ans, G.wrong as number[]) : choices(G.ans, G.wrong as string[])
  return { skill, key: (story ? `w${si}` : kind) + G.key, answer: G.ans, options, data: d }
}

/** w wholes, each cut into b pieces; once solved, groups of a pieces are outlined. */
function Cut({ w, b, a, solved }: { w: number; b: number; a: number; solved?: boolean }) {
  const W = 260, pw = W / b, h = 26
  const shown = Math.min(w, 6)
  return (
    <svg class="m46-fig" viewBox={`0 0 ${W + 40} ${shown * (h + 8) + 4}`} role="img" aria-label={`${w} wholes, each cut into ${b} equal pieces`}>
      {range(shown).map(i => (
        <g key={i}>
          <text x={W + 34} y={i * (h + 8) + h / 2 + 7} text-anchor="end" font-size="13" font-weight="700" fill="currentColor">{i === shown - 1 && w > shown ? `…${w}` : '1'}</text>
          {range(b).map(j => <rect key={j} x={2 + j * pw} y={2 + i * (h + 8)} width={pw} height={h} fill={solved && Math.floor((i * b + j) / a) % 2 ? '#6dc08b' : '#ffc233'} stroke="#6b3f12" stroke-width="1.5" />)}
        </g>
      ))}
    </svg>
  )
}

/** Fraction × fraction as an area: columns for the first fraction, rows for the second, the overlap is the product. */
function FArea({ f, g }: { f: F; g: F }) {
  const W = 200, H = 140, cw = W / f[1], rh = H / g[1]
  return (
    <svg class="m46-fig" viewBox={`0 0 ${W + 70} ${H + 30}`} role="img" aria-label={`A square cut into ${f[1]} columns and ${g[1]} rows: ${f[0]} columns and ${g[0]} rows shaded, overlapping in ${f[0] * g[0]} of ${f[1] * g[1]} parts`}>
      {range(f[1]).map(i => range(g[1]).map(j => {
        const inF = i < f[0], inG = j < g[0]
        return <rect key={i + '-' + j} x={2 + i * cw} y={2 + j * rh} width={cw} height={rh} fill={inF && inG ? '#f08a6c' : inF ? '#ffc233' : inG ? '#6dc08b' : '#fff6e0'} stroke="#6b3f12" stroke-width="1.2" />
      }))}
      <rect x="2" y="2" width={W} height={H} fill="none" stroke="#6b3f12" stroke-width="2.5" />
      <text x={2 + (f[0] * cw) / 2} y={H + 22} text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">{raw(f)}</text>
      <text x={W + 8} y={2 + (g[0] * rh) / 2 + 5} font-size="13" font-weight="700" fill="currentColor">{raw(g)}</text>
    </svg>
  )
}

const Draw: Draw = ({ fig, solved }) => {
  if (!fig) return null
  if (fig.t === 'units') return <Units whole={fmt(fig.whole)} rows={[{ n: fig.a, lab: solved ? fmt(fig.k) : '?', more: fig.b - fig.a }]} />
  if (fig.t === 'farea') return <FArea f={fig.f} g={fig.g} />
  if (fig.t === 'cut') return <Cut w={fig.w} b={fig.b} a={fig.a} solved={solved} />
  if (fig.t === 'strips') return <Strips rows={solved && fig.solved ? fig.solved : fig.rows} />
  return null
}

export const fracMulEngine = engine46({
  make,
  Draw,
  teach: () => ['ofwhole', 'mul', pick(['divwhole', 'divff'])],
  intro: () => ({
    title: 'A fraction of something',
    lines: [
      'Share 20 calamansi among 4 plates: each plate gets 20 ÷ 4 = 5. Three plates hold 3 × 5 = 15. So 3/4 of 20 is 15.',
      'The bar model shows it: the bar is 20, cut into 4 equal units. One unit is 5, and 3 units are 15.',
      '"Of" means multiply: 3/4 of 20 = 3/4 × 20. A fraction of a fraction works the same way: 1/2 of 3/4 is 3/8.',
      'Dividing asks "how many fit?": 3 ÷ 1/4 is how many quarters fit in 3 wholes. Each whole has 4, so 12.',
    ],
    fig: { t: 'units', b: 4, a: 3, whole: 20, k: 5 },
  }),
  how: 'Solve. Write fractions in simplest form. Isulat ang praksyon sa pinakamababang anyo.',
})
