// Colors (Pre-K1): hear a color and find it, or match a thing to a ball of the same color; Learn ends with sorting.
import { useState } from 'preact/hooks'
import { speakAll } from '../../../lib/speak'
import { fresh, Pic, shuffle, type Engine, type Item } from '../../parts'
import { Ball, FindAll, Hear, NextBtn, pick, Shape, type Say, type ShapeId } from './kit'

export interface ColorDef {
  /** English word, also the answer shown in the missed list and answer key. */
  id: string
  hex: string
  /** Its name, said when it is touched in Learn. */
  name: Say
  /** "Hanapin ang pula." */
  find: Say
  /** "Hanapin lahat ng pula." (sorting in Learn) */
  all: Say
  /** Things that are always this color: kamatis and gumamela are red. */
  things: { pic: string; alt: string }[]
}
export interface ColorContent { colors: ColorDef[]; kinds: ('find' | 'match')[]; match: Say; learn: { intro: Say } }
type Form = 'ball' | ShapeId
interface Q { kind: 'find' | 'match'; c: ColorDef; thing: { pic: string; alt: string }; ask: Say; hex: Record<string, string>; form: Form }

const FORMS: Form[] = ['ball', 'ball', 'circle', 'square', 'triangle']
/** One choice: a ball, or a plain shape, in that color. The form changes from question to question; only the color matters. */
function Swatch({ form, hex, label, size = 52 }: { form: Form; hex: string; label: string; size?: number }) {
  return form === 'ball' ? <Ball hex={hex} label={label} size={size} /> : <Shape id={form} hex={hex} size={size} label={label} />
}

export const colorEngine: Engine = {
  items: (skill, k: ColorContent, n) => {
    const hex = Object.fromEntries(k.colors.map(c => [c.id, c.hex]))
    return fresh(n, () => {
      const c = pick(k.colors), kind = pick(k.kinds), thing = pick(c.things), form = pick(FORMS)
      const options = shuffle([c.id, ...shuffle(k.colors.filter(o => o.id !== c.id)).slice(0, 2).map(o => o.id)])
      return { skill: skill.id, key: `${kind}-${c.id}-${kind === 'match' ? thing.pic : form}-${options.join()}`, options, answer: c.id, data: { kind, c, thing, ask: kind === 'find' ? c.find : k.match, hex, form } satisfies Q }
    })
  },
  Ask({ item, mode }) {
    const q = item.data as Q
    return (
      <>
        <Hear say={q.ask} />
        {/* Practice shows the thing that is always this color as a clue; a match question always shows it. */}
        {(q.kind === 'match' || mode === 'practice') && <Pic name={q.thing.pic} alt={q.thing.alt} size={q.kind === 'match' ? 110 : 64} class="em-hero" />}
      </>
    )
  },
  hint: item => { const q = item.data as Q; return `${q.c.id[0].toUpperCase() + q.c.id.slice(1)} (${q.c.name.fil}), like the ${q.thing.alt}.` },
  text: item => { const q = item.data as Q; return q.kind === 'find' ? `Find ${q.c.id} (${q.c.name.fil}).` : `Same color as the ${q.thing.alt}.` },
  sheet: { how: 'Print in color. Circle the ball that is the same color as the picture. Bilugan ang bolang kakulay ng larawan.', blank: false },
  option: (v, item) => <Swatch form={(item.data as Q).form} hex={(item.data as Q).hex[v as string]} label={String(v)} />,
  print: item => {
    const q = item.data as Q
    return <span class="em-print"><Pic name={q.thing.pic} alt={q.thing.alt} size={44} />{item.options.map(o => <Ball key={o} hex={q.hex[o as string]} label={String(o)} size={38} />)}</span>
  },
  Learn: ColorLearn,
}

/** Touch each color to hear its name and see a thing of that color, then find all of one color. */
function ColorLearn({ content: k, focus, onDone }: { content: ColorContent; focus?: Item; onDone: () => void }) {
  const f = (focus?.data as Q | undefined)?.c
  const [heard, setHeard] = useState<string[]>([])
  const [shown, setShown] = useState<{ c: ColorDef; t: { pic: string; alt: string } }>()
  const [step, setStep] = useState(0)
  const [sort] = useState(() => {
    // Sorting: three of one color (a ball, its thing, another ball) among three of another.
    // A different pair of colors, things and forms each time.
    const a = f ?? pick(k.colors), b = pick(k.colors.filter(c => c.id !== a.id))
    const set = (c: ColorDef, ok: boolean) => [
      { key: c.id + '1', ok, el: <Swatch form={pick(FORMS)} hex={c.hex} label={c.id} size={50} /> },
      { key: c.id + '2', ok, el: <Pic name={pick(c.things).pic} alt={c.id} size={54} /> },
      { key: c.id + '3', ok, el: <Swatch form={pick(FORMS)} hex={c.hex} label={c.id} size={36} /> },
    ]
    return { say: a.all, items: shuffle([...set(a, true), ...set(b, false)]) }
  })
  if (step === 1) return <FindAll say={sort.say} items={sort.items} onDone={onDone} />
  const order = f ? [f, ...k.colors.filter(c => c.id !== f.id)] : k.colors
  return (
    <div class="stage">
      <Hear say={k.learn.intro} />
      <div class="em-row3">
        {order.map(c => (
          <button key={c.id} class={'em-pick' + (heard.includes(c.id) ? ' on' : '')} onClick={() => {
            speakAll([[c.name.fil, 'fil'], [c.name.en, 'en']])
            setShown({ c, t: pick(c.things) })
            if (!heard.includes(c.id)) setHeard([...heard, c.id])
          }}><Ball hex={c.hex} label={`${c.id}, ${c.name.fil}`} size={58} /></button>
        ))}
      </div>
      {shown && <div class="em-show"><Pic name={shown.t.pic} alt={shown.t.alt} size={90} /><b>{shown.c.name.fil}</b> <span class="note">{shown.c.name.en}</span></div>}
      <NextBtn ok={heard.length === order.length} onClick={() => setStep(1)} />
    </div>
  )
}
