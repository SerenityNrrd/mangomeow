// Learn for the Grade 3 to 6 science units: a drawing and a few short sentences, something to do with your hands
// (sort things into groups, tap the parts of a drawing, answer one "why" question, or read a short text),
// then a real example from Filipino life. A reteach starts with the question the learner missed, explained.
import { useState } from 'preact/hooks'
import { speak } from '../../lib/speak'
import type { Skill } from '../../lib/skills'
import { Choices, shuffle, type Item } from '../parts'
import { Ask, HearIt, makeOne, Opt, Text, type D, type SciContent } from './core'
import { Figure } from './figs'

export type PlayKind = 'sort' | 'label' | 'why' | 'read'
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export function SciLearn({ skill, content: c, focus, onDone, play }: { skill: Skill; content: SciContent; focus?: Item; onDone: () => void; play: PlayKind }) {
  const steps = [...(focus ? ['again'] : []), 'teach', 'play', 'life'] as const
  const [i, setI] = useState(0)
  const [ex] = useState(() => shuffle(c.learn.ph)[0])
  const next = () => setI(i + 1)
  const step = steps[i]
  if (step === 'again') return <Again item={focus!} onNext={next} />
  if (step === 'teach') {
    return (
      <div class="stage s36-learn">
        <h3>{skill.title}</h3>
        {c.learn.fig && <Figure f={c.learn.fig} />}
        <ul class="s36-lines">{c.learn.lines.map((l, j) => <li key={j}>{l}</li>)}</ul>
        {c.learn.fil && <p class="s36-fil" lang="fil">{c.learn.fil}</p>}
        <HearIt say={c.hear ? c.learn.lines : []} />
        <button class="btn next" onClick={next}>Next</button>
      </div>
    )
  }
  if (step === 'play') return <Play skill={skill} c={c} kind={play} onNext={next} />
  return (
    <div class="stage s36-learn">
      <p class="eyebrow">In real life · Sa totoong buhay</p>
      <div class="s36-life"><h4>{ex.t}</h4><p>{ex.text}</p></div>
      <button class="btn next" onClick={onDone}>Now you try</button>
    </div>
  )
}

/** The missed question again, with the right answer and why. */
function Again({ item, onNext }: { item: Item; onNext: () => void }) {
  const d: D = item.data
  return (
    <div class="stage s36-learn">
      <p class="eyebrow">Let’s look again</p>
      <Ask item={item} />
      <div class="s36-life"><h4>Answer: {String(item.answer)}</h4><p>{d.why}</p></div>
      <button class="btn next" onClick={onNext}>Next</button>
    </div>
  )
}

function Play({ skill, c, kind, onNext }: { skill: Skill; c: SciContent; kind: PlayKind; onNext: () => void }) {
  // Use the engine's own activity if the content has it, else whatever the content does have.
  const has = { sort: !!c.sort?.length, label: !!c.label?.length, why: !!(c.why?.length || c.circuit), read: !!c.read?.length }
  const k = has[kind] ? kind : (['sort', 'label', 'why', 'read'] as const).find(x => has[x])
  if (k === 'sort') return <SortPlay c={c} onNext={onNext} />
  if (k === 'label') return <LabelPlay c={c} onNext={onNext} />
  return <AskPlay skill={skill} c={c} only={k === 'read' ? 'read' : c.why?.length ? 'why' : 'circuit'} onNext={onNext} />
}

/** Tap a word, then tap its group. */
function SortPlay({ c, onNext }: { c: SciContent; onNext: () => void }) {
  const [set] = useState(() => {
    const sec = shuffle(c.sort!)[0]
    const groups = shuffle(sec.groups.filter(g => sec.things.some(t => t.g === g.k && !t.fig))).slice(0, 3)
    const things = shuffle(groups.flatMap(g => shuffle(sec.things.filter(t => t.g === g.k && !t.fig)).slice(0, groups.length > 2 ? 2 : 3)))
    return { sec, groups: sec.groups.filter(g => groups.includes(g)), things }
  })
  const [sel, setSel] = useState<number | null>(null)
  const [placed, setPlaced] = useState<Record<number, string>>({})
  const [msg, setMsg] = useState('Tap a word, then tap the group it belongs to.')
  const done = Object.keys(placed).length === set.things.length
  function drop(g: string) {
    if (sel === null) { setMsg('First tap a word below.'); return }
    const t = set.things[sel]
    if (t.g === g) {
      setPlaced({ ...placed, [sel]: g }); setSel(null)
      setMsg(Object.keys(placed).length + 1 === set.things.length ? 'All sorted. Well done!' : 'Yes! Tap the next word.')
    } else {
      const gg = set.groups.find(x => x.k === g)!
      setMsg(`Not that one. ${gg.en}: ${gg.tip} Try another group.`)
    }
  }
  return (
    <div class="stage s36-learn">
      <h3>{set.sec.title}</h3>
      <div class="s36-bins">
        {set.groups.map(g => (
          <button key={g.k} type="button" class="s36-bin" onClick={() => drop(g.k)}>
            <b>{g.en}</b>{g.fil && <small lang="fil">{g.fil}</small>}
            <span>{set.things.map((t, j) => (placed[j] === g.k ? <em key={j}>{t.t}</em> : null))}</span>
          </button>
        ))}
      </div>
      <div class="s36-chips">
        {set.things.map((t, j) => placed[j] ? null : (
          <button key={j} type="button" class={'s36-chip' + (sel === j ? ' on' : '')} aria-pressed={sel === j} onClick={() => { setSel(j); if (c.hear) speak(t.t, 'en') }}>{t.t}</button>
        ))}
      </div>
      <p class="say" aria-live="polite">{msg}</p>
      <button class="btn next" disabled={!done} onClick={onNext}>Next</button>
    </div>
  )
}

/** Tap each part (or stage) to see what it is and what it does. */
function LabelPlay({ c, onNext }: { c: SciContent; onNext: () => void }) {
  const [L] = useState(() => shuffle(c.label!)[0])
  const [sel, setSel] = useState<number | null>(null)
  const [seen, setSeen] = useState<number[]>([])
  const p = sel === null ? null : L.parts[sel]
  const stages = L.parts.map(x => x.en)
  const fig = L.kind === 'parts' ? { ...L.fig, mark: p?.k } : { ...L.fig, stages, mark: p?.en }
  const all = seen.length === L.parts.length
  return (
    <div class="stage s36-learn">
      <h3>{L.title}</h3>
      <Figure f={fig} />
      <p class="note">{L.kind === 'parts' ? 'Tap each name to see the part and its job.' : 'Tap each stage, in order.'}</p>
      <div class="s36-chips">
        {L.parts.map((x, j) => (
          <button key={x.k} type="button" class={'s36-chip' + (sel === j ? ' on' : '') + (seen.includes(j) ? ' seen' : '')} aria-pressed={sel === j}
            onClick={() => { setSel(j); if (!seen.includes(j)) setSeen([...seen, j]); if (c.hear) speak(x.en, 'en') }}>
            {L.kind !== 'parts' ? `${j + 1}. ` : ''}{x.en}
          </button>
        ))}
      </div>
      <p class="say" aria-live="polite">{p ? (p.does ? `${cap(p.en)}: ${p.does}.` : cap(p.en)) : ' '}</p>
      <button class="btn next" disabled={!all} onClick={onNext}>{all ? 'Next' : `${seen.length} of ${L.parts.length} seen`}</button>
    </div>
  )
}

/** One question to answer together, with the reason shown once it is right. */
function AskPlay({ skill, c, only, onNext }: { skill: Skill; c: SciContent; only: string; onNext: () => void }) {
  const [it] = useState(() => makeOne(skill.id, c, only))
  const [picked, setPicked] = useState<string[]>([])
  const d: D = it.data
  const over = picked.includes(String(it.answer))
  return (
    <div class="stage s36-learn">
      {d.lines && <Text d={{ ...d, lit: over } as any} />}
      {d.fig && <Figure f={over && d.fig.k === 'circuit' && it.answer === 'Yes. The path for electricity is complete.' ? { ...d.fig, lit: true } : d.fig} />}
      {d.card && <div class="s36-card">{d.card}</div>}
      <h3 class="s36-ask">{d.q}</h3>
      <HearIt say={d.hear} />
      <Choices options={it.options as string[]} answer={String(it.answer)} picked={picked} onPick={v => setPicked([...picked, v])} render={v => <Opt v={v} item={it} />} />
      <p class="say" aria-live="polite">{!picked.length ? 'Try it. We will look at the answer together.' : over ? `${picked[0] === it.answer ? 'Yes! ' : ''}${d.why}` : `${d.why} Try again.`}</p>
      <button class="btn next" disabled={!over} onClick={onNext}>Next</button>
    </div>
  )
}
