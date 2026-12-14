// Number bonds to 10 with objects (Kindergarten): some of the mangoes are in the basket. How many?
// The bond picture (whole on top, two parts below) sits beside the real things, so the numbers always mean something.
import { useState } from 'preact/hooks'
import { speak } from '../../../lib/speak'
import { Bond } from '../../Bonds'
import { fresh, Pic, rand, type Engine, type Item } from '../../parts'
import { between, Hear, near, NextBtn, NumCard, pick, Things, type Say, type Thing } from './kit'

export interface BondContent { min: number; max: number; things: Thing[]; basket: { pic: string; alt: string }; ask: Say; learn: { intro: Say; bond: Say } }
interface Q { whole: number; out: number; thing: Thing; basket: { pic: string; alt: string }; ask: Say }

/** A basket with a "?" on it. With `peek`, the hidden things show faintly, to count in practice. */
function Basket({ q, peek }: { q: Q; peek?: boolean }) {
  const inside = q.whole - q.out
  return (
    <div class="em-basket">
      <Pic name={q.basket.pic} alt={q.basket.alt} size={110} />
      <span class={'em-inside' + (peek ? ' peek' : '')}>{peek ? <Things thing={q.thing} n={inside} size={18} /> : '?'}</span>
    </div>
  )
}

export const bondKEngine: Engine = {
  items: (skill, k: BondContent, n) => fresh(n, () => {
    const whole = between(k.min, k.max), out = rand(1, whole - 1)
    return { skill: skill.id, key: `${whole}-${out}`, options: near(whole - out, 0, 10), answer: whole - out, data: { whole, out, thing: pick(k.things), basket: k.basket, ask: k.ask } satisfies Q }
  }),
  Ask({ item, mode }) {
    const q = item.data as Q
    return (
      <>
        <Hear say={q.ask} />
        <Bond whole={q.whole} a={q.out} b="?" />
        <div class="em-scene">
          <Things thing={q.thing} n={q.out} size={30} />
          <Basket q={q} peek={mode === 'practice'} />
        </div>
      </>
    )
  },
  hint: item => { const q = item.data as Q; return `There are ${q.whole} in all and ${q.out} outside. Count on from ${q.out} to ${q.whole} on your fingers.` },
  text: item => { const q = item.data as Q; return `${q.whole} in all, ${q.out} outside. In the basket:` },
  sheet: { how: 'Write the missing part. Isulat ang nawawalang bahagi.', blank: true },
  input: () => ({ say: true, type: 'number' }),
  option: v => <NumCard n={v as number} />,
  print: item => { const q = item.data as Q; return <span class="em-print"><span class="em-bondp"><Bond whole={q.whole} a={q.out} b="?" /></span><Things thing={q.thing} n={q.out} size={18} /></span> },
  Learn: BondLearn,
}

/** Move things in and out of the basket and hear each split ("4 and 3"). Find three ways, then see the bond. */
function BondLearn({ content: k, focus, onDone }: { content: BondContent; focus?: Item; onDone: () => void }) {
  const f = focus?.data as Q | undefined
  // A reteach uses the missed whole; otherwise a new whole and a new thing each time.
  const [[whole, thing]] = useState((): [number, Thing] => [f?.whole ?? between(Math.max(k.min, 5), k.max), f?.thing ?? pick(k.things)])
  const [inside, setInside] = useState(f ? f.whole - f.out : 1)
  const [ways, setWays] = useState<number[]>([])
  const [step, setStep] = useState(0)
  const out = whole - inside
  const move = (n: number) => {
    const i = Math.max(0, Math.min(whole, n))
    setInside(i)
    if (i > 0 && i < whole && !ways.includes(i)) setWays([...ways, i])
    speak([String(whole - i), 'and', String(i)])
  }
  if (step === 0) {
    return (
      <div class="stage">
        <Hear say={k.learn.intro} />
        <div class="em-scene">
          <Things thing={thing} n={out} size={34} marks={[]} onTap={() => move(inside + 1)} />
          <button class="em-basket" aria-label={`Take one out of the ${k.basket.alt}`} onClick={() => move(inside - 1)}>
            <Pic name={k.basket.pic} alt={k.basket.alt} size={110} />
            <span class="em-inside peek"><Things thing={thing} n={inside} size={18} /></span>
          </button>
        </div>
        <Bond whole={whole} a={out} b={inside} />
        <p class="say">{out} and {inside} make {whole}.</p>
        <p class="note">{Math.min(ways.length, 3)} / 3</p>
        <NextBtn ok={ways.length >= 3} onClick={() => setStep(1)} />
      </div>
    )
  }
  return (
    <div class="stage">
      <Hear say={k.learn.bond} />
      <Bond whole={whole} a={out} b={inside} />
      <div class="eq">{whole} = {out} + {inside}</div>
      <div class="em-row3">{[out, inside].map((x, i) => <NumCard key={i} n={x} />)}</div>
      <NextBtn ok last onClick={onDone} />
    </div>
  )
}
