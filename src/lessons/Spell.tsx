import { useLessonSession } from './session'
import { useCopy } from '../Language'
// Hear it, spell it ('spell'), Grades 1 to 3 in English and Filipino. The word is said aloud (recorded voice, or the
// phone's own voice), and the child types it in the answer box: no choices, since picking a spelling is a different
// skill from writing one. Words come from the unit's phonics lessons (`from` in its content), so spelling matches
// what was taught. Learn is "look, say, cover, write, check".
import { useEffect, useState } from 'preact/hooks'
import { speakAll } from '../lib/speak'
import type { Lang } from '../lib/voice'
import { SPELL_TIPS, type SpellContent } from '../lib/writing'
import { AnswerTools } from './Answer'
import { HearBtn } from './early/read/common'
import { shuffle, type Engine, type Item, type Mode } from './parts'
import './trace.css'

const T = {
  en: { title: 'Hear it, spell it', sub: 'Pakinggan, saka i-type ang salita.', hear: 'Hear the word', cover: 'Cover it and write it', look: 'Look again', next: 'Next word', go: 'Now you try', right: 'Tama! Spelled right.', again: 'Look again, then cover it and try once more.' },
  fil: { title: 'Pakinggan, saka baybayin', sub: 'Listen, then type the word.', hear: 'Pakinggan ang salita', cover: 'Takpan at isulat', look: 'Tingnan ulit', next: 'Susunod na salita', go: 'Ikaw naman', right: 'Tama! Tama ang baybay.', again: 'Tingnan ulit, saka takpan at subukan muli.' },
}

/** The word's letters with dashes between, as a speller says them: b-a-t-a. A hyphen in the word is kept as a space. */
const spelled = (w: string) => [...w].map(c => (c === '-' ? ' ' : c)).join('-').replace(/- -/g, '  ')

/** One line per letter, as a hint in practice: how long the word is. */
function Blanks({ word }: { word: string }) {
  const { tr } = useCopy()
  return (
    <div class="sp-blanks" role="img" aria-label={`${[...word].filter(c => c !== '-').length} ${tr('letters', 'titik')}`}>
      {[...word].map((c, i) => (c === '-' ? <span key={i} aria-hidden="true">-</span> : <i key={i} />))}
    </div>
  )
}

function SpellAsk({ item, mode }: { item: Item; mode: Mode }) {
  const { lang: ui } = useCopy()
  const word: string = item.data.word
  const lang: Lang = item.data.lang
  const t = T[ui === 'fil' ? ui : lang]
  useEffect(() => { const id = setTimeout(() => speakAll([[SPELL_TIPS[lang].ask, lang], [word, lang]]), 300); return () => clearTimeout(id) }, [item.key])
  return (
    <>
      <h3>{t.title}</h3>
      {ui === 'en' && <p class="note">{t.sub}</p>}
      <HearBtn say={() => [[word, lang]]} lang={lang} label={t.hear} />
      {mode === 'practice' && <Blanks word={word} />}
    </>
  )
}

/** Look at the word, say it, cover it, write it, check it: three words, the missed one first. */
function SpellLearn({ content: c, focus, onDone }: { content: SpellContent; focus?: Item; onDone: () => void }) {
  const { lang: ui } = useCopy()
  const focusMode = useLessonSession()?.focus
  const [words] = useState(() => {
    const first: string | undefined = focus?.data.word
    return [...(first ? [first] : []), ...shuffle(c.words.filter(w => w !== first))].slice(0, 3)
  })
  const [at, setAt] = useState(0)
  const [covered, setCovered] = useState(false)
  const [ok, setOk] = useState<boolean | null>(null)
  const [tries, setTries] = useState(0)
  const word = words[at]
  const t = T[ui === 'fil' ? ui : c.lang]
  useEffect(() => { const id = setTimeout(() => speakAll([[SPELL_TIPS[c.lang].learn, c.lang], [word, c.lang]]), 300); return () => clearTimeout(id) }, [at])
  const item: Item = { skill: '', key: `${word}-${tries}`, options: [word], answer: word, data: { lang: c.lang } }
  const last = at === words.length - 1
  return (
    <div class="stage">
      <h3>{SPELL_TIPS[ui === 'fil' ? ui : c.lang].learn}</h3>
      {ui === 'en' && <p class="note">{SPELL_TIPS[c.lang === 'en' ? 'fil' : 'en'].learn}</p>}
      <div class="sp-cover" aria-live="polite">
        {covered && ok === null ? <Blanks word={word} /> : (
          <div class="sp-letters" lang={c.lang} aria-label={`${word}: ${spelled(word)}`}>{[...word].map((ch, i) => <b key={i}>{ch === '-' ? '‑' : ch}</b>)}</div>
        )}
      </div>
      <HearBtn say={() => [[word, c.lang]]} lang={c.lang} label={t.hear} />
      {!covered && <button class="btn" onClick={() => { setCovered(true); setOk(null) }}>{t.cover}</button>}
      {covered && ok === null && <AnswerTools key={item.key} item={item} input={{ type: 'word' }} open onAnswer={v => { const right = v === word; setOk(right); if (right && !focusMode) speakAll([['Tama!', 'fil']]) }} />}
      {ok === true && <p class="say">{t.right}</p>}
      {ok === false && (
        <>
          <p class="say">{t.again}</p>
          <button class="btn alt" onClick={() => { setCovered(false); setOk(null); setTries(tries + 1) }}>{t.look}</button>
        </>
      )}
      {ok === true && (last
        ? <button class="btn next" onClick={onDone}>{t.go}</button>
        : <button class="btn next" onClick={() => { setAt(at + 1); setCovered(false); setOk(null) }}>{t.next}</button>)}
    </div>
  )
}

export const spellEngine: Engine = {
  items(skill, c: SpellContent, n) {
    const out: string[] = []
    while (out.length < n) out.push(...shuffle(c.words))
    return out.slice(0, n).map(w => ({ skill: skill.id, key: w, options: [w], answer: w, data: { word: w, lang: c.lang } }))
  },
  Ask: SpellAsk,
  hint: (it, _, ui) => (ui === 'fil' || it.data.lang === 'fil' ? `Ganito ang baybay: ${spelled(it.data.word)}. I-type ito.` : `It is spelled ${spelled(it.data.word)}. Type it.`),
  text: it => (it.data.lang === 'fil' ? 'Baybayin ang salitang narinig' : 'Spell the word you hear'),
  sheet: { how: 'Spelling test. Listen to each word, then write it on its line. Pakinggan ang bawat salita, saka isulat sa linya.', blank: true, form: 'spell' },
  // Typing is the answer: the word itself is said in the question, so saying it back would prove nothing.
  input: () => ({ type: 'word', only: true }),
  speakOption: (v, it) => (v === it.answer ? [String(v), it.data.lang] : null),
  Learn: SpellLearn,
}
