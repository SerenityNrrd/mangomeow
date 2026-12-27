import { GuidePhrase } from './Guide'
import { useCopy } from '../Language'
// Singapore-style math: concrete (tap mangoes), pictorial (bar model), abstract (number sentence).
import { useState } from 'preact/hooks'
import { Mango } from '../Art'
import { speak } from '../lib/speak'
import type { Skill } from '../lib/skills'
import { fresh, rand, shuffle, type Engine, type Item } from './parts'

export interface BarContent { story: { en: string; fil: string; a: number; b: number } }
interface Q { a: number; b: number; add: boolean }

const isAdd = (s: Skill | string) => (typeof s === 'string' ? s : s.lesson) === 'bar-add'

/** The answer and two near misses, in order. */
export function options(answer: number, max = 10): number[] {
  const set = new Set([answer])
  for (const d of shuffle([-2, -1, 1, 2])) if (set.size < 3 && answer + d >= 0 && answer + d <= max) set.add(answer + d)
  return [...set].sort((x, y) => x - y)
}

function item(skill: Skill): Item {
  const add = isAdd(skill)
  let a: number, b: number
  if (add) { a = rand(1, 8); b = rand(1, 10 - a) } else { a = rand(3, 10); b = rand(1, a - 1) }
  const answer = add ? a + b : a - b
  return { skill: skill.id, key: `${a}${add ? '+' : '-'}${b}`, options: options(answer), answer, data: { a, b, add } satisfies Q }
}

const sign = (add: boolean) => (add ? '+' : '−')

export const mathEngine: Engine = {
  items: (skill, _content, n) => fresh(n, () => item(skill)),
  Ask({ item, mode }) {
    const { a, b, add } = item.data as Q
    return (
      <>
        {mode === 'practice' && <Bar a={a} b={b} add={add} whole={add ? '?' : String(a)} />}
        <div class="eq">{a} {sign(add)} {b} = ?</div>
      </>
    )
  },
  hint(item, _, ui) {
    const { a, b, add } = item.data as Q
    if (ui === 'fil') return add ? `Magsimula sa ${a} at magdagdag ng ${b}.` : `Magsimula sa ${a} at bumilang nang paatras ng ${b}.`
    return add ? `Almost. Count on from ${a}: add ${b} more.` : `Almost. Start at ${a} and count back ${b}.`
  },
  text(item) { const { a, b, add } = item.data as Q; return `${a} ${sign(add)} ${b} =` },
  sheet: { how: 'Solve. Sagutin.', blank: true },
  input: () => ({ say: true, type: 'number' }),
  Learn: MathLearn,
}

function MathLearn({ skill, content, focus, onDone }: { skill: Skill; content: BarContent; focus?: Item; onDone: () => void }) {
  const { tr } = useCopy()
  const add = isAdd(skill)
  const f = focus?.data as Q | undefined
  // Reteach uses a question the child missed; the first time uses the pack's story.
  const { a: sa, b: sb, en, fil } = f
    ? { a: f.a, b: f.b, en: add ? `Let's look again: ${f.a} mangoes and ${f.b} more.` : `Let's look again: ${f.a} mangoes, take away ${f.b}.`, fil: add ? 'Ilan lahat? How many in all?' : 'Ilan ang matitira? How many are left?' }
    : content.story
  const count = add ? sa + sb : sa
  const [step, setStep] = useState(0)
  const [tapped, setTapped] = useState(0)

  if (step === 0) {
    const done = add ? tapped === count : tapped === sb
    return (
      <div class="stage">
        <GuidePhrase en={en} fil={add ? `May ${sa} mangga si Ana. Binigyan siya ni Lola ng ${sb} pa.` : `May ${sa} mangga. Kumain si Kuya ng ${sb}.`} />
        <h3>{tr(en, add ? `May ${sa} mangga si Ana. Binigyan siya ni Lola ng ${sb} pa.` : `May ${sa} mangga. Kumain si Kuya ng ${sb}.`)}</h3>
        <p>{add ? tr('Tap each mango to count them all.', 'Pindutin ang bawat mangga para mabilang lahat.') : tr(`Tap ${sb} mangoes to take them away.`, `Pindutin ang ${sb} mangga para alisin ang mga ito.`)}</p>
        <div class="mangos">
          {Array.from({ length: count }, (_, i) => {
            const on = add ? i < tapped : i >= count - tapped
            return (
              <button key={i} class={'mg' + (on && add ? ' c' : '') + (i === sa && add ? ' gap' : '')} aria-label={tr(`Mango ${i + 1}`, `Mangga ${i + 1}`)}
                onClick={() => { if (!done) { const n = tapped + 1; setTapped(n); speak(add ? String(n) : String(count - n)) } }}>
                <Mango faded={!add && on} />
              </button>
            )
          })}
        </div>
        <div class="eq">{add ? (tapped || '?') : count - tapped}</div>
        <p class="say">{done ? (add ? tr(`Magaling! ${count} mangoes in all.`, `Magaling! ${count} ang lahat ng mangga.`) : tr(`Magaling! ${sa - sb} mangoes are left.`, `Magaling! ${sa - sb} ang natirang mangga.`)) : tr(fil, add ? 'Ilan lahat?' : 'Ilan ang matitira?')}</p>
        <button class="btn next" disabled={!done} onClick={() => setStep(1)}>{tr('Next', 'Susunod')}</button>
      </div>
    )
  }
  return (
    <div class="stage">
      <h3>{tr('Draw it as a bar model', 'Iguhit ito bilang modelong bar')}</h3>
      <Bar a={sa} b={sb} add={add} whole={add ? '?' : String(sa)} />
      <p>{add ? tr('Two parts join to make the whole. Ang dalawang bahagi ay bumubuo ng kabuuan.', 'Ang dalawang bahagi ay bumubuo ng kabuuan.') : tr('Take a part away from the whole. What is left is the other part.', 'Alisin ang isang bahagi sa kabuuan. Ang matitira ang isa pang bahagi.')}</p>
      <div class="eq">{add ? `${sa} + ${sb} = ${sa + sb}` : `${sa} − ${sb} = ${sa - sb}`}</div>
      <button class="btn next" onClick={onDone}>{tr('Now you try', 'Ikaw naman')}</button>
    </div>
  )
}

/** Part-whole bar. For take-away the taken part is hatched. */
export function Bar({ a, b, add, whole }: { a: number; b: number; add: boolean; whole: string }) {
  const parts = add ? [[a, String(a), 'p1'], [b, String(b), 'p2']] as const : [[a - b, '?', 'p1'], [b, String(b), 'gone']] as const
  return (
    <div class="bm" aria-label={add ? `Bar model: ${a} and ${b}, whole unknown` : `Bar model: whole ${a}, ${b} taken away`}>
      <div class="whole">{whole} in all</div>
      <div class="row">{parts.map(([n, label, cls]) => <div key={cls} class={cls} style={{ flex: Math.max(n, 0.6) }}>{label}</div>)}</div>
    </div>
  )
}
