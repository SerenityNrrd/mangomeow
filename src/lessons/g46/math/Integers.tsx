// Integers, first steps (Grade 6): reading the number line, comparing (−8 is less than −3), adding and subtracting
// (including taking away a negative), and word problems: temperatures, floors below the ground, a diver below sea level, utang.
// Practice draws the moves as jumps on a number line.
import { choices, engine46, fmt, names2, near, pick, rand, range, shuffle, T, type D46, type Draw } from './kit'
import type { Item } from '../../parts'

type Kind = 'line' | 'compare' | 'add' | 'sub' | 'word'
interface Story { op: 'add' | 'sub' | 'diff'; en: string; a: [number, number]; b: [number, number]; unit?: string; money?: boolean }
export interface IntegersContent { kinds: Kind[]; cue: Record<string, string>; names: string[]; stories: Story[] }

const nz = (lo: number, hi: number) => { for (;;) { const x = rand(lo, hi); if (x) return x } }
/** Shows a number with its sign in a sum: 3 + (−5). */
const p = (x: number) => (x < 0 ? `(${fmt(x)})` : fmt(x))

interface Line { from: number; to: number; mark?: number; start?: number; jump?: number; label?: boolean }

function make(skill: string, c: IntegersContent, force?: string): Item {
  const kind = (force ?? pick(c.kinds)) as Kind
  const fil = c.cue[kind]
  if (kind === 'line') {
    const from = rand(-12, -4), to = from + 12
    let mark = rand(from + 1, to - 1)
    if (mark >= 0 && Math.random() < 0.7) mark = rand(from + 1, -1)
    const wrong = [-mark, mark + 1, mark - 1, mark + 2, mark - 2].filter(x => x !== mark)
    const d: D46 = { kind, q: 'What number is at the arrow?', fil, fig: { from, to, mark, label: false } satisfies Line, figTest: true, hint: 'Find 0 first. Numbers to the left of 0 are negative: count back −1, −2, −3…', steps: [`The arrow is ${Math.abs(mark)} step${Math.abs(mark) === 1 ? '' : 's'} to the ${mark < 0 ? 'left' : 'right'} of 0.`, `So it is ${fmt(mark)}.`], txt: `Number line from ${fmt(from)} to ${fmt(to)}: what number is at the arrow?`, v: { mark } }
    return { skill, key: `l${from}-${mark}`, answer: mark, options: choices(mark, wrong), data: d }
  }
  if (kind === 'compare') {
    for (;;) {
      const a = rand(-15, -1), b = rand(-15, -1), cc = rand(-9, 12)
      const xs = shuffle([a, b, cc])
      if (new Set(xs).size < 3) continue
      const most = Math.random() < 0.5
      const ans = most ? Math.max(...xs) : Math.min(...xs)
      const sorted = [...xs].sort((x, y) => x - y)
      const d: D46 = { kind, q: most ? 'Which number is the greatest?' : 'Which number is the least?', fil: c.cue[most ? 'compare' : 'least'] ?? fil, big: xs.map(fmt).join('   '), fig: { from: Math.min(...xs) - 1, to: Math.max(...xs) + 1, dots: xs, label: true }, hint: 'On the number line, numbers get greater to the right. −8 is to the left of −3, so −8 is less.', steps: [`From least to greatest: ${sorted.map(fmt).join(' < ')}.`, `The ${most ? 'greatest' : 'least'} is ${fmt(ans)}.`], v: { xs } }
      return { skill, key: `c${xs.join()}${most}`, answer: ans, options: xs, data: d }
    }
  }
  if (kind === 'add' || kind === 'sub') {
    const a = nz(-12, 12)
    let b = nz(-12, 12)
    if (a > 0 && b > 0) b = -b // at least one negative
    const ans = kind === 'add' ? a + b : a - b
    const wrong = kind === 'add' ? [a - b, -(a + b), Math.abs(a) + Math.abs(b), -(Math.abs(a) + Math.abs(b)), ...near(ans)] : [a + b, b - a, -(Math.abs(a) + Math.abs(b)), Math.abs(a - b), ...near(ans)]
    const move = kind === 'add' ? b : -b
    const sign = kind === 'add' ? '+' : '−'
    const steps = kind === 'add'
      ? [`Start at ${fmt(a)}. Adding ${fmt(b)} moves ${Math.abs(b)} to the ${b > 0 ? 'right' : 'left'}.`, `${p(a)} + ${p(b)} = ${fmt(ans)}`]
      : [`Subtracting ${fmt(b)} is the same as adding its opposite, ${fmt(-b)}.`, `${p(a)} − ${p(b)} = ${p(a)} + ${p(-b)} = ${fmt(ans)}`]
    const lo = Math.min(a, ans, 0) - 1, hi = Math.max(a, ans, 0) + 1
    const d: D46 = { kind, q: kind === 'add' ? 'Add.' : 'Subtract.', fil, big: `${p(a)} ${sign} ${p(b)} = ?`, fig: { from: lo, to: hi, start: a, jump: move, label: true } satisfies Line, hint: kind === 'add' ? 'Start at the first number. Adding a positive moves right; adding a negative moves left.' : 'Change "subtract" to "add the opposite": a − (−3) = a + 3.', steps, v: { a, b } }
    return { skill, key: `${kind}${a},${b}`, answer: ans, options: choices(ans, wrong.filter(x => x !== ans)), data: d }
  }
  const si = rand(0, c.stories.length - 1)
  const s = c.stories[si]
  const [name] = names2(c.names)
  const a = rand(s.a[0], s.a[1])
  let b = rand(s.b[0], s.b[1])
  if (s.op === 'diff' && b === a) b = a - 3
  const ans = s.op === 'add' ? a + b : s.op === 'sub' ? a - b : Math.abs(a - b)
  const wrong = [s.op === 'add' ? a - b : a + b, -ans, Math.abs(a) + Math.abs(b) === ans ? Math.abs(Math.abs(a) - Math.abs(b)) : Math.abs(a) + Math.abs(b), ...near(ans)].filter(x => x !== ans)
  const m = (x: number) => (s.money ? `₱${fmt(Math.abs(x))}` : fmt(x))
  const steps = s.op === 'diff'
    ? [`From ${fmt(Math.min(a, b))} to 0 is ${Math.abs(Math.min(a, b, 0))}; from 0 to ${fmt(Math.max(a, b))} is ${Math.max(a, b, 0)}.`, `${fmt(Math.max(a, b))} − ${p(Math.min(a, b))} = ${fmt(ans)}`]
    : [`Start at ${fmt(a)}.`, `${p(a)} ${s.op === 'add' ? '+' : '−'} ${fmt(b)} = ${fmt(ans)}`]
  const d: D46 = { kind, q: T(s.en, { name, a: m(a), b: m(b), na: fmt(Math.abs(a)), nb: fmt(Math.abs(b)) }), fil: c.cue[s.op] ?? fil, fig: { from: Math.min(a, ans, 0, b) - 1, to: Math.max(a, ans, 0, b) + 1, start: s.op === 'diff' ? Math.min(a, b) : a, jump: s.op === 'add' ? b : s.op === 'sub' ? -b : Math.abs(a - b), label: true } satisfies Line, hint: s.op === 'diff' ? 'Count the steps from the lower number up to 0, then from 0 up to the higher number.' : 'Show the start on a number line, then move up (right) or down (left).', steps, unit: s.unit, v: { si } }
  return { skill, key: `w${si}-${a}-${b}`, answer: ans, options: choices(ans, wrong), data: d }
}

/** A number line with ticks for every whole number; an arrow at `mark`, dots, or a jump from `start`. */
function NumberLine({ f }: { f: Line & { dots?: number[] } }) {
  const n = f.to - f.from
  const W = 320, left = 14, step = (W - 2 * left) / n, y = 48
  const X = (v: number) => left + (v - f.from) * step
  const every = n > 24 ? 5 : n > 14 ? 2 : 1
  return (
    <svg class="m46-fig" viewBox={`0 0 ${W} 80`} role="img" aria-label={`Number line from ${fmt(f.from)} to ${fmt(f.to)}`}>
      <path d={`M${left - 8} ${y} H${W - left + 8}`} stroke="#6b3f12" stroke-width="2" />
      <path d={`M${left - 8} ${y} l7 -5 v10 z M${W - left + 8} ${y} l-7 -5 v10 z`} fill="#6b3f12" />
      {range(n + 1).map(i => {
        const v = f.from + i
        const show = f.label !== false ? v % every === 0 || v === 0 : v === 0
        return (
          <g key={i}>
            <path d={`M${X(v)} ${y - (v === 0 ? 9 : 6)} V${y + (v === 0 ? 9 : 6)}`} stroke="#6b3f12" stroke-width={v === 0 ? 2.5 : 1.5} />
            {show && <text x={X(v)} y={y + 24} text-anchor="middle" font-size="12" font-weight={v === 0 ? 800 : 600} fill="currentColor">{fmt(v)}</text>}
          </g>
        )
      })}
      {f.mark !== undefined && <path d={`M${X(f.mark)} ${y - 32} V${y - 10} M${X(f.mark) - 6} ${y - 17} L${X(f.mark)} ${y - 9} L${X(f.mark) + 6} ${y - 17}`} stroke="#c06a2b" stroke-width="3" fill="none" stroke-linecap="round" />}
      {f.dots?.map((v, i) => <circle key={i} cx={X(v)} cy={y} r="5" fill="#ffc233" stroke="#6b3f12" stroke-width="2" />)}
      {f.start !== undefined && f.jump !== undefined && <>
        <circle cx={X(f.start)} cy={y} r="5" fill="#6dc08b" stroke="#6b3f12" stroke-width="2" />
        <path d={`M${X(f.start)} ${y - 6} Q${(X(f.start) + X(f.start + f.jump)) / 2} ${y - 40} ${X(f.start + f.jump)} ${y - 8}`} stroke="#c06a2b" stroke-width="2.5" fill="none" />
        <path d={`M${X(f.start + f.jump)} ${y - 8} l${f.jump > 0 ? -8 : 8} -5 M${X(f.start + f.jump)} ${y - 8} l${f.jump > 0 ? -3 : 3} -9`} stroke="#c06a2b" stroke-width="2.5" stroke-linecap="round" />
        <text x={(X(f.start) + X(f.start + f.jump)) / 2} y={y - 30} text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">{f.jump > 0 ? '+' : ''}{fmt(f.jump)}</text>
      </>}
    </svg>
  )
}

const Draw: Draw = ({ fig }) => <NumberLine f={fig} />

export const integersEngine = engine46({
  make,
  Draw,
  teach: () => ['line', 'add', 'sub'],
  intro: () => ({
    title: 'Numbers below zero',
    lines: [
      'A building has floors above the ground (1, 2, 3) and floors below it (B1, B2). Call the ground 0: B1 is −1 and B2 is −2.',
      'On the number line, negative numbers sit to the left of 0. Further left is less: −5 is less than −2.',
      'Adding a positive number moves right. Adding a negative number moves left: 3 + (−5) = −2.',
      'Subtracting a number is adding its opposite: 4 − (−3) = 4 + 3 = 7.',
    ],
    fig: { from: -6, to: 5, start: 3, jump: -5, label: true },
  }),
  how: 'Solve. Use a number line if it helps. Gumamit ng number line kung makakatulong.',
})
