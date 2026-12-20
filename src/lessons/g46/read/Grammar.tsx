import { useCopy } from '../../../Language'
// Grammar, Grade 4. Content says which: `kind: 'agree'` or `kind: 'bahagi'`.
//   agree   (English) subject-verb agreement and the simple tenses: one person takes -s, more than one or I/you do not;
//           yesterday, every day and tomorrow pick the verb form; is, are, was, were; has and have.
//           Sentences are built from parts at random (subject, verb, ending, time word), so rounds differ.
//   bahagi  (Filipino) bahagi ng pananalita: pangngalan, panghalip, pandiwa, pang-uri, in tagged sentences.
import { useState } from 'preact/hooks'
import type { Lang } from '../../../lib/voice'
import { Choices, fresh, shuffle, type Engine, type Item } from '../../parts'
import { any, BLANK, bracketAt, Marked, noPhrases, optFor, options, PrintOpts, tr, weighted, wordAt, type Phrases } from './common'

export interface Verb { base: string; s: string; ed: string; ing: string; rest: string[] }
export interface AgreeContent {
  kind: 'agree'; lang: Lang
  verbs: Verb[]
  /** Subjects that mean one person: "Ana", "The girl in the red dress". */
  one: string[]
  /** Subjects that mean more than one: "Ana and Biboy", "The pupils in my class". */
  many: string[]
  times: { past: string[]; now: string[]; future: string[]; ing: string[]; wasing: string[] }
  /** Endings for has / have: "a new bag". */
  has: string[]
}

export interface BSentence { s: string; png?: string[]; ph?: string[]; pd?: string[]; pu?: string[] }
export interface BahagiContent { kind: 'bahagi'; lang: Lang; sentences: BSentence[] }

type GrammarContent = AgreeContent | BahagiContent

/** These lessons say nothing aloud. */
export const grammarPhrases = (_c: GrammarContent): Phrases => noPhrases()

// ---- agreement and tense ----

type Num = 'one' | 'many' | 'i' | 'you'
interface Subj { w: string; n: Num }
const PRONOUNS: Subj[] = [{ w: 'He', n: 'one' }, { w: 'She', n: 'one' }, { w: 'They', n: 'many' }, { w: 'We', n: 'many' }, { w: 'I', n: 'i' }, { w: 'You', n: 'you' }]
const LOWER = /^(My|The|Our|His|Her|Their|He|She|They|We|You|Your|Both|Each|Every)\b/
/** A subject after a time word: "Every day, my brother", but "Every day, Ana" and "Every day, I". */
const mid = (w: string) => (LOWER.test(w) ? w[0].toLowerCase() + w.slice(1) : w)
const takesS = (n: Num) => n === 'one'
const TENSE = { past: 'past tense', now: 'present tense', future: 'future tense' }

type AKind = 'now' | 'past' | 'future' | 'be' | 'tense' | 'fix' | 'has'

function subject(c: AgreeContent, kind: AKind): Subj {
  // "is/are/was/were" and "has/have" use only one-or-many subjects; I and you have their own forms there.
  const ok = kind === 'be' || kind === 'has' ? PRONOUNS.filter(p => p.n === 'one' || p.n === 'many') : PRONOUNS
  return weighted<Subj>([[{ w: any(c.one), n: 'one' }, 3], [{ w: any(c.many), n: 'many' }, 3], [any(ok), 2]])
}

/** One agreement or tense question. `force` fixes the kind, verb or subject (Learn and reteach use it). */
export function agreeItem(skillId: string, c: AgreeContent, force: { kind?: AKind; verb?: Verb; subj?: Subj } = {}): Item {
  const kind = force.kind ?? weighted<AKind>([['now', 3], ['past', 2], ['future', 1.5], ['be', 2], ['tense', 1.5], ['fix', 2], ['has', 1]])
  const v = force.verb ?? any(c.verbs)
  const subj = force.subj ?? subject(c, kind)
  const rest = any(v.rest)
  const lang = c.lang
  const present = takesS(subj.n) ? v.s : v.base
  const other = takesS(subj.n) ? v.base : v.s
  const base = { kind, lang, verb: v.base, who: subj.w, n: subj.n }
  const id = `${kind}:${v.base}:${subj.w}`
  if (kind === 'has') {
    const end = any(c.has)
    const answer = takesS(subj.n) ? 'has' : 'have'
    return { skill: skillId, key: `has:${subj.w}:${end}`, options: shuffle(['has', 'have']), answer, data: { ...base, ask: 'Which word fits?', sentence: `${subj.w} ${BLANK} ${end}.` } }
  }
  if (kind === 'be') {
    const past = Math.random() < 0.45
    const time = any(past ? c.times.wasing : c.times.ing)
    const answer = past ? (takesS(subj.n) ? 'was' : 'were') : (takesS(subj.n) ? 'is' : 'are')
    return { skill: skillId, key: id + (past ? ':past' : ':now'), options: shuffle(['is', 'are', 'was', 'were']), answer, data: { ...base, ask: 'Which word fits?', sentence: `${time} ${mid(subj.w)} ${BLANK} ${v.ing} ${rest}.`, time, past } }
  }
  if (kind === 'tense') {
    const t = any(['past', 'now', 'future'] as const)
    const form = t === 'past' ? v.ed : t === 'now' ? present : `will ${v.base}`
    return { skill: skillId, key: `${id}:${t}`, options: shuffle(Object.values(TENSE)), answer: TENSE[t], data: { ...base, ask: 'What is the tense of the verb?', sentence: `${subj.w} ${form} ${rest}.`, form, t } }
  }
  if (kind === 'fix') {
    const past = Math.random() < 0.4
    const time = any(past ? c.times.past : c.times.now)
    const say = (f: string) => `${time} ${mid(subj.w)} ${f} ${rest}.`
    const answer = say(past ? v.ed : present)
    // A habit word with a past verb can still be good English in a story, so the present choices differ only by agreement or a missing helper verb.
    const wrong = past ? [say(present), say(`will ${v.base}`)] : [say(other), say(v.ing)]
    return { skill: skillId, key: `${id}:${past}`, options: shuffle([answer, ...wrong]), answer, data: { ...base, ask: 'Which sentence is correct?', past, time, long: true } }
  }
  const time = any(c.times[kind])
  const answer = kind === 'now' ? present : kind === 'past' ? v.ed : `will ${v.base}`
  const wrong = kind === 'now' ? [other, v.ing] : kind === 'past' ? [present, `will ${v.base}`] : [`will ${v.s}`, v.ed]
  return { skill: skillId, key: id, options: shuffle([answer, ...wrong]), answer, data: { ...base, ask: `Which verb fits? (${v.base})`, sentence: `${time} ${mid(subj.w)} ${BLANK} ${rest}.`, time } }
}

const NUMBER_TIP: Record<Num, (w: string) => string> = {
  one: w => `“${w}” is one person, so the verb takes -s (or -es): she walks, he watches.`,
  many: w => `“${w}” is more than one, so the verb has no -s: they walk.`,
  i: () => '“I” takes the verb with no -s: I walk, I watch.',
  you: () => '“You” takes the verb with no -s: you walk, you watch.',
}

function agreeHint(it: Item): string {
  const d = it.data
  const time = d.time ? `“${String(d.time).replace(/,$/, '')}”` : ''
  switch (d.kind as AKind) {
    case 'now': return `${time} means it happens again and again. ${NUMBER_TIP[d.n as Num](d.who)}`
    case 'past': return `${time} means it already happened: use the past form (walked, went, ate). The past form is the same for one or many.`
    case 'future': return `${time} means it has not happened yet: will + the verb with no -s (will walk, will go).`
    case 'be': return `${d.past ? `${time} is in the past: was (one) or were (more than one).` : `${time} is happening now: is (one) or are (more than one).`} “${d.who}” is ${d.n === 'one' ? 'one' : 'more than one'}.`
    case 'tense': return 'Look at the verb: a past form (cleaned, went) already happened; with -s or no -s it happens now or often; will + verb has not happened yet.'
    case 'has': return `“${d.who}” is ${d.n === 'one' ? 'one: use has' : 'more than one: use have'}.`
    default: return `${d.past ? `${time} is in the past: the past form, for one or many.` : `${time} means again and again. ${NUMBER_TIP[d.n as Num](d.who)}`}`
  }
}

// ---- bahagi ng pananalita ----

type Cat = 'png' | 'ph' | 'pd' | 'pu'
export const CATS: Record<Cat, { name: string; tip: string; eg: string }> = {
  png: { name: 'Pangngalan', tip: 'Ang pangngalan ay ngalan ng tao, hayop, bagay, lugar o pangyayari.', eg: 'Ana, guro, aso, lapis, palengke, pista' },
  ph: { name: 'Panghalip', tip: 'Ang panghalip ay ipinapalit sa pangngalan.', eg: 'ako, ikaw, siya, kami, tayo, sila, ito, niya' },
  pd: { name: 'Pandiwa', tip: 'Ang pandiwa ay salitang nagsasaad ng kilos o galaw.', eg: 'naglaro, kumain, tumakbo, bumili, sumulat' },
  pu: { name: 'Pang-uri', tip: 'Ang pang-uri ay naglalarawan sa pangngalan o panghalip.', eg: 'maganda, masipag, malaki, pula, mabango' },
}
const CAT_LIST = Object.keys(CATS) as Cat[]
const tagged = (s: BSentence, k: Cat) => s[k] ?? []

function bahagiItem(skillId: string, c: BahagiContent, force?: BSentence): Item {
  const s = force ?? any(c.sentences)
  const have = CAT_LIST.filter(k => tagged(s, k).length)
  const k = any(have)
  const w = any(tagged(s, k))
  const lang = c.lang
  if (Math.random() < 0.55) {
    return { skill: skillId, key: `mark:${s.s}:${w}`, options: shuffle(CAT_LIST.map(x => CATS[x].name)), answer: CATS[k].name, data: { kind: 'mark', lang, cat: k, ask: 'Anong bahagi ng pananalita ang salitang may salungguhit?', sentence: s.s, at: wordAt(s.s, w), w } }
  }
  const wrong = shuffle(have.filter(x => x !== k).flatMap(x => tagged(s, x)))
  return { skill: skillId, key: `find:${s.s}:${k}`, options: options(w, wrong), answer: w, data: { kind: 'find', lang, cat: k, ask: `Alin ang ${CATS[k].name.toLowerCase()} sa pangungusap?`, sentence: s.s, w } }
}

// ---- the engine ----

export const grammarEngine: Engine = {
  items(skill, c: GrammarContent, n) {
    return fresh(n, () => (c.kind === 'agree' ? agreeItem(skill.id, c) : bahagiItem(skill.id, c)))
  },
  Ask: GrammarAsk,
  hint: it => (it.data.cat ? `${CATS[it.data.cat as Cat].tip} Halimbawa: ${CATS[it.data.cat as Cat].eg}.` : agreeHint(it)),
  text: it => {
    const d = it.data
    const s = d.kind === 'mark' ? bracketAt(d.sentence, d.at) : d.sentence
    return `${s ? s + '   ' : ''}${d.ask}${d.long ? '' : `   (${it.options.join(' / ')})`}`
  },
  sheet: { how: 'Read each sentence and answer. Write the answer on the line. Basahin ang bawat pangungusap at isulat ang sagot.', blank: true },
  input: it => (it.data.lang === 'en' && /^[a-z]+$/.test(String(it.answer)) && it.data.kind !== 'tense' ? { type: 'word' } : {}),
  option: (v, it) => { const O = optFor(it.options); return <O v={v} /> },
  speakOption: () => null,
  print: it => {
    const d = it.data
    return <div class="r46-print">
      {d.sentence && <Marked s={d.sentence} at={d.at} cls="ws-sentence" />}
      <span>{d.ask}</span>
      <PrintOpts opts={it.options} />
    </div>
  },
  Learn: GrammarLearn,
}

function GrammarAsk({ item }: { item: Item }) {
  const d = item.data
  return (
    <>
      <h3>{d.ask}</h3>
      {d.sentence && <Marked s={d.sentence} at={d.kind === 'mark' ? d.at : undefined} />}
    </>
  )
}

function GrammarLearn(p: { skill: { id: string }; content: GrammarContent; focus?: Item; onDone: () => void }) {
  return p.content.kind === 'agree' ? <AgreeLearn {...p} content={p.content} /> : <BahagiLearn {...p} content={p.content} />
}

/** One question at a time with its hint shown after each pick: the "we do" part of Learn. */
function Guided({ items, hint, lang, onDone }: { items: Item[]; hint: (it: Item) => string; lang: Lang; onDone: () => void }) {
  const { lessonLang } = useCopy()
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<(string | number)[]>([])
  const it = items[i]
  const over = picked.includes(it.answer)
  const last = i === items.length - 1
  const O = optFor(it.options)
  return (
    <>
      <p class="note">{i + 1} / {items.length}</p>
      <GrammarAsk item={it} />
      <Choices options={it.options} answer={it.answer} picked={picked} onPick={v => setPicked([...picked, v])} render={v => <O v={v} />} />
      <p class="say" aria-live="polite">{!picked.length ? '' : over ? `${picked[0] === it.answer ? tr(lessonLang(lang), 'Yes!', 'Tama!') : ''} ${hint(it)}` : `${hint(it)} ${tr(lessonLang(lang), 'Try again.', 'Subukan ulit.')}`}</p>
      <button class="btn next" disabled={!over} onClick={() => { if (last) onDone(); else { setI(i + 1); setPicked([]) } }}>{last ? tr(lessonLang(lang), 'Now you try', 'Ikaw naman') : tr(lessonLang(lang), 'Next', 'Susunod')}</button>
    </>
  )
}

/** The rules with one verb (the missed one, when reteaching), then four guided questions with that verb. */
function AgreeLearn({ skill, content: c, focus, onDone }: { skill: { id: string }; content: AgreeContent; focus?: Item; onDone: () => void }) {
  const { tr: copy } = useCopy()
  const [v] = useState(() => c.verbs.find(x => x.base === focus?.data.verb) ?? any(c.verbs))
  const [step, setStep] = useState(0)
  const [guided] = useState(() => {
    const one = { w: any(c.one), n: 'one' as Num }
    const many = { w: any(c.many), n: 'many' as Num }
    const first: AKind[] = focus?.data.kind ? [focus.data.kind] : []
    const kinds: AKind[] = [...first, ...(['now', 'past', 'be', 'future'] as AKind[]).filter(k => !first.includes(k))].slice(0, 4)
    return kinds.map((kind, i) => agreeItem(skill.id, c, { kind, verb: v, subj: i % 2 ? many : one }))
  })
  const who = mid(c.many[0])
  if (step === 0) {
    return (
      <div class="stage">
        <h3>{copy('Subject and verb agree', 'Pagkakatugma ng simuno at pandiwa')}</h3>
        <div class="r46-teach">
          <p>{copy('The verb must match its subject. Find the subject first: who or what does the action?', 'Dapat tumugma ang pandiwa sa simuno. Hanapin muna ang simuno. Sino o ano ang gumagawa ng kilos?')}</p>
          <table class="r46-table">
            <thead><tr><th>Subject</th><th>Every day</th></tr></thead>
            <tbody>
              <tr><td>One: Ana, my sister, he, she</td><td><b>{v.s}</b></td></tr>
              <tr><td>More than one: {who}, they, we</td><td><b>{v.base}</b></td></tr>
              <tr><td>I, you</td><td><b>{v.base}</b></td></tr>
            </tbody>
          </table>
          <p class="r46-tip">Look past the extra words: in “The girl in the red dress {v.s}”, the subject is the girl (one).</p>
        </div>
        <button class="btn next" onClick={() => setStep(1)}>{copy('Next', 'Susunod')}</button>
      </div>
    )
  }
  if (step === 1) {
    return (
      <div class="stage">
        <h3>{copy('The time word picks the tense', 'Ibinabatay ang panahunan sa salitang nagsasaad ng oras')}</h3>
        <div class="r46-teach">
          <table class="r46-table">
            <thead><tr><th>When</th><th>One</th><th>More than one</th></tr></thead>
            <tbody>
              <tr><td>{c.times.past[0].replace(/,$/, '')} (past)</td><td><b>{v.ed}</b></td><td><b>{v.ed}</b></td></tr>
              <tr><td>{c.times.now[0].replace(/,$/, '')} (present)</td><td><b>{v.s}</b></td><td><b>{v.base}</b></td></tr>
              <tr><td>{c.times.future[0].replace(/,$/, '')} (future)</td><td><b>will {v.base}</b></td><td><b>will {v.base}</b></td></tr>
              <tr><td>{c.times.ing[0].replace(/,$/, '')}</td><td><b>is {v.ing}</b></td><td><b>are {v.ing}</b></td></tr>
              <tr><td>{c.times.wasing[0].replace(/,$/, '')}</td><td><b>was {v.ing}</b></td><td><b>were {v.ing}</b></td></tr>
            </tbody>
          </table>
        </div>
        <button class="btn next" onClick={() => setStep(2)}>{copy('Let’s try some', 'Subukan natin')}</button>
      </div>
    )
  }
  return <div class="stage"><Guided items={guided} hint={agreeHint} lang="en" onDone={onDone} /></div>
}

/** The four parts of speech, then a sentence to tap word by word. */
function BahagiLearn({ content: c, focus, onDone }: { content: BahagiContent; focus?: Item; onDone: () => void }) {
  const [s] = useState(() => c.sentences.find(x => x.s === focus?.data.sentence) ?? any(c.sentences.filter(x => CAT_LIST.filter(k => tagged(x, k).length).length >= 3)))
  const [step, setStep] = useState(0)
  const [tapped, setTapped] = useState<number[]>([])
  const words = s.s.split(' ')
  const catOf = (i: number) => CAT_LIST.find(k => tagged(s, k).some(w => wordAt(s.s, w) === i))
  const need = words.map((_, i) => (catOf(i) ? i : -1)).filter(i => i >= 0)
  const done = need.every(i => tapped.includes(i))
  if (step === 0) {
    return (
      <div class="stage">
        <h3>Mga bahagi ng pananalita</h3>
        <div class="r46-teach">
          <p>Bawat salita sa pangungusap ay may gawain. Narito ang apat na mahalagang bahagi.</p>
          <dl>
            {CAT_LIST.map(k => <div key={k}><dt class={'r46-' + k}>{CATS[k].name}</dt><dd>{CATS[k].tip} Halimbawa: {CATS[k].eg}.</dd></div>)}
          </dl>
          {focus?.data.cat && <p class="r46-tip">Balikan: {CATS[focus.data.cat as Cat].tip}</p>}
        </div>
        <button class="btn next" onClick={() => setStep(1)}>Susunod</button>
      </div>
    )
  }
  return (
    <div class="stage">
      <h3>Pindutin ang bawat salita</h3>
      <p>Hanapin ang lahat ng pangngalan, panghalip, pandiwa at pang-uri sa pangungusap.</p>
      <p class="r46-sent r46-tapwords">
        {words.map((w, i) => {
          const k = catOf(i)
          const shown = tapped.includes(i)
          return (
            <button key={i} class={'r46-tapword' + (shown && k ? ' r46-' + k : '') + (shown && !k ? ' plain' : '')} onClick={() => !shown && setTapped([...tapped, i])}>
              {w}{shown && <small>{k ? CATS[k].name : 'iba pa'}</small>}
            </button>
          )
        })}
      </p>
      <p class="say" aria-live="polite">{done ? 'Nakita mo lahat. Magaling!' : `${need.filter(i => tapped.includes(i)).length} sa ${need.length} ang nakita`}</p>
      <button class="btn next" disabled={!done} onClick={onDone}>Ikaw naman</button>
    </div>
  )
}
