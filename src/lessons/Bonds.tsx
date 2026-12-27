import { GuidePhrase } from './Guide'
import { useCopy } from '../Language'
// Number bonds to 10: a whole splits into two parts. Concrete (move mangoes between two baskets),
// pictorial (the bond diagram), abstract (7 = 4 + ?).
import { useState } from 'preact/hooks'
import { Mango } from '../Art'
import { speak } from '../lib/speak'
import { options } from './BarLesson'
import { fresh, rand, type Engine, type Item } from './parts'

export interface BondContent { story: { en: string; fil: string; whole: number } }
interface Q { whole: number; part: number }

export const bondEngine: Engine = {
  items: (skill, _c, n) => fresh(n, () => {
    const whole = rand(5, 10), part = rand(1, whole - 1)
    return { skill: skill.id, key: `${whole}=${part}`, options: options(whole - part), answer: whole - part, data: { whole, part } satisfies Q }
  }),
  Ask({ item, mode }) {
    const { whole, part } = item.data as Q
    return (
      <>
        {mode === 'practice' && <Bond whole={whole} a={part} b="?" />}
        <div class="eq">{whole} = {part} + ?</div>
      </>
    )
  },
  hint: item => { const { whole, part } = item.data as Q; return `Almost. Start at ${part} and count up to ${whole}.` },
  text: item => { const { whole, part } = item.data as Q; return `${whole} = ${part} +` },
  sheet: { how: 'Find the missing part. Hanapin ang nawawalang bahagi.', blank: true },
  input: () => ({ say: true, type: 'number' }),
  Learn: BondLearn,
}

function BondLearn({ content, focus, onDone }: { content: BondContent; focus?: Item; onDone: () => void }) {
  const { tr } = useCopy()
  const f = focus?.data as Q | undefined
  const whole = f?.whole ?? content.story.whole
  const en = f ? `Let's look again: ${whole} mangoes in two baskets.` : content.story.en
  const fil = f ? 'Ilan sa bawat basket?' : content.story.fil
  // Which mangoes are in the second basket.
  const [moved, setMoved] = useState<boolean[]>(() => Array.from({ length: whole }, (_, i) => i >= whole - (f ? whole - f.part : 1)))
  const [ways, setWays] = useState<Set<number>>(new Set())
  const [step, setStep] = useState(0)
  const b = moved.filter(Boolean).length
  const a = whole - b
  const need = 3

  if (step === 0) {
    return (
      <div class="stage">
        <GuidePhrase en={en} fil={`May ${whole} mangga si Lola. Inilagay niya ang mga ito sa dalawang basket.`} />
        <h3>{tr(en, `May ${whole} mangga si Lola. Inilagay niya ang mga ito sa dalawang basket.`)}</h3>
        <p>{tr(`Tap a mango to move it to the other basket. Find ${need} different ways.`, `Pindutin ang mangga para lumipat sa kabilang basket. Sumubok ng ${need} paraan.`)}</p>
        <div class="baskets">
          {[false, true].map(side => (
            <div class="basket" key={String(side)}>
              {moved.map((m, i) => m === side && (
                <button key={i} class="mg" aria-label={`Move mango ${i + 1}`} onClick={() => {
                  const next = moved.map((x, j) => (j === i ? !x : x))
                  setMoved(next)
                  const nb = next.filter(Boolean).length
                  if (nb > 0 && nb < whole) setWays(new Set(ways).add(nb))
                  speak([String(whole - nb), 'and', String(nb)])
                }}><Mango size={34} /></button>
              ))}
            </div>
          ))}
        </div>
        <Bond whole={whole} a={a} b={b} />
        <p class="say">{ways.size >= need ? tr(`Magaling! ${whole} can be split many ways.`, `Magaling! Maraming paraan para hatiin ang ${whole}.`) : tr(`${a} and ${b} make ${whole}. ${fil}`, `${a} at ${b} ay ${whole}. Ilan sa bawat basket?`)}</p>
        <button class="btn next" disabled={ways.size < need} onClick={() => setStep(1)}>{tr('Next', 'Susunod')}</button>
      </div>
    )
  }
  const pa = f?.part ?? Math.ceil(whole / 2)
  return (
    <div class="stage">
      <h3>{tr('A number bond', 'Mga bahaging bumubuo sa isang bilang')}</h3>
      <Bond whole={whole} a={pa} b={whole - pa} />
      <p>{tr('The whole is on top. The two parts join to make it. ', '')}Ang buo ay nasa itaas. Ang dalawang bahagi ay bumubuo nito.</p>
      <div class="eq">{whole} = {pa} + {whole - pa}</div>
      <button class="btn next" onClick={onDone}>{tr('Now you try', 'Ikaw naman')}</button>
    </div>
  )
}

/** Whole on top, two parts below, joined by lines. */
export function Bond({ whole, a, b }: { whole: number; a: number | string; b: number | string }) {
  return (
    <svg class="bond" viewBox="0 0 200 130" role="img" aria-label={`Number bond: whole ${whole}, parts ${a} and ${b}`}>
      <path d="M100 38 L50 92 M100 38 L150 92" stroke="currentColor" stroke-width="4" />
      {([[100, 32, whole, '#ffc229'], [50, 98, a, '#fff'], [150, 98, b, '#43b773']] as const).map(([x, y, v, fill]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="27" fill={fill} stroke="#22190a" stroke-width="3" />
          <text x={x} y={y + 9} text-anchor="middle" font-size="26" font-weight="800" fill="#22190a">{v}</text>
        </g>
      ))}
    </svg>
  )
}
