// Shapes (Pre-K1: circle, square, triangle; Pre-K2 adds rectangle): hear a shape and find it,
// or match a real thing (bibingka, a window) to its shape. Colors and sizes change, so only the shape is the clue.
import { useState } from 'preact/hooks'
import { speakAll } from '../../../lib/speak'
import { fresh, Pic, rand, shuffle, type Engine, type Item } from '../../parts'
import { FindAll, Hear, NextBtn, pick, Shape, SHAPE_COLORS, type Say, type ShapeId } from './kit'

export interface ShapeDef { id: ShapeId; name: Say; find: Say; all: Say; things: { pic: string; alt: string }[] }
export interface ShapeContent { shapes: ShapeDef[]; kinds: ('find' | 'match')[]; match: Say; learn: { intro: Say } }
interface Look { hex: string; size: number; wide: boolean }
interface Q { kind: 'find' | 'match'; s: ShapeDef; thing: { pic: string; alt: string }; ask: Say; look: Record<string, Look> }

const look = (): Look => ({ hex: pick(SHAPE_COLORS), size: rand(46, 60), wide: Math.random() < 0.5 })

export const shapeEngine: Engine = {
  items: (skill, k: ShapeContent, n) => fresh(n, () => {
    const s = pick(k.shapes), kind = pick(k.kinds), thing = pick(s.things)
    const opts = shuffle([s.id, ...shuffle(k.shapes.filter(o => o.id !== s.id)).slice(0, 2).map(o => o.id)])
    const looks = Object.fromEntries(opts.map(o => [o, look()]))
    // Colors, sizes and turns change every time, so the same shape question rarely looks the same twice.
    return { skill: skill.id, key: `${kind}-${s.id}-${kind === 'match' ? thing.pic : looks[s.id].hex}-${opts.join()}`, options: opts, answer: s.id, data: { kind, s, thing, ask: kind === 'find' ? s.find : k.match, look: looks } satisfies Q }
  }),
  Ask({ item, mode }) {
    const q = item.data as Q
    return (
      <>
        <Hear say={q.ask} />
        {q.kind === 'match' && <Pic name={q.thing.pic} alt={q.thing.alt} size={110} class="em-hero" />}
        {/* Practice: a find question shows a plain outline of the shape to look for. */}
        {q.kind === 'find' && mode === 'practice' && <span class="em-ghost"><Shape id={q.s.id} hex="transparent" size={58} label={`a ${q.s.id} to look for`} /></span>}
      </>
    )
  },
  hint: item => {
    const q = item.data as Q
    const tip: Record<ShapeId, string> = { circle: 'round, with no corners', square: 'four sides, all the same', triangle: 'three sides and three corners', rectangle: 'four sides, two long and two short' }
    return `A ${q.s.id} (${q.s.name.fil}) is ${tip[q.s.id]}. Trace it with a finger.`
  },
  text: item => { const q = item.data as Q; return q.kind === 'find' ? `Find the ${q.s.id} (${q.s.name.fil}).` : `Same shape as the ${q.thing.alt}.` },
  sheet: { how: 'Circle the shape that the grown-up says, or that matches the picture. Bilugan ang hugis na sinabi, o kahugis ng larawan.', blank: false },
  option: (v, item) => { const l = (item.data as Q).look[v as string]; return <Shape id={v as ShapeId} hex={l.hex} size={l.size} wide={l.wide} label={String(v)} /> },
  print: item => {
    const q = item.data as Q
    return (
      <span class="em-print">
        {q.kind === 'match' ? <Pic name={q.thing.pic} alt={q.thing.alt} size={44} /> : <i>Say: “{q.s.name.fil}, {q.s.id}”</i>}
        {item.options.map(o => <Shape key={o} id={o as ShapeId} hex="#fff" size={34} label={String(o)} />)}
      </span>
    )
  },
  Learn: ShapeLearn,
}

/** Touch each shape to hear its name and see a real thing with that shape, then find all of one shape. */
function ShapeLearn({ content: k, focus, onDone }: { content: ShapeContent; focus?: Item; onDone: () => void }) {
  const f = (focus?.data as Q | undefined)?.s
  const [heard, setHeard] = useState<string[]>([])
  const [shown, setShown] = useState<{ s: ShapeDef; t: { pic: string; alt: string } }>()
  const [step, setStep] = useState(0)
  const [sort] = useState(() => {
    const a = f ?? pick(k.shapes)
    const items = Array.from({ length: 7 }, (_, i) => {
      const s = i < 3 ? a : pick(k.shapes.filter(o => o.id !== a.id)), l = look()
      return { key: s.id + i, ok: s.id === a.id, el: <Shape id={s.id} hex={l.hex} size={l.size} wide={l.wide} label={s.id} /> }
    })
    return { say: a.all, items: shuffle(items) }
  })
  if (step === 1) return <FindAll say={sort.say} items={sort.items} onDone={onDone} />
  const order = f ? [f, ...k.shapes.filter(s => s.id !== f.id)] : k.shapes
  return (
    <div class="stage">
      <Hear say={k.learn.intro} />
      <div class="em-row3">
        {order.map((s, i) => (
          <button key={s.id} class={'em-pick' + (heard.includes(s.id) ? ' on' : '')} onClick={() => {
            speakAll([[s.name.fil, 'fil'], [s.name.en, 'en']])
            setShown({ s, t: pick(s.things) })
            if (!heard.includes(s.id)) setHeard([...heard, s.id])
          }}><Shape id={s.id} hex={SHAPE_COLORS[i % SHAPE_COLORS.length]} size={58} label={`${s.id}, ${s.name.fil}`} /></button>
        ))}
      </div>
      {shown && <div class="em-show"><Pic name={shown.t.pic} alt={shown.t.alt} size={90} /><b>{shown.s.name.fil}</b> <span class="note">{shown.s.name.en}</span></div>}
      <NextBtn ok={heard.length === order.length} onClick={() => setStep(1)} />
    </div>
  )
}
