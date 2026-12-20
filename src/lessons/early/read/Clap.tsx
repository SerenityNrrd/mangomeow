import { useCopy } from '../../../Language'
// Pre-K2 sound play in Filipino (phonics step 1): clap the syllables (pantig) of a word.
// Two kinds of question: "kalabaw: ilang palakpak?" (tap the number) and "Alin ang may tatlong palakpak?" (tap the picture).
// The syllables are written in the pack with dots (ka·la·baw), so each word claps the way a teacher would say it.
import { useState } from 'preact/hooks'
import { speak, speakAll } from '../../../lib/speak'
import { fresh, Pic, shuffle, type Engine, type Item } from '../../parts'
import { any, HearBtn, HearMore, OptPic, PicRow, pick, useSay, type Phrases, type PicWord, type Say } from './common'

/** `w` is the word split into syllables with "·" ("ka·la·baw"). */
export interface ClapContent { words: PicWord[] }

const ASK = 'Ilang palakpak?'
const LEARN = 'Pumalakpak sa bawat pantig.'
const COUNT = ['isa', 'dalawa', 'tatlo', 'apat', 'lima']
const MOST = 4
/** "Alin ang may tatlong palakpak?" for 1 to 4 claps. */
const FIND = ['Alin ang may isang palakpak?', 'Alin ang may dalawang palakpak?', 'Alin ang may tatlong palakpak?', 'Alin ang may apat na palakpak?']
const sylls = (w: string) => w.split('·')
const word = (w: string) => w.replace(/·/g, '')

export function clapPhrases(c: ClapContent): Phrases {
  const fil = new Set([ASK, LEARN, ...COUNT.slice(0, MOST)])
  for (const p of c.words) { fil.add(word(p.w)); fil.add(FIND[sylls(p.w).length - 1]); for (const s of sylls(p.w)) fil.add(s) }
  return { en: [], fil: [...fil] }
}

/** Three neighbouring counts around the answer, from 1 to 4. */
function counts(n: number): number[] {
  const starts = [n - 2, n - 1, n].filter(s => s >= 1 && s + 2 <= MOST)
  const s = starts[Math.floor(Math.random() * starts.length)]
  return [s, s + 1, s + 2]
}

/** Dots for the claps, so a child who cannot read numbers can count them. */
const Dots = ({ n }: { n: number }) => (
  <span class="er-claps"><span class="er-dots" aria-hidden="true">{Array.from({ length: n }, (_, i) => <i key={i} />)}</span><b>{n}</b></span>
)

const claps = (p: PicWord) => sylls(p.w).length

export const clapEngine: Engine = {
  items(skill, c: ClapContent, n) {
    // Choose how many claps first, so the answer is not nearly always 2 (most short words have two syllables).
    // Four claps comes up half as often: few words a 4-year-old knows are that long.
    const ns = [...new Set(c.words.map(claps))].flatMap(k => (k >= MOST ? [k] : [k, k]))
    return fresh(n, () => {
      const k = any(ns)
      const p = any(c.words.filter(o => claps(o) === k))
      const parts = sylls(p.w)
      const base = { lang: 'fil', w: word(p.w), parts, pic: p.pic }
      // Half the time: three pictures, find the one with k claps.
      const others = pick(c.words, 2, o => claps(o) !== k)
      if (Math.random() < 0.5 && others.length === 2) {
        const opts = shuffle([p, ...others])
        return { skill: skill.id, key: p.w, options: opts.map(o => word(o.w)), answer: word(p.w), data: { ...base, find: k, pics: Object.fromEntries(opts.map(o => [word(o.w), o.pic])), split: Object.fromEntries(opts.map(o => [word(o.w), sylls(o.w)])) } }
      }
      return { skill: skill.id, key: p.w, options: counts(k), answer: k, data: base }
    })
  },
  Ask: ClapAsk,
  hint: it => (it.data.find
    ? `Pumalakpak sa bawat larawan: ${it.options.map(o => it.data.split[o].join('·')).join(', ')}.`
    : `Sabay tayong pumalakpak: ${it.data.parts.join(' · ')}`),
  text: it => (it.data.find ? `${it.data.find} palakpak:  ${it.options.join('  ·  ')}` : it.data.parts.join('·')),
  sheet: { how: 'Say the word for each picture and clap its syllables. Circle the number of claps, or the picture with that many claps. Sabihin ang salita at pumalakpak sa bawat pantig; bilugan ang bilang ng palakpak, o ang larawang may ganoong bilang.', blank: false },
  option: (v, it) => (it.data.find ? <OptPic name={it.data.pics[v]} alt={String(v)} /> : <Dots n={Number(v)} />),
  speakOption: (v, it) => (it.data.find ? [String(v), 'fil'] : [COUNT[Number(v) - 1], 'fil']),
  print: it => (it.data.find
    ? <PicRow lead={'● '.repeat(it.data.find).trim()} pics={it.options.map(o => [it.data.pics[o], String(o)] as [string, string])} />
    : (
      <span class="er-print">
        <Pic name={it.data.pic} alt={it.data.w} size={56} /><span>{it.data.w}</span>
        <span class="er-letters">{it.options.map(o => <b key={o}>{o}</b>)}</span>
      </span>
    )),
  Learn: ClapLearn,
}

function ClapAsk({ item, mode }: { item: Item; mode: string }) {
  const { tr: copy } = useCopy()
  const find: number | undefined = item.data.find
  const say = (): Say => (find ? [[FIND[find - 1], 'fil']] : [[item.data.w, 'fil'], [ASK, 'fil']])
  useSay(say, item.key)
  if (find) {
    return (
      <>
        <span class="er-claps er-big"><span class="er-dots" aria-hidden="true">{Array.from({ length: find }, (_, i) => <i key={i} />)}</span></span>
        <h3>{FIND[find - 1]}</h3>
        <p class="note">{copy(`Which picture has ${find} claps? Say each one and clap.`, 'Sabihin ang pangalan ng bawat larawan at pumalakpak.')}</p>
        <div class="er-tools">
          <HearBtn say={say} lang="fil" />
          <HearMore say={() => item.options.map(o => [String(o), 'fil'] as [string, 'fil'])} label="Sabihin ang mga larawan" />
        </div>
      </>
    )
  }
  return (
    <>
      <Pic name={item.data.pic} alt={item.data.w} size={120} class="er-target" />
      <h3>Ilang palakpak ang "{item.data.w}"?</h3>
      <p class="note">{copy('Say it and clap each syllable. How many claps?', 'Bigkasin ang salita at pumalakpak sa bawat pantig.')}</p>
      <div class="er-tools">
        <HearBtn say={say} lang="fil" />
        {/* Practice only: hearing the syllables one by one gives the answer away. */}
        {mode === 'practice' && <HearMore say={() => item.data.parts.map((s: string) => [s, 'fil'] as [string, 'fil'])} label="Pumalakpak tayo" />}
      </div>
    </>
  )
}

/** Three words (the missed one first). Tap each syllable to clap it; a dot lights for each, then the count is said. */
function ClapLearn({ content: c, focus, onDone }: { content: ClapContent; focus?: Item; onDone: () => void }) {
  const { tr: copy } = useCopy()
  const [words] = useState(() => {
    const first = c.words.find(p => word(p.w) === focus?.data.w)
    // A spread of lengths: one of each where the pack has them.
    const rest = shuffle(c.words.filter(p => p !== first))
    const spread = [...new Set(rest.map(p => sylls(p.w).length))].map(n => rest.find(p => sylls(p.w).length === n)!)
    return (first ? [first, ...spread.filter(p => sylls(p.w).length !== sylls(first.w).length)] : spread).slice(0, 3)
  })
  const [at, setAt] = useState(0)
  const [claps, setClaps] = useState(0)
  useSay(() => [[LEARN, 'fil']], 0)
  const p = words[at]
  const parts = sylls(p.w)
  const done = claps >= parts.length
  return (
    <div class="stage">
      <h3>{LEARN}</h3>
      <p class="note">{copy('Clap for each syllable. Tap each part of the word.', 'Pindutin ang bawat pantig at pumalakpak.')} ({at + 1} {copy('of', 'sa')} {words.length})</p>
      <button class="er-card er-wordpic" onClick={() => speak(word(p.w), 'fil')}><Pic name={p.pic} alt={word(p.w)} size={110} /><span>{word(p.w)}</span></button>
      <div class="letters syl">
        {parts.map((s, i) => (
          <button key={p.w + i} class={claps > i ? 'h' : ''} onClick={() => {
            speak(s, 'fil')
            if (i === claps) { setClaps(claps + 1); if (claps + 1 === parts.length) setTimeout(() => speakAll([[word(p.w), 'fil'], [COUNT[parts.length - 1], 'fil']]), 900) }
          }}>{s}</button>
        ))}
      </div>
      <p class="say">{done ? <Dots n={parts.length} /> : ' '}</p>
      <button class="btn next" disabled={!done} onClick={() => { if (at + 1 < words.length) { setAt(at + 1); setClaps(0) } else onDone() }}>
        {at + 1 < words.length ? 'Susunod na salita' : 'Ikaw naman'}
      </button>
    </div>
  )
}
