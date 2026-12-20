import { useCopy } from '../Language'
// Hear a word, find it written: English sight words, and Filipino words read by syllable (pantig),
// the Marungko-style start of the Filipino reading ladder (docs/CURRICULUM.md, phonics steps 2 and 3).
import { useEffect, useState } from 'preact/hooks'
import { speak } from '../lib/speak'
import { pantig } from '../lib/voice'
import { shuffle, type Engine, type Item } from './parts'

export interface ListenContent { words: string[]; lang: 'en' | 'fil' }

/** Two wrong choices that look alike: same first letter or same length first. */
function choicesFor(word: string, pool: string[]): string[] {
  const near = pool.filter(w => w !== word && (w[0] === word[0] || w.length === word.length))
  const far = pool.filter(w => w !== word && !near.includes(w))
  return shuffle([word, ...shuffle(near).concat(shuffle(far)).slice(0, 2)])
}

const parts = (word: string, lang: 'en' | 'fil') => (lang === 'fil' ? pantig(word) : [word])

export const listenEngine: Engine = {
  items(skill, content: ListenContent, n) {
    const out: string[] = []
    while (out.length < n) out.push(...shuffle(content.words))
    return out.slice(0, n).map(w => ({ skill: skill.id, key: w, options: choicesFor(w, content.words), answer: w, data: { word: w, lang: content.lang } }))
  },
  Ask: ListenAsk,
  hint: item => item.data.lang === 'fil' ? `Pakinggan muli: ${pantig(item.data.word).join(' · ')}` : 'Listen again. Look at the first letter.',
  text: item => item.options.join('   ·   '),
  sheet: { how: 'A grown-up reads one word from the answer key. Circle it. Babasahin ng nakatatanda ang isang salita; bilugan ito.', blank: false },
  print: it => <span class="ws-listen">{it.options.map(o => <span key={o}>{o}</span>)}</span>,
  Learn: ListenLearn,
}

function ListenAsk({ item }: { item: Item }) {
  const { lang: ui } = useCopy()
  const { word, lang } = item.data
  useEffect(() => { const t = setTimeout(() => speak(word, lang), 300); return () => clearTimeout(t) }, [item.key])
  return (
    <>
      <h3>{ui === 'fil' || lang === 'fil' ? 'Hanapin ang salitang narinig mo.' : 'Find the word you hear.'}</h3>
      {ui === 'en' && <p>{lang === 'fil' ? 'Find the word you hear.' : 'Hanapin ang salitang narinig mo.'}</p>}
      <button class="btn alt hear" onClick={() => speak(word, lang)}>{ui === 'fil' || lang === 'fil' ? 'Pakinggan muli' : 'Hear it again'}</button>
    </>
  )
}

/** Three words, one at a time: tap each part (syllable, or the whole sight word) to hear it, then hear it blended. */
function ListenLearn({ content, focus, onDone }: { content: ListenContent; focus?: Item; onDone: () => void }) {
  const { tr } = useCopy()
  const { lang } = content
  const [words] = useState(() => {
    const rest = shuffle(content.words.filter(w => w !== focus?.data.word)).slice(0, focus ? 2 : 3)
    return focus ? [focus.data.word as string, ...rest] : rest
  })
  const [w, setW] = useState(0)
  const [heard, setHeard] = useState(0)
  const word = words[w]
  const ps = parts(word, lang)
  const done = heard >= ps.length
  const fil = lang === 'fil'
  return (
    <div class="stage">
      <h3>{fil ? 'Pindutin ang bawat pantig.' : tr('Tap the word to hear it.', 'Pindutin ang salita para marinig ito.')}</h3>
      <p>{fil ? tr('Tap each syllable, then read the whole word.', 'Pagkatapos, basahin ang buong salita.') : tr('Pindutin ang salita. You will see it in many stories.', 'Makikita mo ito sa maraming kuwento.')} ({w + 1} {tr('of', 'sa')} {words.length})</p>
      <div class="letters syl">
        {ps.map((p, i) => (
          <button key={word + i} class={heard > i ? 'h' : ''} onClick={() => {
            speak(p, lang)
            if (i === heard) { setHeard(heard + 1); if (heard + 1 === ps.length && ps.length > 1) setTimeout(() => speak(word, lang), 900) }
          }}>{p}</button>
        ))}
      </div>
      <p class="say">{done ? (fil ? `${ps.join(' + ')} = ${word}!` : `${word}! Magaling.`) : fil ? ps.join(' · ') : ''}</p>
      <button class="btn next" disabled={!done} onClick={() => { if (w + 1 < words.length) { setW(w + 1); setHeard(0) } else onDone() }}>
        {w + 1 < words.length ? tr('Next word', 'Susunod na salita') : tr('Now you try', 'Ikaw naman')}
      </button>
    </div>
  )
}
