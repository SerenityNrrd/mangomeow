import { useCopy } from '../../../Language'
// Pre-K2 sound play (phonics step 1): hear a word, find the picture that rhymes with it.
import { useState } from 'preact/hooks'
import { speak } from '../../../lib/speak'
import { fresh, Pic, shuffle, type Engine, type Item } from '../../parts'
import { any, HearBtn, HearMore, OptPic, PicRow, pick, useSay, Heard, type Phrases, type PicWord, type Say } from './common'

/** Pictures by word, and the groups of words that rhyme (cat, hat). Every word in a group needs a picture. */
export interface RhymeContent { words: PicWord[]; pairs: string[][] }

const LEARN = 'Rhyming words sound the same at the end. Tap each pair and listen.'
const askOf = (w: string) => `Which one rhymes with ${w}?`

export function rhymePhrases(c: RhymeContent): Phrases {
  return { en: [LEARN, ...c.words.map(p => askOf(p.w)), ...c.words.map(p => p.w)], fil: [] }
}

const picOf = (c: RhymeContent, w: string) => c.words.find(p => p.w === w)!.pic

export const rhymeEngine: Engine = {
  items(skill, c: RhymeContent, n) {
    return fresh(n, () => {
      // Any word of a group can be the one said; another word of the same group is the answer.
      const pair = any(c.pairs)
      const w = any(pair)
      const answer = any(pair.filter(o => o !== w))
      const wrong = pick(c.words.map(p => p.w), 2, o => !pair.includes(o))
      const opts = shuffle([answer, ...wrong])
      return {
        skill: skill.id, key: w, options: opts, answer,
        data: { lang: 'en', w, pic: picOf(c, w), pics: Object.fromEntries(opts.map(o => [o, picOf(c, o)])) },
      }
    })
  },
  Ask: RhymeAsk,
  hint: it => `Say "${it.data.w}", then say each picture. Which one ends the same way?`,
  text: it => `Rhymes with ${it.data.w}:  ${it.options.join('  ·  ')}`,
  sheet: { how: 'A grown-up names the first picture. The child circles the picture that rhymes with it. Sasabihin ng nakatatanda ang unang larawan; bibilugan ng bata ang katugma nito.', blank: false },
  option: (v, it) => <OptPic name={it.data.pics[v]} alt={String(v)} />,
  speakOption: v => [String(v), 'en'],
  print: it => (
    <span class="er-print">
      <Pic name={it.data.pic} alt={it.data.w} size={56} /><b aria-hidden="true">→</b>
      <PicRow pics={it.options.map(o => [it.data.pics[o], String(o)] as [string, string])} />
    </span>
  ),
  Learn: RhymeLearn,
}

function RhymeAsk({ item }: { item: Item }) {
  const { tr: copy, lang } = useCopy()
  const say = (): Say => [[askOf(item.data.w), 'en']]
  useSay(say, item.key)
  return (
    <>
      <Pic name={item.data.pic} alt={item.data.w} size={120} class="er-target" />
      <h3>{copy(askOf(item.data.w), `Alin ang katugma ng ${item.data.w}?`)}</h3>
      {lang === 'en' && <p class="note">Alin ang katugma nito?</p>}
      <div class="er-tools">
        <HearBtn say={say} lang="en" />
        <HearMore say={() => item.options.map(o => [String(o), 'en'] as [string, 'en'])} label="Say the pictures" />
      </div>
    </>
  )
}

/** Three rhyming pairs (the missed one first). Tap a pair to hear both words. */
function RhymeLearn({ content: c, focus, onDone }: { content: RhymeContent; focus?: Item; onDone: () => void }) {
  const { tr: copy } = useCopy()
  const [pairs] = useState(() => {
    const first = c.pairs.find(p => p.includes(focus?.data.w))
    const groups = first ? [first, ...pick(c.pairs, 2, p => p !== first)] : shuffle(c.pairs).slice(0, 3)
    return groups.map(g => shuffle(g).slice(0, 2))
  })
  const [heard, setHeard] = useState<number[]>([])
  useSay(() => [[LEARN, 'en']], 0)
  return (
    <div class="stage">
      <h3>{copy('Rhyming words sound the same at the end.', 'Magkapareho ang tunog ng mga salitang magkatugma sa dulo.')}</h3>
      <p class="note">{copy('Tap each pair and listen. Magkatugma: pareho ang tunog sa dulo.', 'Pindutin ang bawat pares at makinig. Magkatugma ang mga salitang magkapareho ang tunog sa dulo.')}</p>
      <div class="er-pairs">
        {pairs.map(([a, b], i) => (
          <button key={a} class={'er-card er-pair' + (heard.includes(i) ? ' h' : '')} onClick={() => { speak([a, b]); if (!heard.includes(i)) setHeard([...heard, i]) }}>
            <Pic name={picOf(c, a)} alt={a} size={80} class="er-opt" />
            <Pic name={picOf(c, b)} alt={b} size={80} class="er-opt" />
            <span>{a} · {b}</span>
            <Heard on={heard.includes(i)} />
          </button>
        ))}
      </div>
      <button class="btn next" disabled={heard.length < pairs.length} onClick={onDone}>{copy('Now you try', 'Ikaw naman')}</button>
    </div>
  )
}
