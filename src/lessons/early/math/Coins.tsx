import { useSay } from './kit'
// Coins (Kindergarten): know the 1, 5, 10 and 20 piso coins, and find how much a few coins make by counting on
// from the biggest. Coins are plain circles with their value, not copies of real coin designs.
import { useState } from 'preact/hooks'
import { speakAll } from '../../../lib/speak'
import { fresh, rand, shuffle, type Engine, type Item } from '../../parts'
import { Coin, Hear, near, NextBtn, NumCard, pick, type Say } from './kit'

export interface CoinDef { v: number; name: Say; find: Say }
export interface CoinContent {
  coins: CoinDef[]
  kinds: ('find' | 'total' | 'more')[]
  /** Coin values used in "how much in all" questions, and the largest total. */
  use: number[]
  maxTotal: number
  total: Say
  /** "Which has more money?": two little piles of coins. */
  more: Say
  learn: { intro: Say; on: Say }
}
interface Q { kind: 'find' | 'total' | 'more'; coins: number[]; ask: Say; piles?: Record<number, number[]> }

/** Two to five coins, biggest first, at least two kinds, adding up to no more than `max`. */
function purse(use: number[], max: number): number[] {
  for (;;) {
    const k = rand(2, 5)
    const c = Array.from({ length: k }, () => pick(use)).sort((x, y) => y - x)
    const t = c.reduce((s, x) => s + x, 0)
    if (t <= max && new Set(c).size > 1) return c
  }
}
const sum = (c: number[]) => c.reduce((s, x) => s + x, 0)

export const coinEngine: Engine = {
  items: (skill, k: CoinContent, n) => fresh(n, () => {
    const kind = pick(k.kinds)
    if (kind === 'more') {
      const a = purse(k.use, k.maxTotal)
      let b = purse(k.use, k.maxTotal)
      while (sum(b) === sum(a)) b = purse(k.use, k.maxTotal)
      return { skill: skill.id, key: `more-${a.join('+')}-${b.join('+')}`, options: [sum(a), sum(b)], answer: Math.max(sum(a), sum(b)), data: { kind: 'more', coins: [], ask: k.more, piles: { [sum(a)]: a, [sum(b)]: b } } satisfies Q }
    }
    if (kind === 'find') {
      const c = pick(k.coins)
      const opts = shuffle([c.v, ...shuffle(k.coins.filter(o => o.v !== c.v)).slice(0, 2).map(o => o.v)])
      return { skill: skill.id, key: `find-${c.v}-${opts.join()}`, options: opts, answer: c.v, data: { kind: 'find', coins: [c.v], ask: c.find } satisfies Q }
    }
    const c = purse(k.use, k.maxTotal)
    return { skill: skill.id, key: `total-${c.join('+')}`, options: near(sum(c), 1, k.maxTotal), answer: sum(c), data: { kind: 'total', coins: c, ask: k.total } satisfies Q }
  }),
  Ask: CoinAsk,
  hint: item => {
    const q = item.data as Q
    if (q.kind === 'more') return 'Count each pile: start with the biggest coin and count on. Then compare the two amounts.'
    return q.kind === 'find' ? `Look for the number ${q.coins[0]} on the coin.` : `Start with the biggest coin, ${q.coins[0]}, then count on for each coin.`
  },
  text: item => {
    const q = item.data as Q
    if (q.kind === 'more') return `Which has more money: ${Object.values(q.piles!).map(p => p.join(' + ')).join(' or ')} piso?`
    return q.kind === 'find' ? `Find the ${q.coins[0]} piso coin.` : `${q.coins.join(' + ')} piso in all =`
  },
  sheet: { how: 'Circle the coin or group when asked. Otherwise, write the total in pesos.', blank: true },
  input: item => ((item.data as Q).kind === 'total' ? { say: true, type: 'number' } : {}),
  option: (v, item) => {
    const q = item.data as Q
    if (q.kind === 'more') return <span class="em-coins pile">{q.piles![v as number].map((c, i) => <Coin key={i} v={c} size={c === 1 ? 34 : c === 5 ? 38 : 42} />)}</span>
    return q.kind === 'find' ? <Coin v={v as number} /> : <NumCard n={v as number} />
  },
  print: (item, ui) => {
    const q = item.data as Q
    if (q.kind === 'more') return <span class="em-print col"><i>{ui === 'fil' ? 'Bilugan ang pangkat na mas malaki ang halaga.' : 'Circle the group worth more.'}</i>{(item.options as number[]).map(t => <span key={t} class="em-coins">{q.piles![t].map((c, i) => <Coin key={i} v={c} size={30} />)}</span>)}</span>
    return <span class="em-print">{q.kind === 'find' ? <i>{ui === 'fil' ? 'Bilugan ang baryang' : 'Circle the coin worth'} ₱{q.coins[0]}.</i> : <i>{ui === 'fil' ? 'Magkano lahat?' : 'How much in all?'}</i>}{(q.kind === 'find' ? item.options as number[] : q.coins).map((c, i) => <Coin key={i} v={c} size={34} />)}</span>
  },
  Learn: CoinLearn,
}

function CoinAsk({ item, mode }: { item: Item; mode: string }) {
  const q = item.data as Q
  const [on, setOn] = useState(0)
  if (q.kind === 'more') return <Hear say={q.ask} />
  if (q.kind === 'find') {
    return (
      <>
        <Hear say={q.ask} />
        {/* Practice shows the number to look for. */}
        {mode === 'practice' && <div class="eq">{q.coins[0]}</div>}
      </>
    )
  }
  // Practice: touch each coin to count on, biggest first.
  const running = q.coins.slice(0, on).reduce((s, x) => s + x, 0)
  return (
    <>
      <Hear say={q.ask} />
      <div class="em-coins">
        {q.coins.map((c, i) => mode === 'practice'
          ? <button key={i} class={'em-pick' + (i < on ? ' on' : '')} disabled={i !== on} onClick={() => { setOn(on + 1); speakAll([[String(running + c), 'en']]) }}><Coin v={c} /></button>
          : <Coin key={i} v={c} />)}
      </div>
      {mode === 'practice' && on > 0 && <p class="say">{running}</p>}
    </>
  )
}

/** Touch each coin to hear its name, then count on with a few coins at the sari-sari store. */
function CoinLearn({ content: k, focus, onDone }: { content: CoinContent; focus?: Item; onDone: () => void }) {
  const speakPair = useSay()
  const f = focus?.data as Q | undefined
  const [heard, setHeard] = useState<number[]>([])
  const [step, setStep] = useState(0)
  const [on, setOn] = useState(0)
  const [ex] = useState(() => (f?.kind === 'total' ? f.coins : purse(k.use, k.maxTotal)))
  if (step === 0) {
    return (
      <div class="stage">
        <Hear say={k.learn.intro} />
        <div class="em-coins">
          {k.coins.map(c => (
            <button key={c.v} class={'em-pick' + (heard.includes(c.v) || f?.coins[0] === c.v ? ' on' : '')} onClick={() => {
              speakPair(c.name)
              if (!heard.includes(c.v)) setHeard([...heard, c.v])
            }}><Coin v={c.v} /></button>
          ))}
        </div>
        <NextBtn ok={heard.length === k.coins.length} onClick={() => setStep(1)} />
      </div>
    )
  }
  const running = sum(ex.slice(0, on))
  return (
    <div class="stage">
      <Hear say={k.learn.on} />
      <div class="em-coins">
        {ex.map((c, i) => <button key={i} class={'em-pick' + (i < on ? ' on' : '')} disabled={i !== on} onClick={() => { setOn(on + 1); speakAll([[String(running + c), 'en']]) }}><Coin v={c} /></button>)}
      </div>
      <div class="em-total">{on > 0 && <NumCard n={running} />}</div>
      {on === ex.length && <p class="say">{ex.join(' + ')} = {running} piso</p>}
      <NextBtn ok={on === ex.length} last onClick={onDone} />
    </div>
  )
}
