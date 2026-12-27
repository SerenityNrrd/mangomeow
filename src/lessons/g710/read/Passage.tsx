import { ReadingQuestion, BisayaReading, ReadingLine, QuestionGuide } from '../../Guide'
import { useLessonSession } from '../../session'
import { useCopy } from '../../../Language'
// Junior High reading: a passage (an original text, or our own summary of a public-domain classic), then mixed questions:
// main idea, inference, tone, mood, point of view, author's purpose, vocabulary in context, fact or opinion, character,
// theme, and for arguments claim, evidence and reasoning. From Grade 9 some questions are worded like UPCAT reading items.
// A round takes 2 or 3 questions from a passage (3 or 4 for long ones), then moves on, so a test covers several passages.
// Nothing is said aloud. Timed units (Grade 9 up) show the word count and a reading stopwatch in Learn, for reading stamina.
import { useEffect, useState } from 'preact/hooks'
import type { Lang } from '../../../lib/voice'
import { Choices, rand, shuffle, type Engine, type Item } from '../../parts'
import { choices, Guide, list, Opt, tr, wordCount } from './common'

export type QType =
  | 'main' | 'detail' | 'infer' | 'tone' | 'mood' | 'word' | 'fact' | 'char' | 'theme' | 'purpose' | 'pov'
  | 'seq' | 'claim' | 'evidence' | 'reason' | 'counter' | 'struct' | 'value' | 'symbol' | 'title' | 'figure'

export interface Question {
  t: QType
  q: string
  a: string
  /** Wrong choices: three are used each time (picked at random when there are more). */
  o: string[]
  /** Paragraphs (from 0) that hold the answer, for hints and Learn. Left out for whole-passage questions. */
  at?: number[]
  /** Worded like a college entrance (UPCAT-style) reading item. */
  u?: boolean
}

export interface Passage {
  id: string
  title: string
  /** Where it comes from: "Our summary of Chapter 7 of Noli Me Tangere (José Rizal, 1887)". Left out for original texts. */
  src?: string
  /** At most a line or two from the original public-domain text, with where it is from. */
  quote?: { text: string; from: string }
  paras: string[]
  qs: Question[]
}

export interface PassageContent {
  lang: Lang
  /** Reading stamina: show word counts and a stopwatch (Grade 9 up). */
  timed?: boolean
  /** Questions per passage in a round: [fewest, most]. Default [2, 3]. */
  per?: [number, number]
  guide: { title: string; points: string[] }
  /** Characters of a literary work, shown in Learn. */
  chars?: { name: string; who: string }[]
  passages: Passage[]
}

const TIPS: Record<QType, { en: string; fil: string }> = {
  main: { en: 'The main idea covers the whole passage. A choice that fits only one paragraph is a detail, and one that goes beyond the passage is too broad.', fil: 'Saklaw ng pangunahing ideya ang buong teksto. Detalye lamang ang akma sa isang talata, at labis na malawak ang lumalampas sa teksto.' },
  detail: { en: 'A detail question is answered in the text itself. Find the sentence; do not answer from memory.', fil: 'Nasa teksto mismo ang sagot sa tanong na detalye. Hanapin ang pangungusap; huwag umasa sa alaala.' },
  infer: { en: 'An inference is not stated, but the clues in the text point to it. Choose what the text supports, not what could merely be true.', fil: 'Hindi tuwirang sinasabi ang hinuha, pero itinuturo ito ng mga palatandaan sa teksto. Piliin ang sinusuportahan ng teksto, hindi lang ang maaaring totoo.' },
  tone: { en: 'Tone is the writer\'s attitude toward the subject. Look at word choice: are the words warm, sharp, mocking, worried, hopeful?', fil: 'Ang tono ay ang saloobin ng may-akda sa paksa. Tingnan ang mga salitang pinili: magiliw ba, matalas, nangungutya, nag-aalala, may pag-asa?' },
  mood: { en: 'Mood is the feeling the text creates in the reader. Look at the setting and the images: dark, quiet, tense, cheerful.', fil: 'Ang damdamin o atmospera ay ang nadarama ng mambabasa. Tingnan ang tagpuan at mga larawang-diwa: madilim, tahimik, maigting, masaya.' },
  word: { en: 'Read the sentence before and after the word. Put each choice in its place: the right one keeps the meaning of the whole sentence.', fil: 'Basahin ang pangungusap bago at pagkatapos ng salita. Ipalit ang bawat pagpipilian: ang tama ay hindi sumisira sa kahulugan ng pangungusap.' },
  fact: { en: 'A fact can be checked and proved. An opinion is a belief or judgment; watch for words like best, should, beautiful, I think.', fil: 'Napatutunayan ang katotohanan. Paniniwala o paghuhusga ang opinyon; bantayan ang mga salitang pinakamahusay, dapat, maganda, sa palagay ko.' },
  char: { en: 'Judge a character by what they say, what they do, and how others react to them.', fil: 'Kilalanin ang tauhan sa kanyang sinasabi, ginagawa, at sa pakikitungo sa kanya ng iba.' },
  theme: { en: 'A theme is a message about life that the whole work suggests. It is a full idea, not one word, and it fits the ending.', fil: 'Ang tema o paksang-diwa ay mensahe tungkol sa buhay na ipinahihiwatig ng buong akda. Buong kaisipan ito, hindi iisang salita, at akma sa wakas.' },
  purpose: { en: 'Ask why the writer wrote this: to inform, to persuade, to entertain, to warn, to describe? Look at what the text mostly does.', fil: 'Itanong kung bakit ito isinulat: upang magbigay-impormasyon, manghikayat, manlibang, magbabala, maglarawan? Tingnan ang pangunahing ginagawa ng teksto.' },
  pov: { en: 'Point of view: who tells the story? "I" and "we" mean first person. "He", "she" and "they" told by an outside voice mean third person.', fil: 'Pananaw: sino ang nagsasalaysay? Unang panauhan kung "ako" at "kami". Ikatlong panauhan kung "siya" at "sila" mula sa labas ng kuwento.' },
  seq: { en: 'Put events in order. Look for time words and for causes that must come before their effects.', fil: 'Ayusin ang mga pangyayari. Hanapin ang mga salitang nagsasaad ng panahon, at ang sanhi na dapat mauna sa bunga.' },
  claim: { en: 'The claim is the position the writer wants you to accept. It can be argued; it is not just a fact.', fil: 'Ang pahayag o posisyon ang nais ipatanggap ng may-akda. Mapagtatalunan ito; hindi lamang ito katotohanan.' },
  evidence: { en: 'Evidence is the proof offered: numbers, examples, studies, what experts or witnesses found. It must actually support the claim.', fil: 'Ang ebidensiya ay ang patunay: datos, halimbawa, pag-aaral, natuklasan ng eksperto o saksi. Dapat talaga nitong suportahan ang pahayag.' },
  reason: { en: 'Reasoning explains how the evidence proves the claim. It is the "because" link between them.', fil: 'Ipinaliliwanag ng pangangatwiran kung paano pinatutunayan ng ebidensiya ang pahayag.' },
  counter: { en: 'A counterargument is the other side\'s view. A strong writer states it fairly, then answers it.', fil: 'Ang kontra-argumento ay pananaw ng kabilang panig. Inilalahad ito nang patas ng mahusay na manunulat, saka sinasagot.' },
  struct: { en: 'Look at how the text is built: problem and solution, cause and effect, comparison, order of time, or claim and support.', fil: 'Tingnan ang balangkas ng teksto: suliranin at solusyon, sanhi at bunga, paghahambing, pagkakasunod-sunod, o pahayag at patunay.' },
  value: { en: 'A value is what the story teaches us to hold dear. Look at what the good characters choose, and what happens to those who choose badly.', fil: 'Ang pagpapahalaga ay aral na dapat nating panghawakan. Tingnan ang pinili ng mabubuting tauhan, at ang nangyari sa mga pumili ng masama.' },
  symbol: { en: 'A symbol is a thing that stands for a bigger idea. Ask what it keeps pointing to in the story.', fil: 'Ang simbolo ay bagay na kumakatawan sa mas malaking ideya. Itanong kung ano ang lagi nitong itinuturo sa akda.' },
  title: { en: 'A good title fits the whole passage, not one part of it.', fil: 'Ang mahusay na pamagat ay akma sa buong teksto, hindi sa isang bahagi lamang.' },
  figure: { en: 'Figurative language says one thing to mean another. Ask what the comparison or picture is really saying.', fil: 'Ang matalinghagang pahayag ay may ibang kahulugan sa literal. Itanong kung ano talaga ang sinasabi ng paghahambing o larawan.' },
}

export const tipFor = (t: QType, lang: Lang) => (TIPS[t] ?? TIPS.detail)[lang]

const NAMES: Record<QType, { en: string; fil: string }> = {
  main: { en: 'main idea', fil: 'pangunahing ideya' }, detail: { en: 'detail', fil: 'detalye' }, infer: { en: 'inference', fil: 'hinuha' },
  tone: { en: 'tone', fil: 'tono' }, mood: { en: 'mood', fil: 'damdamin' }, word: { en: 'word in context', fil: 'kahulugan ng salita' },
  fact: { en: 'fact or opinion', fil: 'katotohanan o opinyon' }, char: { en: 'character', fil: 'tauhan' }, theme: { en: 'theme', fil: 'paksang-diwa' },
  purpose: { en: 'author\'s purpose', fil: 'layunin ng may-akda' }, pov: { en: 'point of view', fil: 'pananaw' }, seq: { en: 'order of events', fil: 'pagkakasunod-sunod' },
  claim: { en: 'claim', fil: 'pahayag' }, evidence: { en: 'evidence', fil: 'ebidensiya' }, reason: { en: 'reasoning', fil: 'pangangatwiran' },
  counter: { en: 'counterargument', fil: 'kontra-argumento' }, struct: { en: 'text structure', fil: 'balangkas ng teksto' }, value: { en: 'value', fil: 'pagpapahalaga' },
  symbol: { en: 'symbol', fil: 'simbolo' }, title: { en: 'title', fil: 'pamagat' }, figure: { en: 'figurative language', fil: 'matalinghagang pahayag' },
}
export const typeName = (t: QType, lang: Lang) => (NAMES[t] ?? NAMES.detail)[lang]

const LONG = 140

function makeItem(skillId: string, c: PassageContent, p: Passage, qi: number, first: boolean): Item {
  const q = p.qs[qi]
  const text = p.paras.join(' ')
  return {
    skill: skillId, key: `${p.id}:${qi}`, options: choices(q.a, list<string>(q.o)), answer: q.a,
    data: {
      lang: c.lang, title: p.title, src: p.src, quote: p.quote, paras: p.paras, q: q.q, t: q.t, at: q.at ?? [], u: !!q.u,
      first, timed: !!c.timed, words: wordCount(text),
    },
  }
}

export const passageEngine: Engine = {
  items(skill, c: PassageContent, n) {
    const out: Item[] = []
    const used = new Set<string>()
    const ps = list<Passage>(c?.passages).filter(p => list(p.qs).length && list(p.paras).length)
    const order = shuffle(ps)
    const [lo, hi] = c?.per ?? [2, 3]
    for (let i = 0; out.length < n && i < order.length * 8; i++) {
      const p = order[i % order.length]
      const left = p.qs.map((_, qi) => qi).filter(qi => !used.has(`${p.id}:${qi}`))
      if (!left.length) continue
      // A few questions from a passage, in the passage's own order.
      const take = shuffle(left).slice(0, Math.min(rand(lo, hi), n - out.length)).sort((a, b) => a - b)
      take.forEach((qi, j) => { used.add(`${p.id}:${qi}`); out.push(makeItem(skill.id, c, p, qi, j === 0)) })
    }
    return out
  },
  Ask: PassageAsk,
  hint: it => {
    const lang: Lang = it.data.lang
    const at: number[] = it.data.at
    const tip = tipFor(it.data.t, lang)
    if (!at.length) return tip
    const where = at.map(i => i + 1).join(tr(lang, ' and ', ' at '))
    return (it.data.paras as string[]).length > 1
      ? `${tip} ${tr(lang, `Read paragraph${at.length > 1 ? 's' : ''} ${where} again.`, `Basahin muli ang talata ${where}.`)}`
      : `${tip} ${tr(lang, 'Read the passage again.', 'Basahin muli ang teksto.')}`
  },
  text: it => `${it.data.title}: ${it.data.q}`,
  sheet: { how: 'Read each passage. Circle the letter of the best answer. Basahin ang bawat teksto. Bilugan ang titik ng pinakaangkop na sagot.', blank: false },
  option: v => <Opt v={v} />,
  speakOption: () => null,
  print: it => (
    <span class="r710-print">
      {it.data.first ? (
        <span class="r710-pstory">
          <b>{it.data.title}</b>{it.data.src ? <i> ({it.data.src})</i> : null}
          {it.data.quote ? <span class="r710-pquote">“{it.data.quote.text}” ({it.data.quote.from})</span> : null}
          {(it.data.paras as string[]).map((p, i) => <span key={i} class="r710-ppara">{p}</span>)}
        </span>
      ) : null}
      <span>{it.data.q}</span>
      <span class="r710-popts">{it.options.map((o, i) => <span key={i}>{'abcd'[i]}) {o}</span>)}</span>
    </span>
  ),
  Learn: PassageLearn,
}

/** The passage card. `lit` marks paragraphs to look at. Long passages scroll inside the card so the question stays near. */
function Text({ d, lit = [] }: { d: Item['data']; lit?: number[] }) {
  const { lessonLang } = useCopy()
  const paras: string[] = d.paras
  const lang: Lang = d.lang
  const long = d.words > LONG
  const many = paras.length > 1
  return (
    <div class={'r710-text' + (long ? ' long' : '')} tabIndex={long ? 0 : undefined} role={long ? 'region' : undefined} aria-label={long ? tr(lessonLang(lang), 'Passage', 'Teksto') : undefined}>
      <BisayaReading lines={paras} />
      <h4><ReadingLine source={d.title} language={lang} /></h4>
      {d.src && <p class="r710-src">{d.src}</p>}
      {d.quote && <blockquote class="r710-quote"><p>“{d.quote.text}”</p><cite>{d.quote.from}</cite></blockquote>}
      {paras.map((p, i) => (
        <p key={i} class={'r710-para' + (lit.includes(i) ? ' on' : '')}>
          {many && <span class="r710-pn" aria-label={tr(lessonLang(lang), `Paragraph ${i + 1}`, `Talata ${i + 1}`)}>{i + 1}</span>}
          <ReadingLine source={p} language={lang} />
        </p>
      ))}
    </div>
  )
}

function QHead({ d }: { d: Item['data'] }) {
  const { lessonLang } = useCopy()
  const lang: Lang = d.lang
  return (
    <div class="r710-qhead">
      <p class="r710-tags">
        <span>{typeName(d.t, lang)}</span>
        {d.u && <span class="r710-u">{tr(lessonLang(lang), 'Entrance-test style', 'Estilong pagsusulit pangkolehiyo')}</span>}
        {d.timed && d.first && <span>{tr(lessonLang(lang), `${d.words} words`, `${d.words} salita`)}</span>}
      </p>
      <h3 class="r710-q"><ReadingQuestion source={d.q} language={lang} /></h3>
    </div>
  )
}

function PassageAsk({ item }: { item: Item }) {
  return (
    <>
      <Text d={item.data} />
      <QHead d={item.data} />
    </>
  )
}

/** A stopwatch for reading stamina: start, read, stop, and see words per minute. */
function Stopwatch({ words, lang }: { words: number; lang: Lang }) {
  const { lessonLang } = useCopy()
  const paused = useLessonSession()?.paused
  const [start, setStart] = useState<number | null>(null)
  const [now, setNow] = useState(0)
  const [done, setDone] = useState<number | null>(null)
  useEffect(() => {
    if (start === null || done !== null) return
    if (paused) {
      const pausedAt = Date.now()
      return () => {
        const resumeAt = Date.now()
        setStart(start + (resumeAt - pausedAt))
        setNow(resumeAt)
      }
    }
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [start, done, paused])
  const secs = start === null ? 0 : Math.max(1, Math.round(((done ?? now) - start) / 1000))
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`
  const wpm = Math.round((words / secs) * 60)
  if (start === null) {
    return <button class="btn alt" onClick={() => { const t = Date.now(); setStart(t); setNow(t) }}>{tr(lessonLang(lang), 'Start the reading timer', 'Simulan ang orasan')}</button>
  }
  if (done === null) {
    return (
      <div class="r710-watch">
        <span aria-live="off">{clock}</span>
        <button class="btn alt" onClick={() => setDone(Date.now())}>{tr(lessonLang(lang), 'I finished reading', 'Tapos na akong magbasa')}</button>
      </div>
    )
  }
  return (
    <p class="r710-tip" aria-live="polite">
      {tr(lessonLang(lang),
        `${words} words in ${clock}: about ${wpm} words a minute. On a timed test, keep a steady pace you can hold while still understanding. Speed comes with practice, not with skipping.`,
        `${words} salita sa loob ng ${clock}: mga ${wpm} salita bawat minuto. Sa pagsusulit na may oras, panatilihin ang tuloy-tuloy na bilis na hindi nawawala ang pag-unawa. Bumibilis ito sa pagsasanay, hindi sa paglaktaw.`)}
    </p>
  )
}

/** Strategy first (and the cast of a literary work), then read a passage, then answer one question together. */
function PassageLearn({ skill, content: c, focus, onDone }: { skill: { id: string }; content: PassageContent; focus?: Item; onDone: () => void }) {
  const { lessonLang } = useCopy()
  const lang: Lang = c?.lang === 'fil' ? 'fil' : 'en'
  const [it] = useState(() => {
    const ps = list<Passage>(c?.passages).filter(p => list(p.qs).length && list(p.paras).length)
    if (focus) {
      const [pid, qi] = String(focus.key).split(':')
      const p = ps.find(x => x.id === pid)
      if (p && p.qs[Number(qi)]) return makeItem(skill.id, c, p, Number(qi), true)
    }
    const p = shuffle(ps)[0]
    if (!p) return null
    // A question whose answer sits in one paragraph shows "look back in the text" best.
    const withAt = p.qs.map((q, i) => (q.at?.length ? i : -1)).filter(i => i >= 0)
    return makeItem(skill.id, c, p, withAt.length ? shuffle(withAt)[0] : rand(0, p.qs.length - 1), true)
  })
  const [step, setStep] = useState<'guide' | 'read' | 'ask'>('guide')
  const [picked, setPicked] = useState<string[]>([])
  if (!it) return <div class="stage"><button class="btn next" onClick={onDone}>{tr(lessonLang(lang), 'Start', 'Simulan')}</button></div>
  const d = it.data
  const tip = tipFor(d.t, lang)
  const over = picked.includes(String(it.answer))
  const chars = list<{ name: string; who: string }>(c?.chars)

  if (step === 'guide') {
    return (
      <div class="stage r710-stage">
        {focus && <p class="r710-tip"><b>{tr(lessonLang(lang), `Let us look again at a ${typeName(d.t, lang)} question.`, `Balikan natin ang isang tanong tungkol sa ${typeName(d.t, lang)}.`)}</b> {tip}</p>}
        <Guide title={c?.guide?.title ?? tr(lessonLang(lang), 'How to read closely', 'Paano magbasa nang mabuti')} points={list<string>(c?.guide?.points)} />
        {chars.length > 0 && (
          <details class="r710-chars">
            <summary>{tr(lessonLang(lang), 'Characters', 'Mga tauhan')} ({chars.length})</summary>
            <dl>{chars.map(ch => <div key={ch.name}><dt>{ch.name}</dt><dd>{ch.who}</dd></div>)}</dl>
          </details>
        )}
        <button class="btn next" onClick={() => setStep('read')}>{tr(lessonLang(lang), 'Read a passage', 'Magbasa ng teksto')}</button>
      </div>
    )
  }
  if (step === 'read') {
    return (
      <div class="stage r710-stage">
        <h3>{tr(lessonLang(lang), 'Read the whole passage first', 'Basahin muna ang buong teksto')}</h3>
        <p class="note">{tr(lessonLang(lang), `${d.words} words. Read it once for the big picture; you can look back when you answer.`, `${d.words} salita. Basahin muna para sa kabuuan; maaari mo itong balikan sa pagsagot.`)}</p>
        {d.timed && <Stopwatch words={d.words} lang={lang} />}
        <Text d={d} />
        <button class="btn next" onClick={() => setStep('ask')}>{tr(lessonLang(lang), 'I read it', 'Nabasa ko na')}</button>
      </div>
    )
  }
  return (
    <div class="stage r710-stage">
      <Text d={d} lit={over ? d.at : []} />
      <QuestionGuide data={d} />
      <QHead d={d} />
      <Choices options={it.options as string[]} answer={String(it.answer)} picked={picked} onPick={v => setPicked([...picked, v])} render={v => <Opt v={v} />} />
      <p class="say r710-say" aria-live="polite">
        {!picked.length ? tr(lessonLang(lang), 'Try it. Then we look at why.', 'Subukan mo. Saka natin tingnan kung bakit.')
          : over ? `${picked[0] === it.answer ? tr(lessonLang(lang), 'Right. ', 'Tama. ') : ''}${tip}${d.at.length ? ' ' + tr(lessonLang(lang), 'The answer comes from the marked paragraph.', 'Nagmumula ang sagot sa may markang talata.') : ''}`
            : `${tip} ${tr(lessonLang(lang), 'Try again.', 'Subukan muli.')}`}
      </p>
      <button class="btn next" disabled={!over} onClick={onDone}>{tr(lessonLang(lang), 'Now you try', 'Ikaw naman')}</button>
    </div>
  )
}
