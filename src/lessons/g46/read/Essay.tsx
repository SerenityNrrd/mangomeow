import { useCopy } from '../../../Language'
// Parts of an essay, Grade 6: the introduction (a hook, then the thesis statement), body paragraphs (each with a topic
// sentence and details), and the conclusion (the main point said again). Every essay in the pack is original and short.
// Questions, at random:
//   thesis  which sentence of this introduction is the thesis statement?
//   part    which part of the essay is this paragraph?
//   topic   which is the best topic sentence for this body paragraph?
//   fit     which detail belongs under this topic sentence?
//   job     what does the highlighted sentence do in the essay?
import { useState } from 'preact/hooks'
import type { Lang } from '../../../lib/voice'
import { fresh, rand, shuffle, type Engine, type Item } from '../../parts'
import { any, noPhrases, Opt, options, PrintOpts, tr, weighted, type Phrases, type Teach } from './common'

export interface Essay {
  id: string
  title: string
  /** The introduction. Its first sentence is the hook. */
  intro: string[]
  /** Which sentence of the introduction is the thesis statement. */
  thesis: number
  /** Body paragraphs: the topic sentence first, then the details. */
  body: string[][]
  /** The conclusion. */
  end: string[]
  /** Which sentence of the conclusion says the main point again. */
  restate: number
}
export interface EssayContent { kind: 'essay'; lang: Lang; teach: Teach; essays: Essay[] }

/** These lessons say nothing aloud. */
export const essayPhrases = (_c: EssayContent): Phrases => noPhrases()

type Q = 'thesis' | 'part' | 'topic' | 'fit' | 'job'
type Part = 'intro' | 'body' | 'end'
type Job = 'hook' | 'thesis' | 'topic' | 'detail' | 'restate'

const PART: Record<Part, Record<Lang, string>> = {
  intro: { en: 'Introduction', fil: 'Panimula' },
  body: { en: 'Body paragraph', fil: 'Katawan' },
  end: { en: 'Conclusion', fil: 'Wakas' },
}
const JOB: Record<Job, Record<Lang, string>> = {
  hook: { en: 'It catches the reader’s interest.', fil: 'Pumupukaw ito ng interes ng mambabasa.' },
  thesis: { en: 'It states the main point of the whole essay.', fil: 'Inilalahad nito ang pangunahing punto ng buong sanaysay.' },
  topic: { en: 'It tells what this paragraph is about.', fil: 'Sinasabi nito kung tungkol saan ang talatang ito.' },
  detail: { en: 'It gives a fact, an example or a reason.', fil: 'Nagbibigay ito ng katotohanan, halimbawa o dahilan.' },
  restate: { en: 'It says the main point again, at the end.', fil: 'Muling sinasabi nito ang pangunahing punto sa wakas.' },
}
const ASK: Record<Q, Record<Lang, string>> = {
  thesis: { en: 'This is the introduction of an essay. Which sentence is the thesis statement?', fil: 'Ito ang panimula ng isang sanaysay. Alin ang pahayag ng tesis?' },
  part: { en: 'Which part of the essay is this paragraph?', fil: 'Anong bahagi ng sanaysay ang talatang ito?' },
  topic: { en: 'Which is the best topic sentence for this body paragraph?', fil: 'Alin ang pinakaangkop na pangungusap na pantopiko ng talatang ito?' },
  fit: { en: 'Which detail belongs in the paragraph with this topic sentence?', fil: 'Aling detalye ang kabilang sa talatang may ganitong pangungusap na pantopiko?' },
  job: { en: 'What does the highlighted sentence do in the essay?', fil: 'Ano ang gamit ng may kulay na pangungusap sa sanaysay?' },
}
export const ESSAY_TIPS: Record<Q | Job, Record<Lang, string>> = {
  thesis: { en: 'The thesis statement gives the main point of the whole essay. It usually comes at the end of the introduction.', fil: 'Ang pahayag ng tesis ang pangunahing punto ng buong sanaysay. Kadalasan, nasa dulo ito ng panimula.' },
  part: { en: 'The introduction starts the essay and gives the main point. Body paragraphs give the details. The conclusion sums up and closes.', fil: 'Sinisimulan ng panimula ang sanaysay at inilalahad ang pangunahing punto. Nasa katawan ang mga detalye. Nagbubuod at nagsasara ang wakas.' },
  topic: { en: 'A topic sentence covers every detail in its paragraph, not just one.', fil: 'Saklaw ng pangungusap na pantopiko ang lahat ng detalye sa talata, hindi iisa lamang.' },
  fit: { en: 'A detail belongs with the topic sentence it tells more about.', fil: 'Kabilang ang detalye sa talatang ang paksa ay ipinaliliwanag nito.' },
  job: { en: 'Think about where the sentence is (introduction, body or conclusion) and what it does there.', fil: 'Isipin kung nasaan ang pangungusap (panimula, katawan o wakas) at ano ang ginagawa nito roon.' },
  hook: { en: 'The first sentence is the hook: a question, a surprising fact or a short scene that makes you want to read on.', fil: 'Ang unang pangungusap ang pang-akit: tanong, nakagugulat na katotohanan o maikling eksena na gaganyak sa iyong magbasa.' },
  detail: { en: 'After the topic sentence come the details: facts, examples and reasons.', fil: 'Pagkatapos ng pangungusap na pantopiko, kasunod ang mga detalye: katotohanan, halimbawa at dahilan.' },
  restate: { en: 'The conclusion says the main point again in new words, so the reader remembers it.', fil: 'Muling sinasabi ng wakas ang pangunahing punto sa ibang salita, para matandaan ito ng mambabasa.' },
}

function jobOf(e: Essay, part: Part, _pi: number, si: number): Job | null {
  if (part === 'intro') return si === e.thesis ? 'thesis' : si === 0 ? 'hook' : null
  if (part === 'end') return si === e.restate ? 'restate' : null
  return si === 0 ? 'topic' : 'detail'
}

function essayItem(skillId: string, c: EssayContent, force?: { q?: Q; e?: Essay }): Item {
  const e = force?.e ?? any(c.essays)
  const lang = c.lang
  const q = force?.q ?? weighted<Q>([['thesis', 2], ['part', 2], ['topic', 2], ['fit', 2], ['job', 2.5]])
  const others = c.essays.filter(x => x !== e)
  const base = { q, lang, id: e.id, title: e.title, ask: ASK[q][lang] }
  const mk = (key: string, answer: string, opts: string[], extra: object): Item => ({ skill: skillId, key: `${e.id}:${key}`, options: opts, answer, data: { ...base, tip: ESSAY_TIPS[q][lang], ...extra } })
  switch (q) {
    case 'thesis': return mk('thesis', e.intro[e.thesis], shuffle(e.intro), { paras: [e.intro] })
    case 'part': {
      const part = any<Part>(['intro', 'body', 'body', 'end'])
      const bi = rand(0, e.body.length - 1)
      const para = part === 'intro' ? e.intro : part === 'end' ? e.end : e.body[bi]
      return mk(`part:${part}:${part === 'body' ? bi : 0}`, PART[part][lang], (['intro', 'body', 'end'] as Part[]).map(p => PART[p][lang]), { paras: [para], part })
    }
    case 'topic': {
      const bi = rand(0, e.body.length - 1)
      const [top, ...details] = e.body[bi]
      const wrong = [...e.body.filter((_, i) => i !== bi).map(b => b[0]), any(others).body[0][0]]
      return mk(`topic:${bi}`, top, options(top, wrong), { paras: [details], gap: true })
    }
    case 'fit': {
      const bi = rand(0, e.body.length - 1)
      const [top, ...details] = e.body[bi]
      const a = any(details)
      const wrong = shuffle(e.body.filter((_, i) => i !== bi).flatMap(b => b.slice(1)))
      return mk(`fit:${a}`, a, options(a, [...wrong.slice(0, 2), any(any(others).body).slice(1)[0]]), { given: top })
    }
    default: {
      // A sentence with a clear job: the hook, the thesis, a topic sentence, a detail, or the restated main point.
      const spots: [Part, number, number][] = [
        ...e.intro.map((_, si) => ['intro', 0, si] as [Part, number, number]),
        ...e.body.flatMap((b, pi) => b.map((_, si) => ['body', pi, si] as [Part, number, number])),
        ...e.end.map((_, si) => ['end', 0, si] as [Part, number, number]),
      ].filter(([p, pi, si]) => jobOf(e, p, pi, si))
      // Details are many: keep them from crowding out the other jobs.
      const pickable = shuffle(spots).sort((a, b) => Number(jobOf(e, ...a) === 'detail') - Number(jobOf(e, ...b) === 'detail'))
      const [part, pi, si] = Math.random() < 0.25 ? any(spots) : any(pickable.slice(0, 4))
      const job = jobOf(e, part, pi, si)!
      const para = part === 'intro' ? e.intro : part === 'end' ? e.end : e.body[pi]
      // The thesis and its restatement say the same point: never offer both.
      const clash: Job | null = job === 'restate' ? 'thesis' : job === 'thesis' ? 'restate' : null
      const wrong = shuffle((Object.keys(JOB) as Job[]).filter(j => j !== job && j !== clash)).map(j => JOB[j][lang])
      return { ...mk(`job:${part}:${pi}:${si}`, JOB[job][lang], options(JOB[job][lang], wrong), { paras: [para], lit: para[si] }), data: { ...base, tip: ESSAY_TIPS[job][lang], paras: [para], lit: para[si] } }
    }
  }
}

export const essayEngine: Engine = {
  items(skill, c: EssayContent, n) {
    return fresh(n, () => essayItem(skill.id, c))
  },
  Ask: EssayAsk,
  hint: it => it.data.tip,
  text: it => {
    const d = it.data
    const shown = d.given ? `“${d.given}” ` : d.paras ? `${(d.paras as string[][]).map(p => p.join(' ')).join(' ')} ` : ''
    const lit = d.lit ? `(${tr(d.lang, 'Highlighted', 'May kulay')}: “${d.lit}”) ` : ''
    return `${shown}${lit}${d.ask}`
  },
  sheet: { how: 'Read and circle the best answer. Basahin at bilugan ang pinakaangkop na sagot.', blank: false },
  option: v => <Opt v={v} />,
  speakOption: () => null,
  print: it => <span class="r46-print"><span>{essayEngine.text(it)}</span><PrintOpts opts={it.options} /></span>,
  Learn: EssayLearn,
}

function EssayAsk({ item }: { item: Item }) {
  const { lessonLang } = useCopy()
  const d = item.data
  const lang: Lang = d.lang
  return (
    <>
      {d.given && <div class="r46-given"><small>{tr(lessonLang(lang), 'Topic sentence', 'Pangungusap na pantopiko')}</small><p>{d.given}</p></div>}
      {d.paras && (
        <div class="r46-story">
          {(d.paras as string[][]).map((p, i) => (
            <p key={i}>{d.gap && <span class="r46-gap">_____ </span>}{p.map((s, j) => <span key={j} class={s === d.lit ? 'r46-line on' : 'r46-line'}>{s}{j < p.length - 1 ? ' ' : ''}</span>)}</p>
          ))}
        </div>
      )}
      <h3 class="r46-q">{d.ask}</h3>
    </>
  )
}

/** A whole essay with its parts named: tap a part to see what it does. */
function EssayLearn({ content: c, focus, onDone }: { content: EssayContent; focus?: Item; onDone: () => void }) {
  const { lessonLang } = useCopy()
  const lang = c.lang
  const [e] = useState(() => c.essays.find(x => x.id === focus?.data.id) ?? any(c.essays))
  const [step, setStep] = useState(0)
  const [seen, setSeen] = useState<string[]>([])
  const parts: [string, string, string[], string[]][] = [
    ['intro', PART.intro[lang], e.intro, [e.intro[0], e.intro[e.thesis]]],
    ...e.body.map((b, i) => [`body${i}`, `${PART.body[lang]} ${i + 1}`, b, [b[0]]] as [string, string, string[], string[]]),
    ['end', PART.end[lang], e.end, [e.end[e.restate]]],
  ]
  const say: Record<string, string> = {
    intro: `${ESSAY_TIPS.hook[lang]} ${ESSAY_TIPS.thesis[lang]}`,
    end: ESSAY_TIPS.restate[lang],
  }
  const all = parts.every(([k]) => seen.includes(k))
  if (step === 0) {
    return (
      <div class="stage">
        <h3>{c.teach.title}</h3>
        <div class="r46-teach">
          <p>{c.teach.intro}</p>
          <dl>{c.teach.points.map(([t, s]) => <div key={t}><dt>{t}</dt><dd>{s}</dd></div>)}</dl>
          {focus && <p class="r46-tip">{focus.data.tip}</p>}
        </div>
        <button class="btn next" onClick={() => setStep(1)}>{tr(lessonLang(lang), 'Look at an essay', 'Tingnan ang isang sanaysay')}</button>
      </div>
    )
  }
  return (
    <div class="stage">
      <h3>{e.title}</h3>
      <p class="note">{tr(lessonLang(lang), 'Tap each part to see what it does.', 'Pindutin ang bawat bahagi para makita ang gamit nito.')}</p>
      <div class="r46-essay">
        {parts.map(([k, name, lines, key]) => (
          <button key={k} class={'r46-part' + (seen.includes(k) ? ' on' : '')} onClick={() => !seen.includes(k) && setSeen([...seen, k])}>
            <small>{name}</small>
            <span>{lines.map((s, j) => <span key={j} class={seen.includes(k) && key.includes(s) ? 'r46-line on' : 'r46-line'}>{s} </span>)}</span>
            {seen.includes(k) && <em>{say[k] ?? `${ESSAY_TIPS.topic[lang]} ${ESSAY_TIPS.detail[lang]}`}</em>}
          </button>
        ))}
      </div>
      <button class="btn next" disabled={!all} onClick={onDone}>{tr(lessonLang(lang), 'Now you try', 'Ikaw naman')}</button>
    </div>
  )
}
