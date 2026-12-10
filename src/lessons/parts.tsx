import { Cat } from '../Art'
import { getMastery } from '../lib/store'
import { level, PASS } from '../lib/mastery'
import type { Skill } from '../lib/skills'

export const PRACTICE = 5

export function LessonBar({ step, of, onExit }: { step: number; of: number; onExit: () => void }) {
  return (
    <div class="lbar">
      <button aria-label="Back to my road" onClick={onExit}>‹</button>
      <div class="prog" role="progressbar" aria-valuemin={0} aria-valuemax={of} aria-valuenow={step}><i style={{ width: (step / of) * 100 + '%' }} /></div>
    </div>
  )
}

export function Choices<T extends string | number>({ options, answer, picked, onPick }: { options: T[]; answer: T; picked: T[]; onPick: (v: T) => void }) {
  const solved = picked.includes(answer)
  return (
    <div class="ans">
      {options.map(o => (
        <button key={o} disabled={solved || picked.includes(o)} class={picked.includes(o) ? (o === answer ? 'ok' : 'no') : ''} onClick={() => onPick(o)}>{o}</button>
      ))}
    </div>
  )
}

export function Done({ skill, firstTry, onExit }: { skill: Skill; firstTry: number; onExit: () => void }) {
  const pct = getMastery()[skill.id] ?? 0
  const lv = level(pct)
  return (
    <div class="stage done">
      <Cat size={110} />
      <h3>{firstTry >= 4 ? 'Magaling!' : 'Good work. Kaya mo yan!'}</h3>
      <p>{firstTry} of {PRACTICE} right on the first try.</p>
      <div class="eq">{pct}%</div>
      <p>{skill.title}: {lv === 'mastered' ? 'mastered!' : lv === 'passed' ? 'passed, next skill unlocked' : `${PASS - pct}% more to pass. Play again to practice.`}</p>
      <button class="btn next" onClick={onExit}>Back to my road</button>
    </div>
  )
}

export const rand = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1))
export const shuffle = <T,>(a: T[]) => a.map(v => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map(x => x[1])
