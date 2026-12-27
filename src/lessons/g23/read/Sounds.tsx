import { GuidePhrase } from '../../Guide'
import { useCopy } from '../../../Language'
// Phonics steps 4 to 6, letter patterns inside words: English digraphs (sh ch th ck), blends (st bl),
// long vowels (silent e; ai ee oa) and r-controlled vowels (ar or er), and Filipino kambal-katinig (pr bl ts) and ng.
// Each word is written in its parts, separated by dots: English by sound ("sh.i.p", "c.a.k.e"), Filipino by pantig ("pru.tas").
// Three kinds of question, mixed in every round:
//   find  hear a word, pick it from words that differ by one part (ship, chip, shin)
//   gap   hear a word, see it with its pattern missing (__ip), pick the letters
//   spot  read three words, pick the one with the pattern (no sound: this one is reading)
import { useState } from 'preact/hooks'
import { speak, speakAll } from '../../../lib/speak'
import { SOUND, type Lang } from '../../../lib/voice'
import { fresh, shuffle, type Engine, type Item } from '../../parts'
import { any, choices, HearBtn, OptWord, pick, tr, uniq, useSay, weighted, type Phrases, type Say } from './common'

export interface SoundGroup {
  /** The pattern as written: 'sh', 'st', 'a_e' (silent e: a, a consonant, then e), 'ar', 'pr', 'ng'. */
  label: string
  /** What to say for the pattern (English): ['shh'], or a blend's two sounds ['sss', 'tuh']. Empty or left out: nothing. */
  sound?: string[]
  /** One line on how the pattern works, for Learn and hints. */
  tip: { en: string; fil?: string }
  /** Wrong choices for the "missing letters" question. Other groups' labels if left out. */
  alts?: string[]
  /** Words with their parts: "sh.i.p", "pru.tas". */
  words: string[]
}

export interface SoundsContent {
  lang: Lang
  groups: SoundGroup[]
  /** Every word, plain, for read-aloud practice and worksheets. Same words as the groups. */
  words: string[]
  /** Look-alike real words used only as wrong choices: { cape: ['cap'] }. They have clips too. */
  decoys?: Record<string, string[]>
}

/** Letter sounds the shared SOUND table does not have (short e, o, u and a few rare letters). */
const EXTRA: Record<string, string> = { e: 'eh', o: 'aw', u: 'uh', y: 'yuh', x: 'ks', q: 'kwuh' }
/** Two letters, one sound, when the pattern is not the lesson's own (the sh in "fresh" in a blends lesson). */
const PAIRS: Record<string, string> = { sh: 'shh', ch: 'chuh', th: 'thuh', ck: 'kuh', ng: 'nnn', qu: 'kwuh' }

const plain = (w: string) => w.replace(/\./g, '')
const partsOf = (w: string) => w.split('.')
const isSplit = (g: SoundGroup) => g.label.includes('_')

/** Which parts of a word make the pattern: one part, or the vowel and the final e of a silent-e word. */
export function focusOf(parts: string[], g: SoundGroup, lang: Lang): number[] {
  if (isSplit(g)) {
    const last = parts.length - 1
    if (parts[last] !== 'e') return []
    const v = parts.lastIndexOf(g.label[0], last - 1)
    return v < 0 ? [] : [v, last]
  }
  const i = lang === 'fil' ? parts.findIndex(p => p.includes(g.label)) : parts.indexOf(g.label)
  return i < 0 ? [] : [i]
}

/** What one letter or letter pair says, outside the lesson's pattern. */
function plainSound(part: string): string[] {
  if (SOUND[part]) return [SOUND[part][1]]
  if (EXTRA[part]) return [EXTRA[part]]
  if (PAIRS[part]) return [PAIRS[part]]
  // Double letters say one sound: ll, ss, tt.
  if (part.length === 2 && part[0] === part[1]) return plainSound(part[0])
  return [...part].flatMap(plainSound)
}

/** What to say when each part of a word is tapped: English sounds, or Filipino syllables (each one its own clip). */
export function partSounds(word: string, g: SoundGroup, lang: Lang): string[][] {
  const parts = partsOf(word)
  if (lang === 'fil') return parts.map(p => [p])
  const f = focusOf(parts, g, lang)
  return parts.map((p, i) => {
    if (!f.includes(i)) return plainSound(p)
    // The e of a silent-e word says nothing: it makes the vowel say its name.
    if (isSplit(g) && i === f[1]) return []
    return g.sound ?? plainSound(p)
  })
}

/** Everything this lesson can say: each word, each look-alike, each part's sound and each pattern's sound. */
export function soundsPhrases(c: SoundsContent): Phrases {
  const out: string[] = []
  for (const g of c.groups) {
    out.push(...(g.sound ?? []))
    for (const w of g.words) out.push(plain(w), ...partSounds(w, g, c.lang).flat())
  }
  for (const list of Object.values(c.decoys ?? {})) out.push(...list)
  const all = uniq(out)
  return c.lang === 'fil' ? { en: [], fil: all } : { en: all, fil: [] }
}

/** Pattern sounds that belong to one group only: a sound two groups share (a_e and ai both say "ay") is not played as a clue. */
const ownSound = (c: SoundsContent, g: SoundGroup) =>
  g.sound?.length && !c.groups.some(o => o !== g && o.sound?.join() === g.sound!.join()) ? g.sound : []

interface Entry { w: string; parts: string[]; g: SoundGroup }
const entries = (c: SoundsContent): Entry[] => c.groups.flatMap(g => g.words.map(w => ({ w: plain(w), parts: partsOf(w), g })))

/** Wrong choices for "which word do you hear": a look-alike first, then words that differ in one part, then words that share an end. */
function nearWords(e: Entry, all: Entry[], c: SoundsContent): string[] {
  const score = (o: Entry) => {
    if (o.parts.length !== e.parts.length) return o.parts[0] === e.parts[0] || o.parts.at(-1) === e.parts.at(-1) ? 1 : 0
    const same = o.parts.filter((p, i) => p === e.parts[i]).length
    return same === e.parts.length - 1 ? 3 : same > 0 ? 2 : 0
  }
  const ranked = shuffle(all.filter(o => o.w !== e.w)).sort((a, b) => score(b) - score(a)).map(o => o.w)
  return [...pick(c.decoys?.[e.w] ?? [], 1), ...ranked]
}

type Kind = 'find' | 'gap' | 'spot'

export const soundsEngine: Engine = {
  items(skill, c: SoundsContent, n) {
    const all = entries(c)
    return fresh(n, () => {
      // Every pattern gets its turn: pick the group first, then a word in it.
      const g = any(c.groups)
      const e = any(all.filter(x => x.g === g))
      const kind = weighted<Kind>([['find', 2], ['gap', 2], ['spot', 1.5]])
      const base = { skill: skill.id, key: `${kind}:${e.w}` }
      if (kind === 'find') {
        return { ...base, options: choices(e.w, nearWords(e, all, c)), answer: e.w, data: { kind, lang: c.lang, word: e.w, parts: e.parts, label: g.label } }
      }
      if (kind === 'gap') {
        const same = c.groups.filter(o => o !== g && isSplit(o) === isSplit(g)).map(o => o.label)
        const options = choices(g.label, shuffle(g.alts ?? same))
        // A tapped choice says its sound when it is one clip ("shh"); blends and Filipino clusters say nothing.
        const said = Object.fromEntries(options.map(o => [o, c.groups.find(x => x.label === o)?.sound ?? []]).filter(([, s]) => s.length === 1).map(([o, s]) => [o, s[0]]))
        return { ...base, options, answer: g.label, data: { kind, lang: c.lang, word: e.w, parts: e.parts, label: g.label, focus: focusOf(e.parts, g, c.lang), said } }
      }
      // Spot: the right word, and two words from other groups that do not have this pattern anywhere.
      const has = (o: Entry) => focusOf(o.parts, g, c.lang).length > 0 || (!isSplit(g) && o.w.includes(g.label))
      const wrong = pick(all, 2, o => o.g !== g && !has(o))
      return { ...base, options: choices(e.w, wrong.map(o => o.w)), answer: e.w, data: { kind, lang: c.lang, word: e.w, parts: e.parts, label: g.label, sound: ownSound(c, g) } }
    })
  },
  Ask: SoundsAsk,
  hint: it => {
    const fil = it.data.lang === 'fil'
    if (it.data.kind === 'find') return fil ? `Pakinggan muli, saka basahin ang bawat pantig ng bawat salita.` : 'Listen again, then read each word sound by sound.'
    if (it.data.kind === 'gap') return fil ? 'Bigkasin nang dahan-dahan ang salita. Pakinggan ang simula ng pantig.' : 'Say the word slowly and listen for the missing sound.'
    return fil ? `Basahin ang bawat salita. Hanapin ang “${it.data.label}”.` : `Read each word. Look for the letters “${it.data.label.replace('_', ' … ')}”.`
  },
  text: it => {
    const fil = it.data.lang === 'fil'
    if (it.data.kind === 'gap') return `${gapText(it)}   (${it.options.join(' / ')})`
    if (it.data.kind === 'spot') return `${fil ? 'May' : 'Has'} “${it.data.label}”: ${it.options.join(' / ')}`
    return `${fil ? 'Narinig' : 'Heard'}: ${it.options.join(' / ')}`
  },
  sheet: { how: 'For lines that say “Heard”, a grown-up reads the word in the answer key aloud. Write the word, or the missing letters. Sa mga linyang may “Narinig”, babasahin ng nakatatanda ang salita sa susi sa pagwawasto. Isulat ang salita o ang kulang na mga titik.', blank: true },
  // Typing: the heard word, or the missing letters. Not for spotting (that is reading), nor for a silent-e pattern like a_e.
  input: it => (it.data.kind === 'spot' || String(it.answer).includes('_') ? {} : { type: 'word' }),
  option: v => <OptWord v={v} />,
  speakOption: (v, it) => {
    if (it.data.kind === 'gap') return it.data.said?.[v] ? [it.data.said[v], it.data.lang] : null
    return [String(v), it.data.lang]
  },
  Learn: SoundsLearn,
}

/** The word with its pattern blanked out, as text: "__ip", "c_k_". */
function gapText(it: Item) {
  const blank = it.data.focus.length > 1 ? '_' : '_'.repeat(it.data.label.length)
  return gapSegs(it).map(s => (s === null ? blank : s)).join('')
}

/** The word in pieces, with null where the pattern goes. Filipino keeps the rest of the syllable: "__u" in "pru". */
function gapSegs(it: Item): (string | null)[] {
  const { parts, focus, label, lang } = it.data as { parts: string[]; focus: number[]; label: string; lang: Lang }
  const out: (string | null)[] = []
  parts.forEach((p, i) => {
    if (!focus.includes(i)) return out.push(p)
    if (lang === 'fil') {
      const at = p.indexOf(label)
      if (at > 0) out.push(p.slice(0, at))
      out.push(null)
      if (at + label.length < p.length) out.push(p.slice(at + label.length))
    } else out.push(null)
  })
  return out
}

function SoundsAsk({ item }: { item: Item }) {
  const { lessonLang, lang: ui } = useCopy()
  const { kind, lang, word, label } = item.data as { kind: Kind; lang: Lang; word: string; label: string }
  const sound: string[] = item.data.sound ?? []
  const say = (): Say => (kind === 'spot' ? sound.map(s => [s, lang] as [string, Lang]) : [[word, lang]])
  useSay(say, item.key)
  if (kind === 'find') {
    return (
      <>
        <h3>{tr(lessonLang(lang), 'Which word do you hear?', 'Aling salita ang narinig mo?')}</h3>
        {ui === 'en' && <p class="note">{tr(lang, 'Aling salita ang narinig mo?', 'Which word do you hear?')}</p>}
        <HearBtn say={say} lang={lang} />
      </>
    )
  }
  if (kind === 'gap') {
    const segs = gapSegs(item)
    return (
      <>
        <h3>{tr(lessonLang(lang), 'Which letters are missing?', 'Anong mga titik ang kulang?')}</h3>
        <p class="r23-word">
          <span class="visually-hidden">{segs.map(s => s ?? (lang === 'fil' ? 'patlang' : 'blank')).join(', ')}</span>
          {segs.map((s, i) => (s === null ? <span key={i} class="r23-gap" aria-hidden="true">?</span> : <span key={i} aria-hidden="true">{s}</span>))}
        </p>
        <HearBtn say={say} lang={lang} />
      </>
    )
  }
  return (
    <>
      <h3>{tr(lessonLang(lang), 'Which word has these letters?', 'Aling salita ang may ganitong mga titik?')}</h3>
      <p class="r23-label">{label}</p>
      {sound.length > 0 && <HearBtn say={say} lang={lang} label={tr(lessonLang(lang), 'Hear the sound', 'Pakinggan ang tunog')} />}
    </>
  )
}

/** Tap a pattern to hear it, then build three words part by part (the missed word first, when reteaching). */
function SoundsLearn({ content: c, focus, onDone }: { content: SoundsContent; focus?: Item; onDone: () => void }) {
  const { lessonLang } = useCopy()
  const lang = c.lang
  const all = entries(c)
  const [list] = useState(() => {
    const first = focus ? all.find(e => e.w === focus.data.word) : undefined
    // Then words from different patterns, so the learner sees how they differ.
    const groups = shuffle(c.groups.filter(g => g !== first?.g))
    const rest = groups.map(g => any(all.filter(e => e.g === g)))
    return (first ? [first, ...rest] : rest).slice(0, 3)
  })
  const [w, setW] = useState(0)
  const [heard, setHeard] = useState(0)
  const e = list[w]
  const sounds = partSounds(e.parts.join('.'), e.g, lang)
  const f = focusOf(e.parts, e.g, lang)
  const done = heard >= e.parts.length
  const tip = (lang === 'fil' ? e.g.tip.fil : undefined) ?? e.g.tip.en
  return (
    <div class="stage">
      <h3>{tr(lessonLang(lang), 'Tap each part to hear it', 'Pindutin ang bawat pantig')}</h3>
      <div class="r23-chips" role="group" aria-label={tr(lessonLang(lang), 'Patterns in this lesson', 'Mga titik sa araling ito')}>
        {c.groups.map(g => (
          <button key={g.label} class={'r23-chip' + (g === e.g ? ' on' : '')} onClick={() => {
            const s = g.sound ?? []
            if (s.length) speakAll(s.map(t => [t, lang] as [string, Lang]))
            else speak(plain(g.words[0]), lang)
          }}>{g.label}</button>
        ))}
      </div>
      <GuidePhrase en={e.g.tip.en} fil={tip === e.g.tip.fil ? undefined : e.g.tip.fil} />
      <p class="r23-tip">{tip}</p>
      <div class="letters syl r23-build">
        {e.parts.map((p, i) => (
          <button key={e.w + i} class={(heard > i ? 'h' : '') + (f.includes(i) ? ' r23-hot' : '')} onClick={() => {
            if (sounds[i].length) speakAll(sounds[i].map(t => [t, lang] as [string, Lang]))
            if (i === heard) { setHeard(heard + 1); if (heard + 1 === e.parts.length) setTimeout(() => speak(e.w, lang), 900) }
          }}>{p}</button>
        ))}
      </div>
      <p class="say">{done ? `${e.parts.join(' + ')} = ${e.w}` : tr(lessonLang(lang), `Word ${w + 1} of ${list.length}`, `Salita ${w + 1} sa ${list.length}`)}</p>
      {done && <button class="btn alt hear" onClick={() => speak(e.w, lang)}>{tr(lessonLang(lang), `Hear “${e.w}”`, `Pakinggan ang “${e.w}”`)}</button>}
      <button class="btn next" disabled={!done} onClick={() => { if (w + 1 < list.length) { setW(w + 1); setHeard(0) } else onDone() }}>
        {w + 1 < list.length ? tr(lessonLang(lang), 'Next word', 'Susunod na salita') : tr(lessonLang(lang), 'Now you try', 'Ikaw naman')}
      </button>
    </div>
  )
}
