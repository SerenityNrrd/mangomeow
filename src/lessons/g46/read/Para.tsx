import { useCopy } from '../../../Language'
// Building a paragraph, Grade 4 (English and Filipino): the topic sentence, supporting sentences in a sensible order,
// a closing sentence, and spotting the sentence that does not belong. Each paragraph in the pack is original and has
// its sentences in order, one off-topic sentence and a closing sentence. Questions, at random:
//   topic    which sentence should be the topic sentence?
//   off      which sentence does not support this topic sentence?
//   support  which detail supports this topic sentence?
//   end      which is the best closing sentence?
//   next     (ordered paragraphs) which sentence comes next?
//   order    (ordered paragraphs) which order of the lettered sentences makes the paragraph?
import { useState } from 'preact/hooks'
import type { Lang } from '../../../lib/voice'
import { fresh, rand, shuffle, type Engine, type Item } from '../../parts'
import { any, noPhrases, Opt, options, PrintOpts, tr, weighted, type Phrases, type Teach } from './common'

export interface Para {
  id: string
  topic: string
  /** Supporting sentences, in order. */
  body: string[]
  /** The closing sentence. */
  end: string
  /** A sentence on a nearby subject that does not belong. */
  off: string
  /** True when the supporting sentences must come in this order (steps, or events in time). */
  ordered?: boolean
}
export interface ParaContent { kind: 'para'; lang: Lang; teach: Teach; paras: Para[] }

/** These lessons say nothing aloud. */
export const paraPhrases = (_c: ParaContent): Phrases => noPhrases()

type Q = 'topic' | 'off' | 'support' | 'end' | 'next' | 'order'

const ASK: Record<Q, Record<Lang, string>> = {
  topic: { en: 'These sentences belong to one paragraph. Which one is the topic sentence?', fil: 'Iisang talata ang pinagmulan ng mga pangungusap na ito. Alin ang pangungusap na pantopiko?' },
  off: { en: 'Which sentence does NOT support this topic sentence?', fil: 'Aling pangungusap ang HINDI sumusuporta sa pangungusap na pantopiko?' },
  support: { en: 'Which sentence supports this topic sentence?', fil: 'Aling pangungusap ang sumusuporta sa pangungusap na pantopiko?' },
  end: { en: 'Which is the best closing sentence for this paragraph?', fil: 'Alin ang pinakaangkop na pangwakas na pangungusap ng talatang ito?' },
  next: { en: 'Which sentence comes next?', fil: 'Aling pangungusap ang susunod?' },
  order: { en: 'Which order makes the best paragraph?', fil: 'Aling pagkakasunod-sunod ang bubuo ng pinakamahusay na talata?' },
}
export const PARA_TIPS: Record<Q, Record<Lang, string>> = {
  topic: { en: 'The topic sentence tells what the whole paragraph is about. The other sentences are details about it.', fil: 'Ang pangungusap na pantopiko ang nagsasabi kung tungkol saan ang buong talata. Mga detalye tungkol dito ang iba.' },
  off: { en: 'Every sentence in a paragraph must be about the topic. Find the one about something else.', fil: 'Dapat tungkol sa paksa ang bawat pangungusap ng talata. Hanapin ang tungkol sa ibang bagay.' },
  support: { en: 'A supporting sentence gives a detail, an example or a reason about the topic sentence.', fil: 'Ang pansuportang pangungusap ay nagbibigay ng detalye, halimbawa o dahilan tungkol sa paksa.' },
  end: { en: 'A closing sentence sums up the paragraph or says the topic again in new words.', fil: 'Ang pangwakas na pangungusap ay nagbubuod ng talata o muling nagsasabi ng paksa sa ibang salita.' },
  next: { en: 'Follow the order words (first, next, then, finally) and think what must happen before what.', fil: 'Sundan ang mga salitang hudyat (una, sunod, pagkatapos, sa huli) at isipin kung ano ang dapat mauna.' },
  order: { en: 'Start with the topic sentence. Then follow the order words and what must happen first.', fil: 'Magsimula sa pangungusap na pantopiko. Saka sundan ang mga salitang hudyat at kung ano ang dapat mauna.' },
}

const LETTERS = 'ABCDEF'

function paraItem(skillId: string, c: ParaContent, force?: { q?: Q; p?: Para }): Item {
  const p = force?.p ?? any(c.paras)
  const lang = c.lang
  const q = force?.q ?? weighted<Q>([['topic', 2], ['off', 2], ['support', 1.5], ['end', 1.5], ['next', p.ordered ? 2 : 0], ['order', p.ordered ? 1.5 : 0]])
  const others = c.paras.filter(x => x !== p)
  const base = { q, lang, id: p.id, ask: ASK[q][lang], tip: PARA_TIPS[q][lang] }
  const mk = (key: string, answer: string, opts: string[], extra: object): Item => ({ skill: skillId, key: `${p.id}:${key}`, options: opts, answer, data: { ...base, ...extra } })
  switch (q) {
    case 'topic': return mk('topic', p.topic, options(p.topic, shuffle(p.body)), {})
    case 'off': return mk(`off`, p.off, options(p.off, shuffle(p.body)), { given: p.topic })
    case 'support': {
      const a = any(p.body)
      return mk(`support:${a}`, a, options(a, [p.off, ...shuffle(others.map(o => any(o.body)))]), { given: p.topic })
    }
    case 'end': return mk('end', p.end, options(p.end, [p.off, any(others).end, any(others).topic]), { shown: [p.topic, ...p.body] })
    case 'next': {
      const k = rand(1, p.body.length - 1)
      const a = p.body[k]
      return mk(`next:${k}`, a, options(a, [...p.body.slice(k + 1), p.end, p.off]), { shown: [p.topic, ...p.body.slice(0, k)] })
    }
    default: {
      // Up to four sentences: the topic sentence and the first steps, lettered in a shuffled list.
      const lines = [p.topic, ...p.body].slice(0, 4)
      const listed = shuffle(lines)
      const word = (seq: string[]) => seq.map(s => LETTERS[listed.indexOf(s)]).join(', ')
      const answer = word(lines)
      const swap = (i: number) => { const s = [...lines]; [s[i], s[i + 1]] = [s[i + 1], s[i]]; return word(s) }
      const wrong = shuffle([swap(0), swap(1), swap(lines.length - 2), word([...lines].reverse()), word([lines[0], ...lines.slice(1).reverse()])])
      return mk(`order:${answer}`, answer, options(answer, wrong), { listed: listed.map((s, i) => `${LETTERS[i]}. ${s}`) })
    }
  }
}

export const paraEngine: Engine = {
  items(skill, c: ParaContent, n) {
    return fresh(n, () => paraItem(skill.id, c))
  },
  Ask: ParaAsk,
  hint: it => it.data.tip,
  text: it => {
    const d = it.data
    const given = d.given ? `“${d.given}” ` : d.shown ? `${(d.shown as string[]).join(' ')} … ` : d.listed ? `${(d.listed as string[]).join(' ')} ` : ''
    return `${given}${d.ask}`
  },
  sheet: { how: 'Read and circle the best answer. Basahin at bilugan ang pinakaangkop na sagot.', blank: false },
  option: (v, it) => (it.data.q === 'order' ? <span class="r46-w">{v}</span> : <Opt v={v} />),
  speakOption: () => null,
  print: it => <span class="r46-print"><span>{paraEngine.text(it)}</span><PrintOpts opts={it.options} /></span>,
  Learn: ParaLearn,
}

function ParaAsk({ item }: { item: Item }) {
  const { lessonLang } = useCopy()
  const d = item.data
  const lang: Lang = d.lang
  return (
    <>
      {d.given && <div class="r46-given"><small>{tr(lessonLang(lang), 'Topic sentence', 'Pangungusap na pantopiko')}</small><p>{d.given}</p></div>}
      {d.shown && <div class="r46-story"><p>{(d.shown as string[]).join(' ')} <span class="r46-gap">…</span></p></div>}
      {d.listed && <ol class="r46-listed">{(d.listed as string[]).map(s => <li key={s}>{s}</li>)}</ol>}
      <h3 class="r46-q">{d.ask}</h3>
    </>
  )
}

/** The parts of a paragraph, then build one: tap the sentences in order and leave out the one that does not belong. */
function ParaLearn({ content: c, focus, onDone }: { content: ParaContent; focus?: Item; onDone: () => void }) {
  const { lessonLang } = useCopy()
  const lang = c.lang
  const [p] = useState(() => c.paras.find(x => x.id === focus?.data.id) ?? any(c.paras))
  const [pile] = useState(() => shuffle([p.topic, ...p.body, p.end, p.off]))
  const [step, setStep] = useState(0)
  const [built, setBuilt] = useState<string[]>([])
  const [out, setOut] = useState(false)
  const [msg, setMsg] = useState('')
  const done = built.length === p.body.length + 2
  function tap(s: string) {
    if (s === p.off) { setOut(true); setMsg(tr(lessonLang(lang), 'Good eye: that one is not about the topic, so it is left out.', 'Tama: hindi iyan tungkol sa paksa, kaya hindi isasama.')); return }
    if (!built.length && s !== p.topic) { setMsg(PARA_TIPS.topic[lang]); return }
    const bodyLeft = p.body.filter(b => !built.includes(b))
    if (s === p.end && bodyLeft.length) { setMsg(tr(lessonLang(lang), 'That one sums up the paragraph. Save it for the end.', 'Nagbubuod iyan ng talata. Ilagay iyan sa huli.')); return }
    if (p.ordered && s !== p.end && s !== p.topic && s !== bodyLeft[0]) { setMsg(PARA_TIPS.next[lang]); return }
    setBuilt([...built, s]); setMsg('')
  }
  if (step === 0) {
    return (
      <div class="stage">
        <h3>{c.teach.title}</h3>
        <div class="r46-teach">
          <p>{c.teach.intro}</p>
          <dl>{c.teach.points.map(([t, s]) => <div key={t}><dt>{t}</dt><dd>{s}</dd></div>)}</dl>
          {focus && <p class="r46-tip">{focus.data.tip}</p>}
        </div>
        <button class="btn next" onClick={() => setStep(1)}>{tr(lessonLang(lang), 'Build a paragraph', 'Bumuo ng talata')}</button>
      </div>
    )
  }
  return (
    <div class="stage">
      <h3>{tr(lessonLang(lang), 'Build the paragraph', 'Buuin ang talata')}</h3>
      <p class="note">{tr(lessonLang(lang), 'Tap the sentences in order. One sentence does not belong: find it too.', 'Pindutin ang mga pangungusap ayon sa tamang ayos. May isang hindi kabilang: hanapin din ito.')}</p>
      <div class="r46-story r46-built">
        <p>{built.length ? built.map((s, i) => <span key={i} class={i === 0 ? 'r46-line r46-topic' : s === p.end ? 'r46-line r46-end' : 'r46-line'}>{s} </span>) : <span class="r46-gap">…</span>}</p>
      </div>
      <div class="r46-pile">
        {pile.filter(s => !built.includes(s)).map(s => (
          <button key={s} class={'r46-chip' + (s === p.off && out ? ' gone' : '')} disabled={s === p.off && out} onClick={() => tap(s)}>{s}</button>
        ))}
      </div>
      <p class="say" aria-live="polite">{done ? (out ? tr(lessonLang(lang), 'A complete paragraph: topic sentence, details, and a closing sentence.', 'Buo na ang talata: pangungusap na pantopiko, mga detalye, at pangwakas na pangungusap.') : tr(lessonLang(lang), 'Now find the sentence that does not belong.', 'Hanapin naman ang pangungusap na hindi kabilang.')) : msg}</p>
      <button class="btn next" disabled={!done || !out} onClick={onDone}>{tr(lessonLang(lang), 'Now you try', 'Ikaw naman')}</button>
    </div>
  )
}
