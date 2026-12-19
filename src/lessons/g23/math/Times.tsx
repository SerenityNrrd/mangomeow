// Multiplication tables to 10 (Grade 3), aiming at fluency: 90% on the tables by the end of Grade 3.
// Support comes from arrays and skip counting in practice and in Learn; the unit test shows only the fact.
import { useState } from 'preact/hooks'
import { fresh, rand, shuffle, type Engine, type Item } from '../../parts'
import { NextBtn } from '../../early/math/kit'
import { ActionLabel, choices, Dots, near, pick, Q, say, type Thing } from './kit'
import { line, nums, sayChoice, type Line, type Say } from './talk'

type Kind = 'fact' | 'missing' | 'array' | 'skip' | 'story'
export interface TimesContent {
  tables: number[]
  kinds: Kind[]
  names: string[]
  things: Thing[]
  /** Word problems: {name}, {a} groups of {b} {thing}. */
  stories: string[]
  ask: { fact: Say; missing: Say; array: Say; skip: Say }
  learn: { build: Say; built: Say; turn: Say; go: string }
}
interface D { kind: Kind; a: number; b: number; q: Line; seq?: number[] }

/** Facts next door (one group more or less), adding instead of multiplying, and one off. */
const wrongs = (a: number, b: number) => [...shuffle([a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b]), a + b, ...near(a * b)]
const ok = (v: number) => v > 0 && v <= 110

/** A table from the list and a number from 1 to 10 (rarely 1, the easy one). The pair is shown in either order. */
function fact(c: TimesContent): [number, number] {
  const a = pick(c.tables), b = Math.random() < 0.06 ? 1 : rand(2, 10)
  return Math.random() < 0.5 ? [a, b] : [b, a]
}

function make(skill: string, c: TimesContent): Item {
  const kind = pick(c.kinds)
  const [a, b] = fact(c)
  if (kind === 'missing') {
    const p = a * b
    return { skill, key: `m${a}x${b}`, answer: b, options: choices(b, [b + 1, b - 1, p - a, a, ...near(b, 2)], v => v > 0 && v <= 12 && v * a !== p), data: { kind, a, b, q: line(c.ask.missing, { a, p }) } satisfies D }
  }
  if (kind === 'skip') {
    const f = pick(c.tables), m = rand(3, 8)
    const seq = Array.from({ length: m }, (_, i) => (i + 1) * f)
    const answer = (m + 1) * f
    return { skill, key: `s${f}-${m}`, answer, options: choices(answer, [answer + f, answer - 1, answer + 1, m * f + 1]), data: { kind, a: m + 1, b: f, seq, q: line(c.ask.skip, { f }) } satisfies D }
  }
  if (kind === 'story') {
    const i = rand(0, c.stories.length - 1)
    const t = pick(c.things)
    const sa = pick(c.tables), sb = rand(2, 10)
    return { skill, key: `t${i}-${sa}x${sb}`, answer: sa * sb, options: choices(sa * sb, wrongs(sa, sb), ok), data: { kind, a: sa, b: sb, q: line({ en: c.stories[i] }, { name: pick(c.names), a: sa, b: sb, thing: t.en }) } satisfies D }
  }
  const q = line(kind === 'array' ? c.ask.array : c.ask.fact, { a, b })
  return { skill, key: `${kind[0]}${a}x${b}`, answer: a * b, options: choices(a * b, wrongs(a, b), ok), data: { kind, a, b, q } satisfies D }
}

export const timesEngine: Engine = {
  items: (skill, c: TimesContent, n) => fresh(n, () => make(skill.id, c)),
  Ask({ item, mode }) {
    const d = item.data as D
    const practice = mode === 'practice'
    if (d.kind === 'array') return <Q line={d.q}><Dots rows={d.a} cols={d.b} /></Q>
    if (d.kind === 'skip') return <Q line={d.q} big={`${d.seq!.join(', ')}, ?`} />
    if (d.kind === 'missing') return <Q line={d.q} big={`${d.a} × ? = ${d.a * d.b}`}>{practice && <Dots rows={d.a} cols={d.b} hi={0} />}</Q>
    if (d.kind === 'story') return <Q line={d.q}>{practice && <Dots rows={d.a} cols={d.b} />}</Q>
    return <Q line={d.q} big={`${d.a} × ${d.b} = ?`}>{practice && <Dots rows={d.a} cols={d.b} />}</Q>
  },
  hint(item) {
    const d = item.data as D
    if (d.kind === 'skip') return `Add ${d.b} to the last number.`
    if (d.kind === 'missing') return `Count by ${d.a}s until you reach ${d.a * d.b}. How many counts?`
    const [x, y] = d.a >= d.b ? [d.b, d.a] : [d.a, d.b]
    if (y > 2 && x > 1) return `You may know ${x} × ${y - 1} = ${x * (y - 1)}. Add one more ${x}.`
    return `Count by ${y}s, ${x} times.`
  },
  text(item) {
    const d = item.data as D
    if (d.kind === 'skip') return `Count by ${d.b}s: ${d.seq!.join(', ')}, ___`
    if (d.kind === 'missing') return `${d.a} × ___ = ${d.a * d.b}`
    if (d.kind === 'story') return d.q.en
    if (d.kind === 'array') return `${d.a} rows of ${d.b} =`
    return `${d.a} × ${d.b} =`
  },
  sheet: { how: 'Multiply. I-multiply.', blank: true },
  input: () => ({ say: true, type: 'number' }),
  speakOption: v => sayChoice(v),
  Learn: TimesLearn,
}

/** Build the array a row at a time, counting by the row, then turn it around: a × b = b × a. */
function TimesLearn({ content: c, focus, onDone }: { content: TimesContent; focus?: Item; onDone: () => void }) {
  const [{ a, b }] = useState(() => {
    const f = focus?.data as D | undefined
    if (f) return { a: f.a, b: f.b }
    return { a: rand(3, 9), b: pick(c.tables.filter(t => t > 2)) }
  })
  const [rows, setRows] = useState(0)
  const [page, setPage] = useState(0)
  const done = rows === a
  if (page === 0) {
    return (
      <div class="stage">
        <Q line={line(c.learn.build, { a, b })} />
        <Dots rows={Math.max(rows, 1)} cols={b} hi={rows} />
        <div class="eq">{Array.from({ length: rows }, (_, i) => (i + 1) * b).join(', ') || '…'}</div>
        {done
          ? <Q line={line(c.learn.built, { a, b, c: a * b })} big={`${a} × ${b} = ${a * b}`} />
          : <button type="button" class="btn sun" onClick={() => { setRows(rows + 1); say(nums((rows + 1) * b)) }}><ActionLabel text={c.learn.go} /></button>}
        <NextBtn ok={done} onClick={() => setPage(1)} />
      </div>
    )
  }
  return (
    <div class="stage">
      <Q line={line(c.learn.turn, { a, b, c: a * b })} />
      <div class="m23-abc">
        <figure><Dots rows={a} cols={b} hi={a} /><figcaption>{a} × {b} = {a * b}</figcaption></figure>
        <figure><Dots rows={b} cols={a} /><figcaption>{b} × {a} = {a * b}</figcaption></figure>
      </div>
      <NextBtn ok last onClick={onDone} />
    </div>
  )
}
