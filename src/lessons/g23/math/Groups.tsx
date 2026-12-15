// Multiplication as equal groups and arrays (Grade 2: the 2, 3, 4, 5 and 10 times tables).
// Concrete: put the same number of things on each plate. Pictorial: plates, then rows of dots (an array),
// counted by skip counting. Abstract: 4 × 3 = 12, read "4 groups of 3".
import { useState } from 'preact/hooks'
import { fresh, rand, type Engine, type Item } from '../../parts'
import { NextBtn } from '../../early/math/kit'
import { choices, Dots, near, pick, Plates, Q, say, type Thing } from './kit'
import { line, nums, sayChoice, type Line, type Say } from './talk'

type Kind = 'groups' | 'array' | 'skip' | 'sentence' | 'story'
export interface GroupsContent {
  factors: number[]
  kinds: Kind[]
  things: Thing[]
  names: string[]
  /** Equal-groups word problems: {name}, {g} groups, {k} in each, {thing}. */
  stories: string[]
  ask: { groups: Say; array: Say; skip: Say; sentence: Say }
  learn: { plates: Say; full: Say; rows: Say; counted: Say }
}
interface D { kind: Kind; g: number; k: number; q: Line; thing: Thing; seq?: number[] }

const wrongs = (g: number, k: number) => [g + k, g * k + k, g * k - k, g * k + g, ...near(g * k)]

function make(skill: string, c: GroupsContent): Item {
  const kind = pick(c.kinds)
  const thing = pick(c.things)
  const ok = (v: number) => v > 0 && v <= 100
  if (kind === 'array') {
    const g = pick(c.factors), k = rand(2, 10)
    const [r, cols] = Math.random() < 0.5 ? [g, k] : [k, g]
    return { skill, key: `a${r}x${cols}`, answer: r * cols, options: choices(r * cols, wrongs(r, cols), ok), data: { kind, g: r, k: cols, thing, q: line(c.ask.array) } satisfies D }
  }
  if (kind === 'skip') {
    const f = pick(c.factors)
    const m = rand(2, Math.min(6, Math.floor(100 / f) - 1))
    const seq = Array.from({ length: m }, (_, i) => (i + 1) * f)
    const answer = (m + 1) * f
    return { skill, key: `s${f}-${m}`, answer, options: choices(answer, [answer + f, m * f + 1, answer - 1, answer + 1], ok), data: { kind, g: m + 1, k: f, thing, seq, q: line(c.ask.skip, { f }) } satisfies D }
  }
  // Pictures of plates: up to 5 plates of up to 6 things, so every thing can be seen.
  const g = pick(c.factors.filter(f => f <= 5)), k = rand(2, 6)
  if (kind === 'sentence') {
    const answer = `${g} × ${k}`
    const wrong = [`${g} + ${k}`, `${g} × ${k + 1}`, `${g + 1} × ${k}`, `${g} × ${g * k}`]
    return { skill, key: `n${g}x${k}`, answer, options: choices(answer, wrong), data: { kind, g, k, thing, q: line(c.ask.sentence) } satisfies D }
  }
  if (kind === 'story') {
    const i = rand(0, c.stories.length - 1)
    const sg = pick(c.factors), sk = rand(2, 10)
    const q = line({ en: c.stories[i] }, { name: pick(c.names), g: sg, k: sk, thing: thing.en })
    return { skill, key: `t${i}-${sg}x${sk}`, answer: sg * sk, options: choices(sg * sk, wrongs(sg, sk), ok), data: { kind, g: sg, k: sk, thing, q } satisfies D }
  }
  return { skill, key: `g${g}x${k}`, answer: g * k, options: choices(g * k, wrongs(g, k), ok), data: { kind, g, k, thing, q: line(c.ask.groups, { thing: thing.en }, { thing: thing.fil }) } satisfies D }
}

export const groupsEngine: Engine = {
  items: (skill, c: GroupsContent, n) => fresh(n, () => make(skill.id, c)),
  Ask({ item, mode }) {
    const d = item.data as D
    const practice = mode === 'practice'
    if (d.kind === 'array') return <Q line={d.q}><Dots rows={d.g} cols={d.k} />{practice && <p class="note">{d.g} rows of {d.k}</p>}</Q>
    if (d.kind === 'skip') return <Q line={d.q} big={`${d.seq!.join(', ')}, ?`}>{practice && <Dots rows={d.seq!.length} cols={d.k} />}</Q>
    if (d.kind === 'story') return <Q line={d.q}>{practice && <Dots rows={d.g} cols={d.k} />}</Q>
    return <Q line={d.q}><Plates thing={d.thing} groups={Array(d.g).fill(d.k)} alt={`${d.g} plates with ${d.k} ${d.thing.en} on each`} />{practice && d.kind === 'groups' && <p class="note">{d.g} groups of {d.k}</p>}</Q>
  },
  hint(item) {
    const d = item.data as D
    if (d.kind === 'skip') return `Add ${d.k} to the last number.`
    if (d.kind === 'sentence') return `${d.g} groups of ${d.k} is written ${d.g} × ${d.k}. The × means "groups of".`
    if (d.kind === 'array') return `Count by ${d.k}s, one row at a time.`
    return `${d.g} groups of ${d.k}: count by ${d.k}s, ${d.g} times.`
  },
  text(item) {
    const d = item.data as D
    if (d.kind === 'array') return `${d.g} rows of ${d.k} dots. How many dots?`
    if (d.kind === 'skip') return `Count by ${d.k}s: ${d.seq!.join(', ')}, ___`
    if (d.kind === 'sentence') return `${d.g} plates, ${d.k} ${d.thing.en} on each. Number sentence:`
    if (d.kind === 'story') return d.q.en
    return `${d.g} plates, ${d.k} ${d.thing.en} on each. How many in all?`
  },
  sheet: { how: 'Find how many in all. Ilan lahat?', blank: true },
  input: it => (typeof it.answer === 'number' ? { say: true, type: 'number' } : {}),
  speakOption: v => sayChoice(v),
  Learn: GroupsLearn,
}

/** Fill the plates one thing at a time, then see the same groups as rows and count them by skip counting. */
function GroupsLearn({ content: c, focus, onDone }: { content: GroupsContent; focus?: Item; onDone: () => void }) {
  const [{ g, k, thing }] = useState(() => {
    const f = focus?.data as D | undefined
    if (f) return { g: Math.min(f.g, 5), k: Math.min(f.k, 6), thing: f.thing }
    return { g: rand(3, 5), k: rand(2, 5), thing: pick(c.things) }
  })
  const [plates, setPlates] = useState<number[]>(() => Array(g).fill(0))
  const [rows, setRows] = useState(0)
  const [page, setPage] = useState(0)
  const full = plates.every(p => p === k)
  if (page === 0) {
    return (
      <div class="stage">
        <Q line={line(c.learn.plates, { k, thing: thing.en }, { thing: thing.fil })} />
        <Plates thing={thing} groups={plates} onTap={i => { if (plates[i] < k) { const p = plates.map((x, j) => (j === i ? x + 1 : x)); setPlates(p); say(nums(p.reduce((s, x) => s + x, 0))) } }} />
        {full ? <Q line={line(c.learn.full, { g, k, c: g * k })} big={`${g} × ${k} = ${g * k}`} /> : <p class="say">{plates.reduce((s, x) => s + x, 0)}</p>}
        <NextBtn ok={full} onClick={() => setPage(1)} />
      </div>
    )
  }
  const done = rows === g
  return (
    <div class="stage">
      <Q line={line(c.learn.rows, { k })} />
      <Dots rows={g} cols={k} hi={rows} onRow={r => { if (r === rows) { setRows(rows + 1); say(nums((rows + 1) * k)) } }} />
      <div class="eq">{Array.from({ length: rows }, (_, i) => (i + 1) * k).join(', ') || '…'}</div>
      {done && <Q line={line(c.learn.counted, { g, k, c: g * k })} big={`${g} × ${k} = ${g * k}`} />}
      <NextBtn ok={done} last onClick={onDone} />
    </div>
  )
}
