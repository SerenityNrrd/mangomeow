import { useCopy } from '../../../Language'
// Sentences sorted into kinds, and words worked out from context. One engine for several Grade 5 and 6 skills:
//   fact and opinion; figures of speech (simile, metaphor, personification, hyperbole) and tayutay;
//   context clues (synonym, antonym, definition, example) in English and Filipino.
// Each item in the pack is one original sentence with its kind (`l`), and may carry a word to work out (`w`),
// its meaning (`m`) with wrong meanings (`mo`), and the clue words (`c`) that the hint and Learn light up.
// Question kinds, chosen at random by the weights in the pack:
//   label    What kind is this sentence?         (the kinds as choices)
//   which    Which sentence is a simile?          (sentences of different kinds as choices)
//   meaning  What does the marked word / the sentence mean?
import { useState } from 'preact/hooks'
import type { Lang } from '../../../lib/voice'
import { Choices, fresh, shuffle, type Engine, type Item } from '../../parts'
import { any, bracketAt, Lit, Marked, noPhrases, optFor, options, PrintOpts, tr, weighted, wordAt, type Phrases, type Teach } from './common'

export interface Kind { id: string; name: string; tip: string }
export interface LItem {
  s: string
  /** The kind's id. */
  l: string
  /** A word to work out, marked in the sentence. */
  w?: string
  /** What the word (or, with no `w`, the whole sentence) means, and wrong meanings. */
  m?: string
  mo?: string[]
  /** The clue in the sentence: the words that show the kind or the meaning. */
  c?: string
}
export interface LabelContent {
  kind: 'label'
  lang: Lang
  teach: Teach
  kinds: Kind[]
  items: LItem[]
  /** Question wording. `which` has {kind} in it (and {a} for a/an in English); `meaning` may have {word}. */
  ask: { label: string; which: string; meaning?: string }
  /** How often each question kind comes up. */
  weights: { label: number; which: number; meaning: number }
}

/** These lessons say nothing aloud. */
export const labelPhrases = (_c: LabelContent): Phrases => noPhrases()

type Q = 'label' | 'which' | 'meaning'
const kindOf = (c: LabelContent, id: string) => c.kinds.find(k => k.id === id)!

export function labelItem(skillId: string, c: LabelContent, force: { q?: Q; item?: LItem } = {}): Item {
  const withMeaning = c.items.filter(x => x.m && x.mo?.length)
  const q = force.q ?? weighted<Q>([['label', c.weights.label], ['which', c.weights.which], ['meaning', withMeaning.length ? c.weights.meaning : 0]])
  const lang = c.lang
  if (q === 'which') {
    // One sentence of the asked kind and one of each of up to three other kinds.
    const it = force.item ?? any(c.items)
    const k = kindOf(c, it.l)
    const others = shuffle(c.kinds.filter(x => x.id !== it.l)).flatMap(x => shuffle(c.items.filter(y => y.l === x.id)).slice(0, c.kinds.length === 2 ? 3 : 1))
    return {
      skill: skillId, key: `which:${it.s}`, options: options(it.s, others.map(o => o.s)), answer: it.s,
      data: { q, lang, kind: it.l, ask: c.ask.which.replace('{a}', /^[aeiou]/i.test(k.name) ? 'an' : 'a').replace('{kind}', k.name.toLowerCase()), clue: it.c, s: it.s },
    }
  }
  const it = force.item ?? any(q === 'meaning' ? withMeaning : c.items)
  if (q === 'meaning' && it.m) {
    const ask = it.w ? (c.ask.meaning ?? 'What does {word} mean?').replace('{word}', `“${wordAt(it.s, it.w) === 0 ? it.w.charAt(0).toLowerCase() + it.w.slice(1) : it.w}”`) : (c.ask.meaning ?? 'What does the sentence mean?').replace(' {word}', '')
    return {
      skill: skillId, key: `meaning:${it.s}`, options: options(it.m, shuffle(it.mo ?? [])), answer: it.m,
      data: { q, lang, kind: it.l, ask, s: it.s, w: it.w, at: it.w ? wordAt(it.s, it.w) : undefined, clue: it.c },
    }
  }
  const names = c.kinds.map(k => k.name)
  return {
    skill: skillId, key: `label:${it.s}`, options: shuffle(names), answer: kindOf(c, it.l).name,
    data: { q: 'label', lang, kind: it.l, ask: c.ask.label, s: it.s, w: it.w, at: it.w ? wordAt(it.s, it.w) : undefined, clue: it.c },
  }
}

const tipFor = (c: { kinds: Kind[] }, id: string) => c.kinds.find(k => k.id === id)?.tip ?? ''
// The kind's tip travels with the item, so hints work in mixed review without the pack at hand.
const withTip = (c: LabelContent, it: Item): Item => ({ ...it, data: { ...it.data, tip: tipFor(c, it.data.kind) } })

export const labelEngine: Engine = {
  items(skill, c: LabelContent, n) {
    return fresh(n, () => withTip(c, labelItem(skill.id, c)))
  },
  Ask: LabelAsk,
  hint: it => {
    const d = it.data
    const clue = d.clue ? ` ${tr(d.lang, 'Clue:', 'Palatandaan:')} “${d.clue}”.` : ''
    return `${d.tip}${clue}`
  },
  text: it => {
    const d = it.data
    if (d.q === 'which') return d.ask
    const s = d.at !== undefined && d.at >= 0 ? bracketAt(String(d.s), d.at) : d.s
    return `${s}   ${d.ask}`
  },
  sheet: { how: 'Read each sentence. Circle the best answer. Basahin ang bawat pangungusap. Bilugan ang pinakaangkop na sagot.', blank: false },
  option: (v, it) => { const O = optFor(it.options); return <O v={v} /> },
  speakOption: () => null,
  print: it => (
    <div class="r46-print">
      {it.data.q !== 'which' && <Marked s={it.data.s} at={it.data.at} cls="ws-sentence" />}
      <span>{it.data.ask}</span>
      <PrintOpts opts={it.options} />
    </div>
  ),
  Learn: LabelLearn,
}


function LabelAsk({ item }: { item: Item }) {
  const d = item.data
  return (
    <>
      <h3>{d.ask}</h3>
      {d.q !== 'which' && <Marked s={d.s} at={d.at} />}
    </>
  )
}

/** The kinds with an example of each, then three sentences to sort or work out together. */
function LabelLearn({ skill, content: c, focus, onDone }: { skill: { id: string }; content: LabelContent; focus?: Item; onDone: () => void }) {
  const { lessonLang } = useCopy()
  const lang = c.lang
  const [eg] = useState(() => c.kinds.map(k => {
    const own = c.items.filter(x => x.l === k.id)
    return own.find(x => x.s === focus?.data.s) ?? any(own)
  }))
  const [tries] = useState(() => {
    const first = focus ? c.items.find(x => x.s === focus.data.s) : undefined
    const pool = shuffle(c.items.filter(x => x !== first && !eg.includes(x)))
    const q: Q = focus?.data.q === 'meaning' ? 'meaning' : c.weights.meaning > c.weights.label ? 'meaning' : 'label'
    return [...(first ? [labelItem(skill.id, c, { q: focus!.data.q === 'which' ? 'label' : focus!.data.q, item: first })] : []), ...pool.slice(0, 3).map(x => labelItem(skill.id, c, { q, item: x }))]
      .slice(0, 3).map(it => withTip(c, it))
  })
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState<(string | number)[]>([])
  if (step === 0) {
    return (
      <div class="stage">
        <h3>{c.teach.title}</h3>
        <div class="r46-teach">
          <p>{c.teach.intro}</p>
          <dl>
            {c.kinds.map((k, i) => (
              <div key={k.id}>
                <dt>{k.name}</dt>
                <dd>{k.tip}<Lit s={eg[i].s} part={eg[i].c} cls="r46-eg" /></dd>
              </div>
            ))}
          </dl>
          {c.teach.points.length > 0 && <dl>{c.teach.points.map(([t, s]) => <div key={t}><dt>{t}</dt><dd>{s}</dd></div>)}</dl>}
        </div>
        <button class="btn next" onClick={() => setStep(1)}>{tr(lessonLang(lang), 'Let’s try some', 'Subukan natin')}</button>
      </div>
    )
  }
  const it = tries[step - 1]
  const over = picked.includes(it.answer)
  const last = step === tries.length
  const O = optFor(it.options)
  return (
    <div class="stage">
      <p class="note">{step} / {tries.length}</p>
      <h3>{it.data.ask}</h3>
      {over && it.data.clue ? <Lit s={it.data.s} part={it.data.clue} /> : <Marked s={it.data.s} at={it.data.at} />}
      <Choices options={it.options} answer={it.answer} picked={picked} onPick={v => setPicked([...picked, v])} render={v => <O v={v} />} />
      <p class="say" aria-live="polite">{!picked.length ? '' : over ? `${picked[0] === it.answer ? tr(lessonLang(lang), 'Yes!', 'Tama!') : ''} ${labelEngine.hint(it)}` : `${labelEngine.hint(it)} ${tr(lessonLang(lang), 'Try again.', 'Subukan ulit.')}`}</p>
      <button class="btn next" disabled={!over} onClick={() => { if (last) onDone(); else { setStep(step + 1); setPicked([]) } }}>{last ? tr(lessonLang(lang), 'Now you try', 'Ikaw naman') : tr(lessonLang(lang), 'Next', 'Susunod')}</button>
    </div>
  )
}
