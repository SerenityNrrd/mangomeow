import { useCopy } from '../../../Language'
// Telling time (Grade 2): the hour, half past, quarter past and quarter to, on a clock with hands.
// Concrete: turn the minute hand 15 minutes at a time and watch the hour hand creep along. Pictorial: the clock.
// Abstract: digital time (3:45) and the words ("quarter to 4").
import { useState } from 'preact/hooks'
import { fresh, rand, shuffle, type Engine, type Item } from '../../parts'
import { NextBtn } from '../../early/math/kit'
import { choices, pick, Q, range, say } from './kit'
import { line, nums, type Line, type Part, type Say } from './talk'

type Kind = 'read' | 'pick' | 'words' | 'later'
export interface ClockContent {
  minutes: number[]
  kinds: Kind[]
  /** Steps for "what time will it be ... later": 15, 30, 60. */
  later: number[]
  ask: Record<Kind, Say>
  /** "o'clock", "half past", "quarter past", "quarter to". */
  words: { oclock: string; half: string; past: string; to: string }
  learn: { set: Say; done: Say; four: Say; go: string; back: string }
}
interface T { h: number; m: number }
interface D { kind: Kind; t: T; q: Line; clocks?: T[]; k?: number; from?: T }

const LETTERS = ['A', 'B', 'C']
export const show = ({ h, m }: T) => `${h}:${String(m).padStart(2, '0')}`
const timeWords = ({ h, m }: T) => {
  if (m === 0) return `ganap na ika-${h}`
  if (m === 15) return `labinlimang minuto makalipas ang ika-${h}`
  if (m === 30) return `ika-${h} at kalahati`
  return `labinlimang minuto bago mag-ika-${norm(h + 1)}`
}
const norm = (h: number) => ((h - 1 + 12) % 12) + 1
const add = ({ h, m }: T, k: number): T => ({ h: norm(h + Math.floor((m + k) / 60)), m: (m + k) % 60 })
/** How the time is said with numbers: "3 45", "3 o'clock". */
type Said = { text: string; parts: Part[] }
const timeVal = (c: ClockContent, t: T): Said => ({ text: show(t), parts: t.m ? [...nums(t.h), ...nums(t.m)] : [...nums(t.h), [c.words.oclock, 'en']] })
/** How the time is said in words: "quarter to 4". */
export function wordsVal(c: ClockContent, { h, m }: T): Said {
  const w = (s: string, n: number, before: boolean): Said => ({ text: before ? `${s} ${n}` : `${n} ${s}`, parts: before ? [[s, 'en'] as Part, ...nums(n)] : [...nums(n), [s, 'en'] as Part] })
  if (m === 0) return w(c.words.oclock, h, false)
  if (m === 30) return w(c.words.half, h, true)
  if (m === 15) return w(c.words.past, h, true)
  return w(c.words.to, norm(h + 1), true)
}

/** Times a child reads by mistake: the next or last hour (the hour hand is between two numbers), quarter past for quarter to, the hands swapped. */
function misreads(c: ClockContent, t: T): string[] {
  const out: T[] = [{ h: t.m >= 30 ? norm(t.h + 1) : norm(t.h - 1), m: t.m }, { h: t.h, m: t.m === 15 ? 45 : t.m === 45 ? 15 : (t.m + 30) % 60 }]
  const swapped = { h: t.m ? t.m / 5 : 12, m: (t.h % 12) * 5 }
  if (c.minutes.includes(swapped.m)) out.push(swapped)
  out.push({ h: norm(t.h + 1), m: t.m }, { h: t.h, m: (t.m + 15) % 60 }, { h: norm(t.h - 1), m: t.m })
  return out.map(show)
}

const time = (c: ClockContent): T => ({ h: rand(1, 12), m: pick(c.minutes) })

function make(skill: string, c: ClockContent): Item {
  const kind = pick(c.kinds)
  const t = time(c)
  const answer = show(t)
  if (kind === 'pick') {
    const wrong = choices(answer, misreads(c, t)).filter(s => s !== answer)
    const clocks = shuffle([t, ...wrong.map(s => { const [h, m] = s.split(':').map(Number); return { h, m } })])
    return { skill, key: `p${answer}${clocks.map(show).join()}`, answer: LETTERS[clocks.findIndex(x => show(x) === answer)], options: LETTERS, data: { kind, t, clocks, q: line(c.ask.pick, { t: timeVal(c, t) }) } satisfies D }
  }
  if (kind === 'later') {
    const k = pick(c.later)
    const from = t
    const to = add(from, k)
    const ans = show(to)
    // Forgetting to move to the next hour, or going back instead of forward.
    const wrong = [show({ h: from.h, m: to.m }), show(add(from, -k + 720)), show(add(from, 2 * k)), show(add(from, k + 15))]
    return { skill, key: `l${answer}+${k}`, answer: ans, options: choices(ans, wrong), data: { kind, t: to, from, k, q: line(c.ask.later, { t: timeVal(c, from), k }) } satisfies D }
  }
  const q = kind === 'words' ? line(c.ask.words, { w: wordsVal(c, t) }) : line(c.ask.read)
  if (kind === 'words') q.fil = `Aling oras ang ${timeWords(t)}?`
  return { skill, key: `${kind[0]}${answer}`, answer, options: choices(answer, misreads(c, t)), data: { kind, t, q } satisfies D }
}

/** A clock face with an hour hand and a minute hand. */
export function ClockFace({ t, size = 150 }: { t: T; size?: number }) {
  const { tr } = useCopy()
  const ha = ((t.h % 12) + t.m / 60) * 30, ma = t.m * 6
  const hand = (a: number, len: number) => `M50 50 L${(50 + len * Math.sin((a * Math.PI) / 180)).toFixed(1)} ${(50 - len * Math.cos((a * Math.PI) / 180)).toFixed(1)}`
  return (
    <svg class="m23-clock" width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={tr(`A clock. The short hand ${t.m ? `is between ${t.h} and ${norm(t.h + 1)}` : `points to ${t.h}`}. The long hand points to ${t.m / 5 || 12}.`, `Orasan. Ang maikling kamay ay ${t.m ? `nasa pagitan ng ${t.h} at ${norm(t.h + 1)}` : `nakaturo sa ${t.h}`}. Ang mahabang kamay ay nakaturo sa ${t.m / 5 || 12}.`)}>
      <circle cx="50" cy="50" r="46" fill="#fff6e0" stroke="#6b3f12" stroke-width="3" />
      {range(60).map(i => <path key={i} d={hand(i * 6, 44).replace('M50 50', `M${(50 + (i % 5 ? 42 : 40) * Math.sin((i * 6 * Math.PI) / 180)).toFixed(1)} ${(50 - (i % 5 ? 42 : 40) * Math.cos((i * 6 * Math.PI) / 180)).toFixed(1)}`)} stroke="#6b3f12" stroke-width={i % 5 ? 0.6 : 1.6} />)}
      {range(12).map(i => { const a = ((i + 1) * 30 * Math.PI) / 180; return <text key={i} x={50 + 33 * Math.sin(a)} y={50 - 33 * Math.cos(a) + 4} text-anchor="middle" font-size="11" font-weight="700" fill="#2b2118" font-family="system-ui, sans-serif">{i + 1}</text> })}
      <path d={hand(ha, 22)} stroke="#6b3f12" stroke-width="5" stroke-linecap="round" />
      <path d={hand(ma, 36)} stroke="#b9472d" stroke-width="3" stroke-linecap="round" />
      <circle cx="50" cy="50" r="3.5" fill="#6b3f12" />
    </svg>
  )
}

export const clockEngine: Engine = {
  items: (skill, c: ClockContent, n) => fresh(n, () => make(skill.id, c)),
  Ask({ item }) {
    const x = item.data as D
    if (x.kind === 'pick') return <Q line={x.q} big={show(x.t)}><div class="m23-abc">{x.clocks!.map((t, i) => <figure key={i}><ClockFace t={t} size={92} /><figcaption>{LETTERS[i]}</figcaption></figure>)}</div></Q>
    if (x.kind === 'later') return <Q line={x.q}><ClockFace t={x.from!} /></Q>
    if (x.kind === 'words') return <Q line={x.q} />
    return <Q line={x.q}><ClockFace t={x.t} /></Q>
  },
  hint(item, _, ui) {
    const x = item.data as D
    if (ui === 'fil') {
      if (x.kind === 'later') return `Iusog ng ${x.k} minuto ang mahabang kamay. Dagdagan ng isang oras kapag lumampas sa 12.`
      if (x.kind === 'words') return 'Ang sangkapat ng oras ay 15 minuto. Ang kalahating oras ay 30 minuto.'
      return 'Ang maikling kamay ang nagpapakita ng oras. Para sa minuto, bumilang nang tiglilima hanggang sa mahabang kamay.'
    }
    if (x.kind === 'later') return `Move the long hand ${x.k} minutes. When it passes 12, the hour goes up by 1.`
    if (x.kind === 'words') return 'Quarter past is 15 minutes after the hour. Half past is 30. Quarter to is 15 minutes before the next hour.'
    return 'The short hand shows the hour: use the number it has just passed. The long hand shows the minutes: count by 5s.'
  },
  text(item) {
    const x = item.data as D
    if (x.kind === 'later') return `It is ${show(x.from!)}. In ${x.k} minutes it will be`
    if (x.kind === 'words') return `${x.q.en}`
    if (x.kind === 'pick') return `Which clock shows ${show(x.t)}? (A, B or C)`
    return 'What time does the clock show?'
  },
  sheet: { how: 'Write the time. Isulat ang oras.', blank: true },
  speakOption: () => null,
  print(item, ui) {
    const x = item.data as D
    if (x.kind === 'read') return <span class="m23-print">{ui === 'fil' ? 'Anong oras na?' : 'What time is it?'} <ClockFace t={x.t} size={96} /></span>
    if (x.kind === 'pick') return <span class="m23-print">{ui === 'fil' ? 'Aling orasan ang nagpapakita ng' : 'Which clock shows'} {show(x.t)}? <span class="m23-dials">{x.clocks!.map((t, i) => <span key={i}><ClockFace t={t} size={76} />{LETTERS[i]}</span>)}</span></span>
    return <>{ui === 'fil' ? x.q.fil : clockEngine.text(item)}</>
  },
  Learn: ClockLearn,
}

/** Set the clock 15 minutes at a time to a target time, then see the four times for one hour side by side. */
function ClockLearn({ content: c, focus, onDone }: { content: ClockContent; focus?: Item; onDone: () => void }) {
  const { tr } = useCopy()
  const [target] = useState<T>(() => {
    const t = (focus?.data as D | undefined)?.t ?? time(c)
    return t.m === 0 ? { h: t.h, m: pick([15, 30, 45]) } : t
  })
  const [t, setT] = useState<T>({ h: target.h, m: 0 })
  const [page, setPage] = useState(0)
  const done = t.h === target.h && t.m === target.m
  const move = (k: number) => { const n = add(t, k); setT(n); say(timeVal(c, n).parts) }
  if (page === 0) {
    return (
      <div class="stage">
        <Q line={line(c.learn.set, { t: timeVal(c, target) })} />
        <ClockFace t={t} size={180} />
        <div class="eq">{show(t)}</div>
        <div class="m23-ops">
          <button type="button" class="btn alt" disabled={t.m === 0} onClick={() => move(-15 + 720)}>{tr(c.learn.back, '−15 minuto')}</button>
          <button type="button" class="btn sun" disabled={done} onClick={() => move(15)}>{tr(c.learn.go, '+15 minuto')}</button>
        </div>
        {done && <Q line={line(c.learn.done, { t: timeVal(c, t), w: wordsVal(c, t) })} />}
        <NextBtn ok={done} onClick={() => setPage(1)} />
      </div>
    )
  }
  const four = [0, 15, 30, 45].map(m => ({ h: target.h, m }))
  return (
    <div class="stage">
      <Q line={line(c.learn.four, { h: target.h })} />
      <div class="m23-four">
        {four.map(x => {
          const w = wordsVal(c, x)
          return (
            <button key={x.m} type="button" class="m23-tile" onClick={() => say(w.parts)}>
              <ClockFace t={x} size={86} />
              <b>{show(x)}</b>
              <small>{tr(w.text, timeWords(x))}</small>
            </button>
          )
        })}
      </div>
      <NextBtn ok last onClick={onDone} />
    </div>
  )
}
