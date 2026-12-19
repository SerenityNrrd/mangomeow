import { useCopy } from '../../../Language'
// Sentences: naming words and action words (nouns and verbs, Grade 2), and verb tenses (past, present, right now; Grade 3).
// Content says which: `kind: 'pos'` or `kind: 'tense'`. Questions are built from parts at random, so rounds differ:
//   pos    find the naming word or action word in a sentence, pick one from a list, or fill a blank with the kind that fits
//   tense  fill the blank after a time word (Yesterday, Every day, Right now), or say when a sentence happens
// Nothing here is said aloud: these questions are about reading the sentence.
import { useState } from 'preact/hooks'
import type { Lang } from '../../../lib/voice'
import { fresh, shuffle, type Engine, type Item } from '../../parts'
import { any, choices, pick, weighted, type Phrases } from './common'

export interface PosSentence { s: string; n: string[]; v: string[]; x?: string[] }
export interface PosContent { kind: 'pos'; lang: Lang; sentences: PosSentence[]; bank: { n: string[]; v: string[]; x: string[] } }

export interface Verb { base: string; s: string; ed: string; ing: string; rest: string }
export interface TenseContent { kind: 'tense'; lang: Lang; verbs: Verb[]; names: string[]; groups: string[]; times: { past: string[]; now: string[]; ing: string[] } }

type GrammarContent = PosContent | TenseContent

/** These lessons say nothing aloud. */
export const grammarPhrases = (_c: GrammarContent): Phrases => ({ en: [], fil: [] })

const BLANK = '_____'
const word = (w: string) => new RegExp(`\\b${w}\\b`)
const blankOut = (s: string, w: string) => s.replace(word(w), BLANK)

const ASK = {
  n: 'Which word is a naming word?',
  v: 'Which word is an action word?',
  fillN: 'Which naming word fits?',
  fillV: 'Which action word fits?',
}

function posItem(skillId: string, c: PosContent): Item {
  const kind = weighted<'inN' | 'inV' | 'bankN' | 'bankV' | 'fillN' | 'fillV'>([['inN', 2], ['inV', 2], ['bankN', 1], ['bankV', 1], ['fillN', 1], ['fillV', 1.5]])
  const lang = c.lang
  if (kind === 'bankN' || kind === 'bankV') {
    const noun = kind === 'bankN'
    const answer = any(noun ? c.bank.n : c.bank.v)
    const wrong = [any(noun ? c.bank.v : c.bank.n), any(c.bank.x)]
    return { skill: skillId, key: `${kind}:${answer}`, options: choices(answer, wrong), answer, data: { kind, lang, ask: noun ? ASK.n : ASK.v } }
  }
  const s = any(c.sentences)
  const noun = kind === 'inN' || kind === 'fillN'
  const answer = any(noun ? s.n : s.v)
  if (kind === 'fillN' || kind === 'fillV') {
    // One word of the other kind and one describing word, none already in the sentence.
    const out = (w: string) => !word(w).test(s.s)
    const wrong = [...pick(noun ? c.bank.v : c.bank.n, 1, out), ...pick(c.bank.x, 1, out), ...pick(noun ? c.bank.v : c.bank.n, 2, out)]
    return { skill: skillId, key: `${kind}:${s.s}:${answer}`, options: choices(answer, wrong), answer, data: { kind, lang, ask: noun ? ASK.fillN : ASK.fillV, sentence: blankOut(s.s, answer) } }
  }
  // Wrong choices come from the same sentence first (the other kind of word, and describing words), then the word bank.
  const inSentence = shuffle([...(noun ? s.v : s.n), ...(s.x ?? [])])
  const bank = shuffle([...(noun ? c.bank.v : c.bank.n), ...c.bank.x])
  return { skill: skillId, key: `${kind}:${s.s}:${answer}`, options: choices(answer, [...inSentence, ...bank]), answer, data: { kind, lang, ask: noun ? ASK.n : ASK.v, sentence: s.s, inSentence: true } }
}

const WHEN = { past: 'It already happened.', now: 'It happens every day.', ing: 'It is happening right now.' }

function tenseItem(skillId: string, c: TenseContent): Item {
  const kind = weighted<'past' | 'now' | 'many' | 'ing' | 'when'>([['past', 3], ['now', 2], ['many', 1], ['ing', 2], ['when', 2]])
  const v = any(c.verbs)
  const name = any(c.names)
  const lang = c.lang
  if (kind === 'when') {
    const t = any(['past', 'now', 'ing'] as const)
    const sentence = `${name} ${t === 'past' ? v.ed : t === 'now' ? v.s : `is ${v.ing}`} ${v.rest}.`
    return { skill: skillId, key: `when:${t}:${v.base}`, options: shuffle(Object.values(WHEN)), answer: WHEN[t], data: { kind, lang, ask: 'When does it happen?', sentence, long: true } }
  }
  if (kind === 'many') {
    // More than one person: no -s. "Every day, they water the plants."
    const who = any(c.groups)
    const sentence = `${any(c.times.now)} ${who} ${BLANK} ${v.rest}.`
    return { skill: skillId, key: `many:${v.base}`, options: shuffle([v.base, v.s, v.ed]), answer: v.base, data: { kind, lang, ask: 'Which word fits?', sentence, who } }
  }
  const time = any(c.times[kind])
  const sentence = kind === 'ing' ? `${time} ${name} is ${BLANK} ${v.rest}.` : `${time} ${name} ${BLANK} ${v.rest}.`
  const answer = kind === 'past' ? v.ed : kind === 'now' ? v.s : v.ing
  return { skill: skillId, key: `${kind}:${v.base}`, options: shuffle([v.s, v.ed, v.ing]), answer, data: { kind, lang, ask: 'Which word fits?', sentence, time } }
}

export const grammarEngine: Engine = {
  items(skill, c: GrammarContent, n) {
    return fresh(n, () => (c.kind === 'pos' ? posItem(skill.id, c) : tenseItem(skill.id, c)))
  },
  Ask: GrammarAsk,
  hint: it => {
    switch (it.data.kind) {
      case 'inN': case 'bankN': case 'fillN': return 'A naming word names a person, an animal, a place or a thing.'
      case 'inV': case 'bankV': case 'fillV': return 'An action word tells what someone or something does.'
      case 'past': return `“${it.data.time.replace(/,$/, '')}” means it already happened. Look for the word that tells about the past.`
      case 'now': return `“${it.data.time.replace(/,$/, '')}” means it happens again and again. One person: add -s.`
      case 'many': return `More than one person (${it.data.who}): no -s at the end.`
      case 'ing': return '“is” and “right now” go with the -ing word.'
      default: return 'Look at the action word: a past word (cooked, went) already happened; -s happens every day; is …-ing is happening right now.'
    }
  },
  text: it => `${it.data.sentence ? it.data.sentence + '   ' : ''}${it.data.ask}   (${it.options.join(' / ')})`,
  sheet: { how: 'Read each sentence. Write the answer on the line. Basahin ang bawat pangungusap. Isulat ang sagot.', blank: true },
  option: (v, it) => <span class={it.data.long ? 'r23-opt' : 'r23-w'}>{v}</span>,
  speakOption: () => null,
  Learn: GrammarLearn,
}

/** The sentence with its blank drawn as a line. */
function Sentence({ s }: { s: string }) {
  const parts = s.split(BLANK)
  return (
    <p class="r23-sent">
      {parts.map((p, i) => <span key={i}>{p}{i < parts.length - 1 && <span class="r23-blank" aria-label="blank" />}</span>)}
    </p>
  )
}

function GrammarAsk({ item }: { item: Item }) {
  return (
    <>
      <h3>{item.data.ask}</h3>
      {item.data.sentence && <Sentence s={item.data.sentence} />}
    </>
  )
}

function GrammarLearn(p: { content: GrammarContent; focus?: Item; onDone: () => void }) {
  return p.content.kind === 'pos' ? <PosLearn {...p} content={p.content} /> : <TenseLearn {...p} content={p.content} />
}

/** The two kinds of word, then a sentence to tap word by word to see which kind each one is. */
function PosLearn({ content: c, focus, onDone }: { content: PosContent; focus?: Item; onDone: () => void }) {
  const { tr: copy } = useCopy()
  const [s] = useState(() => {
    const fromFocus = focus?.data.sentence ? c.sentences.find(x => x.s === focus.data.sentence || blankOut(x.s, String(focus.answer)) === focus.data.sentence) : undefined
    return fromFocus ?? any(c.sentences)
  })
  const [example] = useState(() => any(c.sentences.filter(x => x !== s)))
  const [tapped, setTapped] = useState<number[]>([])
  const words = s.s.split(' ')
  const clean = (w: string) => w.replace(/[.,!?]/g, '')
  const kindOf = (w: string) => (s.n.includes(clean(w)) ? 'n' : s.v.includes(clean(w)) ? 'v' : '')
  const need = words.map((w, i) => (kindOf(w) ? i : -1)).filter(i => i >= 0)
  const found = need.filter(i => tapped.includes(i)).length
  const done = found === need.length
  const color = (x: PosSentence) => x.s.split(' ').map((w, i) => {
    const k = x.n.includes(clean(w)) ? 'n' : x.v.includes(clean(w)) ? 'v' : ''
    return <span key={i} class={k ? 'r23-' + k : ''}>{w} </span>
  })
  return (
    <div class="stage">
      <h3>{copy('Naming words and action words', 'Mga pangngalan at pandiwa')}</h3>
      <ul class="r23-rules">
        <li><b class="r23-n">{copy('Naming word', 'Pangngalan')}</b> {copy('(noun): a person, animal, place or thing. Lola, dog, school, mango.', '(noun) ang tawag sa tao, hayop, lugar o bagay. Lola, dog, school, mango.')}</li>
        <li><b class="r23-v">{copy('Action word', 'Salitang kilos')}</b> {copy('(verb): what someone or something does. runs, eats, sings.', '(verb) ang ginagawa ng tao o bagay. runs, eats, sings.')}</li>
      </ul>
      <p class="r23-sent">{color(example)}</p>
      <p>{copy('Now tap every word in this sentence. Find all the naming words and action words.', 'Pindutin ang bawat salita sa pangungusap. Hanapin ang lahat ng pangngalan at pandiwa.')}</p>
      <p class="r23-sent r23-tapwords">
        {words.map((w, i) => {
          const k = kindOf(w)
          const shown = tapped.includes(i)
          return (
            <button key={i} class={'r23-tapword' + (shown && k ? ' r23-' + k : '') + (shown && !k ? ' plain' : '')} onClick={() => !shown && setTapped([...tapped, i])}>
              {w}{shown && <small>{k === 'n' ? copy('naming', 'pangngalan') : k === 'v' ? copy('action', 'pandiwa') : '—'}</small>}
            </button>
          )
        })}
      </p>
      <p class="say">{done ? copy('You found them all. Magaling!', 'Nahanap mo silang lahat. Magaling!') : copy(`${found} of ${need.length} found`, `Nahanap mo ang ${found} sa ${need.length}.`)}</p>
      <button class="btn next" disabled={!done} onClick={onDone}>{copy('Now you try', 'Ikaw naman')}</button>
    </div>
  )
}

/** Time words and the verb that goes with them, shown with one verb (the missed one, when reteaching). */
function TenseLearn({ content: c, focus, onDone }: { content: TenseContent; focus?: Item; onDone: () => void }) {
  const { tr: copy } = useCopy()
  const [v] = useState(() => {
    const f = focus ? c.verbs.find(x => [x.base, x.s, x.ed, x.ing].includes(String(focus.answer)) || (focus.data.sentence ?? '').includes(` ${x.rest}.`)) : undefined
    return f ?? any(c.verbs)
  })
  const [name] = useState(() => any(c.names))
  const [step, setStep] = useState(0)
  const rows: [string, string, string][] = [
    [c.times.past[0], `${name} ${v.ed} ${v.rest}.`, v.ed === v.base + 'ed' || v.ed === v.base + 'd' ? 'Add -ed: it already happened.' : `Some words change for the past: ${v.base} becomes ${v.ed}.`],
    [c.times.now[0], `${name} ${v.s} ${v.rest}.`, `It happens again and again. One person: add -s. More than one: ${c.groups[0]} ${v.base}.`],
    [c.times.ing[0], `${name} is ${v.ing} ${v.rest}.`, 'It is happening now: is + -ing.'],
  ]
  return (
    <div class="stage">
      <h3>{copy('When does it happen?', 'Kailan ito nangyayari?')}</h3>
      <p>{copy('The time word tells you which action word to use.', 'Ang salitang nagsasaad ng oras ang magsasabi kung aling pandiwa ang gagamitin.')}</p>
      <div class="r23-tense">
        {rows.slice(0, step + 1).map(([time, s, why]) => (
          <div key={time} class="r23-trow">
            <b>{time}</b>
            <p class="r23-sent">{s}</p>
            <p class="r23-tip">{why}</p>
          </div>
        ))}
      </div>
      {step < rows.length - 1
        ? <button class="btn next" onClick={() => setStep(step + 1)}>{copy('Next', 'Susunod')}</button>
        : <button class="btn next" onClick={onDone}>{copy('Now you try', 'Ikaw naman')}</button>}
    </div>
  )
}
