import { ReadingQuestion, BisayaReading, ReadingLine, QuestionGuide } from '../../Guide'
import { useCopy } from '../../../Language'
// Reading for meaning: a short original story or paragraph (3 to 7 sentences), then questions about it.
// The check to move up a grade in docs/CURRICULUM.md is "a grade-level passage with comprehension questions", so this is the core.
// A round takes 2 or 3 questions from a story, then moves to another story, so a child reads several in one test.
// "Hear the story" reads it sentence by sentence (each sentence is its own clip). The questions and choices are never read
// aloud: answering them is the reading.
import { useState } from 'preact/hooks'
import { speak } from '../../../lib/speak'
import type { Lang } from '../../../lib/voice'
import { Choices, Pic, rand, shuffle, type Engine, type Item } from '../../parts'
import { choices, HearBtn, tr, type Phrases, type Say } from './common'

export type QType = 'who' | 'what' | 'where' | 'when' | 'why' | 'seq' | 'main' | 'title' | 'word' | 'feel' | 'sum' | 'expr'

export interface Question {
  t: QType
  q: string
  a: string
  /** Wrong choices: two are picked at random each time, so give three when you can. */
  o: string[]
  /** Which sentences (from 0) hold the answer, for hints and for Learn. Left out for whole-story questions. */
  at?: number[]
}

export interface Passage { id: string; title: string; pic?: string; lines: string[]; qs: Question[] }

export interface PassageContent {
  lang: Lang
  /** Show each story's title. False when the questions ask for the best title or the main idea. */
  titles?: boolean
  passages: Passage[]
}

/** Every sentence of every story: what "Hear the story" says. */
export function passagePhrases(c: PassageContent): Phrases {
  const all = [...new Set(c.passages.flatMap(p => p.lines))]
  return c.lang === 'fil' ? { en: [], fil: all } : { en: all, fil: [] }
}

/** How to answer each kind of question, in a sentence a child can use. */
const TIPS: Record<QType, { en: string; fil: string }> = {
  who: { en: 'A “who” question asks about a person or an animal. Look for a name.', fil: 'Ang tanong na “Sino” ay tungkol sa tao o hayop. Hanapin ang pangalan.' },
  what: { en: 'A “what” question asks about a thing or about what happened. Find the sentence that tells it.', fil: 'Ang tanong na “Ano” ay tungkol sa bagay o sa nangyari. Hanapin ang pangungusap na nagsasabi nito.' },
  where: { en: 'A “where” question asks about a place.', fil: 'Ang tanong na “Saan” ay tungkol sa lugar.' },
  when: { en: 'A “when” question asks about time: morning, Sunday, after school.', fil: 'Ang tanong na “Kailan” ay tungkol sa oras o araw: umaga, Linggo, pagkatapos ng klase.' },
  why: { en: 'A “why” question asks for a reason. Look for “because” or “so”.', fil: 'Ang tanong na “Bakit” ay naghahanap ng dahilan. Hanapin ang “dahil” o “kaya”.' },
  seq: { en: 'Put things in order. Look for words like first, then, next and at last.', fil: 'Ayusin ayon sa pagkakasunod. Hanapin ang una, saka, pagkatapos at sa huli.' },
  main: { en: 'The main idea is what the whole story is mostly about, not one small part.', fil: 'Ang pangunahing ideya ay ang tungkol sa kabuuan ng kuwento, hindi isang maliit na bahagi lamang.' },
  title: { en: 'A good title fits the whole story, not just one sentence.', fil: 'Ang mahusay na pamagat ay angkop sa buong kuwento, hindi sa isang pangungusap lamang.' },
  word: { en: 'Read the sentences around the word. They help you work out what it means.', fil: 'Basahin ang mga pangungusap sa paligid ng salita. Tutulungan ka nitong malaman ang kahulugan.' },
  feel: { en: 'How does someone feel? Look at what they say and what they do.', fil: 'Ano ang nararamdaman niya? Tingnan ang sinabi at ginawa niya.' },
  sum: { en: 'A good summary tells the most important parts in a few words.', fil: 'Ang mahusay na buod ay maikli at may pinakamahahalagang bahagi ng kuwento.' },
  expr: { en: 'The mark at the end tells you how to read it: ? asks, ! shows strong feeling, . tells.', fil: 'Ang bantas sa dulo ang nagsasabi kung paano ito basahin: ang ? ay nagtatanong, ang ! ay may matinding damdamin, ang . ay nagsasalaysay.' },
}

function makeItem(skillId: string, c: PassageContent, p: Passage, qi: number, first: boolean): Item {
  const q = p.qs[qi]
  return {
    skill: skillId, key: `${p.id}:${qi}`, options: choices(q.a, shuffle(q.o)), answer: q.a,
    data: { lang: c.lang, title: p.title, titles: c.titles !== false, pic: p.pic, lines: p.lines, q: q.q, t: q.t, at: q.at ?? [], first },
  }
}

export const passageEngine: Engine = {
  items(skill, c: PassageContent, n) {
    const out: Item[] = []
    const used = new Set<string>()
    const order = shuffle(c.passages)
    for (let i = 0; out.length < n && i < order.length * 6; i++) {
      const p = order[i % order.length]
      const left = p.qs.map((_, qi) => qi).filter(qi => !used.has(`${p.id}:${qi}`))
      if (!left.length) continue
      // Two or three questions from a story, in the story's own order (so "what happened first" comes before "what was it about").
      const take = shuffle(left).slice(0, Math.min(rand(2, 3), n - out.length)).sort((a, b) => a - b)
      take.forEach((qi, j) => { used.add(`${p.id}:${qi}`); out.push(makeItem(skill.id, c, p, qi, j === 0)) })
    }
    return out
  },
  Ask: PassageAsk,
  hint: it => {
    const lang: Lang = it.data.lang
    const tip = TIPS[it.data.t as QType][lang]
    const at: number[] = it.data.at
    if (!at.length) return tip
    const lines = at.map(i => `“${it.data.lines[i]}”`).join(' ')
    return `${tip} ${tr(lang, 'Read this again:', 'Basahin muli:')} ${lines}`
  },
  text: it => `${it.data.titles ? it.data.title + ': ' : ''}${it.data.q}`,
  sheet: { how: 'Read the story. Circle the best answer. Basahin ang kuwento. Bilugan ang pinakamahusay na sagot.', blank: false },
  option: v => <span class="r23-opt">{v}</span>,
  // The choices are read, not heard: that is the test.
  speakOption: () => null,
  print: it => (
    <span class="r23-print">
      {it.data.first ? <span class="r23-pstory">{it.data.titles && <b>{it.data.title}. </b>}{(it.data.lines as string[]).join(' ')}</span> : null}
      <span>{it.data.q}</span>
      <span class="r23-popts">{it.options.map((o, i) => <span key={i}>{'abc'[i]}) {o}</span>)}</span>
    </span>
  ),
  Learn: PassageLearn,
}

/** The story card: title, picture, and the sentences. `lit` marks sentences to look at. */
function Story({ d, lit = [], onLine }: { d: Item['data']; lit?: number[]; onLine?: (i: number) => void }) {
  const lines: string[] = d.lines
  return (
    <div class="r23-story">
      <BisayaReading lines={lines} />
      {d.pic && <Pic name={d.pic} alt="" size={72} class="r23-spic" />}
      {d.titles && <h4><ReadingLine source={d.title} language={d.lang} /></h4>}
      <p>
        {lines.map((l, i) => onLine
          ? <button key={i} class={'r23-line' + (lit.includes(i) ? ' on' : '')} onClick={() => onLine(i)}><ReadingLine source={l} language={d.lang} /></button>
          : <span key={i} class={'r23-line' + (lit.includes(i) ? ' on' : '')}><ReadingLine source={l} language={d.lang} /> </span>)}
      </p>
    </div>
  )
}

const hearStory = (d: Item['data']): Say => (d.lines as string[]).map(l => [l, d.lang] as [string, Lang])

function PassageAsk({ item }: { item: Item }) {
  const { lessonLang } = useCopy()
  const lang: Lang = item.data.lang
  return (
    <>
      <Story d={item.data} />
      <HearBtn say={() => hearStory(item.data)} lang={lang} label={tr(lessonLang(lang), 'Hear the story', 'Pakinggan ang kuwento')} />
      <h3 class="r23-q"><ReadingQuestion source={item.data.q} language={item.data.lang} /></h3>
    </>
  )
}

/** Read a story (tap a sentence to hear it), then answer one question together and see where the answer is. */
function PassageLearn({ skill, content: c, focus, onDone }: { skill: { id: string }; content: PassageContent; focus?: Item; onDone: () => void }) {
  const { lessonLang } = useCopy()
  const lang = c.lang
  const [it] = useState(() => {
    if (focus) {
      const [pid, qi] = String(focus.key).split(':')
      const p = c.passages.find(x => x.id === pid)
      if (p) return makeItem(skill.id, c, p, Number(qi) || 0, true)
    }
    const p = shuffle(c.passages)[0]
    // A question whose answer is in one sentence teaches "look back in the story" best.
    const withAt = p.qs.map((q, i) => (q.at?.length ? i : -1)).filter(i => i >= 0)
    return makeItem(skill.id, c, p, withAt.length ? shuffle(withAt)[0] : rand(0, p.qs.length - 1), true)
  })
  const [step, setStep] = useState<'read' | 'ask'>('read')
  const [read, setRead] = useState<number[]>([])
  const [picked, setPicked] = useState<string[]>([])
  const d = it.data
  const over = picked.includes(String(it.answer))
  const tip = TIPS[d.t as QType][lang]
  if (step === 'read') {
    return (
      <div class="stage">
        <h3>{tr(lessonLang(lang), 'Read the story', 'Basahin ang kuwento')}</h3>
        <p class="note">{tr(lessonLang(lang), 'Tap a sentence to hear it. Read it yourself too.', 'Pindutin ang pangungusap para marinig ito. Basahin mo rin.')}</p>
        <Story d={d} lit={read} onLine={i => { speak(d.lines[i], lang); if (!read.includes(i)) setRead([...read, i]) }} />
        <HearBtn say={() => hearStory(d)} lang={lang} label={tr(lessonLang(lang), 'Hear the whole story', 'Pakinggan ang buong kuwento')} />
        <ol class="r23-steps">
          <li>{tr(lessonLang(lang), 'Read the whole story first.', 'Basahin muna ang buong kuwento.')}</li>
          <li>{tr(lessonLang(lang), 'Read the question carefully.', 'Basahing mabuti ang tanong.')}</li>
          <li>{tr(lessonLang(lang), 'Look back in the story to find the answer.', 'Balikan ang kuwento para hanapin ang sagot.')}</li>
        </ol>
        <button class="btn next" onClick={() => setStep('ask')}>{tr(lessonLang(lang), 'I read it', 'Nabasa ko na')}</button>
      </div>
    )
  }
  return (
    <div class="stage">
      <Story d={d} lit={over ? d.at : []} />
      <QuestionGuide data={d} />
      <h3 class="r23-q"><ReadingQuestion source={d.q} language={d.lang} /></h3>
      <Choices options={it.options as string[]} answer={String(it.answer)} picked={picked} onPick={v => setPicked([...picked, v])} render={v => <span class="r23-opt">{v}</span>} />
      <p class="say" aria-live="polite">
        {!picked.length ? tr(lessonLang(lang), 'Try it. We will look at the answer together.', 'Subukan mo. Sabay nating titingnan ang sagot.')
          : over ? `${picked[0] === it.answer ? tr(lessonLang(lang), 'Yes!', 'Tama!') : ''} ${tip}${d.at.length ? ' ' + tr(lessonLang(lang), 'The answer is in the bright sentence.', 'Nasa may kulay na pangungusap ang sagot.') : ''}`
            : `${tip} ${tr(lessonLang(lang), 'Try again.', 'Subukan ulit.')}`}
      </p>
      <button class="btn next" disabled={!over} onClick={onDone}>{tr(lessonLang(lang), 'Now you try', 'Ikaw naman')}</button>
    </div>
  )
}
