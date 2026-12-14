// Big and small (Pre-K1): the same thing at two sizes; hear "malaki" or "maliit" and touch it. Learn ends with sorting.
import { useState } from 'preact/hooks'
import { speakAll } from '../../../lib/speak'
import { fresh, Pic, rand, shuffle, type Engine, type Item } from '../../parts'
import { FindAll, Hear, NextBtn, pick, type Say, type Thing } from './kit'

type Size = 'big' | 'small'
export interface SizeContent { things: Thing[]; ask: Record<Size, Say>; name: Record<Size, Say>; all: Record<Size, Say>; learn: { intro: Say } }
interface Q { want: Size; thing: Thing; ask: Say; name: Say; px: Record<Size, number> }


export const sizeEngine: Engine = {
  items: (skill, k: SizeContent, n) => fresh(n, () => {
    const want: Size = Math.random() < 0.5 ? 'big' : 'small', thing = pick(k.things), options = shuffle(['big', 'small'])
    // How big and how small change a little every time.
    return { skill: skill.id, key: `${thing.pic}-${want}-${options[0]}`, options, answer: want, data: { want, thing, ask: k.ask[want], name: k.name[want], px: { big: rand(58, 68), small: rand(22, 32) } } satisfies Q }
  }),
  Ask: ({ item }) => <Hear say={(item.data as Q).ask} />,
  hint: item => { const q = item.data as Q; return q.want === 'big' ? 'Big (malaki) takes up lots of room. Stretch your arms wide!' : 'Small (maliit) takes up little room. Make yourself tiny!' },
  text: item => { const q = item.data as Q; return `Which ${q.thing.alt} is ${q.want} (${q.name.fil})?` },
  sheet: { how: 'Circle the one the grown-up asks for: big (malaki) or small (maliit). Bilugan ang malaki o ang maliit.', blank: false },
  option: (v, item) => {
    const q = item.data as Q, px = q.px[v as Size]
    return <span class="em-size" style={{ '--s': px + 'px' }}><Pic name={q.thing.pic} alt={`${v} ${q.thing.alt}`} size={px} /></span>
  },
  print: item => {
    const q = item.data as Q
    return <span class="em-print"><i>Say: “{q.name.fil}, {q.want}”</i>{item.options.map(o => <Pic key={o} name={q.thing.pic} alt={`${o} ${q.thing.alt}`} size={o === 'big' ? 56 : 24} />)}</span>
  },
  Learn: SizeLearn,
}

/** Touch the big one and the small one of two things, hearing each word, then find all the big (or small) ones. */
function SizeLearn({ content: k, focus, onDone }: { content: SizeContent; focus?: Item; onDone: () => void }) {
  const f = focus?.data as Q | undefined
  const [pairs] = useState(() => (f ? [f.thing, ...shuffle(k.things.filter(t => t.pic !== f.thing.pic)).slice(0, 1)] : shuffle(k.things).slice(0, 2)))
  const [heard, setHeard] = useState<string[]>([])
  const [step, setStep] = useState(0)
  const [sort] = useState(() => {
    const want: Size = f?.want ?? 'big'
    const items = shuffle(k.things).slice(0, 3).flatMap(t => (['big', 'small'] as Size[]).map(s => ({
      key: t.pic + s, ok: s === want, el: <Pic name={t.pic} alt={`${s} ${t.alt}`} size={s === 'big' ? 62 : 28} />,
    })))
    return { say: k.all[want], items: shuffle(items) }
  })
  if (step === 1) return <FindAll say={sort.say} items={sort.items} onDone={onDone} />
  return (
    <div class="stage">
      <Hear say={k.learn.intro} />
      {pairs.map(t => (
        <div class="em-pair" key={t.pic}>
          {(['big', 'small'] as Size[]).map(s => (
            <button key={s} class={'em-pick' + (heard.includes(t.pic + s) ? ' on' : '')} onClick={() => {
              speakAll([[k.name[s].fil, 'fil'], [k.name[s].en, 'en']])
              if (!heard.includes(t.pic + s)) setHeard([...heard, t.pic + s])
            }}><Pic name={t.pic} alt={`${s} ${t.alt}`} size={s === 'big' ? 72 : 30} /></button>
          ))}
        </div>
      ))}
      <NextBtn ok={heard.length === pairs.length * 2} onClick={() => setStep(1)} />
    </div>
  )
}
