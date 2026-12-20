// Numbers to 100 (Kindergarten): the number after, the number before, and "find the number you hear".
// Practice shows more of the number line, or the number as bundles of ten sticks and single sticks.
import { useState } from 'preact/hooks'
import { speakAll } from '../../../lib/speak'
import { fresh, shuffle, type Engine, type Item } from '../../parts'
import { between, Hear, NextBtn, NumCard, pick, type Say } from './kit'

type Kind = 'after' | 'before' | 'which'
export interface NumberContent { min: number; max: number; kinds: Kind[]; ask: Record<Kind, Say>; learn: { intro: Say; track: Say } }
interface Q { kind: Kind; n: number; ask: Say }

const flip = (n: number) => (n >= 10 && n % 10 ? (n % 10) * 10 + Math.floor(n / 10) : -1)

/** The answer and two numbers a child might mix it up with: one more or less, ten more or less, the digits swapped. */
function choices(answer: number, given: number, lo: number, hi: number): number[] {
  const out = new Set([answer])
  for (const c of shuffle([flip(answer), answer + 10, answer - 10, answer + 1, answer - 1, answer + 2])) {
    if (out.size < 3 && c >= lo && c <= hi && c !== given) out.add(c)
  }
  return [...out].sort((x, y) => x - y)
}

export const numberEngine: Engine = {
  items: (skill, k: NumberContent, n) => fresh(n, () => {
    const kind = pick(k.kinds)
    const v = kind === 'after' ? between(k.min, k.max - 1) : kind === 'before' ? between(k.min + 1, k.max) : between(Math.max(k.min, 11), k.max)
    const answer = kind === 'after' ? v + 1 : kind === 'before' ? v - 1 : v
    return { skill: skill.id, key: `${kind}-${v}`, options: choices(answer, kind === 'which' ? -1 : v, k.min, k.max), answer, data: { kind, n: v, ask: k.ask[kind] } satisfies Q }
  }),
  Ask({ item, mode }) {
    const q = item.data as Q
    const practice = mode === 'practice'
    if (q.kind === 'which') {
      return (
        <>
          <Hear say={q.ask} n={q.n} secret />
          {practice && <Sticks n={q.n} />}
        </>
      )
    }
    // Practice shows two more numbers on the line, so the counting can be heard and seen.
    const run = q.kind === 'after' ? (practice ? [q.n - 2, q.n - 1, q.n] : [q.n]) : (practice ? [q.n, q.n + 1, q.n + 2] : [q.n])
    const cells = run.filter(x => x >= 0 && x <= 100)
    return (
      <>
        <Hear say={q.ask} n={q.n} />
        <div class="em-track">
          {q.kind === 'before' && <span class="q">?</span>}
          {cells.map(x => <button key={x} class={x === q.n ? 'me' : ''} onClick={() => speakAll([[String(x), 'en']])}>{x}</button>)}
          {q.kind === 'after' && <span class="q">?</span>}
        </div>
      </>
    )
  },
  hint: item => {
    const q = item.data as Q
    if (q.kind === 'which') return `Listen for the tens first: ${Math.floor(q.n / 10)} tens and ${q.n % 10} ones.`
    return q.kind === 'after' ? `Count on: ${q.n}, then the next number.` : `Count back: ${q.n}, then the number just before it.`
  },
  text: item => {
    const q = item.data as Q
    return q.kind === 'after' ? `After ${q.n} comes` : q.kind === 'before' ? `Before ${q.n} comes` : 'Find the number the grown-up says:'
  },
  sheet: { how: 'Write the number before or after. For listening questions, a grown-up reads the number from the key.', blank: true },
  input: () => ({ say: true, type: 'number' }),
  option: v => <NumCard n={v as number} />,
  print: (it, ui) => {
    const { kind, n } = it.data as Q
    if (kind === 'which') return <>{ui === 'fil' ? 'Isulat ang bilang na narinig.' : 'Write the number you hear.'}</>
    return <>{ui === 'fil' ? (kind === 'before' ? 'Bago ang ' : 'Kasunod ng ') + n : numberEngine.text(it)}</>
  },
  Learn: NumberLearn,
}

/** A number as bundles of ten sticks and single sticks. */
function Sticks({ n }: { n: number }) {
  return (
    <div class="em-sticks" role="img" aria-label={`${Math.floor(n / 10)} tens and ${n % 10} ones`}>
      {Array.from({ length: Math.floor(n / 10) }, (_, i) => <span key={'t' + i} class="ten" />)}
      {Array.from({ length: n % 10 }, (_, i) => <span key={'o' + i} class="one" />)}
    </div>
  )
}

/** The hundred chart: touch numbers to hear them. Then a short number line: the number before is one less, the number after is one more. */
function NumberLearn({ content: k, focus, onDone }: { content: NumberContent; focus?: Item; onDone: () => void }) {
  const f = focus?.data as Q | undefined
  const [mid] = useState(() => Math.min(99, Math.max(2, f?.n ?? between(Math.max(k.min, 11), k.max - 1))))
  const [heard, setHeard] = useState<number[]>([])
  const [step, setStep] = useState(0)
  const [line, setLine] = useState<number[]>([])
  const need = 5
  if (step === 0) {
    const row = Math.floor((mid - 1) / 10)
    return (
      <div class="stage">
        <Hear say={k.learn.intro} />
        <div class="em-chart">
          {Array.from({ length: 100 }, (_, i) => i + 1).map(x => (
            <button key={x} class={(heard.includes(x) ? 'on' : '') + (Math.floor((x - 1) / 10) === row ? ' row' : '')} onClick={() => {
              speakAll([[String(x), 'en']])
              if (!heard.includes(x)) setHeard([...heard, x])
            }}>{x}</button>
          ))}
        </div>
        <p class="note">{Math.min(heard.length, need)} / {need}</p>
        <NextBtn ok={heard.length >= need} onClick={() => setStep(1)} />
      </div>
    )
  }
  return (
    <div class="stage">
      <Hear say={k.learn.track} />
      <div class="em-track">
        {[mid - 1, mid, mid + 1].map(x => (
          <button key={x} class={(x === mid ? 'me' : '') + (line.includes(x) ? ' on' : '')} onClick={() => {
            speakAll([[String(x), 'en']])
            if (!line.includes(x)) setLine([...line, x])
          }}>{x}</button>
        ))}
      </div>
      <Sticks n={mid} />
      <p class="say">{mid - 1} ← {mid} → {mid + 1}</p>
      <NextBtn ok={line.length === 3} last onClick={onDone} />
    </div>
  )
}
