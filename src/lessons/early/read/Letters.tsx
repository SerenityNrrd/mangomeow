import { useCopy } from '../../../Language'
// Letters, two ways. Pre-K2: hear a letter's name, tap it ('er-letter-name'). Kindergarten: hear a letter's
// sound, tap it ('er-letter-sound'), in English (s a t p i n m d) or Filipino (m s a, then i o e u b).
// Each letter comes with a picture of a word that starts with it, for the Learn step.
import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { speakAll, stopSpeaking } from '../../../lib/speak'
import { Icon } from '../../../Sketch'
import { MangoLesson } from './mango/MangoLesson'
import { SOUND, type Lang } from '../../../lib/voice'
import { fresh, Pic, shuffle, type Engine, type Item } from '../../parts'
import { any, HearBtn, pick, useSay, type Phrases, type PicWord, type Say } from './common'

/**
 * `words` are pictures of words that start with the letter, in the lesson's language (the first is the main one).
 * `sound` is the clip for the letter's sound, [text, language]; if left out, the English SOUND table's spoken form ('sss').
 */
export interface Letter { l: string; words: PicWord[]; sound?: [string, Lang] }
export interface LetterContent { lang: Lang; letters: Letter[] }

type Kind = 'name' | 'sound'
const up = (l: string) => l.toUpperCase()
const soundOf = (x: Letter): [string, Lang] => x.sound ?? [SOUND[x.l]?.[1] ?? x.l, 'en']
const shownSound = (l: string) => SOUND[l]?.[0] ?? `/${l}/`

const startOf = (w: string, lang: Lang) => (lang === 'fil' ? `Sa anong titik nagsisimula ang ${w}?` : `Which letter does ${w} start with?`)

const TXT = {
  name: {
    ask: (x: Letter): Say => [[`Find the letter ${up(x.l)}.`, 'en']],
    hear: (x: Letter, lang: Lang, w: string): Say => [[`The letter ${up(x.l)}.`, 'en'], [w, lang]],
    learn: { en: 'Tap each letter to hear its name.', fil: 'Pindutin ang bawat titik para marinig ang pangalan nito.' },
  },
  sound: {
    ask: (x: Letter, lang: Lang): Say => [[lang === 'fil' ? 'Aling titik ang may ganitong tunog?' : 'Which letter makes this sound?', lang], soundOf(x)],
    hear: (x: Letter, lang: Lang, w: string): Say => [soundOf(x), [w, lang]],
    learn: { en: 'Tap each letter to hear its sound.', fil: 'Pindutin ang bawat titik para marinig ang tunog nito.' },
  },
}

export function letterPhrases(kind: Kind, c: LetterContent): Phrases {
  const out: Phrases = { en: [], fil: [] }
  const add = (s: Say) => { for (const [t, l] of s) if (!out[l].includes(t)) out[l].push(t) }
  add([[TXT[kind].learn[c.lang], c.lang]])
  for (const x of c.letters) {
    add(kind === 'name' ? TXT.name.ask(x) : TXT.sound.ask(x, c.lang))
    for (const p of x.words) { add(TXT[kind].hear(x, c.lang, p.w)); if (kind === 'sound') add([[startOf(p.w, c.lang), c.lang]]) }
  }
  return out
}

/** How a letter shows: both cases (Mm), capital only (M) or small only (m). Letter sounds use small letters, as in words. */
type Case = 'both' | 'up' | 'low'
const Glyph = ({ l, show }: { l: string; show: Case }) =>
  show === 'both' ? <span class="er-let">{up(l)}<small>{l}</small></span> : <span class="er-let">{show === 'up' ? up(l) : l}</span>

function letterEngine(kind: Kind): Engine {
  return {
    items(skill, c: LetterContent, n) {
      return fresh(n, () => {
        const x = any(c.letters)
        const opts = shuffle([x.l, ...pick(c.letters.map(o => o.l), 2, o => o !== x.l)])
        // Names: the letters are shown both ways, as capitals or as small letters, so the child knows each form.
        // Sounds: about half the questions name a picture instead ("Which letter does sun start with?").
        const show: Case = kind === 'name' ? any<Case>(['both', 'up', 'low']) : 'low'
        const start = kind === 'sound' && Math.random() < 0.5 ? any(x.words) : null
        return { skill: skill.id, key: x.l, options: opts, answer: x.l, data: { lang: c.lang, l: x.l, sound: x.sound, w: x.words[0].w, start, show, kind } }
      })
    },
    Ask: p => <LetterAsk {...p} kind={kind} />,
    hint: it => (kind === 'name'
      ? `Look for this shape: ${up(it.data.l)} ${it.data.l}.`
      : it.data.lang === 'fil' ? `Pakinggan ang unang tunog ng "${it.data.start?.w ?? it.data.w}".` : `Listen to the first sound of "${it.data.start?.w ?? it.data.w}".`),
    text: it => (kind === 'name' ? `Find ${up(it.data.l)}:  ${it.options.map(o => up(String(o))).join('  ·  ')}`
      : `${it.data.start ? `${it.data.start.w} starts with` : shownSound(it.data.l)}:  ${it.options.join('  ·  ')}`),
    sheet: kind === 'name'
      ? { how: 'A grown-up says a letter name from the answer key. The child circles it. Sasabihin ng nakatatanda ang pangalan ng titik; bibilugan ito ng bata.', blank: false }
      : { how: 'A grown-up says the sound of a letter from the answer key. The child circles the letter. Sasabihin ng nakatatanda ang tunog ng titik; bibilugan ng bata ang titik.', blank: false },
    option: (v, it) => <Glyph l={String(v)} show={it.data.show ?? (kind === 'name' ? 'both' : 'low')} />,
    speakOption: (v, it) => (kind === 'name' ? [`The letter ${up(String(v))}.`, 'en'] : null),
    print: it => (
      <span class="er-print">
        {it.data.start && <Pic name={it.data.start.pic} alt={it.data.start.w} size={56} />}
        <span class="er-letters">{it.options.map(o => <b key={o}>{it.data.show === 'up' ? up(String(o)) : it.data.show === 'both' ? `${up(String(o))}${o}` : o}</b>)}</span>
      </span>
    ),
    Learn: p => <LetterLearn {...p} kind={kind} hasStory={p.skill.id === 'k-sounds1' || p.skill.id === 'k-titik1'} />,
  }
}

export const letterNameEngine = letterEngine('name')
export const letterSoundEngine = letterEngine('sound')

function LetterAsk({ item, kind }: { item: Item; kind: Kind }) {
  const { lang: ui, tr } = useCopy()
  const x: Letter = { l: item.data.l, sound: item.data.sound, words: [] }
  const lang: Lang = item.data.lang
  const start: PicWord | null = item.data.start
  const say = (): Say => (kind === 'name' ? TXT.name.ask(x) : start ? [[startOf(start.w, lang), lang]] : TXT.sound.ask(x, lang))
  useSay(say, item.key)
  const [h, sub] = kind === 'name' ? [`Find the letter ${up(x.l)}.`, 'Hanapin ang titik na narinig mo.']
    : start ? (lang === 'fil' ? [startOf(start.w, 'fil'), `Which letter does ${start.w} start with?`] : [startOf(start.w, 'en'), `Sa anong titik nagsisimula ang ${start.w}?`])
      : lang === 'fil' ? ['Aling titik ang may ganitong tunog?', 'Which letter makes this sound?'] : ['Which letter makes this sound?', 'Aling titik ang may ganitong tunog?']
  return (
    <>
      {start && <Pic name={start.pic} alt={start.w} size={120} class="er-target" />}
      <h3>{tr(h, kind === 'name' ? `Hanapin ang titik ${up(x.l)}.` : lang === 'fil' ? h : sub)}</h3>
      {ui === 'en' && <p class="note">{sub}</p>}
      <HearBtn say={say} lang={kind === 'name' ? 'en' : lang} />
    </>
  )
}

/** All the letters in teaching order. Tap each to hear it with its picture word; the missed one is marked to start with. */
function LetterLearn({ content: c, focus, onDone, kind, hasStory }: { content: LetterContent; focus?: Item; onDone: () => void; kind: Kind; hasStory: boolean }) {
  const { lang: ui, tr } = useCopy()
  const [watch, setWatch] = useState(false)
  const opener = useRef<HTMLButtonElement>(null)
  const returning = useRef(false)
  const [heard, setHeard] = useState<string[]>([])
  const [at, setAt] = useState<{ x: Letter; p: PicWord } | null>(null)
  // A different picture word for each letter from time to time (s: sun or sock).
  const [word] = useState(() => Object.fromEntries(c.letters.map(x => [x.l, any(x.words)])))
  const learn = TXT[kind].learn[c.lang]
  useSay(() => watch ? [] : [[learn, c.lang]], watch)
  useLayoutEffect(() => {
    if (!watch && returning.current) opener.current?.focus()
  }, [watch])
  const fil = ui === 'fil' || c.lang === 'fil'
  if (watch) return <MangoLesson lang={tr(c.lang, 'fil')} onExit={() => { returning.current = true; setWatch(false) }}/>
  return (
    <div class="stage">
      {hasStory && <button type="button" class="btn m-open" ref={opener} onClick={() => { stopSpeaking(); setWatch(true) }}>
        <Icon n="book"/>{fil ? 'Mga kuwento nina Shady at Mango' : 'Letter stories with Shady and Mango'}
      </button>}
      <h3>{tr(learn, TXT[kind].learn.fil)}</h3>
      {ui === 'en' && <p class="note">{fil ? (kind === 'name' ? 'Tap each letter to hear its name.' : 'Tap each letter to hear its sound.') : kind === 'name' ? 'Pindutin ang bawat titik.' : 'Pindutin ang bawat titik para marinig ang tunog.'}</p>}
      <div class="er-picbox" aria-live="polite">
        {at ? <><Pic name={at.p.pic} alt={at.p.w} size={96} /><span><b>{kind === 'name' ? `${up(at.x.l)} ${at.x.l}` : at.x.l}</b> {at.p.w}</span></> : <span class="note">{fil ? 'Pumili ng titik.' : 'Choose a letter.'}</span>}
      </div>
      <div class="er-lettergrid">
        {c.letters.map(x => (
          <button key={x.l} class={(heard.includes(x.l) ? 'h' : '') + (focus?.data.l === x.l && !heard.includes(x.l) ? ' er-focus' : '')}
            aria-label={kind === 'name' ? tr(`Letter ${up(x.l)}`, `Titik ${up(x.l)}`) : tr(`Letter ${x.l}, its sound`, `Tunog ng titik ${x.l}`)}
            onClick={() => { const p = word[x.l]; setAt({ x, p }); speakAll(TXT[kind].hear(x, c.lang, p.w)); if (!heard.includes(x.l)) setHeard([...heard, x.l]) }}>
            <Glyph l={x.l} show={kind === 'name' ? 'both' : 'low'} />
          </button>
        ))}
      </div>
      <button class="btn next" disabled={heard.length < c.letters.length} onClick={onDone}>{fil ? 'Ikaw naman' : 'Now you try'}</button>
    </div>
  )
}
