// Question makers for the Grade 7 to 10 science lessons. Each returns one question with its answer, wrong
// choices built from common mistakes, a short hint for practice and a full explanation for reteaching.
// Numbers are chosen so every answer comes out clean (no calculator). Wording that depends on a lesson
// (experiments, food chains, word lists, data sets) comes from the lesson pack; the rules live here.
import { rand, shuffle } from '../parts'
import { place, SYMS, type CellPart, type FaultKind, type Fig, type PlateKind, cellParts } from './figs'

export interface Table { head: string[]; rows: (string | number)[][] }

/** One question, before the answer choices are drawn. */
export interface Made {
  gen: string
  key: string
  q: string
  guide?: { source:string; term:string }
  a: string | number
  o: (string | number)[]
  why: string
  hint?: string
  fig?: Fig
  table?: Table
  /** Unit shown after a number answer, such as "m/s". */
  unit?: string
  /** Entrance-test style (UPCAT and the like). */
  ups?: boolean
  /** A lesson's own topic tag, for reteaching. */
  t?: string
  /** Extra line shown above the question (a situation, or the setup of an experiment). */
  pre?: string
}

export type Gen = (c: any) => Made

export const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)]
export const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 })
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const an = (s: string) => (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + s
const r2 = (n: number) => Math.round(n * 100) / 100
const NAMES = ['Ana', 'Biboy', 'Carlo', 'Mika', 'Lea', 'Paolo', 'Jun', 'Rhea', 'Nico', 'Joy', 'Bea', 'Miguel', 'Tess', 'Ramon', 'Liza', 'Dan', 'Kiko', 'Ella']
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']

/** Wrong number choices: positive, clean, different from the answer. */
export const nums = (answer: number, wrong: number[], step = 1) =>
  [...wrong, answer + step, answer - step, answer * 2, answer + 2 * step].map(r2).filter(v => Number.isFinite(v) && v > 0 && v !== answer)

// ─── Shared makers driven by the lesson pack ───

/** Sorting: which example belongs to a group, or which group an example belongs to. */
interface SortSet { name: string; ask: string; back: string; cats: Record<string, string[]>; why: Record<string, string>; tip?: string }
const sort: Gen = c => {
  const s: SortSet = pick(c.sort)
  const cats = Object.keys(s.cats)
  const cat = pick(cats)
  const x = pick(s.cats[cat])
  const others = shuffle(cats.filter(k => k !== cat))
  const fill = (t: string) => t.replace('{acat}', an(cat)).replace('{cat}', cat).replace('{x}', x).replace('{X}', cap(x))
  const why = `${cap(x.replace(/[.?!]$/, ''))}: ${cat}. ${s.why[cat] ?? ''}`.trim()
  if (Math.random() < 0.5 || cats.length < 3) {
    // One example from each other group first, so no wrong choice also fits.
    const wrong = [...others.map(k => pick(s.cats[k])), ...shuffle(others.flatMap(k => s.cats[k]))]
    return { gen: 'sort', key: `so:${s.name}:${x}:f`, q: fill(s.ask), guide: {source:s.ask,term:cat}, a: x, o: wrong, why, hint: s.why[cat] ?? s.tip }
  }
  return { gen: 'sort', key: `so:${s.name}:${x}:b`, q: fill(s.back), guide: {source:s.back,term:x}, a: cat, o: others, why, hint: s.tip ?? s.why[cat] }
}

/** An order of things: what comes next, what comes before, which is at one end. */
interface SeqSet { name: string; steps: string[]; next: string; prev?: string; ends?: { q: string; end: 'first' | 'last' }[]; why: string }
const seq: Gen = c => {
  const s: SeqSet = pick(c.seq)
  const n = s.steps.length
  const form = pick(['next', ...(s.prev ? ['prev'] : []), ...(s.ends?.length ? ['ends', 'ends'] : [])])
  if (form === 'ends') {
    const e = pick(s.ends!)
    const set = shuffle(s.steps.map((_, i) => i)).slice(0, 4).sort((a, b) => a - b)
    const ai = e.end === 'first' ? set[0] : set[set.length - 1]
    return { gen: 'seq', key: `sq:${s.name}:${e.q}:${set.join()}`, q: e.q, a: s.steps[ai], o: set.filter(i => i !== ai).map(i => s.steps[i]), why: s.why, hint: s.why }
  }
  const i = form === 'next' ? rand(0, n - 2) : rand(1, n - 1)
  const a = s.steps[form === 'next' ? i + 1 : i - 1]
  const near = [i - 1, i + 2, i + 1, i - 2].filter(j => j >= 0 && j < n && s.steps[j] !== a && j !== i).map(j => s.steps[j])
  const q = (form === 'next' ? s.next : s.prev!).replace('{x}', s.steps[i])
  return { gen: 'seq', key: `sq:${s.name}:${form}:${i}`, q, a, o: [...near, ...shuffle(s.steps.filter((t, j) => j !== i && t !== a))], why: s.why, hint: s.why }
}

/** An experiment's results in a table: trend, prediction, variables, an odd result. */
interface TrendSet {
  name: string; setup: string
  x: { label: string; unit: string; vals: number[] }
  y: { label: string; unit: string; start: [number, number]; step: [number, number]; mult?: number }
  dir: 1 | -1; iv: string; dv: string; ctrl: string[]; other?: string
  concl: string; wrongConcl: string[]
}
const trend: Gen = c => {
  const d: TrendSet = pick(c.trend)
  const who = pick(NAMES)
  const m = d.y.mult ?? 1
  const step = rand(d.y.step[0], d.y.step[1]) * 2 * m
  const y0 = rand(d.y.start[0], d.y.start[1]) * m
  const ys = d.x.vals.map((_, i) => y0 + d.dir * step * i)
  if (Math.min(...ys) - step <= 0) return trend(c)
  const head = [`${cap(d.x.label)} (${d.x.unit})`, `${cap(d.y.label)} (${d.y.unit})`]
  const rows: (string | number)[][] = d.x.vals.map((x, i) => [x, ys[i]])
  const pre = d.setup.replace('{name}', who)
  const base = { gen: 'trend', pre, t: d.name }
  const form = pick(['trend', 'predict', 'predict', 'extend', 'iv', 'dv', 'ctrl', 'odd', 'concl'])
  const key = `tr:${d.name}:${form}:${y0}:${step}`
  const xs = d.x.vals, dx = xs[1] - xs[0]
  if (form === 'predict' || form === 'extend') {
    const i = rand(0, xs.length - 2)
    const x = form === 'predict' ? xs[i] + dx / 2 : xs[xs.length - 1] + dx
    const a = form === 'predict' ? (ys[i] + ys[i + 1]) / 2 : ys[ys.length - 1] + d.dir * step
    if (a <= 0) return trend(c)
    const q = form === 'predict' ? `Predict the ${d.y.label} when the ${d.x.label} is ${fmt(x)} ${d.x.unit}.` : `If the pattern goes on, what would the ${d.y.label} be at ${fmt(x)} ${d.x.unit}?`
    const at = form === 'predict' ? ys[i] : ys[ys.length - 1]
    return {
      ...base, key: key + i, q, a, unit: d.y.unit, table: { head, rows },
      o: nums(a, [at, form === 'predict' ? ys[i + 1] : at - d.dir * step, a + step, a - step, a + d.dir * step * 2], step / 2),
      hint: form === 'predict' ? `${fmt(x)} is halfway between ${fmt(xs[i])} and ${fmt(xs[i + 1])}, so the answer is halfway between their results.` : `Each step of ${fmt(dx)} ${d.x.unit} changes the result by ${fmt(step)} ${d.y.unit}.`,
      why: form === 'predict' ? `Halfway between ${fmt(ys[i])} and ${fmt(ys[i + 1])} is ${fmt(a)} ${d.y.unit}.` : `The ${d.y.label} ${d.dir > 0 ? 'goes up' : 'goes down'} by ${fmt(step)} ${d.y.unit} each time, so the next result is ${fmt(a)} ${d.y.unit}.`,
    }
  }
  if (form === 'odd') {
    const i = rand(1, xs.length - 1)
    const bad = ys.slice()
    bad[i] = ys[i] + (ys[i] - 3 * step > 0 && Math.random() < 0.5 ? -3 : 3) * step
    const r2rows = xs.map((x, j) => [`Trial ${j + 1}`, x, bad[j]])
    return {
      ...base, key: key + i, q: 'One result does not fit the pattern and should be checked again. Which trial is it?', a: `Trial ${i + 1}`,
      o: xs.map((_, j) => `Trial ${j + 1}`).filter(t => t !== `Trial ${i + 1}`), table: { head: ['Trial', ...head], rows: r2rows },
      hint: 'Look at how much the result changes from one trial to the next. One jump is very different.',
      why: `The results change by ${fmt(step)} each time, except Trial ${i + 1}. Repeat that trial: something may have gone wrong.`,
    }
  }
  const table = { head, rows }
  if (form === 'iv') return { ...base, key, table, q: `What is the independent variable (the one ${who} changed on purpose)?`, a: d.iv, o: [d.dv, ...d.ctrl.slice(0, 2)], hint: 'The independent variable is the one the scientist chooses and changes.', why: `${cap(d.iv)} was changed on purpose. ${cap(d.dv)} was measured, so it is the dependent variable.` }
  if (form === 'dv') return { ...base, key, table, q: 'What is the dependent variable (the one that was measured)?', a: d.dv, o: [d.iv, ...d.ctrl.slice(0, 2)], hint: 'The dependent variable is the result you measure.', why: `${cap(d.dv)} was measured to see if it depends on ${d.iv}.` }
  if (form === 'ctrl') {
    const a = pick(d.ctrl)
    return { ...base, key: key + a, table, q: 'To make this a fair test, which should stay the same in every trial?', a, o: [d.iv, d.dv, ...(d.other ? [d.other] : [])], hint: 'In a fair test, only one thing is changed on purpose. Everything else stays the same.', why: `${cap(a)} must stay the same. Only ${d.iv} should change.` }
  }
  if (form === 'concl') return { ...base, key, table, q: 'Which conclusion fits these results?', a: d.concl, o: d.wrongConcl, hint: 'Read the table from top to bottom. What happens to the result as the first column grows?', why: d.concl }
  const a = d.dir > 0 ? 'It increases.' : 'It decreases.'
  return { ...base, key, table, q: `What happens to the ${d.y.label} as the ${d.x.label} increases?`, a, o: [d.dir > 0 ? 'It decreases.' : 'It increases.', 'It stays the same.', 'It goes up, then down.'], hint: 'Compare the first and the last rows of the table.', why: `As the ${d.x.label} goes from ${fmt(xs[0])} to ${fmt(xs[xs.length - 1])} ${d.x.unit}, the ${d.y.label} goes from ${fmt(ys[0])} to ${fmt(ys[ys.length - 1])} ${d.y.unit}.` }
}

/** The independent, dependent and controlled variables of an experiment told in words. */
interface Exp { setup: string; iv: string; dv: string; ctrl: string[] }
const vars: Gen = c => {
  const e: Exp = pick(c.exps)
  const who = pick(NAMES)
  const pre = e.setup.replace(/\{name\}/g, who)
  const form = pick(['iv', 'dv', 'ctrl'])
  const i = (c.exps as Exp[]).indexOf(e)
  if (form === 'iv') return { gen: 'vars', key: `va:${i}:iv`, pre, q: 'What is the independent variable?', a: e.iv, o: [e.dv, ...e.ctrl], hint: 'The independent variable is what is changed on purpose.', why: `${cap(e.iv)} is changed on purpose. ${cap(e.dv)} is measured.` }
  if (form === 'dv') return { gen: 'vars', key: `va:${i}:dv`, pre, q: 'What is the dependent variable?', a: e.dv, o: [e.iv, ...e.ctrl], hint: 'The dependent variable is what is measured or observed.', why: `${cap(e.dv)} is measured. It may depend on ${e.iv}.` }
  const a = pick(e.ctrl)
  return { gen: 'vars', key: `va:${i}:c:${a}`, pre, q: 'Which is a controlled variable (kept the same)?', a, o: [e.iv, e.dv], hint: 'Controlled variables are kept the same so the test is fair.', why: `${cap(a)} is kept the same. Only ${e.iv} is changed.` }
}

// ─── Grade 7 ───

const mag: Gen = () => {
  const e = pick([5, 10, 15]), o = pick([4, 10, 40, 100]), t = e * o
  if (Math.random() < 0.6) return { gen: 'mag', key: `mg:${e}:${o}`, q: `A microscope has a ${e}× eyepiece and a ${o}× objective lens. What is the total magnification?`, a: t, unit: '×', o: nums(t, [e + o, o, t * 10, e * 10]), hint: 'Total magnification = eyepiece × objective.', why: `${e} × ${o} = ${t}. The specimen looks ${t} times bigger.` }
  return { gen: 'mag', key: `mo:${e}:${o}`, q: `With a ${e}× eyepiece, which objective lens gives a total magnification of ${t}×?`, a: o, unit: '×', o: nums(o, [t - e, t * e, [4, 10, 40, 100].find(v => v !== o)!, e]), hint: 'Total magnification = eyepiece × objective, so objective = total ÷ eyepiece.', why: `${t} ÷ ${e} = ${o}.` }
}

const CELL_DOES: Record<CellPart, string> = {
  'cell wall': 'gives a plant cell a firm shape and support',
  'cell membrane': 'controls what goes into and out of the cell',
  nucleus: 'holds the DNA and controls the cell',
  cytoplasm: 'is the jelly-like fluid where much of the cell’s work happens',
  mitochondrion: 'releases energy from food (cellular respiration)',
  chloroplast: 'makes food using light energy (photosynthesis)',
  vacuole: 'stores water and other materials',
}
export const cellDoes = CELL_DOES
const cell: Gen = () => {
  const kind = pick(['plant', 'plant', 'animal'] as const)
  const parts = shuffle(cellParts(kind)).slice(0, 4)
  const letters = ['A', 'B', 'C', 'D']
  const labels: Partial<Record<CellPart, string>> = {}
  parts.forEach((p, i) => { labels[p] = letters[i] })
  const form = pick(['name', 'name', 'does', 'kind'])
  const all = Object.keys(CELL_DOES) as CellPart[]
  if (form === 'kind') {
    const plant = kind === 'plant'
    return {
      gen: 'cell', key: `ce:k:${kind}`, fig: { f: 'cell', kind }, q: 'Is this a plant cell or an animal cell? Choose the best reason.',
      a: plant ? 'Plant cell: it has a cell wall and chloroplasts.' : 'Animal cell: it has no cell wall and no chloroplasts.',
      o: plant ? ['Animal cell: it has a nucleus.', 'Plant cell: it has a nucleus.', 'Animal cell: it has a cell membrane.'] : ['Plant cell: it has mitochondria.', 'Plant cell: it has a cell membrane.', 'Animal cell: it has a nucleus.'],
      hint: 'Both kinds of cell have a nucleus, a cell membrane, cytoplasm and mitochondria. Look for the parts only plant cells have.',
      why: 'Only plant cells have a cell wall and chloroplasts (and usually one big vacuole). Both kinds have a nucleus, membrane, cytoplasm and mitochondria.',
    }
  }
  const p = pick(parts), L = labels[p]!
  if (form === 'name') return { gen: 'cell', key: `ce:n:${kind}:${parts.join()}:${p}`, fig: { f: 'cell', kind, labels }, q: `In this ${kind} cell, which part is labelled ${L}?`, a: p, o: [...parts.filter(x => x !== p), ...all.filter(x => x !== p)], hint: `Follow the line from ${L} to the part it touches.`, why: `${L} is the ${p}, which ${CELL_DOES[p]}.` }
  return { gen: 'cell', key: `ce:d:${kind}:${parts.join()}:${p}`, fig: { f: 'cell', kind, labels }, q: `What does part ${L} do?`, a: cap(CELL_DOES[p]) + '.', o: shuffle(all.filter(x => x !== p)).map(x => cap(CELL_DOES[x]) + '.'), hint: `First name part ${L}. Then think about its job.`, why: `${L} is the ${p}. It ${CELL_DOES[p]}.` }
}

const conc: Gen = () => {
  const form = pick(['pct', 'pct', 'solute', 'vol'])
  if (form === 'vol') {
    const p = pick([10, 20, 25, 40, 50, 70]), v = pick([100, 200, 300, 500])
    const a = (p * v) / 100
    const what = p === 70 ? 'rubbing alcohol' : pick(['vinegar', 'a fruit drink', 'an alcohol solution'])
    return { gen: 'conc', key: `cv:${p}:${v}`, q: `A bottle holds ${v} mL of ${what} that is ${p}% by volume ${p === 70 || what === 'an alcohol solution' ? 'alcohol' : what === 'vinegar' ? 'acetic acid' : 'juice'}. How many mL of it is ${p === 70 || what === 'an alcohol solution' ? 'alcohol' : what === 'vinegar' ? 'acetic acid' : 'juice'}?`, a, unit: 'mL', o: nums(a, [v - a, p, v / p, (100 - p) * v / 100 + 10]), hint: `${p}% means ${p} mL in every 100 mL.`, why: `${p}% of ${v} mL = ${p} ÷ 100 × ${v} = ${fmt(a)} mL.` }
  }
  const total = pick([50, 100, 200, 250, 400, 500]), p = pick([2, 4, 5, 10, 20, 25])
  const solute = (p * total) / 100, water = total - solute
  const thing = pick(['sugar', 'salt', 'powdered juice', 'coffee'])
  if (form === 'solute') return { gen: 'conc', key: `cs:${total}:${p}`, q: `How many grams of ${thing} are in ${total} g of a ${p}% (by mass) ${thing} solution?`, a: solute, unit: 'g', o: nums(solute, [water, p, total / p, solute * 10]), hint: `${p}% by mass means ${p} g in every 100 g of solution.`, why: `${p}% of ${total} g = ${p} ÷ 100 × ${total} = ${fmt(solute)} g.` }
  const wrong = r2((solute / water) * 100)
  return { gen: 'conc', key: `cp:${total}:${p}`, q: `${pick(NAMES)} dissolves ${fmt(solute)} g of ${thing} in ${fmt(water)} g of water. What is the concentration, in percent by mass?`, a: p, unit: '%', o: nums(p, [wrong, solute, p * 2, p + 5]), hint: 'Percent by mass = mass of solute ÷ mass of solution × 100. The solution is the solute plus the water.', why: `The solution weighs ${fmt(solute)} + ${fmt(water)} = ${total} g. ${fmt(solute)} ÷ ${total} × 100 = ${p}%.` }
}

const solub: Gen = () => {
  const y0 = pick([10, 20, 30]), st = pick([10, 15, 20])
  const xs = [0, 20, 40, 60, 80], ys = xs.map((_, i) => y0 + st * i)
  const ymax = Math.ceil((ys[4] + 10) / 20) * 20
  const fig: Fig = { f: 'line', xs, series: [{ name: '', ys }], xlab: 'Temperature (°C)', ylab: 'Grams in 100 g water', xstep: 20, ystep: 10, ymax }
  const i = rand(0, 4), S = ys[i], T = xs[i]
  const form = pick(['read', 'more', 'state', 'cool'])
  const base = { gen: 'solub', fig, pre: 'The graph shows the solubility of Substance X: the most that dissolves in 100 g of water at each temperature.' }
  if (form === 'read') return { ...base, key: `sb:r:${y0}:${st}:${i}`, q: `How many grams of Substance X can dissolve in 100 g of water at ${T} °C?`, a: S, unit: 'g', o: nums(S, [ys[i + 1] ?? S + 2 * st, ys[i - 1] ?? S + st, S + 5, S - 5], 10), hint: `Go up from ${T} °C to the line, then across to the numbers.`, why: `At ${T} °C the line is at ${S} g.` }
  if (form === 'more') {
    const x = S - pick([5, 10, 15])
    if (x <= 0) return solub(null)
    return { ...base, key: `sb:m:${y0}:${st}:${i}:${x}`, q: `${x} g of Substance X is already dissolved in 100 g of water at ${T} °C. How many more grams can dissolve?`, a: S - x, unit: 'g', o: nums(S - x, [S, x, S + x], 5), hint: 'Read the most that can dissolve at that temperature, then subtract what is already there.', why: `At ${T} °C, ${S} g can dissolve. ${S} − ${x} = ${S - x} g more.` }
  }
  if (form === 'state') {
    const full = Math.random() < 0.5, x = full ? S : S - pick([5, 10])
    return { ...base, key: `sb:s:${y0}:${st}:${i}:${x}`, q: `${x} g of Substance X is dissolved in 100 g of water at ${T} °C. What kind of solution is it?`, a: full ? 'saturated' : 'unsaturated', o: [full ? 'unsaturated' : 'saturated', 'a suspension', 'a colloid'], hint: 'Compare the amount dissolved with the most that can dissolve at that temperature.', why: full ? `${S} g is the most that dissolves at ${T} °C, so the solution is saturated: no more can dissolve.` : `Up to ${S} g can dissolve at ${T} °C. Only ${x} g is there, so more can still dissolve: unsaturated.` }
  }
  const j = rand(0, 3), k = rand(j + 1, 4)
  return { ...base, ups: true, key: `sb:c:${y0}:${st}:${j}:${k}`, q: `A saturated solution of Substance X in 100 g of water is cooled from ${xs[k]} °C to ${xs[j]} °C. About how many grams of crystals form?`, a: ys[k] - ys[j], unit: 'g', o: nums(ys[k] - ys[j], [ys[k], ys[j], ys[k] + ys[j]], 10), hint: 'Less can stay dissolved when it is cooler. The extra comes out as crystals.', why: `At ${xs[k]} °C, ${ys[k]} g is dissolved. At ${xs[j]} °C only ${ys[j]} g can stay dissolved. ${ys[k]} − ${ys[j]} = ${ys[k] - ys[j]} g comes out.` }
}

const MOVERS = [
  { who: '{name} runs', u: ['m', 's', 'm/s'], v: [2, 3, 4, 5, 6, 8], t: [10, 20, 30, 40, 50, 60] },
  { who: '{name} rides a bicycle', u: ['m', 's', 'm/s'], v: [4, 5, 6, 8, 10], t: [10, 20, 30, 60] },
  { who: 'A jeepney travels', u: ['km', 'h', 'km/h'], v: [20, 25, 30, 40, 50], t: [1, 2, 3, 4] },
  { who: 'A bus on the expressway travels', u: ['km', 'h', 'km/h'], v: [60, 70, 80, 90], t: [2, 3, 4, 5] },
  { who: 'A carabao cart travels', u: ['km', 'h', 'km/h'], v: [2, 3, 4], t: [2, 3, 4, 5] },
  { who: 'A bangka crosses the bay at a steady speed and travels', u: ['km', 'h', 'km/h'], v: [10, 12, 15, 20], t: [2, 3, 4] },
  { who: 'A snail crawls', u: ['cm', 's', 'cm/s'], v: [1, 2], t: [10, 20, 30, 40, 50, 60] },
  { who: 'A tricycle travels', u: ['km', 'h', 'km/h'], v: [20, 25, 30, 35], t: [1, 2, 3] },
]
const speed: Gen = () => {
  const m = pick(MOVERS), v = pick(m.v), t = pick(m.t), d = v * t
  const [du, tu, vu] = m.u, who = m.who.replace('{name}', pick(NAMES))
  const form = pick(['v', 'v', 'd', 't'])
  if (form === 'v') return { gen: 'speed', key: `sp:v:${m.who}:${v}:${t}`, q: `${who} ${d} ${du} in ${t} ${tu}. What is the average speed?`, a: v, unit: vu, o: nums(v, [d * t, r2(t / d), d + t, d - t, d]), hint: 'Speed = distance ÷ time.', why: `${d} ${du} ÷ ${t} ${tu} = ${v} ${vu}.` }
  if (form === 'd') return { gen: 'speed', key: `sp:d:${m.who}:${v}:${t}`, q: `${who} at ${v} ${vu} for ${t} ${tu}. How far does it go?`, a: d, unit: du, o: nums(d, [v + t, r2(v / t), r2(t / v), d * 2, d + v]), hint: 'Distance = speed × time.', why: `${v} ${vu} × ${t} ${tu} = ${d} ${du}.` }
  return { gen: 'speed', key: `sp:t:${m.who}:${v}:${t}`, q: `${who} ${d} ${du} at a steady ${v} ${vu}. How long does it take?`, a: t, unit: tu, o: nums(t, [d * v, r2(v / d), d - v, t * 2, t + 1]), hint: 'Time = distance ÷ speed.', why: `${d} ${du} ÷ ${v} ${vu} = ${t} ${tu}.` }
}

const disp: Gen = () => {
  const [d1, d2] = pick([['east', 'west'], ['north', 'south'], ['west', 'east'], ['south', 'north']])
  const ctx = pick([{ who: `${pick(NAMES)} walks`, u: 'm', k: 10 }, { who: 'A jeepney drives along a straight road', u: 'km', k: 1 }, { who: 'An ant crawls along a meter stick', u: 'cm', k: 1 }])
  const a = rand(2, 9) * ctx.k, b = rand(1, 9) * ctx.k
  const three = Math.random() < 0.3
  const c3 = three ? rand(1, 5) * ctx.k : 0
  const net = a - b + c3
  const path = three ? `${a} ${ctx.u} ${d1}, then ${b} ${ctx.u} ${d2}, then ${c3} ${ctx.u} ${d1}` : `${a} ${ctx.u} ${d1}, then ${b} ${ctx.u} ${d2}`
  const total = a + b + c3
  const q0 = `${ctx.who} ${path}.`
  if (Math.random() < 0.4) return { gen: 'disp', key: `di:d:${path}`, pre: q0, q: 'What total distance is covered?', a: total, unit: ctx.u, o: nums(total, [Math.abs(net), a, a + b, total + ctx.k], ctx.k), hint: 'Distance adds up every part of the trip, whatever the direction.', why: `${three ? `${a} + ${b} + ${c3}` : `${a} + ${b}`} = ${total} ${ctx.u}.` }
  const mag = Math.abs(net)
  const ans = mag === 0 ? `0 ${ctx.u}` : `${mag} ${ctx.u} ${net > 0 ? d1 : d2}`
  const flip = mag === 0 ? `${total} ${ctx.u} ${d1}` : `${mag} ${ctx.u} ${net > 0 ? d2 : d1}`
  return { gen: 'disp', key: `di:x:${path}`, pre: q0, q: 'What is the displacement (from start to finish)?', a: ans, o: [flip, `${total} ${ctx.u} ${d1}`, `${total} ${ctx.u} ${d2}`, `${a} ${ctx.u} ${d1}`, `${mag + 2 * ctx.k} ${ctx.u} ${net >= 0 ? d1 : d2}`], hint: 'Displacement is how far the end is from the start, and in which direction.', why: mag === 0 ? 'It ends where it started, so the displacement is zero.' : `Going ${d1} counts as plus and ${d2} as minus: ${three ? `${a} − ${b} + ${c3}` : `${a} − ${b}`} = ${net}. So the displacement is ${ans}.` }
}

const avgSpeed: Gen = () => {
  const t1 = pick([1, 2, 3]), t2 = pick([1, 2, 3]), v1 = pick([20, 30, 40, 50, 60])
  const avg = pick([20, 30, 40, 50]), d1 = v1 * t1, d2 = avg * (t1 + t2) - d1
  if (d2 <= 0 || d2 === d1) return avgSpeed(null)
  const v2 = d2 / t2, wrongMean = r2((v1 + v2) / 2)
  return { gen: 'avg', key: `av:${t1}:${t2}:${v1}:${avg}`, ups: true, q: `A bus travels ${d1} km in ${t1} h, then ${d2} km in ${t2} h. What is its average speed for the whole trip?`, a: avg, unit: 'km/h', o: nums(avg, [wrongMean, d1 + d2, r2((d1 + d2) / Math.max(t1, t2)), avg + 10, avg - 10], 5), hint: 'Average speed = total distance ÷ total time. Do not just average the two speeds.', why: `Total distance ${d1} + ${d2} = ${d1 + d2} km. Total time ${t1} + ${t2} = ${t1 + t2} h. ${d1 + d2} ÷ ${t1 + t2} = ${avg} km/h.` }
}

/** Distance-time graph in three parts (A, B, C), one of them at rest. */
const dtGraph: Gen = () => {
  const durs = [pick([2, 4, 6]), pick([2, 4]), pick([2, 4, 6])]
  const rest = rand(0, 2)
  const dists = durs.map((d, i) => (i === rest ? 0 : pick(d === 2 ? [10, 20, 30, 40] : d === 4 ? [20, 40, 60] : [30, 60])))
  const speeds = dists.map((d, i) => d / durs[i])
  const xs = [0], ys = [0]
  durs.forEach((d, i) => { xs.push(xs[i] + d); ys.push(ys[i] + dists[i]) })
  const total = ys[3]
  const fig: Fig = { f: 'line', xs, series: [{ name: '', ys }], xlab: 'Time (s)', ylab: 'Distance (m)', xstep: 2, ystep: 10, ymax: Math.ceil((total + 10) / 20) * 20, tags: [{ at: 0, t: 'A' }, { at: 1, t: 'B' }, { at: 2, t: 'C' }] }
  const P = ['A', 'B', 'C']
  const pre = 'The graph shows how far a toy car has gone over time.'
  const form = pick(['speed', 'speed', 'rest', 'fast', 'total'])
  const key = `dt:${durs}:${dists}:${form}`
  if (form === 'rest') return { gen: 'dt', key, fig, pre, q: 'In which part is the car not moving?', a: `Part ${P[rest]}`, o: P.filter((_, i) => i !== rest).map(p => `Part ${p}`), hint: 'When the car stops, time goes on but the distance stays the same: the line is flat.', why: `In part ${P[rest]} the line is flat, so the distance does not change.` }
  if (form === 'fast') {
    const mx = Math.max(...speeds)
    if (speeds.filter(s => s === mx).length > 1) return dtGraph(null)
    const i = speeds.indexOf(mx)
    return { gen: 'dt', key, fig, pre, q: 'In which part is the car moving fastest?', a: `Part ${P[i]}`, o: P.filter((_, j) => j !== i).map(p => `Part ${p}`), hint: 'The steeper the line, the faster the car.', why: `Part ${P[i]} is steepest: ${dists[i]} m in ${durs[i]} s, or ${mx} m/s.` }
  }
  if (form === 'total') return { gen: 'dt', key, fig, pre, q: 'How far has the car gone at the end?', a: total, unit: 'm', o: nums(total, [xs[3], ys[2], total + 10, total - 10], 10), hint: 'Read the distance at the last point of the line.', why: `The last point is at ${total} m.` }
  const i = pick([0, 1, 2].filter(j => j !== rest))
  return { gen: 'dt', key: key + i, fig, pre, q: `What is the car’s speed in part ${P[i]}?`, a: speeds[i], unit: 'm/s', o: nums(speeds[i], [dists[i], durs[i], ys[i + 1], r2(durs[i] / dists[i]) || 0.5]), hint: `Speed = distance ÷ time. Read how many meters part ${P[i]} goes up and how many seconds it lasts.`, why: `Part ${P[i]} goes from ${ys[i]} m to ${ys[i + 1]} m (${dists[i]} m) in ${durs[i]} s. ${dists[i]} ÷ ${durs[i]} = ${speeds[i]} m/s.` }
}

const latlong: Gen = () => {
  const step = 2, size = 4
  const lat0 = pick([4, 6, 8, 10, 12]), lon0 = pick([116, 118, 120])
  const spots = shuffle(Array.from({ length: 25 }, (_, i) => [lat0 + Math.floor(i / 5) * step, lon0 + (i % 5) * step] as [number, number])).slice(0, 4)
  const pts = spots.map(([lat, lon], i) => ({ k: 'ABCD'[i], lat, lon }))
  const fig: Fig = { f: 'grid', lat0, lon0, step, size, pts }
  const p = pick(pts)
  const s = (lat: number, lon: number) => `${lat}°N, ${lon}°E`
  if (Math.random() < 0.5) return { gen: 'latlong', key: `ll:${spots}:${p.k}:w`, fig, q: `Which point is at ${s(p.lat, p.lon)}?`, a: p.k, o: pts.filter(x => x !== p).map(x => x.k), hint: 'Latitude (°N) is read on the left, up and down. Longitude (°E) is read along the bottom.', why: `Point ${p.k} is on the ${p.lat}°N line and the ${p.lon}°E line.` }
  const ans = s(p.lat, p.lon)
  const near = [s(p.lat + step, p.lon), s(p.lat - step, p.lon), s(p.lat, p.lon + step), s(p.lat, p.lon - step), ...pts.filter(x => x !== p).map(x => s(x.lat, x.lon))]
  return { gen: 'latlong', key: `ll:${spots}:${p.k}:c`, fig, q: `What are the coordinates of point ${p.k}?`, a: ans, o: shuffle(near).filter(x => x !== ans), hint: 'Give latitude first (read on the left), then longitude (read along the bottom).', why: `Point ${p.k} sits where the ${p.lat}°N and ${p.lon}°E lines cross.` }
}

// ─── Grade 8 ───

interface ChainSet { where: string; names: string[] }
const LEVELS = ['producer', 'primary consumer', 'secondary consumer', 'tertiary consumer', 'quaternary consumer']
const chain: Gen = c => {
  const ch: ChainSet = pick(c.chains)
  const n = ch.names, fig: Fig = { f: 'chain', names: n }
  const pre = `A food chain in ${ch.where}. The arrows show where the energy goes.`
  const form = pick(['level', 'level', 'eats', 'remove', 'least', 'producer'])
  const key = `ch:${ch.where}:${form}`
  if (form === 'producer') return { gen: 'chain', key, fig, pre, q: 'Which organism is the producer?', a: n[0], o: n.slice(1), hint: 'A producer makes its own food from sunlight.', why: `The ${n[0]} makes food by photosynthesis, so it is the producer.` }
  if (form === 'least') return { gen: 'chain', key, fig, pre, q: 'Which organism gets the least of the energy that the producer first stored?', a: n[n.length - 1], o: n.slice(0, -1), hint: 'Energy is lost at each step of a food chain.', why: `About 90% of the energy is used or lost at each step, so the last one, the ${n[n.length - 1]}, gets the least.` }
  if (form === 'eats') {
    const i = rand(1, n.length - 1)
    return { gen: 'chain', key: key + i, fig: { ...fig, mark: i }, pre, q: `In this food chain, what does the ${n[i]} eat?`, a: n[i - 1], o: n.filter((_, j) => j !== i - 1 && j !== i).concat(n[i]), hint: 'The arrow points from the food to the eater.', why: `The arrow goes from the ${n[i - 1]} to the ${n[i]}, so the ${n[i]} eats the ${n[i - 1]}.` }
  }
  if (form === 'remove') {
    const i = rand(1, n.length - 1)
    return { gen: 'chain', key: key + i, fig, pre, q: `If the ${n[i]} population were wiped out, what would most likely happen to the ${n[i - 1]} population at first?`, a: 'It would grow.', o: ['It would shrink.', 'It would stay the same.', 'It would die out at once.'], hint: `What eats the ${n[i - 1]}?`, why: `The ${n[i]} eats the ${n[i - 1]}. With nothing eating it, more of the ${n[i - 1]} population survives, so it grows at first.` }
  }
  const i = rand(0, n.length - 1)
  return { gen: 'chain', key: key + i, fig: { ...fig, mark: i }, pre, q: `What is the ${n[i]} in this food chain?`, a: LEVELS[i], o: LEVELS.filter((_, j) => j !== i && j < n.length), hint: 'Count from the producer: the first eater is the primary consumer, the next is secondary.', why: `The ${n[i]} is number ${i + 1} in the chain, so it is the ${LEVELS[i]}.` }
}

const energy10: Gen = c => {
  const ch: ChainSet = pick(c.chains)
  const e0 = pick([1000, 2000, 5000, 10000, 20000, 50000, 100000])
  const k = rand(1, Math.min(3, ch.names.length - 1))
  const a = e0 / 10 ** k
  if (a < 1) return energy10(c)
  return { gen: 'energy10', key: `e10:${ch.where}:${e0}:${k}`, fig: { f: 'chain', names: ch.names, mark: k }, q: `The producers (${ch.names[0]}) store ${fmt(e0)} kJ of energy. About 10% passes to each next level. About how much reaches the ${ch.names[k]}?`, a, unit: 'kJ', o: nums(a, [e0 / 10 ** (k + 1), k > 1 ? e0 / 10 ** (k - 1) : e0 * 0.9, e0 - e0 / 10 * k, a * 5].filter(v => v >= 1)), hint: 'Divide by 10 for each step up the chain.', why: `${fmt(e0)} kJ divided by 10 ${k === 1 ? 'once' : `${k} times`} = ${fmt(a)} kJ.` }
}

const ELEM: { z: number; name: string; a: number }[] = [
  { z: 1, name: 'hydrogen', a: 1 }, { z: 2, name: 'helium', a: 4 }, { z: 3, name: 'lithium', a: 7 }, { z: 4, name: 'beryllium', a: 9 },
  { z: 5, name: 'boron', a: 11 }, { z: 6, name: 'carbon', a: 12 }, { z: 7, name: 'nitrogen', a: 14 }, { z: 8, name: 'oxygen', a: 16 },
  { z: 9, name: 'fluorine', a: 19 }, { z: 10, name: 'neon', a: 20 }, { z: 11, name: 'sodium', a: 23 }, { z: 12, name: 'magnesium', a: 24 },
  { z: 13, name: 'aluminum', a: 27 }, { z: 14, name: 'silicon', a: 28 }, { z: 15, name: 'phosphorus', a: 31 }, { z: 16, name: 'sulfur', a: 32 },
  { z: 17, name: 'chlorine', a: 35 }, { z: 18, name: 'argon', a: 40 }, { z: 19, name: 'potassium', a: 39 }, { z: 20, name: 'calcium', a: 40 },
]
export const elementName = (z: number) => ELEM[z - 1].name
export const shellsOf = (z: number) => { const out: number[] = []; let left = z; for (const cap of [2, 8, 8, 2]) { if (left <= 0) break; out.push(Math.min(cap, left)); left -= cap } return out }
const valence = (z: number) => { const s = shellsOf(z); return s[s.length - 1] }
const nameNear = (z: number) => [z - 1, z + 1, z + 2, z - 2, z + 8, z - 8].filter(v => v >= 1 && v <= 20 && v !== z).map(elementName)

const atom: Gen = () => {
  const el = pick(ELEM.slice(1)), z = el.z, n = el.a - z
  const form = pick(['n', 'el', 'mass', 'e', 'val'])
  const key = `at:${z}:${form}`
  if (form === 'n') return { gen: 'atom', key, fig: { f: 'atom', top: `${z} p`, bottom: '? n', shells: shellsOf(z) }, q: `This atom has a mass number of ${el.a}. How many neutrons does it have?`, a: n, o: nums(n, [el.a, z, el.a + z, n + 2].filter(v => v !== n)), hint: 'Mass number = protons + neutrons.', why: `Neutrons = mass number − protons = ${el.a} − ${z} = ${n}.` }
  if (form === 'el') return { gen: 'atom', key, fig: { f: 'atom', top: `${z} p`, bottom: `${n} n`, shells: shellsOf(z) }, q: 'Which element is this atom?', a: el.name, o: [...(n !== z && n <= 20 ? [elementName(n)] : []), ...nameNear(z)], hint: 'The number of protons (the atomic number) tells which element it is.', why: `It has ${z} protons. Atomic number ${z} is ${el.name}.` }
  if (form === 'mass') return { gen: 'atom', key, fig: { f: 'atom', top: `${z} p`, bottom: `${n} n`, shells: shellsOf(z) }, q: 'What is the mass number of this atom?', a: el.a, o: nums(el.a, [z, n, z * 2 === el.a ? el.a + 1 : z * 2, el.a + z]), hint: 'Mass number = protons + neutrons. Electrons are too light to count.', why: `${z} protons + ${n} neutrons = ${el.a}.` }
  if (form === 'e') return { gen: 'atom', key, fig: { f: 'atom', top: `${z} p`, bottom: `${n} n`, shells: [] }, q: 'How many electrons does a neutral atom of this element have?', a: z, o: nums(z, [n, el.a, z + 1].filter(v => v !== z)), hint: 'In a neutral atom, the number of electrons equals the number of protons.', why: `A neutral atom has as many electrons as protons: ${z}.` }
  const v = valence(z)
  return { gen: 'atom', key, fig: { f: 'atom', top: `${z} p`, bottom: `${n} n`, shells: shellsOf(z) }, q: 'How many valence electrons does this atom have?', a: v, o: nums(v, [z, shellsOf(z).length, 8 - v, v + 1, v + 2].filter(x => x !== v && x <= 20)), hint: 'Valence electrons are the ones in the outermost shell.', why: `The outermost shell holds ${v} electron${v > 1 ? 's' : ''}.` }
}

const IONS = [[3, 1], [11, 1], [19, 1], [12, 2], [20, 2], [13, 3], [9, -1], [17, -1], [8, -2], [16, -2], [7, -3]]
const chg = (q: number) => (q === 0 ? '0 (neutral)' : `${Math.abs(q)}${q > 0 ? '+' : '−'}`)
const ion: Gen = () => {
  const [z, q] = pick(IONS), e = z - q, sg = q > 0 ? 1 : -1
  return { gen: 'ion', key: `io:${z}`, q: `An ion of ${elementName(z)} has ${z} protons and ${e} electrons. What is its charge?`, a: chg(q), o: [chg(-q), chg(q + sg), chg(-q - sg), '0 (neutral)', chg(q - sg)], hint: 'Charge = protons − electrons. Each proton is +1 and each electron is −1.', why: `${z} − ${e} = ${q > 0 ? '+' : '−'}${Math.abs(q)}, so the charge is ${chg(q)}. ${q > 0 ? 'It lost' : 'It gained'} ${Math.abs(q)} electron${Math.abs(q) > 1 ? 's' : ''}.` }
}

const ptable: Gen = () => {
  const z = rand(1, 20), { period, group } = place(z)
  const form = pick(['group', 'period', 'val', 'same', 'same'])
  if (form === 'same') {
    const pool = ELEM.filter(e => e.z !== z && place(e.z).group === group)
    if (!pool.length || z === 1) return ptable(null)
    const a = pick(pool).name
    const wrong = ELEM.filter(e => place(e.z).group !== group && Math.abs(e.z - z) <= 3).map(e => e.name)
    return { gen: 'ptable', key: `pt:s:${z}:${a}`, ups: true, q: `Which element has chemical properties most like ${elementName(z)}?`, a, o: shuffle(wrong), hint: 'Elements in the same group (column) have the same number of valence electrons, so they react alike.', why: `${cap(a)} is in group ${group}, the same column as ${elementName(z)}.` }
  }
  const fig: Fig = { f: 'ptable', mark: z }
  if (form === 'group') return { gen: 'ptable', key: `pt:g:${z}`, fig, q: `The marked element is ${elementName(z)}. Which group is it in?`, a: `Group ${group}`, o: [1, 2, 13, 14, 15, 16, 17, 18].filter(g => g !== group).sort((a, b) => Math.abs(a - group) - Math.abs(b - group)).slice(0, 4).map(g => `Group ${g}`).concat(`Group ${period}`).filter(g => g !== `Group ${group}`), hint: 'Groups are the columns, numbered across the top.', why: `${cap(elementName(z))} is in the column numbered ${group}.` }
  if (form === 'period') return { gen: 'ptable', key: `pt:p:${z}`, fig, q: `The marked element is ${elementName(z)}. Which period is it in?`, a: `Period ${period}`, o: [1, 2, 3, 4].filter(p => p !== period).map(p => `Period ${p}`), hint: 'Periods are the rows, numbered down the side.', why: `${cap(elementName(z))} is in row ${period}. Its electrons fill ${period} shell${period > 1 ? 's' : ''}.` }
  if (z === 2) return ptable(null)
  const v = valence(z)
  return { gen: 'ptable', key: `pt:v:${z}`, fig, q: `How many valence electrons does the marked element (${elementName(z)}) have?`, a: v, o: nums(v, [group, period, 8 - v, z].filter(x => x !== v && x <= 20)), hint: 'For groups 1 and 2, the valence electrons are the group number. For groups 13 to 18, take away 10.', why: `${cap(elementName(z))} is in group ${group}, so it has ${v} valence electron${v > 1 ? 's' : ''}.` }
}

const fma: Gen = () => {
  const obj = pick([{ t: 'a {m} kg cart', m: [2, 4, 5, 10, 20] }, { t: 'a {m} kg box', m: [5, 10, 20, 25, 50] }, { t: 'a {m} kg car', m: [800, 1000, 1200, 1500] }, { t: 'a {m} kg sack of rice on a trolley', m: [25, 50] }])
  const m = pick(obj.m), acc = pick([1, 2, 3, 4, 5]), F = m * acc, thing = obj.t.replace('{m}', fmt(m))
  const form = pick(['F', 'F', 'a', 'm'])
  if (form === 'F') return { gen: 'fma', key: `fm:F:${thing}:${acc}`, q: `What net force is needed to give ${thing} an acceleration of ${acc} m/s²?`, a: F, unit: 'N', o: nums(F, [m + acc, r2(m / acc), m, F * 10]), hint: 'Newton’s second law: F = m × a.', why: `F = ${fmt(m)} kg × ${acc} m/s² = ${fmt(F)} N.` }
  if (form === 'a') return { gen: 'fma', key: `fm:a:${thing}:${acc}`, q: `A net force of ${fmt(F)} N acts on ${thing}. What is its acceleration?`, a: acc, unit: 'm/s²', o: nums(acc, [F * m, F - m, r2(m / F) || 0.5, acc * 10]), hint: 'a = F ÷ m.', why: `a = ${fmt(F)} N ÷ ${fmt(m)} kg = ${acc} m/s².` }
  return { gen: 'fma', key: `fm:m:${thing}:${acc}`, q: `A net force of ${fmt(F)} N gives an object an acceleration of ${acc} m/s². What is its mass?`, a: m, unit: 'kg', o: nums(m, [F * acc, F - acc, F, m * 2]), hint: 'm = F ÷ a.', why: `m = ${fmt(F)} N ÷ ${acc} m/s² = ${fmt(m)} kg.` }
}

const netForce: Gen = () => {
  const L = pick([10, 20, 30, 40, 50, 60, 80]), R = pick([0, 10, 20, 30, 40, 50, 60, 80])
  const obj = pick(['Crate', 'Cart', 'Box', 'Sack'])
  const net = L - R
  const ans = net === 0 ? '0 N (balanced)' : `${Math.abs(net)} N to the ${net > 0 ? 'right' : 'left'}`
  const o = [net === 0 ? `${L + R} N to the right` : `${Math.abs(net)} N to the ${net > 0 ? 'left' : 'right'}`, `${L + R} N to the ${net >= 0 ? 'right' : 'left'}`, net === 0 ? `${L} N to the left` : '0 N (balanced)', `${L + R} N to the ${net >= 0 ? 'left' : 'right'}`]
  if (Math.random() < 0.3 && net !== 0) {
    const m = pick([2, 5, 10].filter(k => Math.abs(net) % k === 0))
    const a = Math.abs(net) / m
    return { gen: 'net', key: `nf:a:${L}:${R}:${m}`, ups: true, fig: { f: 'forces', left: L, right: R, obj }, q: `The ${obj.toLowerCase()} has a mass of ${m} kg. What is its acceleration?`, a, unit: 'm/s²', o: nums(a, [(L + R) / m, L / m, Math.abs(net) * m, a + 1].map(r2)), hint: 'First find the net force (forces in opposite directions subtract), then a = F ÷ m.', why: `Net force = ${Math.max(L, R)} − ${Math.min(L, R)} = ${Math.abs(net)} N. a = ${Math.abs(net)} ÷ ${m} = ${a} m/s².` }
  }
  return { gen: 'net', key: `nf:${L}:${R}`, fig: { f: 'forces', left: L, right: R, obj }, q: `What is the net force on the ${obj.toLowerCase()}?`, a: ans, o: o.filter(x => x !== ans), hint: 'Forces in opposite directions subtract. The net force points the way of the bigger force.', why: net === 0 ? 'Equal forces in opposite directions cancel. The forces are balanced.' : R === 0 ? `Only one force acts: ${L} N to the right.` : `${Math.max(L, R)} − ${Math.min(L, R)} = ${Math.abs(net)} N, toward the ${net > 0 ? 'right' : 'left'} (the side of the bigger push).` }
}

const weight: Gen = () => {
  const thing = pick([['a sack of rice', [25, 50]], ['a student', [40, 45, 50, 55]], ['a gallon of water', [4]], ['a watermelon', [3, 5, 6]], ['a motorcycle', [100, 120, 150]]] as [string, number[]][])
  const m = pick(thing[1]), W = m * 10
  if (Math.random() < 0.7) return { gen: 'weight', key: `w:${thing[0]}:${m}`, q: `What is the weight of ${thing[0]} with a mass of ${m} kg? Use g = 10 m/s².`, a: W, unit: 'N', o: nums(W, [m, m / 10, W * 10, m + 10]), hint: 'Weight = mass × g.', why: `W = ${m} kg × 10 m/s² = ${W} N.` }
  return { gen: 'weight', key: `wm:${thing[0]}:${m}`, q: `${cap(thing[0])} weighs ${W} N. What is its mass? Use g = 10 m/s².`, a: m, unit: 'kg', o: nums(m, [W, W * 10, m * 2, m + 10]), hint: 'Mass = weight ÷ g.', why: `m = ${W} N ÷ 10 m/s² = ${m} kg.` }
}

const FAULT_FORCE: Record<FaultKind, string> = { normal: 'tension (pulling apart)', reverse: 'compression (pushing together)', 'strike-slip': 'shear (sliding past each other)' }
const fault: Gen = () => {
  const kind = pick(['normal', 'reverse', 'strike-slip'] as FaultKind[])
  const fig: Fig = { f: 'fault', kind }
  const all = Object.keys(FAULT_FORCE) as FaultKind[]
  const how = { normal: 'the block above the fault slid down as the rocks were pulled apart', reverse: 'the block above the fault was pushed up as the rocks were squeezed', 'strike-slip': 'the blocks slid past each other sideways' }[kind]
  if (Math.random() < 0.6) return { gen: 'fault', key: `fa:t:${kind}`, fig, q: 'What type of fault is shown?', a: `${kind} fault`, o: all.filter(k => k !== kind).map(k => `${k} fault`).concat('fold, not a fault'), hint: 'Look at the arrows. Is the block above the slanted fault going down, going up, or are the blocks sliding sideways?', why: `It is a ${kind} fault: ${how}.` }
  return { gen: 'fault', key: `fa:f:${kind}`, fig, q: 'Which kind of stress made this fault?', a: FAULT_FORCE[kind], o: all.filter(k => k !== kind).map(k => FAULT_FORCE[k]).concat('no stress: faults form by themselves'), hint: 'Pulling apart, pushing together, or sliding past?', why: `This is a ${kind} fault: ${how}. That is ${FAULT_FORCE[kind]}.` }
}

const TOWNS = ['San Isidro', 'Santa Rosa', 'Malaya', 'Mabini', 'Del Pilar', 'San Roque', 'Bagong Silang', 'Maligaya']
const quakeTowns: Gen = () => {
  const towns = shuffle(TOWNS).slice(0, 4)
  const lv = shuffle([2, 3, 4, 5, 6, 7]).slice(0, 4)
  const hi = lv.indexOf(Math.max(...lv)), lo = lv.indexOf(Math.min(...lv))
  const table: Table = { head: ['Town', 'Intensity felt (PHIVOLCS scale)'], rows: towns.map((t, i) => [t, ROMAN[lv[i]]]) }
  const pre = 'After an earthquake, people in four towns reported how strongly they felt it.'
  if (Math.random() < 0.6) return { gen: 'quake', key: `qt:${towns}:${lv}:h`, table, pre, q: 'Which town was most likely closest to the epicenter?', a: towns[hi], o: towns.filter((_, i) => i !== hi), hint: 'Shaking is usually strongest near the epicenter and gets weaker farther away.', why: `${towns[hi]} felt Intensity ${ROMAN[lv[hi]]}, the strongest shaking, so it was most likely nearest the epicenter.` }
  return { gen: 'quake', key: `qt:${towns}:${lv}:l`, table, pre, q: 'Which town was most likely farthest from the epicenter?', a: towns[lo], o: towns.filter((_, i) => i !== lo), hint: 'Shaking usually gets weaker the farther you are from the epicenter.', why: `${towns[lo]} felt only Intensity ${ROMAN[lv[lo]]}, the weakest shaking, so it was most likely farthest away.` }
}

// ─── Grade 9 ───

const pulse: Gen = () => {
  const s = pick([10, 15, 20, 30]), bpm = pick([60, 72, 84, 96, 108, 120, 132, 144]), n = (bpm * s) / 60
  const what = pick(['heartbeats', 'pulse beats'])
  return { gen: 'pulse', key: `pu:${s}:${bpm}`, q: `${pick(NAMES)} counts ${n} ${what} in ${s} seconds. What is the heart rate in beats per minute?`, a: bpm, unit: 'beats per minute', o: nums(bpm, [n, n * s, n + 60, bpm + (60 / s) * 2, bpm - (60 / s) * 2], 60 / s), hint: `There are ${60 / s} lots of ${s} seconds in one minute.`, why: `60 ÷ ${s} = ${60 / s}. ${n} × ${60 / s} = ${bpm} beats per minute.` }
}

interface Trait { org: string; one: string; trait: string; dom: string; rec: string; A: string }
const punnett: Gen = c => {
  const t: Trait = pick(c.traits)
  const A = t.A, a = A.toLowerCase()
  const gts = [A + A, A + a, a + a]
  const p1 = pick(gts), p2 = pick(gts)
  const sortG = (g: string) => (g[0] === a && g[1] === A ? A + a : g)
  // The square's top is parent 2 and its side is parent 1: box (row r, column k) = side[r] + top[k].
  const sq = [sortG(p1[0] + p2[0]), sortG(p1[0] + p2[1]), sortG(p1[1] + p2[0]), sortG(p1[1] + p2[1])]
  const boxes = sq
  const domN = boxes.filter(b => b.includes(A)).length
  const hetN = boxes.filter(b => b === A + a).length
  const ph = (g: string) => (g.includes(A) ? t.dom : t.rec)
  const pre = `In ${t.org}, the allele for ${t.dom} ${t.trait} (${A}) is dominant over the allele for ${t.rec} ${t.trait} (${a}). ${cap(anG(p1))} ${p1} ${t.one} is crossed with ${anG(p2)} ${p2} ${t.one}.`
  const fig: Fig = { f: 'punnett', top: [p2[0], p2[1]], side: [p1[0], p1[1]], boxes: ['', '', '', ''] }
  const form = pick(['dom', 'rec', 'box', 'ratio', 'het', 'word'])
  const key = `pn:${t.trait}:${p1}:${p2}:${form}`
  const fill = `The four boxes are ${sq.join(', ')}.`
  if (form === 'box') {
    const i = rand(0, 3)
    return { gen: 'punnett', key: key + i, pre, fig: { ...fig, boxes: sq, mark: i }, q: 'Which genotype goes in the box marked “?”', a: sq[i], o: gts.filter(g => g !== sq[i]), hint: 'Each box gets one allele from the top and one from the side.', why: `The box takes ${i < 2 ? p1[0] : p1[1]} from the side and ${i % 2 ? p2[1] : p2[0]} from the top: ${sq[i]}.` }
  }
  if (form === 'ratio') {
    const r = domN === 4 ? `all ${t.dom}` : domN === 0 ? `all ${t.rec}` : domN === 2 ? `1 ${t.dom} : 1 ${t.rec}` : `${domN} ${t.dom} : ${4 - domN} ${t.rec}`
    const o = [`all ${t.dom}`, `all ${t.rec}`, `3 ${t.dom} : 1 ${t.rec}`, `1 ${t.dom} : 1 ${t.rec}`, `1 ${t.dom} : 3 ${t.rec}`].filter(x => x !== r)
    return { gen: 'punnett', key, pre, fig, q: `What is the expected ratio of ${t.dom} to ${t.rec} offspring?`, a: r, o, hint: 'Fill in the four boxes. Any box with a capital letter shows the dominant trait.', why: `${fill} ${domN} of 4 have ${A}, so ${r}.` }
  }
  if (form === 'het') return { gen: 'punnett', key, pre, fig, q: 'What percent of the offspring are expected to be heterozygous?', a: hetN * 25, unit: '%', o: [0, 25, 50, 75, 100].filter(v => v !== hetN * 25), hint: `Heterozygous means one of each allele: ${A}${a}.`, why: `${fill} ${hetN} of 4 are ${A}${a}: ${hetN * 25}%.` }
  const want = form === 'rec' ? t.rec : t.dom
  const k = form === 'rec' ? 4 - domN : domN
  return { gen: 'punnett', key, pre, fig: form === 'word' ? undefined : fig, ups: form === 'word', q: `What percent of the offspring are expected to be ${want}?`, a: k * 25, unit: '%', o: [0, 25, 50, 75, 100].filter(v => v !== k * 25), hint: form === 'word' ? 'Draw a Punnett square: one parent’s alleles across the top, the other’s down the side.' : `Fill in the four boxes. ${form === 'rec' ? `Only ${a}${a} shows the recessive trait.` : `Any box with ${A} shows the dominant trait.`}`, why: `${fill} ${k} of 4 are ${want} (${boxes.map(ph).join(', ')}): ${k * 25}%.` }
}

const DOT_EL = [3, 11, 19, 12, 20, 13, 7, 8, 9, 15, 16, 17, 6, 14, 10, 18]
const dots: Gen = () => {
  const z = pick(DOT_EL), v = valence(z), { period, group } = place(z)
  const fig: Fig = { f: 'dots', sym: SYMS[z], n: v }
  const metal = [3, 11, 19, 12, 20, 13].includes(z), noble = z === 10 || z === 18
  const form = pick(noble || z === 6 || z === 14 ? ['which', 'count'] : ['which', 'gl', 'gl', 'count'])
  if (form === 'count') return { gen: 'dots', key: `do:c:${z}`, fig, q: `How many valence electrons does ${elementName(z)} have?`, a: v, o: nums(v, [z, 8 - v, period, v + 1].filter(x => x !== v && x <= 20)), hint: 'Count the dots around the symbol.', why: v === 1 ? 'There is 1 dot: 1 valence electron.' : `There are ${v} dots, one for each valence electron.` }
  if (form === 'gl') {
    const k = metal ? v : 8 - v
    const ans = `${metal ? 'loses' : 'gains'} ${k} electron${k > 1 ? 's' : ''}`
    const o = ['loses 1 electron', 'loses 2 electrons', 'loses 3 electrons', 'gains 1 electron', 'gains 2 electrons', 'gains 3 electrons'].filter(x => x !== ans)
    const smart = [`${metal ? 'gains' : 'loses'} ${k} electron${k > 1 ? 's' : ''}`, `${metal ? 'gains' : 'loses'} ${8 - k} electron${8 - k > 1 ? 's' : ''}`]
    return { gen: 'dots', key: `do:g:${z}`, fig, q: `To get a full outer shell, what does a ${elementName(z)} atom most likely do?`, a: ans, o: [...smart.filter(x => o.includes(x)), ...shuffle(o)], hint: 'Atoms take the shortest way to 8 outer electrons: lose a few, or gain a few.', why: metal ? `${cap(elementName(z))} has ${v} valence electron${v > 1 ? 's' : ''}. Losing ${v} is easier than gaining ${8 - v}, so it forms a ${v}+ ion.` : `${cap(elementName(z))} has ${v} valence electrons. Gaining ${8 - v} is easier than losing ${v}, so it forms a ${8 - v}− ion.` }
  }
  const same = ELEM.filter(e => e.z !== z && place(e.z).group === group).map(e => e.name)
  const rowmates = ELEM.filter(e => place(e.z).period === period && e.z !== z).map(e => e.name)
  return { gen: 'dots', key: `do:w:${z}`, fig: { f: 'dots', sym: 'X', n: v }, q: `X stands for an element in period ${period}. This is its electron-dot structure. Which element is it?`, a: elementName(z), o: [...shuffle(rowmates).slice(0, 2), ...same], hint: 'The number of dots is the number of valence electrons. In a period, that number goes up by one from left to right (groups 1, 2, 13 to 18).', why: `${v} valence electron${v > 1 ? 's' : ''} in period ${period}: ${elementName(z)} (group ${group}).` }
}

const METALS = [[3, 1], [11, 1], [19, 1], [12, 2], [20, 2], [13, 3]] as const
const NONMET = [[9, 1, 'fluoride'], [17, 1, 'chloride'], [8, 2, 'oxide'], [16, 2, 'sulfide'], [7, 3, 'nitride']] as const
/** “a” or “an” before a genotype read letter by letter: an Rr plant, a Tt plant. */
const anG = (g: string) => ('AEFHILMNORSX'.includes(g[0].toUpperCase()) ? 'an' : 'a')
const SUB = '₀₁₂₃₄₅₆₇₈₉'
const sub = (n: number) => (n === 1 ? '' : String(n).split('').map(d => SUB[+d]).join(''))
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
const REAL = ['LiN₃', 'NaN₃', 'KN₃', 'NaN', 'Li₂O₂', 'Na₂O₂', 'K₂O₂', 'KO₂', 'NaO₂', 'MgO₂', 'CaO₂', 'Na₂S₂', 'K₂S₂', 'CaS₂', 'MgS₂']
const formula: Gen = () => {
  const [mz, mq] = pick([...METALS]), [nz, nq, nn] = pick([...NONMET])
  const g = gcd(mq, nq), x = nq / g, y = mq / g
  const M = SYMS[mz], N = SYMS[nz]
  const f = (a: number, b: number) => `${M}${sub(a)}${N}${sub(b)}`
  const ans = f(x, y)
  // Leave out wrong choices that are real compounds of other ions (azides, peroxides, superoxides), and NaN, which reads like an error.
  const o = [...new Set([f(y, x), f(1, 1), f(mq, nq), f(nq, mq), f(x, y + 1), f(x + 1, y), f(x + 1, y + 1), f(x, y + 2)])].filter(v => v !== ans && !REAL.includes(v))
  return { gen: 'formula', key: `fo:${mz}:${nz}`, q: `${cap(elementName(mz))} (${M}) forms ions with a ${mq}+ charge. ${cap(elementName(nz))} (${N}) forms ions with a ${nq}− charge. What is the formula of ${elementName(mz)} ${nn}?`, a: ans, o, hint: 'The total positive charge must equal the total negative charge. Cross the charges over and simplify.', why: `${M} is ${mq}+ and ${N} is ${nq}−. ${x} × ${mq}+ = ${x * mq}+ balances ${y} × ${nq}− = ${y * nq}−, so the formula is ${ans}.` }
}

// Aluminum is left out: its compounds with some nonmetals (AlCl₃) are not simply ionic.
const BOND_M = [3, 11, 19, 12, 20], BOND_N = [1, 6, 7, 8, 9, 15, 16, 17]
const bond: Gen = () => {
  const ionic = Math.random() < 0.5
  const pair = ionic ? [pick(BOND_M), pick([7, 8, 9, 16, 17])] : shuffle(BOND_N).slice(0, 2)
  if (!ionic && pair.includes(1) && pair.every(z => z === 1)) return bond(null)
  const [a, b] = pair.map(elementName)
  const ans = ionic ? 'ionic bond' : 'covalent bond'
  return { gen: 'bond', key: `bo:${pair.sort().join()}`, q: `What kind of bond forms between ${a} and ${b}?`, a: ans, o: [ionic ? 'covalent bond' : 'ionic bond', 'metallic bond', 'no bond: they do not react'], hint: 'A metal with a nonmetal: electrons move from one to the other. Two nonmetals: electrons are shared.', why: ionic ? `${cap(a)} is a metal and ${b} is a nonmetal. The metal gives electrons to the nonmetal, so the ions attract: an ionic bond.` : `${cap(a)} and ${b} are both nonmetals. They share electrons: a covalent bond.` }
}

const work: Gen = () => {
  const form = pick(['W', 'W', 'P', 'Pl'])
  if (form === 'W') {
    const F = pick([10, 20, 25, 50, 100, 150, 200]), d = pick([2, 3, 4, 5, 10])
    const ctx = pick(['pushes a cart', 'pulls a sled of coconuts', 'pushes a stalled tricycle', 'drags a box of books'])
    return { gen: 'work', key: `wk:${F}:${d}`, q: `${pick(NAMES)} ${ctx} with a force of ${F} N for ${d} m in the direction of the push. How much work is done?`, a: F * d, unit: 'J', o: nums(F * d, [F + d, F / d, F * d * 2, F]), hint: 'Work = force × distance (along the force).', why: `W = ${F} N × ${d} m = ${F * d} J.` }
  }
  if (form === 'P') {
    const t = pick([2, 4, 5, 10, 20]), P = pick([10, 20, 25, 50, 100]), W = P * t
    return { gen: 'work', key: `pw:${W}:${t}`, q: `A motor does ${W} J of work in ${t} s. What is its power?`, a: P, unit: 'W', o: nums(P, [W * t, W - t, P * 2, W]), hint: 'Power = work ÷ time.', why: `P = ${W} J ÷ ${t} s = ${P} W.` }
  }
  const m = pick([20, 40, 50, 60]), h = pick([2, 3, 4, 5]), t = pick([2, 4, 5, 10, 20]), W = m * 10 * h
  if (W % t) return work(null)
  return { gen: 'work', key: `pl:${m}:${h}:${t}`, ups: true, q: `A ${m} kg student climbs stairs ${h} m high in ${t} s. What is the student’s power? Use g = 10 m/s².`, a: W / t, unit: 'W', o: nums(W / t, [(m * h) / t, W, W * t, m * h]), hint: 'Work = weight × height (weight = m × g). Then power = work ÷ time.', why: `Weight = ${m} × 10 = ${m * 10} N. Work = ${m * 10} × ${h} = ${W} J. Power = ${W} ÷ ${t} = ${W / t} W.` }
}

const kepe: Gen = () => {
  const form = pick(['ke', 'ke', 'pe', 'pe', 'fall'])
  if (form === 'ke') {
    const m = pick([2, 4, 6, 10, 20, 50, 60]), v = pick([2, 3, 4, 5, 10]), ke = (m * v * v) / 2
    const what = pick(['a cart', 'a ball', 'a runner', 'a bicycle and rider'])
    return { gen: 'kepe', key: `ke:${m}:${v}`, q: `What is the kinetic energy of ${what} with a mass of ${m} kg moving at ${v} m/s?`, a: ke, unit: 'J', o: nums(ke, [m * v * v, (m * v) / 2, m * v, ke * 2]), hint: 'KE = ½ × m × v². Square the speed first.', why: `KE = ½ × ${m} × ${v}² = ½ × ${m} × ${v * v} = ${ke} J.` }
  }
  if (form === 'pe') {
    const m = pick([1, 2, 5, 10, 20, 50]), h = pick([2, 3, 5, 10, 20]), pe = m * 10 * h
    const what = pick(['a coconut on a tree', 'a pail of water on a roof', 'a box on a shelf', 'a bag of rice on a loft'])
    return { gen: 'kepe', key: `pe:${m}:${h}`, q: `What is the potential energy of ${what}, ${h} m above the ground, with a mass of ${m} kg? Use g = 10 m/s².`, a: pe, unit: 'J', o: nums(pe, [m * h, pe / 2, pe * 10, m * 10]), hint: 'PE = m × g × h.', why: `PE = ${m} × 10 × ${h} = ${pe} J.` }
  }
  const [h, v] = pick([[5, 10], [20, 20], [45, 30], [1.8, 6], [3.2, 8], [0.8, 4]])
  const m = pick([1, 2, 4])
  if (Math.random() < 0.5) return { gen: 'kepe', key: `fa:e:${h}:${m}`, ups: true, q: `A ${m} kg coconut falls from ${h} m. Ignoring air resistance, what is its kinetic energy just before it hits the ground? Use g = 10 m/s².`, a: r2(m * 10 * h), unit: 'J', o: nums(r2(m * 10 * h), [m * h, r2(m * 5 * h), r2(m * 10 * h * 2), m * 10]), hint: 'Energy is conserved: the potential energy at the top becomes kinetic energy at the bottom.', why: `PE at the top = ${m} × 10 × ${h} = ${r2(m * 10 * h)} J. All of it becomes KE.` }
  return { gen: 'kepe', key: `fa:v:${h}`, ups: true, q: `An object falls from rest from ${h} m. Ignoring air resistance, how fast is it moving just before it lands? Use g = 10 m/s².`, a: v, unit: 'm/s', o: nums(v, [h * 10, r2(h * 2), v * 2, r2(v / 2)]), hint: 'Set m g h = ½ m v². The mass cancels, so v² = 2 g h.', why: `v² = 2 × 10 × ${h} = ${r2(20 * h)}, so v = ${v} m/s.` }
}

const lapse: Gen = () => {
  const base = pick([26, 28, 30, 32]), alt = pick([500, 1000, 1500, 2000, 2500]), drop = (6 * alt) / 1000, top = base - drop
  if (Math.random() < 0.6) return { gen: 'lapse', key: `la:t:${base}:${alt}`, q: `Air gets about 6 °C cooler for every 1,000 m you go up. It is ${base} °C at the coast. About how warm is it on a mountain ${fmt(alt)} m high?`, a: top, unit: '°C', o: nums(top, [base - 6, base + drop, drop, top - 6, top + 3]), hint: 'Find how many lots of 1,000 m, then take away 6 °C for each.', why: `${fmt(alt)} m is ${alt / 1000} × 1,000 m. ${alt / 1000} × 6 = ${drop} °C cooler. ${base} − ${drop} = ${top} °C.` }
  return { gen: 'lapse', key: `la:h:${base}:${alt}`, ups: true, q: `Air gets about 6 °C cooler for every 1,000 m you go up. It is ${base} °C at sea level and ${top} °C on a mountain top. About how high is the mountain?`, a: alt, unit: 'm', o: nums(alt, [drop * 100, alt * 2, alt + 500, alt - 500, drop * 1000], 500), hint: 'How many degrees cooler is it? Each 6 °C is 1,000 m.', why: `${base} − ${top} = ${drop} °C. ${drop} ÷ 6 = ${alt / 1000}, so about ${fmt(alt)} m.` }
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/** Rough monthly rainfall (mm) for a town in western Luzon: dry from December to April, wettest with the Habagat. */
const RAIN = [50, 50, 50, 50, 150, 300, 400, 450, 350, 200, 150, 100]
const rain: Gen = () => {
  const start = pick([0, 3, 6]), cats = MONTHS.slice(start, start + 6)
  const vals = cats.map((_, k) => Math.min(500, Math.max(50, RAIN[start + k] + pick([-50, 0, 0, 50]))))
  const mx = Math.max(...vals), mn = Math.min(...vals)
  const fig: Fig = { f: 'bars', cats, vals, ylab: 'Rainfall (mm)', ystep: 50, ymax: 500 }
  const pre = `The graph shows the usual rainfall in a town in western Luzon from ${cats[0]} to ${cats[5]}.`
  const forms = ['diff', ...(vals.filter(v => v === mx).length === 1 ? ['wet'] : []), ...(vals.filter(v => v === mn).length === 1 ? ['dry'] : [])]
  const form = pick(forms)
  if (form === 'wet') { const i = vals.indexOf(mx); return { gen: 'rain', key: `ra:${start}:${vals}:w`, fig, pre, q: 'Which month had the most rain?', a: cats[i], o: cats.filter((_, j) => j !== i), hint: 'Find the tallest bar.', why: `${cats[i]} has the tallest bar: ${mx} mm.` } }
  if (form === 'dry') { const i = vals.indexOf(mn); return { gen: 'rain', key: `ra:${start}:${vals}:d`, fig, pre, q: 'Which month had the least rain?', a: cats[i], o: cats.filter((_, j) => j !== i), hint: 'Find the shortest bar.', why: `${cats[i]} has the shortest bar: ${mn} mm.` } }
  const pairs: [number, number][] = []
  vals.forEach((v, i) => vals.forEach((w, j) => { if (v > w) pairs.push([i, j]) }))
  if (!pairs.length) return rain(null)
  const [i, j] = pick(pairs), d = vals[i] - vals[j]
  return { gen: 'rain', key: `ra:${start}:${vals}:x${i}${j}`, fig, pre, q: `How much more rain fell in ${cats[i]} than in ${cats[j]}?`, a: d, unit: 'mm', o: nums(d, [vals[i] + vals[j], vals[i], vals[j], d + 50], 50), hint: 'Read both bars. Each line is 50 mm. Then subtract.', why: `${vals[i]} − ${vals[j]} = ${d} mm.` }
}

// ─── Grade 10 ───

/** Balanced equations as [coefficient, formula] lists for each side, with the reaction type. */
const RXN: { l: [number, string][]; r: [number, string][] }[] = [
  { l: [[2, 'H₂'], [1, 'O₂']], r: [[2, 'H₂O']] },
  { l: [[1, 'N₂'], [3, 'H₂']], r: [[2, 'NH₃']] },
  { l: [[1, 'CH₄'], [2, 'O₂']], r: [[1, 'CO₂'], [2, 'H₂O']] },
  { l: [[2, 'Na'], [1, 'Cl₂']], r: [[2, 'NaCl']] },
  { l: [[2, 'Mg'], [1, 'O₂']], r: [[2, 'MgO']] },
  { l: [[4, 'Fe'], [3, 'O₂']], r: [[2, 'Fe₂O₃']] },
  { l: [[2, 'KClO₃']], r: [[2, 'KCl'], [3, 'O₂']] },
  { l: [[2, 'H₂O₂']], r: [[2, 'H₂O'], [1, 'O₂']] },
  { l: [[1, 'Zn'], [2, 'HCl']], r: [[1, 'ZnCl₂'], [1, 'H₂']] },
  { l: [[1, 'Mg'], [2, 'HCl']], r: [[1, 'MgCl₂'], [1, 'H₂']] },
  { l: [[2, 'Al'], [3, 'CuCl₂']], r: [[2, 'AlCl₃'], [3, 'Cu']] },
  { l: [[1, 'C₃H₈'], [5, 'O₂']], r: [[3, 'CO₂'], [4, 'H₂O']] },
  { l: [[2, 'C₂H₆'], [7, 'O₂']], r: [[4, 'CO₂'], [6, 'H₂O']] },
  { l: [[2, 'Al'], [3, 'Cl₂']], r: [[2, 'AlCl₃']] },
  { l: [[4, 'Al'], [3, 'O₂']], r: [[2, 'Al₂O₃']] },
  { l: [[2, 'HgO']], r: [[2, 'Hg'], [1, 'O₂']] },
  { l: [[1, 'CaCl₂'], [1, 'Na₂CO₃']], r: [[1, 'CaCO₃'], [2, 'NaCl']] },
  { l: [[1, 'C₆H₁₂O₆'], [6, 'O₂']], r: [[6, 'CO₂'], [6, 'H₂O']] },
  { l: [[2, 'NaHCO₃']], r: [[1, 'Na₂CO₃'], [1, 'H₂O'], [1, 'CO₂']] },
  { l: [[2, 'Li'], [2, 'H₂O']], r: [[2, 'LiOH'], [1, 'H₂']] },
  { l: [[1, 'BaCl₂'], [1, 'Na₂SO₄']], r: [[1, 'BaSO₄'], [2, 'NaCl']] },
  { l: [[2, 'H₂O']], r: [[2, 'H₂'], [1, 'O₂']] },
  { l: [[1, 'CaO'], [1, 'H₂O']], r: [[1, 'Ca(OH)₂']] },
  { l: [[2, 'K'], [2, 'H₂O']], r: [[2, 'KOH'], [1, 'H₂']] },
]
export const RXN_COUNT = RXN.length
const side = (s: [number, string][], hide?: number, base = 0) => s.map(([k, f], i) => `${i + base === hide ? '□' : k === 1 ? '' : k}${f}`).join(' + ')
const balance: Gen = () => {
  const ri = rand(0, RXN.length - 1), r = RXN[ri]
  const all = [...r.l, ...r.r]
  const slots = all.map((t, i) => [t[0], i] as const).filter(([k]) => k > 1)
  if (!slots.length) return balance(null)
  const [k, hide] = pick(slots)
  const eq = `${side(r.l, hide)} → ${side(r.r, hide, r.l.length)}`
  const full = `${side(r.l)} → ${side(r.r)}`
  return { gen: 'balance', key: `ba:${ri}:${hide}`, q: `What number goes in the box to balance the equation?\n${eq}`, a: k, o: nums(k, [k + 1, k - 1, k * 2, k + 2].filter(v => v >= 1)), hint: 'Count each kind of atom on both sides. The numbers must match.', why: `Balanced: ${full}. Every kind of atom is the same in number on both sides.` }
}

const MASS = [
  { l: ['magnesium', 'oxygen'], r: 'magnesium oxide', m: [24, 16] },
  { l: ['carbon', 'oxygen'], r: 'carbon dioxide', m: [12, 32] },
  { l: ['hydrogen', 'oxygen'], r: 'water', m: [4, 32] },
  { l: ['iron', 'sulfur'], r: 'iron sulfide', m: [56, 32] },
  { l: ['sodium', 'chlorine'], r: 'sodium chloride', m: [46, 71] },
  { l: ['calcium', 'oxygen'], r: 'calcium oxide', m: [80, 32] },
]
const massCons: Gen = () => {
  const x = pick(MASS), k = pick([1, 2, 3, 5]), [a, b] = x.m.map(v => v * k), c = a + b
  if (Math.random() < 0.6) return { gen: 'mass', key: `ma:p:${x.r}:${k}`, q: `${a} g of ${x.l[0]} reacts completely with ${b} g of ${x.l[1]} to make ${x.r}. What mass of ${x.r} forms?`, a: c, unit: 'g', o: nums(c, [Math.abs(a - b), a, b, c * 2]), hint: 'Law of conservation of mass: the mass of the products equals the mass of the reactants.', why: `${a} g + ${b} g = ${c} g. Atoms are rearranged, not created or destroyed.` }
  return { gen: 'mass', key: `ma:r:${x.r}:${k}`, q: `${a} g of ${x.l[0]} reacts completely with ${x.l[1]} and makes ${c} g of ${x.r}. How much ${x.l[1]} reacted?`, a: b, unit: 'g', o: nums(b, [c + a, a, c, Math.abs(b - 4)]), hint: 'The mass of the products equals the mass of the reactants.', why: `${c} g − ${a} g = ${b} g of ${x.l[1]}.` }
}

const waveEq: Gen = () => {
  const form = pick(['v', 'v', 'f', 'l', 'sound'])
  if (form === 'sound') {
    const [f, l] = pick([[170, 2], [340, 1], [680, 0.5], [85, 4], [1360, 0.25]])
    return { gen: 'waveq', key: `wq:s:${f}`, q: `Sound travels at about 340 m/s in air. What is the wavelength of a ${f} Hz sound?`, a: l, unit: 'm', o: nums(l, [340 * f, f / 340, l * 2, l / 2].map(r2)), hint: 'v = f × λ, so λ = v ÷ f.', why: `λ = 340 ÷ ${f} = ${l} m.` }
  }
  const f = pick([2, 4, 5, 10, 20, 50]), l = pick([0.5, 1, 2, 3, 4, 5]), v = r2(f * l)
  const ctx = pick(['A wave on a rope', 'A water wave in a basin', 'A wave on a slinky'])
  if (form === 'v') return { gen: 'waveq', key: `wq:v:${f}:${l}`, q: `${ctx} has a frequency of ${f} Hz and a wavelength of ${l} m. What is its speed?`, a: v, unit: 'm/s', o: nums(v, [r2(f / l), r2(l / f), f + l, v * 2]), hint: 'Wave speed = frequency × wavelength (v = f λ).', why: `v = ${f} Hz × ${l} m = ${v} m/s.` }
  if (form === 'f') return { gen: 'waveq', key: `wq:f:${f}:${l}`, q: `${ctx} travels at ${v} m/s with a wavelength of ${l} m. What is its frequency?`, a: f, unit: 'Hz', o: nums(f, [r2(v * l), r2(l / v), f * 2, v].filter(x => x !== f)), hint: 'f = v ÷ λ.', why: `f = ${v} ÷ ${l} = ${f} Hz.` }
  return { gen: 'waveq', key: `wq:l:${f}:${l}`, q: `${ctx} travels at ${v} m/s with a frequency of ${f} Hz. What is its wavelength?`, a: l, unit: 'm', o: nums(l, [r2(v * f), r2(f / v), l * 2, v].filter(x => x !== l)), hint: 'λ = v ÷ f.', why: `λ = ${v} ÷ ${f} = ${l} m.` }
}

const waveFig: Gen = () => {
  const amp = pick([1, 2, 3]), wl = pick([4, 6, 8]), waves = wl === 8 ? pick([1, 2]) : pick([2, 3]), per = pick([1, 2, 5]), unit = 'cm'
  const fig: Fig = { f: 'wave', amp, wl, waves, unit, per }
  const form = pick(['amp', 'wl', 'wl', 'n', 'v'])
  if (form === 'amp') return { gen: 'wavefig', key: `wf:a:${amp}:${wl}:${waves}:${per}`, fig, q: 'What is the amplitude of this wave?', a: amp * per, unit, o: nums(amp * per, [amp * 2 * per, wl * per, amp, (amp + 1) * per], per), hint: 'Amplitude is from the middle line up to a crest (not from crest to trough).', why: `A crest is ${amp} square${amp > 1 ? 's' : ''} above the middle line. ${amp} × ${per} cm = ${amp * per} cm.` }
  if (form === 'wl') return { gen: 'wavefig', key: `wf:l:${amp}:${wl}:${waves}:${per}`, fig, q: 'What is the wavelength of this wave?', a: wl * per, unit, o: nums(wl * per, [(wl / 2) * per, wl * waves * per, amp * 2 * per, wl], per), hint: 'Wavelength is the length of one whole wave: crest to the next crest.', why: `One whole wave is ${wl} squares long. ${wl} × ${per} cm = ${wl * per} cm.` }
  if (form === 'n') return { gen: 'wavefig', key: `wf:n:${amp}:${wl}:${waves}`, fig, q: 'How many complete waves are shown?', a: waves, o: nums(waves, [waves * 2, waves + 1, waves - 1, wl].filter(v => v !== waves && v <= 12)), hint: 'Count the crests (the tops).', why: `There are ${waves} crests and ${waves} troughs: ${waves} complete waves.` }
  const t = pick([1, 2]), f = waves / t, v = r2(f * wl * per)
  return { gen: 'wavefig', key: `wf:v:${amp}:${wl}:${waves}:${per}:${t}`, ups: true, fig, q: `The waves shown pass a point in ${t} s. What is the wave speed?`, a: v, unit: 'cm/s', o: nums(v, [wl * per, r2(wl * per * waves * t), r2(v / 2), v * 2].filter(x => x !== v)), hint: 'Frequency = waves ÷ time. Then speed = frequency × wavelength.', why: `f = ${waves} ÷ ${t} = ${f} Hz. λ = ${wl * per} cm. v = ${f} × ${wl * per} = ${v} cm/s.` }
}

const PLATE_ANS: Record<PlateKind, { type: string; forms: string; wrong: string[] }> = {
  div: { type: 'divergent', forms: 'a mid-ocean ridge, where new ocean floor is made', wrong: ['a deep ocean trench', 'high folded mountains', 'a chain of volcanic islands'] },
  oc: { type: 'convergent', forms: 'a deep trench and a line of volcanoes on the land', wrong: ['a mid-ocean ridge', 'a rift valley with new ocean floor', 'only a crack with no volcanoes'] },
  oo: { type: 'convergent', forms: 'a deep trench and an arc of volcanic islands', wrong: ['a mid-ocean ridge', 'high folded mountains with no volcanoes', 'a rift valley'] },
  cc: { type: 'convergent', forms: 'high folded mountains', wrong: ['a deep ocean trench', 'a mid-ocean ridge', 'a chain of volcanic islands'] },
  tr: { type: 'transform', forms: 'a long fault where earthquakes happen, with no volcanoes', wrong: ['a deep ocean trench', 'a mid-ocean ridge', 'high folded mountains'] },
}
const boundary: Gen = () => {
  const kind = pick(['div', 'oc', 'oo', 'cc', 'tr'] as PlateKind[]), p = PLATE_ANS[kind]
  const fig: Fig = { f: 'plate', kind }
  if (Math.random() < 0.5) return { gen: 'boundary', key: `pb:t:${kind}`, fig, q: 'What type of plate boundary is shown?', a: `${p.type} boundary`, o: ['divergent', 'convergent', 'transform'].filter(t => t !== p.type).map(t => `${t} boundary`).concat('not a boundary: one plate'), hint: 'Apart: divergent. Together: convergent. Sliding past: transform.', why: `The plates are ${kind === 'div' ? 'moving apart' : kind === 'tr' ? 'sliding past each other' : 'moving toward each other'}, so it is a ${p.type} boundary.` }
  return { gen: 'boundary', key: `pb:f:${kind}`, fig, q: 'What feature most likely forms at this boundary?', a: cap(p.forms), o: p.wrong.map(cap), hint: kind === 'cc' ? 'Neither continent sinks: the crust crumples up.' : kind === 'div' ? 'Magma rises where the plates pull apart.' : kind === 'tr' ? 'The plates grind past each other; no crust is made or destroyed.' : 'Where an ocean plate sinks, it makes a trench; melting below feeds volcanoes.', why: `At this ${p.type} boundary you get ${p.forms}.` }
}

const plateSpeed: Gen = () => {
  const r = pick([2, 3, 4, 5, 6, 8, 10])
  if (Math.random() < 0.5) { const t = pick([100, 1000, 10000]), a = (r * t) / 100; return { gen: 'pspeed', key: `ps:m:${r}:${t}`, q: `A plate moves about ${r} cm a year. About how many meters does it move in ${fmt(t)} years?`, a, unit: 'm', o: nums(a, [r * t, (r * t) / 1000, a * 10, a / 10].map(r2).filter(v => v !== a)), hint: 'Multiply to get centimeters, then divide by 100 to get meters.', why: `${r} × ${fmt(t)} = ${fmt(r * t)} cm = ${fmt(a)} m.` } }
  const my = pick([1, 2, 5, 10]), a = r * my * 10
  return { gen: 'pspeed', key: `ps:k:${r}:${my}`, ups: true, q: `A plate moves about ${r} cm a year. About how many kilometers does it move in ${my} million years?`, a, unit: 'km', o: nums(a, [a * 10, a / 10, r * my, a * 100].map(r2).filter(v => v !== a)), hint: '1 km = 100,000 cm. Multiply first, then change the units.', why: `${r} cm × ${fmt(my * 1000000)} = ${fmt(r * my * 1000000)} cm = ${fmt(a)} km.` }
}

interface SelSet { org: string; place: string; win: string; lose: string; who: string; why: string; wrongWhy: string[] }
const selection: Gen = c => {
  const s: SelSet = pick(c.selection)
  const g = [1, 5, 10, 15, 20]
  const start = pick([60, 70, 80]), stp = pick([10, 15])
  const lose = g.map((_, i) => Math.max(5, start - stp * i)), win = lose.map(v => 100 - v)
  const table: Table = { head: ['Generation', `${cap(s.lose)} (%)`, `${cap(s.win)} (%)`], rows: g.map((x, i) => [x, lose[i], win[i]]) }
  const pre = `${cap(s.org)} live ${s.place}. The table shows what percent of the population is ${s.lose} or ${s.win} over many generations.`
  const form = pick(['which', 'why', 'next'])
  if (form === 'which') return { gen: 'select', key: `se:${s.org}:${start}:${stp}:w`, table, pre, q: 'Which form is better suited to this place?', a: `the ${s.win} ones`, o: [`the ${s.lose} ones`, 'neither: the numbers are random', 'both are equally suited'], hint: 'Which form makes up more of the population as time goes on?', why: `The ${s.win} ones went from ${win[0]}% to ${win[4]}%: more of them survive and reproduce.` }
  if (form === 'next') return { gen: 'select', key: `se:${s.org}:${start}:${stp}:n`, table, pre, q: `If nothing changes in this place, what will most likely happen to the ${s.lose} ones?`, a: 'They will keep getting fewer.', o: ['They will get more common again.', 'They will turn into the other form.', 'They will stay the same.'], hint: 'Look at the trend in the table.', why: `${cap(s.who)} catch more of the ${s.lose} ones, so they will most likely keep getting fewer.` }
  return { gen: 'select', key: `se:${s.org}:${start}:${stp}:y`, table, pre, q: `Why did the ${s.win} form become more common?`, a: s.why, o: s.wrongWhy, hint: 'Natural selection: which ones survive long enough to have young?', why: s.why }
}

/** Every question maker, by the name a lesson's `mix` uses. */
export const GENS: Record<string, Gen> = {
  sort, seq, trend, vars, mag, cell, conc, solub, speed, disp, avg: avgSpeed, dt: dtGraph, latlong,
  chain, energy10, atom, ion, ptable, fma, net: netForce, weight, fault, quake: quakeTowns,
  pulse, punnett, dots, formula, bond, work, kepe, lapse, rain,
  balance, mass: massCons, waveq: waveEq, wavefig: waveFig, boundary, pspeed: plateSpeed, select: selection,
}
