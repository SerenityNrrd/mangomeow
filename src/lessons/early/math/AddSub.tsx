// Adding and taking away within 10 with pictures of objects (Kindergarten). No bar models: those start in Grade 1.
// Adding: two groups join. Taking away: some are crossed out. The number sentence sits under the picture.
import { useState } from 'preact/hooks'
import { speak } from '../../../lib/speak'
import { fresh, rand, type Engine, type Item } from '../../parts'
import { Hear, near, NextBtn, NumCard, pick, Things, useCount, type Say, type Thing } from './kit'

type Kind = 'add' | 'sub'
export interface AddSubContent {
  max: number
  kinds: Kind[]
  things: Thing[]
  ask: Record<Kind, Say>
  /** What Learn says for each kind. Its examples are new small numbers each time. */
  learn: { add: Say; sub: Say }
}
interface Q { kind: Kind; a: number; b: number; thing: Thing; ask: Say }

const sign = (k: Kind) => (k === 'add' ? '+' : '−')
const result = (q: { kind: Kind; a: number; b: number }) => (q.kind === 'add' ? q.a + q.b : q.a - q.b)

/** The picture: two groups with a plus between, or one group with some crossed out. With `count`, the pictures can be touched to count. */
function Picture({ q, count }: { q: Q; count?: boolean }) {
  const total = q.kind === 'add' ? q.a + q.b : q.a
  const { marks, tap } = useCount(total)
  const size = total > 8 ? 30 : 36
  const onTap = count ? tap : undefined
  if (q.kind === 'sub') return <Things thing={q.thing} n={q.a} size={size} crossed={q.b} marks={marks} numbers={count} onTap={onTap} />
  return (
    <div class="em-scene">
      <Things thing={q.thing} n={q.a} size={size} marks={marks.slice(0, q.a)} numbers={count} onTap={onTap} />
      <b class="em-op">+</b>
      <div class="em-new"><Things thing={q.thing} n={q.b} size={size} marks={marks.slice(q.a)} numbers={count} onTap={onTap && (i => onTap(q.a + i))} /></div>
    </div>
  )
}

export const addSubEngine: Engine = {
  items: (skill, k: AddSubContent, n) => fresh(n, () => {
    const kind = pick(k.kinds)
    let a: number, b: number
    if (kind === 'add') { a = rand(1, k.max - 1); b = rand(1, k.max - a) } else { a = rand(2, k.max); b = rand(1, a - 1) }
    const q: Q = { kind, a, b, thing: pick(k.things), ask: k.ask[kind] }
    return { skill: skill.id, key: `${a}${sign(kind)}${b}`, options: near(result(q), 0, k.max), answer: result(q), data: q }
  }),
  Ask({ item, mode }) {
    const q = item.data as Q
    return (
      <>
        <Hear say={q.ask} />
        <Picture q={q} count={mode === 'practice'} />
        <div class="eq">{q.a} {sign(q.kind)} {q.b} = ?</div>
      </>
    )
  },
  hint: item => {
    const q = item.data as Q
    return q.kind === 'add' ? `Touch each picture and count them all, or count on from ${q.a}.` : `Cover the crossed-out ones with a finger and count the ones left.`
  },
  text: item => { const q = item.data as Q; return `${q.a} ${sign(q.kind)} ${q.b} =` },
  sheet: { how: 'Count the pictures, then write the answer. Bilangin ang mga larawan, saka isulat ang sagot.', blank: true },
  input: () => ({ say: true, type: 'number' }),
  option: v => <NumCard n={v as number} />,
  print: item => {
    const q = item.data as Q
    return (
      <span class="em-print">
        <Things thing={q.thing} n={q.a} size={18} crossed={q.kind === 'sub' ? q.b : 0} />
        {q.kind === 'add' && <><b>+</b><Things thing={q.thing} n={q.b} size={18} /></>}
        <span>{q.a} {sign(q.kind)} {q.b} =</span>
      </span>
    )
  },
  Learn: AddSubLearn,
}

/** Adding: touch every picture to count them all. Taking away: touch some to take them away, then count what is left. */
function AddSubLearn({ content: k, focus, onDone }: { content: AddSubContent; focus?: Item; onDone: () => void }) {
  const f = focus?.data as Q | undefined
  const [steps] = useState(() => {
    const ex = (kind: Kind): Q => {
      const a = kind === 'add' ? rand(2, 5) : rand(5, Math.min(9, k.max)), b = kind === 'add' ? rand(1, Math.min(4, k.max - a)) : rand(1, a - 2)
      return { kind, a, b, thing: pick(k.things), ask: k.ask[kind] }
    }
    const list = k.kinds.map(ex)
    return f ? [f, ...list.filter(s => s.kind !== f.kind)] : list
  })
  const [s, setS] = useState(0)
  const q = steps[s]
  const next = () => (s + 1 < steps.length ? setS(s + 1) : onDone())
  return q.kind === 'add'
    ? <LearnAdd key={s} q={q} say={k.learn.add} last={s === steps.length - 1} onNext={next} />
    : <LearnSub key={s} q={q} say={k.learn.sub} last={s === steps.length - 1} onNext={next} />
}

function LearnAdd({ q, say, last, onNext }: { q: Q; say: Say; last: boolean; onNext: () => void }) {
  const total = q.a + q.b
  const { marks, count, tap } = useCount(total)
  const done = count === total
  const touch = (i: number) => { tap(i); if (count + 1 === total) setTimeout(() => speak([String(q.a), 'and', String(q.b), 'make', String(total)]), 900) }
  return (
    <div class="stage">
      <Hear say={say} />
      <div class="em-scene">
        <Things thing={q.thing} n={q.a} size={38} marks={marks.slice(0, q.a)} numbers onTap={touch} />
        <b class="em-op">+</b>
        <div class="em-new"><Things thing={q.thing} n={q.b} size={38} marks={marks.slice(q.a)} numbers onTap={i => touch(q.a + i)} /></div>
      </div>
      <div class="eq">{q.a} + {q.b} = {done ? total : '?'}</div>
      {done && <p class="say">{q.a} and {q.b} make {total}.</p>}
      <NextBtn ok={done} last={last} onClick={onNext} />
    </div>
  )
}

function LearnSub({ q, say, last, onNext }: { q: Q; say: Say; last: boolean; onNext: () => void }) {
  const [gone, setGone] = useState(0)
  const left = q.a - q.b
  const takeDone = gone === q.b
  const { marks, count, tap } = useCount(q.a)
  const done = takeDone && count === left
  return (
    <div class="stage">
      <Hear say={say} />
      {!takeDone
        // Take away: touch from the end, one at a time, until b are crossed out.
        ? <Things thing={q.thing} n={q.a} size={38} crossed={gone} marks={Array(q.a).fill(0)} onTap={() => { const g = gone + 1; setGone(g); speak(String(g)) }} />
        : <Things thing={q.thing} n={q.a} size={38} crossed={q.b} marks={marks} numbers onTap={i => {
          tap(i)
          if (count + 1 === left) setTimeout(() => speak([String(q.a), 'take away', String(q.b), 'is', String(left)]), 900)
        }} />}
      <div class="eq">{q.a} − {q.b} = {done ? left : '?'}</div>
      {done && <p class="say">{q.a} take away {q.b} is {left}.</p>}
      {done && <NumCard n={left} />}
      <NextBtn ok={done} last={last} onClick={onNext} />
    </div>
  )
}
