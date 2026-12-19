import { useCopy } from '../Language'
// Phonics: hear each sound, blend, then pick the word that matches the sounds.
import { useEffect, useState } from 'preact/hooks'
import { speak } from '../lib/speak'
import { SOUND } from '../lib/voice'
import type { Skill } from '../lib/skills'
import { shuffle, type Engine, type Item } from './parts'

export const sounds = (w: string) => [...w].map(ch => SOUND[ch]?.[0] ?? ch).join(' ')

/** Two wrong choices, preferring words that differ by one letter so kids must listen to every sound. */
function choicesFor(word: string, pool: string[]): string[] {
  const near = pool.filter(w => w !== word && [...w].filter((c, i) => c === word[i]).length === 2)
  const far = pool.filter(w => w !== word && !near.includes(w))
  return shuffle([word, ...shuffle(near).concat(shuffle(far)).slice(0, 2)])
}

export interface PhonicsContent { words: string[] }

const item = (skill: Skill, word: string, pool: string[]): Item => ({ skill: skill.id, key: word, options: choicesFor(word, pool), answer: word, data: { word } })

export const phonicsEngine: Engine = {
  items(skill, content: PhonicsContent, n) {
    const pool = content.words
    const out: string[] = []
    while (out.length < n) out.push(...shuffle(pool))
    return out.slice(0, n).map(w => item(skill, w, pool))
  },
  Ask: PhonicsAsk,
  hint: () => 'Listen to every sound, first to last.',
  text: item => sounds(item.data.word),
  sheet: { how: 'Say each sound, then write the word. Sabihin ang bawat tunog, saka isulat ang salita.', blank: true },
  // The word is said aloud in the question, so saying it back proves nothing; spelling it does.
  input: () => ({ type: 'word' }),
  Learn: PhonicsLearn,
}

function PhonicsAsk({ item }: { item: Item }) {
  const { tr } = useCopy()
  const word: string = item.data.word
  useEffect(() => { const t = setTimeout(() => speak(word), 300); return () => clearTimeout(t) }, [item.key])
  return (
    <>
      <h3>{tr('Which word is this?', 'Anong salita ito?')}</h3>
      <button class="btn alt hear" onClick={() => speak(word)}>{tr('Hear it again', 'Pakinggan muli')}</button>
      <p class="sounds">{sounds(word)}</p>
    </>
  )
}

function PhonicsLearn({ content, focus, onDone }: { skill: Skill; content: PhonicsContent; focus?: Item; onDone: () => void }) {
  const { tr, lang } = useCopy()
  const [intro] = useState(() => focus?.data.word ?? shuffle(content.words)[0])
  const [heard, setHeard] = useState(0)
  const letters = [...intro]
  return (
    <div class="stage">
      <h3>{tr('Tap each letter to hear its sound', 'Pindutin ang bawat titik para marinig ang tunog nito.')}</h3>
      {lang === 'en' && <p lang="fil">Pindutin ang bawat titik.</p>}
      <div class="letters">
        {letters.map((l, i) => (
          <button key={i} class={heard > i ? 'h' : ''} onClick={() => { speak(SOUND[l]?.[1] ?? l); if (i === heard) { setHeard(heard + 1); if (heard + 1 === letters.length) setTimeout(() => speak(intro), 900) } }}>{l}</button>
        ))}
      </div>
      <p class="say">{heard >= letters.length ? tr(`Now blend: ${sounds(intro)} … ${intro}!`, `Pagsamahin ang mga tunog, ${sounds(intro)} … ${intro}!`) : sounds(intro)}</p>
      <button class="btn next" disabled={heard < letters.length} onClick={onDone}>{tr('Now you try', 'Ikaw naman')}</button>
    </div>
  )
}
