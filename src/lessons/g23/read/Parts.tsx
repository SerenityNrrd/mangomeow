import { useCopy } from '../../../Language'
// Word parts: a root word and what is added to it. English prefixes and suffixes (un- re-, -s -ed -ing),
// Filipino panlapi (mag-, -um-, -in-), pag-uulit (araw-araw, tatakbo), and the letters of borrowed words (c f j q v x z).
// Questions, picked at random from what each word allows:
//   root    "What is the root word of replanted?"          plant / replant / planted
//   build   "Add -um- inside kain."                         kumain / kinain / umkain
//   spot    "Which word has the prefix re-?"
//   mean    "What does unlock mean?"
//   letter  hear a borrowed word, see it with one letter missing (_ipper), pick the letter
import { useState } from 'preact/hooks'
import { speak } from '../../../lib/speak'
import type { Lang } from '../../../lib/voice'
import { fresh, shuffle, type Engine, type Item } from '../../parts'
import { any, choices, HearBtn, OptWord, pick, tr, uniq, useSay, weighted, type Phrases, type Say } from './common'

export interface Affix {
  /** As written in the lesson: 'un-', '-ed', 'mag-', '-um-', or a name for a kind of repeating ('buo') or a letter ('z'). */
  a: string
  kind: 'prefix' | 'suffix' | 'infix' | 'redup' | 'letter'
  /** How it works, in one line, shown in Learn. */
  how: string
  /** The building question, with {root}: "Add un- to the start of “{root}”." Left out: no building question. */
  build?: string
  /** The finding question: "Which word has the prefix un-?" */
  spot?: string
}

export interface PartWord {
  w: string
  root?: string
  /** The affixes in the word, in order, by their `a`. */
  aff?: string[]
  /** What the word means, for the meaning question. */
  mean?: string
  /** Wrong ways to build it, used only as wrong choices (umkain, arawaraw). Never said aloud. */
  wrong?: string[]
  /** A borrowed letter in the word (z in zipper), for the missing-letter question. */
  letter?: string
}

export interface PartsContent {
  lang: Lang
  affixes: Affix[]
  words: PartWord[]
  /** Wrong choices for each borrowed letter: { z: ['s', 'j'] }. */
  alts?: Record<string, string[]>
}

type Kind = 'root' | 'build' | 'spot' | 'mean' | 'letter'

/** Words the lesson can say: every word and every root. Wrong builds and meanings are only read. */
export function partsPhrases(c: PartsContent): Phrases {
  const all = uniq(c.words.flatMap(p => [p.w, ...(p.root ? [p.root] : [])]))
  return c.lang === 'fil' ? { en: [], fil: all } : { en: all, fil: [] }
}

const affixOf = (c: PartsContent, a: string) => c.affixes.find(x => x.a === a)

/** Which questions a word can make. */
function kinds(c: PartsContent, p: PartWord): [Kind, number][] {
  const out: [Kind, number][] = []
  const aff = p.aff ?? []
  if (p.root && aff.length) out.push(['root', 2])
  if (p.root && aff.length && (aff.length > 1 || affixOf(c, aff[0])?.build)) out.push(['build', 2])
  if (aff.some(a => affixOf(c, a)?.spot)) out.push(['spot', 1.5])
  if (p.mean) out.push(['mean', 1.5])
  if (p.letter) out.push(['letter', 2.5])
  return out
}

export const partsEngine: Engine = {
  items(skill, c: PartsContent, n) {
    const voiced = new Set(partsPhrases(c)[c.lang])
    const usable = c.words.filter(p => kinds(c, p).length)
    return fresh(n, () => {
      // Pick an affix first so every one gets its turn, then a word with it.
      const a = any(uniq(usable.flatMap(p => p.aff ?? [])))
      const p = any(usable.filter(x => (x.aff ?? []).includes(a)))
      const kind = weighted(kinds(c, p))
      const same = c.words.filter(o => o !== p && o.root && o.root === p.root).map(o => o.w)
      const others = c.words.filter(o => o !== p)
      let options: string[]
      let answer = p.w
      let extra: Record<string, unknown> = {}
      if (kind === 'root') {
        answer = p.root!
        const roots = uniq(others.map(o => o.root).filter((r): r is string => !!r && r !== p.root))
        options = choices(answer, [...shuffle(same), ...shuffle(roots)])
      } else if (kind === 'build') {
        const wrong = shuffle(p.wrong ?? [])
        options = choices(answer, [...wrong.slice(0, 1), ...shuffle(same), ...wrong.slice(1), ...shuffle(others.map(o => o.w))])
      } else if (kind === 'spot') {
        const spotAff = any((p.aff ?? []).filter(x => affixOf(c, x)?.spot))
        extra = { spot: spotAff }
        options = choices(answer, pick(others, 2, o => !(o.aff ?? []).includes(spotAff)).map(o => o.w))
      } else if (kind === 'mean') {
        answer = p.mean!
        const near = others.filter(o => o.mean && (o.root === p.root || (o.aff ?? []).some(x => (p.aff ?? []).includes(x))))
        options = choices(answer, [...shuffle(near.map(o => o.mean!)), ...shuffle(others.map(o => o.mean).filter((m): m is string => !!m))])
      } else {
        answer = p.letter!
        options = choices(answer, shuffle(c.alts?.[p.letter!] ?? []))
      }
      // The hint explains the one affix the question is about, when there is one.
      const about = kind === 'spot' ? (extra.spot as string) : (p.aff ?? []).length === 1 ? p.aff![0] : undefined
      const how = about && kind !== 'mean' && kind !== 'letter' ? `${about} ${affixOf(c, about)!.how}` : undefined
      return {
        skill: skill.id, key: `${kind}:${p.w}`, options, answer,
        data: { kind, lang: c.lang, w: p.w, root: p.root, aff: p.aff ?? [], letter: p.letter, prompt: promptOf(c, p, kind, extra.spot as string), voiced: options.filter(o => voiced.has(o)), segs: segments(c, p), how },
      }
    })
  },
  Ask: PartsAsk,
  hint: it => {
    const fil = it.data.lang === 'fil'
    if (it.data.how && it.data.kind !== 'root') return it.data.how
    switch (it.data.kind as Kind) {
      case 'root': return fil ? 'Ang salitang-ugat ay ang salita bago dagdagan ng panlapi o ulitin.' : 'The root word is the word before anything is added to the start or the end.'
      case 'build': return fil ? 'Tingnan kung saan inilalagay ang panlapi: sa unahan, sa loob, o inuulit.' : 'Look where the part goes: a prefix goes at the start, a suffix at the end.'
      case 'spot': return fil ? 'Basahin ang bawat salita. Hanapin ang bahaging idinagdag.' : 'Read each word. Look at its first letters and its last letters.'
      case 'mean': return fil ? 'Isipin ang salitang-ugat, saka ang idinagdag dito.' : 'Think of the root word first, then what the added part means.'
      default: return fil ? 'Pakinggan muli ang salita. Anong tunog ang nasa patlang?' : 'Listen again. Which sound goes in the blank?'
    }
  },
  text: it => `${it.data.prompt}${it.data.kind === 'letter' ? ' ' + (it.data.segs as Seg[]).map(x => (x.added ? '_' : x.t)).join('') : ''}   (${it.options.join(' / ')})`,
  sheet: { how: 'Read each one. Write the answer on the line. Basahin ang bawat isa. Isulat ang sagot sa patlang.', blank: true },
  // Typing is offered when the answer is a word a child can type in the 12-letter box (not a meaning, not a capitalized name).
  input: it => (it.data.kind === 'mean' || it.data.kind === 'spot' || /[A-Z]/.test(String(it.answer)) || String(it.answer).length > 12 ? {} : { type: 'word' }),
  // Meanings are phrases: one per row. Words fit three across.
  option: (v, it) => (it.data.kind === 'mean' ? <span class="r23-opt">{v}</span> : <OptWord v={v} />),
  speakOption: (v, it) => (it.data.voiced.includes(v) ? [String(v), it.data.lang] : null),
  Learn: PartsLearn,
}

function promptOf(c: PartsContent, p: PartWord, kind: Kind, spot?: string): string {
  const fil = c.lang === 'fil'
  switch (kind) {
    case 'root': return fil ? `Ano ang salitang-ugat ng “${p.w}”?` : `What is the root word of “${p.w}”?`
    case 'build': {
      const aff = p.aff ?? []
      const one = aff.length === 1 ? affixOf(c, aff[0])?.build : undefined
      return one ? one.replace('{root}', p.root!) : fil ? `Pagsamahin: ${aff.join(' + ')} at “${p.root}”.` : `Put together: ${partsLine(c, p)}`
    }
    case 'spot': return affixOf(c, spot!)!.spot!
    case 'mean': return fil ? `Ano ang ibig sabihin ng “${p.w}”?` : `What does “${p.w}” mean?`
    default: return fil ? 'Anong titik ang kulang?' : 'Which letter is missing?'
  }
}

/** "re- + plant + -ed": prefixes before the root, suffixes after. */
function partsLine(c: PartsContent, p: PartWord) {
  const aff = p.aff ?? []
  const pre = aff.filter(a => affixOf(c, a)?.kind === 'prefix')
  const post = aff.filter(a => affixOf(c, a)?.kind !== 'prefix')
  return [...pre, p.root, ...post].join(' + ')
}

interface Seg { t: string; added: boolean }

/** The word in pieces, with what was added marked: un|happy, k|um|ain, araw|-araw, |z|ipper. */
export function segments(c: PartsContent, p: PartWord): Seg[] {
  const out: Seg[] = []
  const add = (t: string, added: boolean) => {
    if (!t) return
    const last = out[out.length - 1]
    if (last && last.added === added) last.t += t
    else out.push({ t, added })
  }
  if (p.letter) {
    const i = p.w.toLowerCase().indexOf(p.letter)
    add(p.w.slice(0, i), false); add(p.w.slice(i, i + p.letter.length), true); add(p.w.slice(i + p.letter.length), false)
    return out
  }
  if (!p.root) { add(p.w, false); return out }
  let w = p.w
  let pre = ''
  let suf = ''
  for (const a of p.aff ?? []) {
    const kind = affixOf(c, a)?.kind
    const s = a.replace(/-/g, '')
    if (kind === 'prefix' && w.startsWith(s)) { pre += s; w = w.slice(s.length) }
    if (kind === 'suffix' && w.endsWith(s)) { suf = s + suf; w = w.slice(0, -s.length) }
  }
  add(pre, true)
  // What is left is the root with an infix or a repeat inside: match the root's letters in order, mark the rest.
  let j = 0
  for (const ch of w) {
    if (j < p.root.length && ch === p.root[j]) { add(ch, false); j++ } else add(ch, true)
  }
  add(suf, true)
  return out
}

const Segs = ({ segs, big }: { segs: Seg[]; big?: boolean }) => (
  <span class={'r23-segs' + (big ? ' big' : '')}>{segs.map((s, i) => <span key={i} class={s.added ? 'r23-add' : 'r23-root'}>{s.t}</span>)}</span>
)

function PartsAsk({ item }: { item: Item }) {
  const { lessonLang } = useCopy()
  const { kind, lang, w, prompt } = item.data as { kind: Kind; lang: Lang; w: string; prompt: string }
  const say = (): Say => (kind === 'letter' ? [[w, lang]] : [])
  useSay(say, item.key)
  if (kind === 'letter') {
    const segs = item.data.segs as Seg[]
    return (
      <>
        <h3>{prompt}</h3>
        <p class="r23-word">
          <span class="visually-hidden">{segs.map(s => (s.added ? tr(lessonLang(lang), 'blank', 'patlang') : s.t)).join(', ')}</span>
          {segs.map((s, i) => (s.added ? <span key={i} class="r23-gap" aria-hidden="true">?</span> : <span key={i} aria-hidden="true">{s.t}</span>))}
        </p>
        <HearBtn say={say} lang={lang} />
      </>
    )
  }
  return (
    <>
      <h3>{prompt}</h3>
      {kind === 'build' && item.data.aff.length > 1 && <p class="r23-parts">{partsChips(item)}</p>}
    </>
  )
}

/** The parts to build with, as chips: [re-] [plant] [-ed]. */
function partsChips(item: Item) {
  const aff = item.data.aff as string[]
  const pre = aff.filter(a => /-$/.test(a) && !/^-/.test(a))
  const post = aff.filter(a => !pre.includes(a))
  return [...pre.map(a => <span key={a} class="r23-add">{a}</span>), <span key="r" class="r23-root">{item.data.root}</span>, ...post.map(a => <span key={a} class="r23-add">{a}</span>)]
}

/** What each part does, then three words taken apart (the missed one first, when reteaching). */
function PartsLearn({ content: c, focus, onDone }: { content: PartsContent; focus?: Item; onDone: () => void }) {
  const { lessonLang } = useCopy()
  const lang = c.lang
  const voiced = new Set(partsPhrases(c)[lang])
  const [list] = useState(() => {
    const first = focus ? c.words.find(p => p.w === focus.data.w) : undefined
    // Then one word for each of two other affixes, so the learner sees them side by side.
    const affs = shuffle(uniq(c.words.flatMap(p => p.aff ?? [])).filter(a => !first?.aff?.includes(a)))
    const rest = affs.map(a => any(c.words.filter(p => p !== first && (p.aff ?? []).includes(a))))
    return uniq(first ? [first, ...rest] : rest).slice(0, 3)
  })
  const [step, setStep] = useState(-1)
  const [seen, setSeen] = useState(false)
  if (step < 0) {
    return (
      <div class="stage">
        <h3>{tr(lessonLang(lang), 'Word parts', 'Mga bahagi ng salita')}</h3>
        <ul class="r23-rules">
          {c.affixes.map(a => <li key={a.a}><b class="r23-add">{a.a}</b> {a.how}</li>)}
        </ul>
        <button class="btn next" onClick={() => setStep(0)}>{tr(lessonLang(lang), 'See some words', 'Tingnan ang mga halimbawa')}</button>
      </div>
    )
  }
  const p = list[step]
  const segs = segments(c, p)
  const hear = () => { if (voiced.has(p.w)) speak(p.w, lang); setSeen(true) }
  return (
    <div class="stage">
      <h3>{tr(lessonLang(lang), 'Tap the word to hear it', 'Pindutin ang salita para marinig')}</h3>
      <button class="r23-wordbtn" onClick={hear}><Segs segs={segs} big /></button>
      {p.root && <p>{tr(lessonLang(lang), 'Root word', 'Salitang-ugat')}: <b class="r23-root">{p.root}</b>{(p.aff ?? []).length > 0 && <> · {tr(lessonLang(lang), 'added', 'idinagdag')}: <b class="r23-add">{(p.aff ?? []).join(', ')}</b></>}</p>}
      {p.letter && <p>{tr(lessonLang(lang), 'Borrowed letter', 'Hiram na titik')}: <b class="r23-add">{p.letter}</b></p>}
      {p.mean && <p class="r23-tip">{tr(lessonLang(lang), 'It means', 'Ibig sabihin')}: {p.mean}</p>}
      <p class="say">{tr(lessonLang(lang), `Word ${step + 1} of ${list.length}`, `Salita ${step + 1} sa ${list.length}`)}</p>
      <button class="btn next" disabled={!seen} onClick={() => { if (step + 1 < list.length) { setStep(step + 1); setSeen(false) } else onDone() }}>
        {step + 1 < list.length ? tr(lessonLang(lang), 'Next word', 'Susunod na salita') : tr(lessonLang(lang), 'Now you try', 'Ikaw naman')}
      </button>
    </div>
  )
}
