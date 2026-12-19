import { useCopy } from '../../../Language'
// Pre-K2 sound play (phonics step 1): hear a sound, tap the picture whose name starts with it.
// Two kinds of question: "Which picture starts with this sound? mmm" and "Which one starts like moon?" (a word that is not
// among the pictures). Ears only: no letters on screen for the child, only /m/ for the grown-up.
import { useState } from 'preact/hooks'
import { speak, speakAll } from '../../../lib/speak'
import { SOUND } from '../../../lib/voice'
import { fresh, Pic, shuffle, type Engine, type Item } from '../../parts'
import { any, HearBtn, HearMore, OptPic, PicRow, pick, useSay, Heard, type Phrases, type PicWord, type Say } from './common'

/** English words, each with the letter of its first sound (`s`), which must be in the SOUND table. */
export interface FirstSoundContent { words: (PicWord & { s: string })[] }

const ASK = 'Which picture starts with this sound?'
const LEARN = 'Listen to the first sound of each word.'
const likeOf = (w: string) => `Which one starts like ${w}?`
const said = (s: string) => SOUND[s]?.[1] ?? s
const shown = (s: string) => SOUND[s]?.[0] ?? `/${s}/`

export function firstSoundPhrases(c: FirstSoundContent): Phrases {
  return { en: [ASK, LEARN, ...new Set(c.words.map(p => said(p.s))), ...c.words.map(p => likeOf(p.w)), ...c.words.map(p => p.w)], fil: [] }
}

export const firstSoundEngine: Engine = {
  items(skill, c: FirstSoundContent, n) {
    return fresh(n, () => {
      const p = any(c.words)
      // Two wrong pictures, each starting with a different sound from the answer and from each other.
      const a = any(c.words.filter(o => o.s !== p.s))
      const b = any(c.words.filter(o => o.s !== p.s && o.s !== a.s))
      const opts = shuffle([p, a, b])
      // "Starts like moon": another word with the same first sound, when the pack has one.
      const like = Math.random() < 0.5 ? c.words.filter(o => o.s === p.s && o.w !== p.w) : []
      return {
        skill: skill.id, key: p.w, options: opts.map(o => o.w), answer: p.w,
        data: { lang: 'en', w: p.w, s: p.s, like: like.length ? any(like).w : null, pics: Object.fromEntries(opts.map(o => [o.w, o.pic])) },
      }
    })
  },
  Ask: FirstSoundAsk,
  hint: it => `Say each picture slowly. Which one starts with ${shown(it.data.s)}${it.data.like ? `, like "${it.data.like}"` : ''}?`,
  text: it => `${it.data.like ? `Starts like ${it.data.like}` : shown(it.data.s)}:  ${it.options.join('  ·  ')}`,
  sheet: { how: 'A grown-up says the sound beside each row. The child circles the picture that starts with that sound. Sasabihin ng nakatatanda ang tunog; bibilugan ng bata ang larawang nagsisimula sa tunog na iyon.', blank: false },
  option: (v, it) => <OptPic name={it.data.pics[v]} alt={String(v)} />,
  speakOption: v => [String(v), 'en'],
  print: it => <PicRow lead={shown(it.data.s)} pics={it.options.map(o => [it.data.pics[o], String(o)] as [string, string])} />,
  Learn: FirstSoundLearn,
}

function FirstSoundAsk({ item }: { item: Item }) {
  const { lang, tr: copy } = useCopy()
  const like: string | null = item.data.like
  const say = (): Say => (like ? [[likeOf(like), 'en']] : [[ASK, 'en'], [said(item.data.s), 'en']])
  useSay(say, item.key)
  return (
    <>
      <h3>{like ? copy(`Which one starts like “${like}”?`, `Alin ang katunog ng “${like}” sa simula?`) : copy(`Which picture starts with ${shown(item.data.s)}?`, `Alin ang nagsisimula sa tunog na ${shown(item.data.s)}?`)}</h3>
      {lang === 'en' && <p class="note">{like ? `Alin ang kapareho ng simula ng “${like}”? (${shown(item.data.s)})` : 'Alin ang nagsisimula sa tunog na ito?'}</p>}
      <div class="er-tools">
        <HearBtn say={say} lang="en" />
        <HearMore say={() => item.options.map(o => [String(o), 'en'] as [string, 'en'])} label="Say the pictures" />
      </div>
    </>
  )
}

/** Three sounds, one at a time, each with its pictures: tap a picture to hear its first sound, then the word. */
function FirstSoundLearn({ content: c, focus, onDone }: { content: FirstSoundContent; focus?: Item; onDone: () => void }) {
  const { tr: copy } = useCopy()
  const [sounds] = useState(() => {
    const all = shuffle([...new Set(c.words.map(p => p.s))])
    const first: string | undefined = focus?.data.s
    // Up to four pictures for each sound, a different mix each time.
    return (first ? [first, ...all.filter(s => s !== first)] : all).slice(0, 3).map(s => ({ s, cards: shuffle(c.words.filter(p => p.s === s)).slice(0, 4) }))
  })
  const [at, setAt] = useState(0)
  const [heard, setHeard] = useState<string[]>([])
  useSay(() => [[LEARN, 'en']], 0)
  const { s, cards } = sounds[at]
  const done = cards.every(p => heard.includes(p.w))
  return (
    <div class="stage">
      <h3>{copy(LEARN, 'Pakinggan ang unang tunog ng bawat salita.')}</h3>
      <p class="note">Pakinggan ang unang tunog. ({at + 1} {copy('of', 'sa')} {sounds.length})</p>
      <button class="er-sound" onClick={() => speak(said(s))} aria-label={`Hear the sound ${shown(s)}`}>{shown(s)}</button>
      <div class="er-grid">
        {cards.map(p => (
          <button key={p.w} class={'er-card' + (heard.includes(p.w) ? ' h' : '')} onClick={() => { speakAll([[said(s), 'en'], [p.w, 'en']]); if (!heard.includes(p.w)) setHeard([...heard, p.w]) }}>
            <Pic name={p.pic} alt={p.w} size={96} class="er-opt" />
            <span>{p.w}</span>
            <Heard on={heard.includes(p.w)} />
          </button>
        ))}
      </div>
      <button class="btn next" disabled={!done} onClick={() => (at + 1 < sounds.length ? setAt(at + 1) : onDone())}>
        {at + 1 < sounds.length ? copy('Next sound', 'Susunod na tunog') : copy('Now you try', 'Ikaw naman')}
      </button>
    </div>
  )
}
