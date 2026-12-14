// More and fewer (Pre-K2): two groups of the same thing; touch the group with more, or with fewer.
// Learn matches the groups one to one: the group with some left over has more.
import { useState } from 'preact/hooks'
import { speakAll } from '../../../lib/speak'
import { fresh, Pic, rand, type Engine, type Item } from '../../parts'
import { Hear, NextBtn, pick, Things, type Say, type Thing } from './kit'

type Kind = 'more' | 'fewer'
export interface MoreContent { max: number; things: Thing[]; ask: Record<Kind, Say>; learn: { intro: Say; left: Say; fewer: Say } }
interface Q { kind: Kind; a: number; b: number; thing: Thing; ask: Say }

export const moreEngine: Engine = {
  items: (skill, k: MoreContent, n) => fresh(n, () => {
    const kind: Kind = Math.random() < 0.5 ? 'more' : 'fewer', thing = pick(k.things)
    const a = rand(1, k.max)
    let b = rand(1, k.max - 1)
    if (b >= a) b++
    return { skill: skill.id, key: `${kind}-${Math.min(a, b)}-${Math.max(a, b)}`, options: [a, b], answer: kind === 'more' ? Math.max(a, b) : Math.min(a, b), data: { kind, a, b, thing, ask: k.ask[kind] } satisfies Q }
  }),
  Ask: ({ item }) => <Hear say={(item.data as Q).ask} />,
  hint: item => { const q = item.data as Q; return `Match them up: one ${q.thing.alt} in the top group for each one in the bottom group. The group with some left over has more.` },
  text: item => { const q = item.data as Q; return `Which has ${q.kind}: ${q.a} or ${q.b} ${q.thing.many}?` },
  sheet: { how: 'Circle the group the grown-up asks for: more (mas marami) or fewer (mas kaunti). Bilugan ang grupong mas marami o mas kaunti.', blank: false },
  option: (v, item) => { const q = item.data as Q; return <span class="em-group"><Things thing={q.thing} n={v as number} size={30} /></span> },
  print: item => {
    const q = item.data as Q
    return <span class="em-print col"><i>Say: “{q.ask.fil}”</i>{item.options.map(o => <Things key={o} thing={q.thing} n={o as number} size={18} />)}</span>
  },
  Learn: MoreLearn,
}

/** Two rows: touch each one on top to pair it with one below. When the bottom runs out, the top has more. */
function MoreLearn({ content: k, focus, onDone }: { content: MoreContent; focus?: Item; onDone: () => void }) {
  const f = focus?.data as Q | undefined
  // A reteach uses the missed groups; otherwise new numbers and a new thing each time.
  const [[top, bottom, thing]] = useState((): [number, number, Thing] => {
    if (f) return [Math.max(f.a, f.b), Math.min(f.a, f.b), f.thing]
    const t = rand(4, Math.min(7, k.max))
    return [t, rand(Math.max(1, t - 3), t - 1), pick(k.things)]
  })
  const [paired, setPaired] = useState(0)
  const done = paired === bottom
  const [told, setTold] = useState(false)
  return (
    <div class="stage">
      <Hear say={k.learn.intro} />
      <div class="em-match" style={{ gridTemplateColumns: `repeat(${top}, minmax(0, 44px))` }}>
        {Array.from({ length: top }, (_, i) => (
          <button key={'t' + i} class={'em-t' + (i < paired ? ' on' : i >= bottom && done ? ' extra' : '')} disabled={i !== paired || done} aria-label={`Pair ${thing.alt} ${i + 1}`}
            onClick={() => {
              const p = paired + 1
              setPaired(p)
              speakAll([[String(p), 'en']])
              if (p === bottom) setTimeout(() => { setTold(true); speakAll([[k.learn.left.fil, 'fil'], [k.learn.left.en, 'en'], [k.learn.fewer.fil, 'fil'], [k.learn.fewer.en, 'en']]) }, 800)
            }}><Pic name={thing.pic} alt={thing.alt} size={34} /></button>
        ))}
        {Array.from({ length: top }, (_, i) => <span key={'l' + i} class={'em-link' + (i < paired ? ' on' : '')} />)}
        {Array.from({ length: top }, (_, i) => <span key={'b' + i} class={'em-t' + (i < paired ? ' on' : '')}>{i < bottom && <Pic name={thing.pic} alt={thing.alt} size={34} />}</span>)}
      </div>
      {told && <p class="say">{k.learn.left.en} {k.learn.fewer.en}</p>}
      <NextBtn ok={told} last onClick={onDone} />
    </div>
  )
}
