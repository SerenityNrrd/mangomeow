// Division with remainders (Grade 3): 23 ÷ 5 = 4 R 3.
// Concrete: fill bags of 5 until there are not enough left for another bag. Pictorial: full groups and the
// ones left over. Abstract: the quotient and remainder, checked by 4 × 5 + 3 = 23.
import { useState } from 'preact/hooks'
import { fresh, rand, type Engine, type Item } from '../../parts'
import { NextBtn } from '../../early/math/kit'
import { ActionLabel, choices, near, pick, Pile, Plates, Q, say, type Thing } from './kit'
import { join, line, nums, sayChoice, type Line, type Say } from './talk'

type Kind = 'full' | 'quot' | 'rem'
export interface DivRemContent {
  divisors: number[]
  kinds: Kind[]
  names: string[]
  things: Thing[]
  /** A story ({name}, {n} {thing}, {d} in each group) and its two questions: how many full groups, how many left over. */
  stories: { en: string; quot: string; rem: string }[]
  ask: { full: Say }
  learn: { make: Say; left: Say; check: Say; go: string }
}
interface D { kind: Kind; n: number; d: number; q: Line; thing: Thing; ti?: number }

const rem = (q: number, r: number) => `${q} R ${r}`

function numbers(c: DivRemContent, zero = 0.1): [number, number] {
  const d = pick(c.divisors), q = rand(1, 10)
  const r = q > 1 && Math.random() < zero ? 0 : rand(1, d - 1)
  return [d * q + r, d]
}

function make(skill: string, c: DivRemContent): Item {
  const kind = pick(c.kinds)
  const thing = pick(c.things)
  const [n, d] = numbers(c, kind === 'full' ? 0.1 : 0)
  const q = Math.floor(n / d), r = n % d
  if (kind === 'full') {
    const answer = rem(q, r)
    // A remainder as big as the divisor (one group short), the gap to the next group instead of what is left, one group too many.
    const wrong = [rem(q - 1, r + d), rem(q, d - r), rem(q + 1, r), rem(q, r + 1)]
    return { skill, key: `f${n}/${d}`, answer, options: choices(answer, wrong, v => !v.startsWith('-')), data: { kind, n, d, thing, q: line(c.ask.full, { n, d }) } satisfies D }
  }
  const ti = rand(0, c.stories.length - 1)
  const s = c.stories[ti]
  const vals = { name: pick(c.names), n, d, thing: thing.en }
  const story = line({ en: s.en }, vals)
  if (kind === 'quot') return { skill, key: `q${ti}-${n}/${d}`, answer: q, options: choices(q, [q + 1, r, q - 1, d, ...near(q)], v => v >= 0), data: { kind, n, d, thing, ti, q: join(story, line({ en: s.quot }, vals)) } satisfies D }
  return { skill, key: `r${ti}-${n}/${d}`, answer: r, options: choices(r, [d - r, q, r + 1, r - 1, d], v => v >= 0 && v <= 10), data: { kind, n, d, thing, ti, q: join(story, line({ en: s.rem }, vals)) } satisfies D }
}

/** Full groups in bags, and what is left over beside them. */
function Groups({ n, d, thing }: { n: number; d: number; thing: Thing }) {
  const q = Math.floor(n / d), r = n % d
  return (
    <div class="m23-rem">
      <Plates thing={thing} groups={Array(q).fill(d)} bag alt={`${q} bags of ${d}`} />
      {r > 0 && <div class="m23-left"><Pile thing={thing} n={r} /><small>left over</small></div>}
    </div>
  )
}

export const divRemEngine: Engine = {
  items: (skill, c: DivRemContent, n) => fresh(n, () => make(skill.id, c)),
  Ask({ item, mode }) {
    const x = item.data as D
    const pic = mode === 'practice' && x.n <= 40 && <Groups n={x.n} d={x.d} thing={x.thing} />
    return <Q line={x.q} big={x.kind === 'full' ? `${x.n} ÷ ${x.d} = ?` : undefined}>{pic}</Q>
  },
  hint(item) {
    const x = item.data as D
    const q = Math.floor(x.n / x.d)
    if (x.kind === 'rem') return `${q} groups of ${x.d} use ${q * x.d}. How many of the ${x.n} are left?`
    return `Which ${x.d} times fact is closest to ${x.n} without going over? The remainder must be less than ${x.d}.`
  },
  text(item) {
    const x = item.data as D
    return x.kind === 'full' ? `${x.n} ÷ ${x.d} =` : x.q.en
  },
  sheet: { how: 'Divide. Write the remainder after R. Hatiin. Isulat ang matitira pagkatapos ng R.', blank: true },
  input: it => (typeof it.answer === 'number' ? { say: true, type: 'number' } : {}),
  speakOption: v => sayChoice(v),
  Learn: DivRemLearn,
}

/** Fill bags until there are too few left for another, then check: groups times size, plus what is left. */
function DivRemLearn({ content: c, focus, onDone }: { content: DivRemContent; focus?: Item; onDone: () => void }) {
  const [{ n, d, thing }] = useState(() => {
    const f = focus?.data as D | undefined
    if (f && f.n <= 40) return f
    const d = rand(3, 6), q = rand(2, Math.floor(35 / d))
    return { n: d * q + rand(1, d - 1), d, thing: pick(c.things) }
  })
  const q = Math.floor(n / d), r = n % d
  const [bags, setBags] = useState(0)
  const [page, setPage] = useState(0)
  const done = bags === q
  if (page === 0) {
    return (
      <div class="stage">
        <Q line={line(c.learn.make, { n, d, thing: thing.en }, { thing: thing.fil })} />
        <Pile thing={thing} n={n - bags * d} />
        {bags > 0 && <Plates thing={thing} groups={Array(bags).fill(d)} bag alt={`${bags} bags of ${d}`} />}
        {done
          ? <Q line={line(c.learn.left, { r, d, n, q })} big={`${n} ÷ ${d} = ${rem(q, r)}`} />
          : <button type="button" class="btn sun" onClick={() => { setBags(bags + 1); say(nums(bags + 1)) }}><ActionLabel text={c.learn.go} /></button>}
        <NextBtn ok={done} onClick={() => setPage(1)} />
      </div>
    )
  }
  return (
    <div class="stage">
      <Groups n={n} d={d} thing={thing} />
      <Q line={line(c.learn.check, { q, d, p: q * d, r, n })} />
      <div class="eq long">{q} × {d} + {r} = {n}</div>
      <NextBtn ok last onClick={onDone} />
    </div>
  )
}
