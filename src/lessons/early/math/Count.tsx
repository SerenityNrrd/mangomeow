import { useSay } from './kit'
import { usePair, translation } from '../../Guide'
import { useCopy } from '../../../Language'
import { countInstruction } from '../../../lib/count-instruction'
// Counting objects one by one (Pre-K1 to 5 and to 10, Pre-K2 to 20): touch each picture once, hear its number,
// and the last number said is how many. Answers are numerals with dots under them, so a pre-reader can match by counting.
import { useState } from 'preact/hooks'
import { fresh, rand, shuffle, type Engine, type Item } from '../../parts'
import { between, Hear, near, NextBtn, NumCard, pick, Things, useCount, type Say, type Thing } from './kit'

export interface CountContent {
  min: number
  max: number
  /** Show dots under the numerals (Pre-K). */
  dots: boolean
  /** What to count, each with its own question: "Ilan ang mangga?" */
  things: (Thing & { ask: Say })[]
  /** `counts`: roughly how many to count in the two Learn rounds, small first (a reteach starts with the missed question). */
  learn: { intro: Say; last: Say; counts: [number, number] }
}
interface Q { n: number; thing: Thing & { ask: Say }; dots: boolean; max: number }

const sizeFor = (n: number) => (n > 10 ? 34 : n > 5 ? 40 : 52)

export const countEngine: Engine = {
  items: (skill, c: CountContent, n) => fresh(n, () => {
    const count = between(c.min, c.max), thing = pick(c.things)
    return { skill: skill.id, key: `${thing.pic}-${count}`, options: near(count, 1, c.max), answer: count, data: { n: count, thing, dots: c.dots, max: c.max } satisfies Q }
  }),
  Ask: CountAsk,
  hint: item => `Touch each ${(item.data as Q).thing.alt} once and say its number. The last number you say is how many.`,
  text: item => `How many ${(item.data as Q).thing.many}? (${(item.data as Q).n} in the picture)`,
  sheet: { how: 'Count. Circle the number. Bilangin, saka bilugan ang tamang bilang.', blank: false },
  input: () => ({ say: true }),
  option: (v, item) => <NumCard n={v as number} dots={(item.data as Q).dots} />,
  print: item => {
    const q = item.data as Q
    return <span class="em-print"><Things thing={q.thing} n={q.n} size={22} /><span class="em-circle">{item.options.map(o => <b key={o}>{o}</b>)}</span></span>
  },
  Learn: CountLearn,
}

function CountAsk({ item, mode }: { item: Item; mode: string }) {
  const { tr: copy } = useCopy()
  const q = item.data as Q
  const { marks, count, tap, reset } = useCount(q.n)
  const pair = usePair()
  const tip = countInstruction(q.thing, q.n, count)
  return (
    <>
      <Hear say={q.thing.ask} />
      <p class="count-tip" role="status">{pair === 'ceb' && <span lang="ceb">{translation(tip.en)}<br /></span>}{copy(tip.en, tip.fil)}</p>
      <Things thing={q.thing} n={q.n} size={sizeFor(q.n)} marks={marks} numbers={mode === 'practice'} onTap={tap} />
      {count > 0 && <button class="linkbtn" onClick={reset}>{copy(pair === 'ceb' || pair === 'en' ? 'Count again' : 'Count again · Ulitin', 'Bilangin muli')}</button>}
    </>
  )
}

/** Two rounds of touch-and-count. The second ends on the big idea: the last number said is how many. */
function CountLearn({ content: c, focus, onDone }: { content: CountContent; focus?: Item; onDone: () => void }) {
  const f = focus?.data as Q | undefined
  const [rounds] = useState(() => {
    // Different things each time, and counts that wobble by one around the pack's numbers.
    const [t1, t2] = shuffle(c.things)
    const wobble = (x: number) => Math.max(1, Math.min(c.max, x + rand(-1, 1)))
    const [a, b] = c.learn.counts.map(wobble)
    const first = f ? { n: f.n, thing: f.thing } : { n: Math.min(a, b), thing: t1 }
    return [first, { n: f && f.n === b ? a : Math.max(a, b), thing: t2 ?? t1 }]
  })
  const [r, setR] = useState(0)
  const { n, thing } = rounds[r]
  return <LearnRound key={r} n={n} thing={thing} dots={c.dots} learn={c.learn} last={r === rounds.length - 1} onNext={() => (r + 1 < rounds.length ? setR(r + 1) : onDone())} />
}

function LearnRound({ n, thing, dots, learn, last, onNext }: { n: number; thing: Thing & { ask: Say }; dots: boolean; learn: CountContent['learn']; last: boolean; onNext: () => void }) {
  const speakPair = useSay()
  const { tr: copy } = useCopy()
  const { marks, count, tap } = useCount(n)
  const done = count === n
  const [told, setTold] = useState(false)
  return (
    <div class="stage">
      <Hear say={learn.intro} instruction={countInstruction(thing, n, count)} />
      <Things thing={thing} n={n} size={sizeFor(n)} marks={marks} numbers onTap={i => {
        tap(i)
        // After the last one: the big idea, then the number again.
        if (count + 1 === n) setTimeout(() => { setTold(true); speakPair(learn.last,n) }, 900)
      }} />
      {done && <div class="em-total"><NumCard n={n} dots={dots} /></div>}
      {told && <p class="say">{copy(`${learn.last.en} ${n} ${thing.many}.`, `${learn.last.fil} ${n}.`)} <button class="linkbtn" onClick={() => speakPair(learn.last,n)}>{copy('Hear it', 'Pakinggan')}</button></p>}
      <NextBtn ok={done} last={last} onClick={onNext} />
    </div>
  )
}
