import { ReadingQuestion, BisayaReading, ReadingLine, QuestionGuide } from '../../Guide'
import { useCopy } from '../../../Language'
// Reading for meaning, Grades 4 to 6: an original passage (5 to 10 sentences in Grade 4, up to three short paragraphs
// in Grade 6), then mixed questions: main idea, details, order, cause and effect, inference, word meaning,
// the author's purpose, text structure, the kind of folk story, its lesson. This is the core of the band.
// A round takes 2 or 3 questions from one passage, then moves on, so a test covers four or five passages.
// Nothing is read aloud: at this level, reading the passage and the choices is the skill.
import { useState } from 'preact/hooks'
import type { Lang } from '../../../lib/voice'
import { Choices, rand, shuffle, type Engine, type Item } from '../../parts'
import { noPhrases, Opt, options, PrintOpts, tr, type Phrases, type Teach } from './common'

export type QType = 'main' | 'detail' | 'support' | 'seq' | 'cause' | 'infer' | 'conclude' | 'word' | 'purpose' | 'title'
  | 'structure' | 'type' | 'lesson' | 'trait' | 'feel' | 'compare' | 'setting'

export interface Question {
  t: QType
  q: string
  a: string
  /** Wrong choices: up to three are shown with the answer. */
  o: string[]
  /** Words from the sentence(s) that hold the answer, for the hint and for Learn. Left out for whole-passage questions. */
  at?: string[]
}

export interface Passage {
  id: string
  title: string
  /** One array of sentences per paragraph. */
  paras: string[][]
  qs: Question[]
}

export interface PassageContent {
  lang: Lang
  /** Show each passage's title. False when a question asks for the best title, the main idea or the kind of story. */
  titles?: boolean
  teach: Teach
  /** Tips that replace the engine's own for this skill (the kinds of folk story, the text structures). */
  tips?: Partial<Record<QType, string>>
  passages: Passage[]
}

/** These lessons say nothing aloud. */
export const passagePhrases = (_c: PassageContent): Phrases => noPhrases()

/** How to answer each kind of question, in a sentence a learner can use. */
export const TIPS: Record<QType, Record<Lang, string>> = {
  main: { en: 'The main idea is what the whole passage is mostly about. Every detail supports it.', fil: 'Ang pangunahing ideya ang tungkol sa kabuuan ng teksto. Sinusuportahan ito ng bawat detalye.' },
  detail: { en: 'The answer to a detail question is written in the passage. Find the sentence that tells it.', fil: 'Nakasulat sa teksto ang sagot sa tanong tungkol sa detalye. Hanapin ang pangungusap na nagsasabi nito.' },
  support: { en: 'A supporting detail tells more about the main idea: an example, a fact or a reason.', fil: 'Ang pansuportang detalye ay nagbibigay ng halimbawa, katotohanan o dahilan tungkol sa pangunahing ideya.' },
  seq: { en: 'For order, look for first, next, then, after, finally, and for times and days.', fil: 'Sa pagkakasunod-sunod, hanapin ang una, sumunod, pagkatapos, sa huli, at ang mga oras at araw.' },
  cause: { en: 'A cause is why something happens. The effect is what happens. Look for because, so and as a result.', fil: 'Ang sanhi ang dahilan; ang bunga ang kinalabasan. Hanapin ang dahil, kaya at bunga nito.' },
  infer: { en: 'An inference is not written word for word. Put the clues in the passage together with what you already know.', fil: 'Hindi tuwirang nakasulat ang hinuha. Pagsamahin ang mga palatandaan sa teksto at ang alam mo na.' },
  conclude: { en: 'A conclusion is a judgment that the facts in the passage support. Check that every clue fits it.', fil: 'Ang konklusyon ay pasyang sinusuportahan ng mga detalye sa teksto. Tiyaking tugma ang lahat ng palatandaan.' },
  word: { en: 'Use the words around it: a word with the same meaning, an opposite, an example or an explanation nearby.', fil: 'Gamitin ang mga salita sa paligid nito: kasingkahulugan, kasalungat, halimbawa o paliwanag.' },
  purpose: { en: 'Ask why the author wrote it: to inform (give facts), to persuade (make you agree or act), or to entertain (tell a story).', fil: 'Itanong kung bakit ito isinulat: para magbigay ng impormasyon, manghikayat, o manlibang.' },
  title: { en: 'The best title fits the whole passage, not just one part of it.', fil: 'Ang pinakaangkop na pamagat ay tumutugma sa buong teksto, hindi sa isang bahagi lamang.' },
  structure: { en: 'How is it organized? Steps in order (first, next), cause and effect (because, so), compare and contrast (both, but), or problem and solution.', fil: 'Paano inayos ang teksto? Pagkakasunod-sunod (una, sumunod), sanhi at bunga (dahil, kaya), paghahambing (pareho, ngunit), o problema at solusyon.' },
  type: { en: 'A narrative tells a story with characters and events. An informational text gives facts about a topic.', fil: 'Ang salaysay ay may tauhan at pangyayari. Ang tekstong impormatibo ay nagbibigay ng mga katotohanan tungkol sa isang paksa.' },
  lesson: { en: 'The lesson is what the story teaches. Think about what happened because of what the characters did.', fil: 'Ang aral ang itinuturo ng kuwento. Isipin ang nangyari dahil sa ginawa ng mga tauhan.' },
  trait: { en: 'What is the character like? Look at what they say and do, more than once.', fil: 'Anong uri ng tauhan siya? Tingnan ang kanyang mga sinabi at ginawa.' },
  feel: { en: 'How does someone feel? Look at what they say and do, and at what just happened to them.', fil: 'Ano ang nararamdaman niya? Tingnan ang sinabi at ginawa niya, at ang nangyari sa kanya.' },
  compare: { en: 'Comparing: what is the same (both, also, like) and what is different (but, unlike, while).', fil: 'Paghahambing: ano ang magkatulad (pareho, kapwa) at ano ang magkaiba (ngunit, samantalang, hindi tulad ng).' },
  setting: { en: 'The setting is where and when the story happens.', fil: 'Ang tagpuan ay kung saan at kailan nangyari ang kuwento.' },
}

const tipOf = (c: { lang: Lang; tips?: PassageContent['tips'] } | Item['data'], t: QType): string => c.tips?.[t] ?? TIPS[t][c.lang as Lang]

/** The sentences that hold these words, in passage order. */
export function evidence(paras: string[][], at: string[] = []): string[] {
  return paras.flat().filter(s => at.some(w => s.includes(w)))
}

function makeItem(skillId: string, c: PassageContent, p: Passage, qi: number, first: boolean): Item {
  const q = p.qs[qi]
  return {
    skill: skillId, key: `${p.id}:${qi}`, options: options(q.a, shuffle(q.o)), answer: q.a,
    data: { lang: c.lang, tips: c.tips, title: p.title, titles: c.titles !== false, paras: p.paras, q: q.q, t: q.t, at: q.at ?? [], first },
  }
}

export const passageEngine: Engine = {
  items(skill, c: PassageContent, n) {
    const out: Item[] = []
    const used = new Set<string>()
    const order = shuffle(c.passages)
    for (let i = 0; out.length < n && i < order.length * 8; i++) {
      const p = order[i % order.length]
      const left = p.qs.map((_, qi) => qi).filter(qi => !used.has(`${p.id}:${qi}`))
      if (!left.length) continue
      // Two or three questions from a passage, in the order they were written (details before the whole-passage ones).
      const take = shuffle(left).slice(0, Math.min(rand(2, 3), n - out.length)).sort((a, b) => a - b)
      take.forEach((qi, j) => { used.add(`${p.id}:${qi}`); out.push(makeItem(skill.id, c, p, qi, j === 0)) })
    }
    return out
  },
  Ask: PassageAsk,
  hint: it => {
    const lang: Lang = it.data.lang
    const tip = tipOf(it.data, it.data.t)
    const ev = evidence(it.data.paras, it.data.at)
    return ev.length ? `${tip} ${tr(lang, 'Read this again:', 'Basahin muli:')} ${ev.map(s => `“${s}”`).join(' ')}` : tip
  },
  text: it => `${it.data.titles ? it.data.title + ': ' : ''}${it.data.q}`,
  sheet: { how: 'Read the passage. Circle the best answer. Basahin ang teksto. Bilugan ang pinakaangkop na sagot.', blank: false },
  option: v => <Opt v={v} />,
  speakOption: () => null,
  print: it => (
    <span class="r46-print">
      {it.data.first ? (
        <span class="r46-pstory">
          {it.data.titles && <b>{it.data.title}</b>}
          {(it.data.paras as string[][]).map((p, i) => <span key={i}>{p.join(' ')}</span>)}
        </span>
      ) : null}
      <span>{it.data.q}</span>
      <PrintOpts opts={it.options} />
    </span>
  ),
  Learn: PassageLearn,
}

/** The passage card: title and paragraphs. `lit` sentences are highlighted. */
export function Story({ title, paras, lit = [], language }: { language?:string; title?: string; paras: string[][]; lit?: string[] }) {
  return (
    <div class="r46-story">
      <BisayaReading lines={paras.flat()} />
      {title && <h4><ReadingLine language={language} source={title} /></h4>}
      {paras.map((p, i) => (
        <p key={i}>{p.map((s, j) => <span key={j} class={lit.includes(s) ? 'r46-line on' : 'r46-line'}><ReadingLine language={language} source={s} />{j < p.length - 1 ? ' ' : ''}</span>)}</p>
      ))}
    </div>
  )
}

function PassageAsk({ item }: { item: Item }) {
  const d = item.data
  return (
    <>
      <Story language={d.lang} title={d.titles ? d.title : undefined} paras={d.paras} />
      <h3 class="r46-q"><ReadingQuestion source={d.q} language={d.lang} /></h3>
    </>
  )
}

/** The key ideas of the skill, as a card of terms. */
export function TeachCard({ teach, extra }: { teach: Teach; extra?: string }) {
  return (
    <div class="r46-teach">
      <p>{teach.intro}</p>
      <dl>
        {teach.points.map(([term, say]) => <div key={term}><dt>{term}</dt><dd>{say}</dd></div>)}
      </dl>
      {extra && <p class="r46-tip">{extra}</p>}
    </div>
  )
}

/** What the skill is, then a passage to read, then one question answered together with the evidence lit up. */
function PassageLearn({ skill, content: c, focus, onDone }: { skill: { id: string }; content: PassageContent; focus?: Item; onDone: () => void }) {
  const { lessonLang } = useCopy()
  const lang = c.lang
  const [it] = useState(() => {
    if (focus) {
      const [pid, qi] = String(focus.key).split(':')
      const p = c.passages.find(x => x.id === pid)
      if (p && p.qs[Number(qi)]) return makeItem(skill.id, c, p, Number(qi), true)
    }
    const p = shuffle(c.passages)[0]
    // A question with its answer in the text teaches "look back" best; otherwise any question.
    const withAt = p.qs.map((q, i) => (q.at?.length ? i : -1)).filter(i => i >= 0)
    return makeItem(skill.id, c, p, withAt.length && Math.random() < 0.6 ? shuffle(withAt)[0] : rand(0, p.qs.length - 1), true)
  })
  const [step, setStep] = useState<'teach' | 'read' | 'ask'>('teach')
  const [picked, setPicked] = useState<string[]>([])
  const d = it.data
  const over = picked.includes(String(it.answer))
  const tip = tipOf(d, d.t)
  const title = d.titles ? d.title : undefined
  if (step === 'teach') {
    return (
      <div class="stage">
        <h3>{c.teach.title}</h3>
        <TeachCard teach={c.teach} extra={focus ? `${tr(lessonLang(lang), 'Look out for this kind of question:', 'Bigyang-pansin ang ganitong tanong:')} ${tip}` : undefined} />
        <button class="btn next" onClick={() => setStep('read')}>{tr(lessonLang(lang), 'Read a passage', 'Magbasa ng teksto')}</button>
      </div>
    )
  }
  if (step === 'read') {
    return (
      <div class="stage">
        <h3>{tr(lessonLang(lang), 'Read it all first', 'Basahin muna ang lahat')}</h3>
        <Story language={d.lang} title={title} paras={d.paras} />
        <ol class="r46-steps">
          <li>{tr(lessonLang(lang), 'Read the whole passage once, for what it is mostly about.', 'Basahin ang buong teksto para malaman kung tungkol saan ito.')}</li>
          <li>{tr(lessonLang(lang), 'Read the question and every choice.', 'Basahin ang tanong at ang bawat pagpipilian.')}</li>
          <li>{tr(lessonLang(lang), 'Go back to the passage and find the proof for your answer.', 'Balikan ang teksto at hanapin ang patunay ng iyong sagot.')}</li>
        </ol>
        <button class="btn next" onClick={() => setStep('ask')}>{tr(lessonLang(lang), 'I read it', 'Nabasa ko na')}</button>
      </div>
    )
  }
  return (
    <div class="stage">
      <Story language={d.lang} title={title} paras={d.paras} lit={over ? evidence(d.paras, d.at) : []} />
      <QuestionGuide data={d} />
      <h3 class="r46-q"><ReadingQuestion source={d.q} language={d.lang} /></h3>
      <Choices options={it.options as string[]} answer={String(it.answer)} picked={picked} onPick={v => setPicked([...picked, v])} render={v => <Opt v={v} />} />
      <p class="say" aria-live="polite">
        {!picked.length ? tr(lessonLang(lang), 'Try it. Then we look at the proof together.', 'Subukan mo. Pagkatapos, sabay nating titingnan ang patunay.')
          : over ? `${picked[0] === it.answer ? tr(lessonLang(lang), 'Yes!', 'Tama!') : ''} ${tip}${d.at.length ? ' ' + tr(lessonLang(lang), 'The proof is in the highlighted sentence.', 'Nasa may kulay na pangungusap ang patunay.') : ''}`
            : `${tip} ${tr(lessonLang(lang), 'Try again.', 'Subukan ulit.')}`}
      </p>
      <button class="btn next" disabled={!over} onClick={onDone}>{tr(lessonLang(lang), 'Now you try', 'Ikaw naman')}</button>
    </div>
  )
}
