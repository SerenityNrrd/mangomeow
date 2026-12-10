// Singapore-style math lesson: concrete (tap mangoes), pictorial (bar model), abstract (number sentence).
import { useMemo, useState } from 'preact/hooks'
import { Mango } from '../Art'
import { recordAnswer } from '../lib/store'
import { speak } from '../lib/speak'
import type { Skill } from '../lib/skills'
import { Choices, Done, LessonBar, PRACTICE, rand, shuffle } from './parts'

interface Q { a: number; b: number; answer: number }

function makeQuestions(add: boolean): Q[] {
  return Array.from({ length: PRACTICE }, () => {
    if (add) { const a = rand(1, 8), b = rand(1, 10 - a); return { a, b, answer: a + b } }
    const a = rand(3, 10), b = rand(1, a - 1); return { a, b, answer: a - b }
  })
}

function options(answer: number): number[] {
  const set = new Set([answer])
  for (const d of shuffle([-2, -1, 1, 2])) if (set.size < 3 && answer + d >= 0 && answer + d <= 10) set.add(answer + d)
  return [...set].sort((x, y) => x - y)
}

export interface BarContent { story: { en: string; fil: string; a: number; b: number } }

export function BarLesson({ skill, content, onExit }: { skill: Skill; content: BarContent; onExit: () => void }) {
  const add = skill.lesson === 'bar-add'
  const { a: sa, b: sb, en, fil } = content.story
  const count = add ? sa + sb : sa
  const [step, setStep] = useState(0)
  const [tapped, setTapped] = useState(0)
  const [picked, setPicked] = useState<number[]>([])
  const [firstTry, setFirstTry] = useState(0)
  const qs = useMemo(() => makeQuestions(add), [add])
  const total = 2 + PRACTICE
  const nextStep = () => { setStep(step + 1); setTapped(0); setPicked([]) }

  let body
  if (step === 0) {
    // Concrete: join two groups, or take some away.
    const done = add ? tapped === count : tapped === sb
    body = (
      <div class="stage">
        <h3>{en}</h3>
        <p>{add ? 'Tap each mango to count them all.' : `Tap ${sb} mangoes to take them away.`}</p>
        <div class="mangos">
          {Array.from({ length: count }, (_, i) => {
            const on = add ? i < tapped : i >= count - tapped
            return (
              <button key={i} class={'mg' + (on && add ? ' c' : '') + (i === sa && add ? ' gap' : '')} aria-label={`Mango ${i + 1}`}
                onClick={() => { if (!done) { const n = tapped + 1; setTapped(n); speak(add ? String(n) : String(count - n)) } }}>
                <Mango faded={!add && on} />
              </button>
            )
          })}
        </div>
        <div class="eq">{add ? (tapped || '?') : count - tapped}</div>
        <p class="say">{done ? (add ? `Magaling! ${count} mangoes in all.` : `Magaling! ${sa - sb} mangoes are left.`) : fil}</p>
        <button class="btn next" disabled={!done} onClick={nextStep}>Next</button>
      </div>
    )
  } else if (step === 1) {
    body = (
      <div class="stage">
        <h3>Draw it as a bar model</h3>
        <Bar a={sa} b={sb} add={add} whole={add ? '?' : String(sa)} />
        <p>{add ? 'Two parts join to make the whole. Ang dalawang bahagi ay bumubuo ng kabuuan.' : 'Take a part away from the whole. What is left is the other part.'}</p>
        <div class="eq">{add ? `${sa} + ${sb} = ${sa + sb}` : `${sa} − ${sb} = ${sa - sb}`}</div>
        <button class="btn next" onClick={nextStep}>Now you try</button>
      </div>
    )
  } else if (step < total) {
    const q = qs[step - 2]
    const solved = picked.includes(q.answer)
    body = (
      <div class="stage">
        <h3>Question {step - 1} of {PRACTICE}</h3>
        <Bar a={q.a} b={q.b} add={add} whole={add ? '?' : String(q.a)} />
        <div class="eq">{q.a} {add ? '+' : '−'} {q.b} = ?</div>
        <Choices options={options(q.answer)} answer={q.answer} picked={picked} onPick={v => {
          if (picked.length === 0) { recordAnswer(skill.id, v === q.answer); if (v === q.answer) setFirstTry(firstTry + 1) }
          setPicked([...picked, v]); speak(String(v))
        }} />
        <p class="say">{solved ? 'Tama!' : picked.length ? (add ? `Almost. Count on from ${q.a}: add ${q.b} more.` : `Almost. Start at ${q.a} and count back ${q.b}.`) : ''}</p>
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

/** Part-whole bar. For take-away the taken part is hatched. */
function Bar({ a, b, add, whole }: { a: number; b: number; add: boolean; whole: string }) {
  const parts = add ? [[a, String(a), 'p1'], [b, String(b), 'p2']] as const : [[a - b, '?', 'p1'], [b, String(b), 'gone']] as const
  return (
    <div class="bm" aria-label={add ? `Bar model: ${a} and ${b}, whole unknown` : `Bar model: whole ${a}, ${b} taken away`}>
      <div class="whole">{whole} in all</div>
      <div class="row">{parts.map(([n, label, cls]) => <div key={cls} class={cls} style={{ flex: Math.max(n, 0.6) }}>{label}</div>)}</div>
    </div>
  )
}
