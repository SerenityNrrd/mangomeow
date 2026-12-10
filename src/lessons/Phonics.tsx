// Phonics lesson: hear each sound, blend, then pick the word that matches the sounds.
import { useMemo, useState } from 'preact/hooks'
import { recordAnswer } from '../lib/store'
import { speak } from '../lib/speak'
import type { Skill } from '../lib/skills'
import { Choices, Done, LessonBar, PRACTICE, shuffle } from './parts'

const WORDS: Record<'a' | 'i', string[]> = {
  a: ['cat', 'hat', 'map', 'bat', 'can', 'pan', 'sad', 'bag', 'mat', 'ham', 'jam', 'van', 'cap', 'man', 'rat', 'tap'],
  i: ['pin', 'sit', 'big', 'lip', 'fin', 'hit', 'pig', 'dig', 'wig', 'kit', 'tin', 'zip', 'bit', 'fig', 'pit', 'win'],
}
// How each letter is shown (sound slashes) and roughly spoken by the phone's voice.
const SOUND: Record<string, [string, string]> = {
  a: ['/a/', 'aah'], i: ['/i/', 'ih'], b: ['/b/', 'buh'], c: ['/k/', 'kuh'], d: ['/d/', 'duh'], f: ['/f/', 'fff'],
  g: ['/g/', 'guh'], h: ['/h/', 'huh'], j: ['/j/', 'juh'], k: ['/k/', 'kuh'], l: ['/l/', 'lll'], m: ['/m/', 'mmm'],
  n: ['/n/', 'nnn'], p: ['/p/', 'puh'], r: ['/r/', 'rrr'], s: ['/s/', 'sss'], t: ['/t/', 'tuh'], v: ['/v/', 'vvv'],
  w: ['/w/', 'wuh'], z: ['/z/', 'zzz'],
}
const sounds = (w: string) => [...w].map(ch => SOUND[ch]?.[0] ?? ch).join(' ')

/** Two wrong choices, preferring words that differ by one letter so kids must listen to every sound. */
function choicesFor(word: string, pool: string[]): string[] {
  const near = pool.filter(w => w !== word && [...w].filter((c, i) => c === word[i]).length === 2)
  const far = pool.filter(w => w !== word && !near.includes(w))
  return shuffle([word, ...shuffle(near).concat(shuffle(far)).slice(0, 2)])
}

export function Phonics({ skill, onExit }: { skill: Skill; onExit: () => void }) {
  const pool = WORDS[skill.vowel ?? 'a']
  const qs = useMemo(() => shuffle(pool).slice(0, PRACTICE + 1).map(w => ({ word: w, options: choicesFor(w, pool) })), [pool])
  const [step, setStep] = useState(0)
  const [heard, setHeard] = useState(0)
  const [picked, setPicked] = useState<string[]>([])
  const [firstTry, setFirstTry] = useState(0)
  const total = 1 + PRACTICE
  const intro = qs[PRACTICE].word
  const nextStep = () => { setStep(step + 1); setPicked([]); if (step + 1 < total) setTimeout(() => speak(qs[step].word), 300) }

  let body
  if (step === 0) {
    const letters = [...intro]
    body = (
      <div class="stage">
        <h3>Tap each letter to hear its sound</h3>
        <p>Pindutin ang bawat titik.</p>
        <div class="letters">
          {letters.map((l, i) => (
            <button key={i} class={heard > i ? 'h' : ''} onClick={() => { speak(SOUND[l]?.[1] ?? l); if (i === heard) { setHeard(heard + 1); if (heard + 1 === letters.length) setTimeout(() => speak(intro), 900) } }}>{l}</button>
          ))}
        </div>
        <p class="say">{heard >= letters.length ? `Now blend: ${sounds(intro)} … ${intro}!` : sounds(intro)}</p>
        <button class="btn next" disabled={heard < letters.length} onClick={nextStep}>Now you try</button>
      </div>
    )
  } else if (step < total) {
    const q = qs[step - 1]
    const solved = picked.includes(q.word)
    body = (
      <div class="stage">
        <h3>Question {step} of {PRACTICE}: which word is this?</h3>
        <button class="btn alt hear" onClick={() => speak(q.word)}>Hear it again</button>
        <p class="sounds">{sounds(q.word)}</p>
        <Choices options={q.options} answer={q.word} picked={picked} onPick={v => {
          if (picked.length === 0) { recordAnswer(skill.id, v === q.word); if (v === q.word) setFirstTry(firstTry + 1) }
          setPicked([...picked, v]); speak(v)
        }} />
        <p class="say">{solved ? `Tama! ${sounds(q.word)} makes ${q.word}.` : picked.length ? 'Listen to every sound, first to last.' : ''}</p>
        {solved && <button class="btn next" onClick={nextStep}>{step === total - 1 ? 'Finish' : 'Next'}</button>}
      </div>
    )
  } else {
    body = <Done skill={skill} firstTry={firstTry} onExit={onExit} />
  }
  return (
    <>
      <LessonBar step={step} of={total} onExit={onExit} />
      <div class="les">{body}</div>
    </>
  )
}
