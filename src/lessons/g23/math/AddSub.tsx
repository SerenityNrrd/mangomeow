// Adding and subtracting with regrouping: within 100, then within 1,000 (Grade 2).
// Concrete: base-ten blocks on a place-value mat, trading 10 ones for a ten (adding) or breaking a ten into
// 10 ones (taking away). Pictorial: the same mat. Abstract: the column method with the carried or borrowed digit.
import { useState } from 'preact/hooks'
import { fresh, rand, type Engine, type Item } from '../../parts'
import { NextBtn } from '../../early/math/kit'
import { ActionLabel, Blocks, choices, digits, near, pick, Q, range } from './kit'
import { fmt, line, sayChoice, type Line, type Say } from './talk'

type Kind = 'add' | 'sub'
type Step = 'join0' | 'join1' | 'join2' | 'trade0' | 'trade1' | 'break1' | 'break2' | 'take0' | 'take1' | 'take2'
export interface AddSubContent {
  /** 100 or 1000. */
  max: number
  kinds: Kind[]
  /** Share of questions that need regrouping (the rest don't, so the child checks every column). */
  regroup: number
  ask: Record<Kind, Say>
  learn: { add: Say; sub: Say; steps: Record<Step, Say>; done: Record<Kind, Say>; column: Record<Kind, Say>; go: string }
}
interface D { kind: Kind; a: number; b: number; places: number; q: Line }

/** What a child gets by adding each column and dropping the carry: 47 + 38 → 75. */
export function noCarry(a: number, b: number, places: number) {
  const x = digits(a, places), y = digits(b, places)
  return range(places).reduce((s, p) => s + ((x[p] + y[p]) % 10) * 10 ** p, 0)
}
/** What a child gets by taking the smaller digit from the bigger in each column: 52 − 27 → 35. */
export function smallFromBig(a: number, b: number, places: number) {
  const x = digits(a, places), y = digits(b, places)
  return range(places).reduce((s, p) => s + Math.abs(x[p] - y[p]) * 10 ** p, 0)
}

/** Two numbers for a sum or difference within `max`, with or without regrouping. */
export function pair(kind: Kind, max: number, regroup: boolean): [number, number] {
  const places = max > 100 ? 3 : 2
  for (;;) {
    let a: number, b: number
    if (kind === 'add') {
      a = places === 2 ? rand(10, 89) : rand(100, 899)
      b = places === 2 ? (Math.random() < 0.2 ? rand(3, 9) : rand(10, 89)) : (Math.random() < 0.25 ? rand(10, 99) : rand(100, 899))
      if (a + b >= max) continue
      if ((noCarry(a, b, places) !== a + b) === regroup) return [a, b]
    } else {
      a = places === 2 ? rand(20, 99) : rand(200, 999)
      // Across a zero (504 − 126) is the hardest case: give it its own share.
      if (places === 3 && regroup && Math.random() < 0.2) a = Math.floor(a / 100) * 100 + rand(0, 9)
      b = places === 2 ? (Math.random() < 0.2 ? rand(3, 9) : rand(10, a - 5)) : (Math.random() < 0.25 ? rand(10, 99) : rand(100, a - 10))
      if (b <= 0 || b >= a) continue
      if ((smallFromBig(a, b, places) !== a - b) === regroup) return [a, b]
    }
  }
}

function make(skill: string, k: AddSubContent): Item {
  const kind = pick(k.kinds)
  const places = k.max > 100 ? 3 : 2
  const [a, b] = pair(kind, k.max, Math.random() < k.regroup)
  const answer = kind === 'add' ? a + b : a - b
  const big = places === 3 ? 100 : 10
  const wrong = kind === 'add'
    ? [noCarry(a, b, places), answer + 10, answer - 10, answer + big, ...near(answer)]
    : [smallFromBig(a, b, places), answer + 10, answer + big, answer - 10, ...near(answer)]
  return { skill, key: `${a}${kind}${b}`, answer, options: choices(answer, wrong, v => v >= 0 && v <= k.max), data: { kind, a, b, places, q: line(k.ask[kind], { a, b }) } satisfies D }
}

const sign = (k: Kind) => (k === 'add' ? '+' : '−')

/** The column method: digits under their places, with the carried or borrowed digits written small above. */
export function Column({ a, b, kind, places, show, marks }: { a: number; b: number; kind: Kind; places: number; show?: boolean; marks?: (string | number)[] }) {
  const x = digits(a, places), y = digits(b, places), r = digits(kind === 'add' ? a + b : a - b, places + 1)
  const cols = range(places).reverse()
  const head = ['O', 'T', 'H']
  const lead = (d: number[], n: number, p: number) => (p > 0 && n < 10 ** p ? '' : d[p])
  return (
    <div class="m23-col" style={{ gridTemplateColumns: `28px repeat(${places}, 40px)` }} role="img" aria-label={`${fmt(a)} ${kind === 'add' ? 'plus' : 'minus'} ${fmt(b)}, written in columns`}>
      <span />{cols.map(p => <b key={p} class={'h p' + p}>{head[p]}</b>)}
      {marks && <><span />{cols.map(p => <small key={p} class={'p' + p}>{marks[p] ?? ''}</small>)}</>}
      <span />{cols.map(p => <span key={p} class={'p' + p}>{lead(x, a, p)}</span>)}
      <span class="op">{sign(kind)}</span>{cols.map(p => <span key={p} class={'p' + p}>{lead(y, b, p)}</span>)}
      <i class="rule" />
      <span />{cols.map(p => <span key={p} class={'p' + p + ' ans'}>{show ? lead(r, kind === 'add' ? a + b : a - b, p) : '?'}</span>)}
    </div>
  )
}

export const addSubEngine: Engine = {
  items: (skill, k: AddSubContent, n) => fresh(n, () => make(skill.id, k)),
  Ask({ item, mode }) {
    const d = item.data as D
    return mode === 'practice'
      ? <Q line={d.q}><Column a={d.a} b={d.b} kind={d.kind} places={d.places} /></Q>
      : <Q line={d.q} big={`${fmt(d.a)} ${sign(d.kind)} ${fmt(d.b)} = ?`} />
  },
  hint(item) {
    const d = item.data as D
    const x = digits(d.a, d.places), y = digits(d.b, d.places)
    if (d.kind === 'add') return x[0] + y[0] >= 10 ? `Start with the ones: ${x[0]} + ${y[0]} = ${x[0] + y[0]}. Write ${(x[0] + y[0]) % 10} and carry 1 ten.` : 'Add the ones first, then the tens, then the hundreds. Carry when a column makes 10 or more.'
    return x[0] < y[0] ? `Start with the ones: ${x[0]} is less than ${y[0]}, so break 1 ten into 10 ones first.` : 'Take away the ones first, then the tens. Break a ten or a hundred when the top digit is too small.'
  },
  text: item => { const d = item.data as D; return `${fmt(d.a)} ${sign(d.kind)} ${fmt(d.b)} =` },
  sheet: { how: 'Solve. Write it in columns if it helps. Sagutin.', blank: true },
  input: () => ({ say: true, type: 'number' }),
  speakOption: v => sayChoice(v),
  Learn: AddSubLearn,
}

interface Mat { top: number[]; bot: number[]; gone: number[] }
/** The steps on the place-value mat, each with the mat after it. */
function steps(kind: Kind, a: number, b: number, places: number): { step: Step; k: number; mat: Mat }[] {
  const out: { step: Step; k: number; mat: Mat }[] = []
  const m: Mat = { top: digits(a, places), bot: kind === 'add' ? digits(b, places) : range(places).map(() => 0), gone: range(places).map(() => 0) }
  const push = (step: Step, k = 0) => out.push({ step, k, mat: { top: [...m.top], bot: [...m.bot], gone: [...m.gone] } })
  const y = digits(b, places)
  for (let p = 0; p < places; p++) {
    if (kind === 'add') {
      if (!y[p]) continue
      m.top[p] += m.bot[p]; m.bot[p] = 0; push(`join${p}` as Step)
      if (m.top[p] >= 10 && p < places - 1) { m.top[p] -= 10; m.top[p + 1] += 1; push(`trade${p}` as Step) }
    } else {
      if (m.top[p] < y[p]) {
        if (m.top[p + 1] === 0) { m.top[p + 2] -= 1; m.top[p + 1] += 10; push(`break${p + 2}` as Step) }
        m.top[p + 1] -= 1; m.top[p] += 10; push(`break${p + 1}` as Step)
      }
      if (!y[p]) continue
      m.top[p] -= y[p]; m.gone[p] = y[p]; push(`take${p}` as Step, y[p])
    }
  }
  return out
}

function AddSubLearn({ content: k, focus, onDone }: { content: AddSubContent; focus?: Item; onDone: () => void }) {
  const [{ kind, a, b }] = useState(() => {
    const f = focus?.data as D | undefined
    if (f) return f
    const kind = pick(k.kinds)
    const [a, b] = pair(kind, k.max, true)
    return { kind, a, b }
  })
  const places = k.max > 100 ? 3 : 2
  const list = steps(kind, a, b, places)
  const [at, setAt] = useState(-1)
  const [page, setPage] = useState(0)
  const answer = kind === 'add' ? a + b : a - b
  const mat: Mat = at < 0 ? { top: digits(a, places), bot: kind === 'add' ? digits(b, places) : range(places).map(() => 0), gone: range(places).map(() => 0) } : list[at].mat
  const next = list[at + 1]
  const done = !next

  if (page === 0) {
    return (
      <div class="stage">
        <Q line={line(k.learn[kind], { a, b })} big={`${fmt(a)} ${sign(kind)} ${fmt(b)}`} />
        <div class="m23-mat">
          <Blocks counts={mat.top} gone={kind === 'sub' ? mat.gone : undefined} />
          {kind === 'add' && mat.bot.some(Boolean) && <><b class="m23-op">+</b><Blocks counts={mat.bot} /></>}
        </div>
        {next
          ? <>
            <Q line={line(k.learn.steps[next.step], { k: next.k })} />
            <button type="button" class="btn sun" onClick={() => setAt(at + 1)}><ActionLabel text={k.learn.go} /></button>
          </>
          : <Q line={line(k.learn.done[kind], { a, b, c: answer })} big={`= ${fmt(answer)}`} />}
        <NextBtn ok={done} onClick={() => setPage(1)} />
      </div>
    )
  }
  // The same sum in columns, with the trades written as small digits above.
  const marks: (string | number)[] = []
  for (const s of list) {
    if (s.step.startsWith('trade')) marks[Number(s.step.slice(5)) + 1] = 1
    if (s.step.startsWith('break')) { const p = Number(s.step.slice(5)); marks[p - 1] = s.mat.top[p - 1] + (s.mat.gone[p - 1] ?? 0); marks[p] = s.mat.top[p] }
  }
  return (
    <div class="stage">
      <Q line={line(k.learn.column[kind], { a, b, c: answer })} />
      <Column a={a} b={b} kind={kind} places={places} show marks={marks} />
      <NextBtn ok last onClick={onDone} />
    </div>
  )
}
