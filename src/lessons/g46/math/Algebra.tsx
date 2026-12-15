// Simple algebraic expressions (Grade 6): writing an expression from words, finding its value, combining like terms,
// one-step equations drawn as bar models, the rule of a pattern, and word problems (a jeepney fare, money left after buying).
// This is the bridge from the Singapore bar model to Grade 7 algebra: the unknown is a bar labeled n.
import { BarModel } from '../../g23/math/Bar'
import { choices, engine46, fmt, names2, near, pick, rand, shuffle, T, type D46, type Draw } from './kit'
import type { Item } from '../../parts'

type Kind = 'write' | 'eval' | 'like' | 'solve' | 'pattern' | 'word'
type Form = 'n+a' | 'n-a' | 'a*n' | 'n/a' | 'a*n+b' | 'a*n-b' | 'a-n'
interface Story { op: 'expr' | 'eval'; form: Form; en: string; a: [number, number]; b?: [number, number]; n?: [number, number]; money?: boolean; unit?: string }
export interface AlgebraContent { kinds: Kind[]; cue: Record<string, string>; names: string[]; letters: string[]; stories: Story[] }

const show = (f: Form, a: number, b: number, x: string): string => {
  switch (f) {
    case 'n+a': return `${x} + ${a}`
    case 'n-a': return `${x} − ${a}`
    case 'a-n': return `${a} − ${x}`
    case 'a*n': return `${a}${x}`
    case 'n/a': return `${x} ÷ ${a}`
    case 'a*n+b': return `${a}${x} + ${b}`
    default: return `${a}${x} − ${b}`
  }
}
const value = (f: Form, a: number, b: number, n: number): number => {
  switch (f) {
    case 'n+a': return n + a
    case 'n-a': return n - a
    case 'a-n': return a - n
    case 'a*n': return a * n
    case 'n/a': return n / a
    case 'a*n+b': return a * n + b
    default: return a * n - b
  }
}
/** Expressions a learner might pick by mistake for each form. */
const MIX: Record<Form, Form[]> = { 'n+a': ['a*n', 'n-a', 'a-n'], 'n-a': ['a-n', 'n+a', 'a*n'], 'a-n': ['n-a', 'n+a', 'a*n'], 'a*n': ['n+a', 'n/a', 'a*n+b'], 'n/a': ['a*n', 'n-a', 'a-n'], 'a*n+b': ['a*n-b', 'n+a', 'a*n'], 'a*n-b': ['a*n+b', 'n-a', 'a*n'] }

const WORDS: Record<Form, string> = {
  'n+a': '{a} more than {x}', 'n-a': '{a} less than {x}', 'a-n': '{x} taken away from {a}', 'a*n': '{a} times {x}', 'n/a': '{x} divided by {a}',
  'a*n+b': '{a} times {x}, plus {b}', 'a*n-b': '{b} less than {a} times {x}',
}

function make(skill: string, c: AlgebraContent, force?: string): Item {
  const kind = (force ?? pick(c.kinds)) as Kind
  const fil = c.cue[kind]
  const x = pick(c.letters)
  if (kind === 'write') {
    const f = pick(Object.keys(WORDS) as Form[])
    const a = rand(2, 12), b = rand(1, 9)
    const ans = show(f, a, b, x)
    const wrong = [...MIX[f].map(g => show(g, a, b, x)), f === 'a*n+b' ? `${a}(${x} + ${b})` : `${x} + ${a} + ${b}`].filter(w => w !== ans)
    const d: D46 = { kind, q: `Which expression means "${T(WORDS[f], { a, b, x })}"?`, fil, fig: f === 'n+a' || f === 'n-a' || f === 'a*n' ? { t: 'expr', f, a, x } : undefined, hint: f === 'n-a' ? `"${a} less than ${x}" starts with ${x} and takes ${a} away.` : f === 'a*n' || f.startsWith('a*n') ? `${a} times ${x} is written ${a}${x}.` : 'Read the words in order and write each operation.', steps: [`"${T(WORDS[f], { a, b, x })}" is written ${ans}.`], v: { f } }
    return { skill, key: `w${f}${a}${b}${x}`, answer: ans, options: choices(ans, shuffle(wrong)), data: d }
  }
  if (kind === 'eval') {
    const f = pick(['n+a', 'n-a', 'a*n', 'n/a', 'a*n+b', 'a*n-b', 'a*n+b'] as Form[])
    const a = rand(2, 9), b = rand(1, 12)
    let n = rand(2, 12)
    if (f === 'n/a') n = a * rand(2, 9)
    if (f === 'n-a' && n <= a) n = a + rand(1, 9)
    const ans = value(f, a, b, n)
    const e = show(f, a, b, x)
    const wrong = [f.startsWith('a*n') ? Number(`${a}${n}`) + (f === 'a*n+b' ? b : f === 'a*n-b' ? -b : 0) : ans + a, f === 'a*n+b' ? a * (n + b) : f === 'a*n-b' ? a * (n - b) : a + n, a + n + b, ans + 1, ans - 1, ...near(ans, 2)].filter(v => v !== ans && Number.isInteger(v))
    const sub = e.replace(new RegExp(`(\\d)${x}`), `$1 × ${n}`).replace(new RegExp(x, 'g'), String(n))
    const d: D46 = { kind, q: `What is the value of ${e} when ${x} = ${n}?`, fil, hint: `Put ${n} in place of ${x}. ${a}${x} means ${a} × ${x}. Multiply or divide before you add or subtract.`, steps: [`${e} = ${sub}`, `= ${fmt(ans)}`], v: { f, a, b, n } }
    return { skill, key: `e${f}${a}${b}${n}`, answer: ans, options: choices(ans, wrong), data: d }
  }
  if (kind === 'like') {
    const a = rand(2, 9), b = rand(1, 9), k = rand(1, 12)
    const type = rand(0, 2)
    let q: string, ans: string, wrong: string[], steps: string[]
    if (type === 0) {
      q = `${a}${x} + ${b}${x}`; ans = `${a + b}${x}`
      wrong = [`${a * b}${x}`, `${a + b}`, `${a}${x} + ${b}`, `${a + b + 1}${x}`]
      steps = [`${a}${x} and ${b}${x} are like terms: ${a} + ${b} = ${a + b}.`, `${q} = ${ans}`]
    } else if (type === 1) {
      const big = a + b
      q = `${big}${x} − ${b}${x} + ${k}`; ans = `${a}${x} + ${k}`
      wrong = [`${a + k}${x}`, `${big + b}${x} + ${k}`, `${a}${x} − ${k}`, `${a + k}`]
      steps = [`Combine the ${x} terms: ${big}${x} − ${b}${x} = ${a}${x}.`, `${k} has no ${x}, so it stays: ${ans}.`]
    } else {
      const m = rand(1, 9)
      q = `${a}${x} + ${k} + ${b}${x} + ${m}`; ans = `${a + b}${x} + ${k + m}`
      wrong = [`${a + b + k + m}${x}`, `${a + b}${x} + ${k * m}`, `${a + k}${x} + ${b + m}`, `${a + b + k + m}`]
      steps = [`${x} terms: ${a}${x} + ${b}${x} = ${a + b}${x}.`, `Numbers: ${k} + ${m} = ${k + m}.`, `${q} = ${ans}`]
    }
    const d: D46 = { kind, q: 'Simplify.', fil, big: q, hint: `Only like terms can be added: ${x} terms with ${x} terms, numbers with numbers.`, steps, v: { type } }
    return { skill, key: `k${q}`, answer: ans, options: choices(ans, wrong.filter(w => w !== ans)), data: d }
  }
  if (kind === 'solve') {
    const f = pick(['n+a', 'n-a', 'a*n', 'n/a'] as Form[])
    const a = rand(2, f === 'a*n' || f === 'n/a' ? 9 : 30)
    const n = f === 'n-a' ? rand(a + 1, a + 40) : rand(2, f === 'a*n' || f === 'n/a' ? 12 : 40)
    const rhs = value(f, a, 0, f === 'n/a' ? n * a : n)
    const ans = f === 'n/a' ? n * a : n
    const e = `${show(f, a, 0, x)} = ${rhs}`
    const wrong = f === 'n+a' ? [rhs + a, rhs, a] : f === 'n-a' ? [rhs - a, rhs, a] : f === 'a*n' ? [rhs - a, rhs * a, rhs + a] : [rhs + a, Math.max(1, Math.round(rhs / a)), rhs - a]
    const undo = f === 'n+a' ? `Take ${a} from both sides: ${x} = ${rhs} − ${a}` : f === 'n-a' ? `Add ${a} to both sides: ${x} = ${rhs} + ${a}` : f === 'a*n' ? `Divide both sides by ${a}: ${x} = ${rhs} ÷ ${a}` : `Multiply both sides by ${a}: ${x} = ${rhs} × ${a}`
    const d: D46 = { kind, q: `Solve for ${x}.`, fil, big: e, fig: { t: 'eq', f, a, rhs, x }, hint: 'Do the opposite operation to both sides: the opposite of + is −, the opposite of × is ÷.', steps: [undo, `${x} = ${ans}`, `Check: put ${ans} in place of ${x}: ${f === 'a*n' ? `${a} × ${ans}` : show(f, a, 0, String(ans))} = ${rhs}.`], v: { f, a, n } }
    return { skill, key: `s${e}`, answer: ans, options: choices(ans, wrong.filter(v => v !== ans && v > 0).concat(near(ans).filter(v => v > 0))), data: d }
  }
  if (kind === 'pattern') {
    const a = rand(2, 6), b = rand(1, 9), minus = Math.random() < 0.3 && a > b
    const f: Form = minus ? 'a*n-b' : 'a*n+b'
    const ns = [1, 2, 3, 4]
    const vs = ns.map(n => value(f, a, b, n))
    const ask = Math.random() < 0.5
    const rule = show(f, a, b, 'n')
    if (ask) {
      const wrong = [`n + ${vs[0] - 1 || a}`, minus ? `${a}n + ${b}` : `${a}n − ${b}`, `${a + 1}n`, `${b}n + ${a}`].filter(w => w !== rule && !sameRule(w, vs))
      const d: D46 = { kind, q: 'Which rule gives the second row from n?', fil, fig: { t: 'table', ns, vs }, figTest: true, hint: `The values go up by ${a} each time, so the rule starts with ${a}n. Then check n = 1.`, steps: [`Each step adds ${a}, so the rule has ${a}n.`, `When n = 1: ${a} × 1 = ${a}, and the table shows ${vs[0]}, so ${minus ? `subtract ${b}` : `add ${b}`}.`, `Rule: ${rule}`], txt: `n: 1, 2, 3, 4 → ${vs.join(', ')}. Which rule?`, v: { a, b } }
      return { skill, key: `pr${rule}`, answer: rule, options: choices(rule, wrong), data: d }
    }
    const n = rand(8, 20), ans = value(f, a, b, n)
    const wrong = [vs[3] + (n - 4), a * n, ans + a, ans - a, Number(`${a}${n}`), ...near(ans)].filter(v => v !== ans && Number.isInteger(v))
    const d: D46 = { kind, q: `The rule is ${rule}. What is the value when n = ${n}?`, fil, fig: { t: 'table', ns, vs }, hint: `Put ${n} in place of n: ${a} × ${n} first.`, steps: [`${rule} with n = ${n}: ${a} × ${n} ${minus ? '−' : '+'} ${b}`, `= ${a * n} ${minus ? '−' : '+'} ${b} = ${ans}`], v: { a, b, n } }
    return { skill, key: `pv${rule}${n}`, answer: ans, options: choices(ans, wrong), data: d }
  }
  const si = rand(0, c.stories.length - 1)
  const s = c.stories[si]
  const [name] = names2(c.names)
  const a = rand(s.a[0], s.a[1]), b = s.b ? rand(s.b[0], s.b[1]) : 0
  const L = x
  if (s.op === 'expr') {
    const ans = show(s.form, a, b, L)
    const wrong = MIX[s.form].map(g => show(g, a, b, L)).filter(w => w !== ans)
    const d: D46 = { kind, q: T(s.en, { name, a: s.money ? '₱' + a : a, b: s.money ? '₱' + b : b, x: L }), fil: c.cue.expr ?? fil, hint: 'Ask: what happens to the unknown amount? Add, take away, multiply or share.', steps: [`The expression is ${ans}.`], fig: s.form === 'n+a' || s.form === 'n-a' || s.form === 'a*n' ? { t: 'expr', f: s.form, a, x: L } : undefined, v: { si } }
    return { skill, key: `x${si}-${a}-${b}-${L}`, answer: ans, options: choices(ans, wrong), data: d }
  }
  const n = s.n ? rand(s.n[0], s.n[1]) : rand(2, 12)
  const ans = value(s.form, a, b, n)
  const e = show(s.form, a, b, L)
  const wrong = [s.form === 'a*n+b' ? a * (n + b) : ans + a, a + b + n, ans + a, ans - b || ans + 2, ...near(ans)].filter(v => v !== ans && v > 0 && Number.isInteger(v))
  const d: D46 = { kind, q: T(s.en, { name, a, b, n, x: L, e }), fil: c.cue.eval ?? fil, money: s.money, unit: s.unit, hint: `Put ${n} in place of ${L} in ${e}. Multiply first.`, steps: [`${e} with ${L} = ${n}`, `= ${e.replace(new RegExp(`(\\d)${L}`), `$1 × ${n}`).replace(new RegExp(L, 'g'), String(n))} = ${fmt(ans)}`], v: { si } }
  return { skill, key: `v${si}-${a}-${b}-${n}`, answer: ans, options: choices(ans, wrong), data: d }
}

/** True when an expression in n gives the same values as the table (so it cannot be a wrong choice). */
function sameRule(w: string, vs: number[]): boolean {
  const m = w.replace('−', '-').match(/^(\d*)n\s*([+-])?\s*(\d+)?$/)
  if (!m) return false
  const a = m[1] ? Number(m[1]) : 1, b = m[3] ? Number(m[3]) * (m[2] === '-' ? -1 : 1) : 0
  return [1, 2, 3, 4].every((n, i) => a * n + b === vs[i])
}

const Draw: Draw = ({ fig, solved }) => {
  if (!fig) return null
  if (fig.t === 'table') return (
    <table class="m46-rt">
      <tbody>
        <tr><th>n</th>{fig.ns.map((n: number) => <td key={n}>{n}</td>)}</tr>
        <tr><th>value</th>{fig.vs.map((v: number, i: number) => <td key={i}>{v}</td>)}</tr>
      </tbody>
    </table>
  )
  if (fig.t === 'expr') {
    const { f, a, x } = fig
    if (f === 'a*n') return <BarModel rows={[{ segs: Array.from({ length: a }, (_, i) => ({ v: 1, lab: i === 0 ? x : '', cls: 'p1' as const })), total: `${a}${x}` }]} />
    return <BarModel rows={[{ segs: f === 'n+a' ? [{ v: 3, lab: x, cls: 'p1' }, { v: 1, lab: String(a), cls: 'p2' }] : [{ v: 2, lab: `${x} − ${a}`, cls: 'p1' }, { v: 1, lab: String(a), cls: 'gone' }] }]} whole={f === 'n+a' ? `${x} + ${a}` : x} />
  }
  if (fig.t === 'eq') {
    const { f, a, rhs, x } = fig
    const ans = f === 'n+a' ? rhs - a : f === 'n-a' ? rhs + a : f === 'a*n' ? rhs / a : rhs * a
    const X = solved ? String(ans) : x
    if (f === 'n+a') return <BarModel whole={String(rhs)} rows={[{ segs: [{ v: Math.max(ans, 1), lab: X, cls: 'p1' }, { v: a, lab: String(a), cls: 'p2' }] }]} />
    if (f === 'n-a') return <BarModel whole={X} rows={[{ segs: [{ v: rhs, lab: String(rhs), cls: 'p1' }, { v: a, lab: String(a), cls: 'gone' }] }]} />
    if (f === 'a*n') return <BarModel whole={String(rhs)} rows={[{ segs: Array.from({ length: Math.min(a, 12) }, () => ({ v: 1, lab: X, cls: 'p1' as const })) }]} />
    return <BarModel whole={X} rows={[{ segs: Array.from({ length: Math.min(a, 12) }, (_, i) => ({ v: 1, lab: i === 0 ? String(rhs) : '', cls: (i === 0 ? 'p1' : 'p2') as 'p1' | 'p2' })) }]} />
  }
  return null
}

export const algebraEngine = engine46({
  make,
  Draw,
  teach: () => ['write', 'eval', 'solve'],
  intro: () => ({
    title: 'A letter for a number we do not know yet',
    lines: [
      'Mika has some pesos in her coin purse. We do not know how many, so we call it n. Her lola gives her ₱20 more: now she has n + 20.',
      'In a bar model, n is just a bar we have not measured yet. 3n means 3 bars of n: 3 × n.',
      'When we know n, we can find the value: if n = 15, then n + 20 = 35.',
      'An equation says two things are equal: n + 20 = 35. Undo the + 20 to find n = 15.',
    ],
    fig: { t: 'eq', f: 'n+a', a: 20, rhs: 35, x: 'n' },
  }),
  how: 'Answer each question. Sagutin ang bawat tanong.',
})
