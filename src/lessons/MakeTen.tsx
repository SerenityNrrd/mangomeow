import { GuidePhrase } from './Guide'
import { useCopy } from '../Language'
// Adding within 20 with the make-10 strategy: fill one ten frame first, then add what is left.
// Concrete (move counters into the first frame), pictorial (two ten frames), abstract (8 + 5 = 10 + 3 = 13).
import { useState } from 'preact/hooks'
import { speak } from '../lib/speak'
import { options } from './BarLesson'
import { fresh, rand, type Engine, type Item } from './parts'

export interface TenContent { story: { en: string; fil: string; a: number; b: number } }
interface Q { a: number; b: number }

export const makeTenEngine: Engine = {
  items: (skill, _c, n) => fresh(n, () => {
    const a = rand(5, 9), b = rand(11 - a, 9)
    return { skill: skill.id, key: `${a}+${b}`, options: options(a + b, 20), answer: a + b, data: { a, b } satisfies Q }
  }),
  Ask({ item, mode }) {
    const { a, b } = item.data as Q
    return (
      <>
        {mode === 'practice' && <Frames first={[a, 0]} second={b} />}
        <div class="eq">{a} + {b} = ?</div>
      </>
    )
  },
  hint: item => { const { a, b } = item.data as Q; const k = 10 - a; return `Make 10 first: ${a} + ${k} = 10. Then 10 + ${b - k} = ?` },
  text: item => { const { a, b } = item.data as Q; return `${a} + ${b} =` },
  sheet: { how: 'Make 10 first, then add. Buuin muna ang 10, saka idagdag.', blank: true },
  input: () => ({ say: true, type: 'number' }),
  Learn: TenLearn,
}

function TenLearn({ content, focus, onDone }: { content: TenContent; focus?: Item; onDone: () => void }) {
  const { tr } = useCopy()
  const f = focus?.data as Q | undefined
  const { a, b, en, fil } = f ? { a: f.a, b: f.b, en: `Let's look again: ${f.a} + ${f.b}.`, fil: 'Buuin muna ang 10.' } : content.story
  const k = 10 - a
  const [moved, setMoved] = useState(0)
  const [step, setStep] = useState(0)
  if (step === 0) {
    const done = moved === k
    return (
      <div class="stage">
        <GuidePhrase en={en} fil={f ? `Balikan natin ang ${a} + ${b}.` : `May ${a} mangga si Ana. Binigyan siya ni Kuya ng ${b} pa.`} />
        <h3>{tr(en, f ? `Balikan natin ang ${a} + ${b}.` : `May ${a} mangga si Ana. Binigyan siya ni Kuya ng ${b} pa.`)}</h3>
        <p>{done ? fil : tr('Tap the green counters to fill the first frame. Ilipat ang berde.', 'Pindutin ang mga berdeng pananda para mapuno ang unang kahon.')}</p>
        <Frames first={[a, moved]} second={b - moved} onTap={done ? undefined : () => { setMoved(moved + 1); speak(String(a + moved + 1)) }} />
        <div class="eq">{done ? `10 + ${b - k}` : `${a} + ${b}`}</div>
        <p class="say">{done ? tr(`Magaling! A full ten and ${b - k} more: ${a + b}.`, `Magaling! Ang 10 at ${b - k} pa ay ${a + b}.`) : tr(`${a + moved} in the first frame.`, `May ${a + moved} sa unang kahon.`)}</p>
        <button class="btn next" disabled={!done} onClick={() => setStep(1)}>{tr('Next', 'Susunod')}</button>
      </div>
    )
  }
  return (
    <div class="stage">
      <h3>{tr('Make 10, then add the rest', 'Buuin ang 10, saka idagdag ang natitira')}</h3>
      <Frames first={[a, k]} second={b - k} />
      <p>{tr(`Take ${k} from ${b} to make 10. Then 10 and ${b - k} is ${a + b}.`, `Kumuha ng ${k} mula sa ${b} para mabuo ang 10. Ang 10 at ${b - k} ay ${a + b}.`)}</p>
      <div class="eq">{a} + {b} = 10 + {b - k} = {a + b}</div>
      <button class="btn next" onClick={onDone}>{tr('Now you try', 'Ikaw naman')}</button>
    </div>
  )
}

/** Two ten frames. The first holds `first[0]` yellow and `first[1]` green counters; the second holds `second` green. */
export function Frames({ first: [y, g], second, onTap }: { first: [number, number]; second: number; onTap?: () => void }) {
  const frame = (cells: string[], tap: boolean) => (
    <div class="tenf">
      {Array.from({ length: 10 }, (_, i) => cells[i]
        ? tap && cells[i] === 'g' ? <button key={i} class="ctr g" aria-label="Move this counter" onClick={onTap} /> : <span key={i} class={'ctr ' + cells[i]} />
        : <span key={i} class="ctr" />)}
    </div>
  )
  return (
    <div class="frames" aria-label={`Ten frames: ${y + g} in the first, ${second} in the second`}>
      {frame([...Array(y).fill('y'), ...Array(g).fill('g')], false)}
      {frame(Array(second).fill('g'), !!onTap)}
    </div>
  )
}
