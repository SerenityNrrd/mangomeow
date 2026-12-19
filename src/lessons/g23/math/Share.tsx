// Division as sharing equally and as making equal groups (Grade 2: by 2, 3, 4, 5 and 10).
// Concrete: deal things out one to each plate until none are left. Pictorial: plates and arrays.
// Abstract: 12 ÷ 3 = 4, and its link to 3 × 4 = 12.
import { useState } from 'preact/hooks'
import { fresh, rand, type Engine, type Item } from '../../parts'
import { NextBtn } from '../../early/math/kit'
import { ActionLabel, choices, Dots, near, pick, Pile, Plates, Q, say, type Thing } from './kit'
import { line, nums, sayChoice, type Line, type Say } from './talk'

type Kind = 'share' | 'group' | 'sentence' | 'story'
export interface ShareContent {
  divisors: number[]
  kinds: Kind[]
  things: Thing[]
  names: string[]
  /** Word problems: {name}, {n} things, {d} children or bags, {thing}. `kind` says whether the answer is the share or the number of groups. */
  stories: { kind: 'share' | 'group'; en: string }[]
  ask: { share: Say; group: Say; sentence: Say }
  learn: { deal: Say; each: Say; link: Say; go: string }
}
interface D { kind: Kind; n: number; d: number; q: Line; thing: Thing; groups: boolean }

const wrongs = (n: number, d: number, q: number) => [n - d, d === q ? n : d, q + 1, q - 1, ...near(q, 2)]

function make(skill: string, c: ShareContent): Item {
  const kind = pick(c.kinds)
  const thing = pick(c.things)
  const ok = (v: number) => v > 0 && v <= 100
  if (kind === 'sentence') {
    const d = pick(c.divisors), q = rand(1, 10), n = d * q
    return { skill, key: `n${n}/${d}`, answer: q, options: choices(q, wrongs(n, d, q), ok), data: { kind, n, d, thing, groups: false, q: line(c.ask.sentence, { n, d }) } satisfies D }
  }
  if (kind === 'story') {
    const i = rand(0, c.stories.length - 1)
    const s = c.stories[i]
    const d = pick(c.divisors), q = rand(2, 10), n = d * q
    // "Share among d" asks for the share; "d in each bag" asks for the number of bags. Either way the answer is n ÷ d.
    const q2 = line({ en: s.en }, { name: pick(c.names), n, d, thing: thing.en })
    return { skill, key: `t${i}-${n}/${d}`, answer: q, options: choices(q, wrongs(n, d, q), ok), data: { kind, n, d, thing, groups: s.kind === 'group', q: q2 } satisfies D }
  }
  // Pictures: up to 5 plates and up to 30 things, so every one can be seen and counted.
  const d = pick(c.divisors.filter(x => x <= 5)), q = rand(2, Math.min(6, Math.floor(30 / d))), n = d * q
  // Grouping: bags of q make d bags. Sharing: d plates get q each. Both are n ÷ (what is known).
  return kind === 'group'
    ? { skill, key: `g${n}/${q}`, answer: d, options: choices(d, wrongs(n, q, d), ok), data: { kind, n, d: q, thing, groups: true, q: line(c.ask.group, { n, d: q, thing: thing.en }, { thing: thing.fil }) } satisfies D }
    : { skill, key: `s${n}/${d}`, answer: q, options: choices(q, wrongs(n, d, q), ok), data: { kind, n, d, thing, groups: false, q: line(c.ask.share, { n, d, thing: thing.en }, { thing: thing.fil }) } satisfies D }
}

export const shareEngine: Engine = {
  items: (skill, c: ShareContent, n) => fresh(n, () => make(skill.id, c)),
  Ask({ item, mode }) {
    const x = item.data as D
    const practice = mode === 'practice'
    if (x.kind === 'sentence' || x.kind === 'story') return <Q line={x.q} big={x.kind === 'sentence' ? `${x.n} ÷ ${x.d} = ?` : undefined}>{practice && <Dots rows={x.groups ? x.n / x.d : x.d} cols={x.groups ? x.d : x.n / x.d} />}</Q>
    return (
      <Q line={x.q}>
        <Pile thing={x.thing} n={x.n} />
        {practice && !x.groups && <Plates thing={x.thing} groups={Array(x.d).fill(0)} alt={`${x.d} empty plates`} />}
      </Q>
    )
  },
  hint(item) {
    const x = item.data as D
    if (x.groups) return `Make groups of ${x.d} until none are left. Count the groups.`
    return `Think: ${x.d} times what makes ${x.n}? Or give one to each of the ${x.d} until none are left.`
  },
  text(item) {
    const x = item.data as D
    if (x.kind === 'sentence') return `${x.n} ÷ ${x.d} =`
    return x.q.en
  },
  sheet: { how: 'Share equally. Hatiin nang pantay.', blank: true },
  input: () => ({ say: true, type: 'number' }),
  speakOption: v => sayChoice(v),
  Learn: ShareLearn,
}

/** Deal the pile out one to each plate until it is gone, then link the sharing to multiplying. */
function ShareLearn({ content: c, focus, onDone }: { content: ShareContent; focus?: Item; onDone: () => void }) {
  const [{ n, d, thing }] = useState(() => {
    const f = focus?.data as D | undefined
    // A missed "how many bags" question is dealt as sharing too: same numbers, same division.
    if (f && f.n <= 30 && f.d <= 5) return f.groups ? { n: f.n, d: f.n / f.d, thing: f.thing } : f
    const d = rand(2, 5)
    return { n: d * rand(2, Math.floor(30 / d)), d, thing: pick(c.things) }
  })
  const q = n / d
  const [round, setRound] = useState(0)
  const [page, setPage] = useState(0)
  const done = round === q
  if (page === 0) {
    return (
      <div class="stage">
        <Q line={line(c.learn.deal, { n, d, thing: thing.en }, { thing: thing.fil })} />
        <Pile thing={thing} n={n - round * d} />
        <Plates thing={thing} groups={Array(d).fill(round)} alt={`${d} plates with ${round} on each`} />
        {done
          ? <Q line={line(c.learn.each, { n, d, q })} big={`${n} ÷ ${d} = ${q}`} />
          : <button type="button" class="btn sun" onClick={() => { setRound(round + 1); say(nums(round + 1)) }}><ActionLabel text={c.learn.go} /></button>}
        <NextBtn ok={done} onClick={() => setPage(1)} />
      </div>
    )
  }
  return (
    <div class="stage">
      <Q line={line(c.learn.link, { n, d, q })} />
      <Dots rows={d} cols={q} hi={d} />
      <div class="eq">{d} × {q} = {n}</div>
      <div class="eq">{n} ÷ {d} = {q}</div>
      <NextBtn ok last onClick={onDone} />
    </div>
  )
}
