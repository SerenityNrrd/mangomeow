import { useCopy } from '../../../Language'
// Pre-K1 naming: hear a word, tap its picture. Animals, family, body, food and things at home, in Filipino or English.
import { useState } from 'preact/hooks'
import { speak } from '../../../lib/speak'
import type { Lang } from '../../../lib/voice'
import { fresh, Pic, shuffle, type Engine, type Item } from '../../parts'
import { any, HearBtn, OptPic, PicRow, pick, useSay, Heard, type Phrases, type PicWord, type Say } from './common'

/**
 * `ask` is the spoken question with {w} for the word ("Nasaan ang {w}?"). A word can have its own (`asks`: "Nasaan si Lola?").
 * `alts` gives some words a second kind of question, asked about half the time ("Which animal says moo?", "Which one do we sit on?");
 * `not` lists words that would also be a right answer to it, so they are never offered as wrong choices.
 */
export interface PictureContent { lang: Lang; ask: string; asks?: Record<string, string>; alts?: Record<string, { ask: string; not?: string[] }>; words: PicWord[] }

const TXT = {
  en: { h: 'Find the picture you hear.', sub: 'Hanapin ang larawang narinig mo.', learn: 'Tap each picture to hear its name.', learnSub: 'Pindutin ang bawat larawan.', go: 'Now you try' },
  fil: { h: 'Hanapin ang larawang narinig mo.', sub: 'Find the picture you hear.', learn: 'Pindutin ang bawat larawan para marinig ang pangalan nito.', learnSub: 'Tap each picture to hear its name.', go: 'Ikaw naman' },
}

const askOf = (c: PictureContent, w: string) => c.asks?.[w] ?? c.ask.replace('{w}', w)

/** Everything this lesson says: the questions, each word, and the Learn instruction. */
export function picturePhrases(c: PictureContent): Phrases {
  const out: Phrases = { en: [], fil: [] }
  out[c.lang].push(TXT[c.lang].learn, ...c.words.map(p => askOf(c, p.w)), ...Object.values(c.alts ?? {}).map(a => a.ask), ...c.words.map(p => p.w))
  return out
}

export const pictureEngine: Engine = {
  items(skill, c: PictureContent, n) {
    return fresh(n, () => {
      const p = any(c.words)
      // About half the words that have a second question get it, so a round mixes "where is" with "which one does".
      const alt = c.alts?.[p.w] && Math.random() < 0.5 ? c.alts[p.w] : null
      const ok = (o: PicWord) => o.w !== p.w && !alt?.not?.includes(o.w)
      // Wrong choices from the same group when there are enough (family with family), so the child listens.
      const same = c.words.filter(o => ok(o) && p.g && o.g === p.g)
      const wrong = same.length >= 2 ? pick(same, 2, () => true) : pick(c.words, 2, ok)
      const opts = shuffle([p, ...wrong])
      return {
        skill: skill.id, key: p.w, options: opts.map(o => o.w), answer: p.w,
        data: { lang: c.lang, w: p.w, ask: alt?.ask ?? askOf(c, p.w),
          // Keep the assessed word in English, including in the recorded guide.
          guide: !alt && !c.asks?.[p.w] && c.ask === 'Where is the {w}?' ? {source: c.ask, term: p.w} : undefined,
          pics: Object.fromEntries(opts.map(o => [o.w, o.pic])) },
      }
    })
  },
  Ask: PictureAsk,
  hint: it => (it.data.lang === 'fil' ? `Pakinggan muli: "${it.data.w}". Tingnan ang bawat larawan.` : `Listen again: "${it.data.w}". Look at each picture.`),
  text: it => it.options.join('  ·  '),
  sheet: { how: 'A grown-up says one word from the answer key. The child circles its picture. Sasabihin ng nakatatanda ang isang salita mula sa susi sa pagwawasto; bibilugan ng bata ang larawan nito.', blank: false },
  option: (v, it) => <OptPic name={it.data.pics[v]} alt={String(v)} />,
  speakOption: (v, it) => [String(v), it.data.lang],
  print: it => <PicRow pics={it.options.map(o => [it.data.pics[o], String(o)] as [string, string])} />,
  Learn: PictureLearn,
}

function PictureAsk({ item }: { item: Item }) {
  const { lang: ui, lessonLang } = useCopy()
  const lang: Lang = item.data.lang
  const say = (): Say => [[item.data.ask, lang]]
  useSay(say, item.key)
  return (
    <>
      <h3>{TXT[lessonLang(lang)].h}</h3>
      {ui === 'en' && <p class="note">{TXT[lang].sub}</p>}
      <HearBtn say={say} lang={lang} />
    </>
  )
}

/** Four pictures (the missed one first, when reteaching). Tap each to hear its name. */
function PictureLearn({ content: c, focus, onDone }: { content: PictureContent; focus?: Item; onDone: () => void }) {
  const { lang: ui, lessonLang } = useCopy()
  const t = TXT[lessonLang(c.lang)]
  const [cards] = useState(() => {
    const first = c.words.find(p => p.w === focus?.data.w)
    return first ? [first, ...pick(c.words, 3, p => p !== first)] : shuffle(c.words).slice(0, 4)
  })
  const [heard, setHeard] = useState<string[]>([])
  useSay(() => [[TXT[c.lang].learn, c.lang]], 0)
  return (
    <div class="stage">
      <h3>{t.learn}</h3>
      {ui === 'en' && <p class="note">{t.learnSub}</p>}
      <div class="er-grid">
        {cards.map(p => (
          <button key={p.w} class={'er-card' + (heard.includes(p.w) ? ' h' : '')} onClick={() => { speak(p.w, c.lang); if (!heard.includes(p.w)) setHeard([...heard, p.w]) }}>
            <Pic name={p.pic} alt={p.w} size={96} class="er-opt" />
            <span>{p.w}</span>
            <Heard on={heard.includes(p.w)} />
          </button>
        ))}
      </div>
      <button class="btn next" disabled={heard.length < cards.length} onClick={onDone}>{t.go}</button>
    </div>
  )
}
