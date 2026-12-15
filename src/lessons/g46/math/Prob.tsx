// Probability basics (Grade 6): the chance of picking a colour from a bag, landing on a colour on a spinner, rolling a
// number on a die, words for chance (impossible to certain), which is most likely, and counting outcomes (outfits, a coin
// and a die). Every colour also carries its first letter, so nothing depends on seeing colour alone.
import { choices, engine46, fracWrong, fs, gcd, names2, near, pick, rand, range, shuffle, T, type D46, type Draw, type F } from './kit'
import type { Item } from '../../parts'

type Kind = 'bag' | 'spinner' | 'die' | 'likely' | 'most' | 'outcomes'
interface Color { en: string; hex: string; ink: string }
interface Story { en: string; /** Outcome counts for the two choices. */ a: [number, number]; b: [number, number] }
export interface ProbContent { kinds: Kind[]; cue: Record<string, string>; names: string[]; colors: Color[]; things: string[]; stories: Story[] }

const WORDS = ['impossible', 'unlikely', 'equally likely', 'likely', 'certain']
const word = (n: number, t: number) => (n === 0 ? WORDS[0] : n === t ? WORDS[4] : 2 * n === t ? WORDS[2] : 2 * n < t ? WORDS[1] : WORDS[3])

const DIE: { en: string; ok: (n: number) => boolean }[] = [
  { en: 'an even number', ok: n => n % 2 === 0 }, { en: 'an odd number', ok: n => n % 2 === 1 }, { en: 'a number greater than 4', ok: n => n > 4 },
  { en: 'a number less than 3', ok: n => n < 3 }, { en: 'a prime number', ok: n => [2, 3, 5].includes(n) }, { en: 'a multiple of 3', ok: n => n % 3 === 0 },
  { en: 'a 6', ok: n => n === 6 }, { en: 'a number from 1 to 6', ok: () => true }, { en: 'a 7', ok: () => false }, { en: 'a number greater than 1', ok: n => n > 1 },
]

/** Counts for 2 to 4 colours, different from each other. */
function bagOf(c: ProbContent, k = rand(2, 4)): { cols: Color[]; ns: number[] } {
  for (;;) {
    const cols = shuffle(c.colors).slice(0, k)
    const ns = cols.map(() => rand(1, 8))
    if (new Set(ns).size === ns.length) return { cols, ns }
  }
}

function make(skill: string, c: ProbContent, force?: string): Item {
  const kind = (force ?? pick(c.kinds)) as Kind
  const fil = c.cue[kind]
  const thing = pick(c.things)
  if (kind === 'bag' || kind === 'likely' || kind === 'most') {
    const { cols, ns } = bagOf(c, kind === 'likely' ? rand(2, 3) : undefined)
    const t = ns.reduce((s, x) => s + x, 0)
    if (kind === 'most') {
      const least = Math.random() < 0.4
      const i = ns.indexOf(least ? Math.min(...ns) : Math.max(...ns))
      const ans = cols[i].en
      const d: D46 = { kind, q: `A bag has ${ns.map((n, j) => `${n} ${cols[j].en}`).join(', ')} ${thing}. Without looking, which colour are you ${least ? 'least' : 'most'} likely to pick?`, fil, fig: { t: 'bag', cols, ns }, hint: `The colour with the ${least ? 'fewest' : 'most'} ${thing} has the ${least ? 'smallest' : 'greatest'} chance.`, steps: [`${cols[i].en}: ${ns[i]} of ${t}. That is the ${least ? 'fewest' : 'most'}.`], v: {} }
      return { skill, key: `m${ns.join()}${cols.map(x => x.en).join()}${least}`, answer: ans, options: choices(ans, [...cols.filter((_, j) => j !== i).map(x => x.en), ...(cols.length === 2 ? ['equally likely'] : [])]), data: d }
    }
    // Sometimes ask for a colour that is not in the bag, or for "red or yellow".
    const r = Math.random()
    let n: number, what: string
    if (kind === 'likely' && r < 0.15) { const none = c.colors.find(x => !cols.includes(x))!; n = 0; what = none.en }
    else if (kind === 'likely' && r < 0.25) { n = t; what = `${cols.map(x => x.en).join(' or ')}` }
    else if (r < 0.75 || cols.length < 3) { const i = rand(0, cols.length - 1); n = ns[i]; what = cols[i].en }
    else { n = ns[0] + ns[1]; what = `${cols[0].en} or ${cols[1].en}` }
    if (kind === 'likely') {
      const ans = word(n, t)
      const d: D46 = { kind, q: `A bag has ${ns.map((x, j) => `${x} ${cols[j].en}`).join(', ')} ${thing}. You pick one without looking. How likely is it that it is ${what}?`, fil, fig: { t: 'bag', cols, ns }, hint: 'Compare the number you want with the total. Half of them is "equally likely".', steps: [`${n} of the ${t} are ${what}.`, n === 0 ? 'None can be picked: impossible.' : n === t ? 'Every one is: certain.' : `${n} is ${2 * n === t ? 'exactly half' : 2 * n < t ? 'less than half' : 'more than half'} of ${t}: ${ans}.`], v: {} }
      const at = WORDS.indexOf(ans)
      const wrong = shuffle(WORDS.filter(w => w !== ans)).sort((a, b) => Math.abs(WORDS.indexOf(a) - at) - Math.abs(WORDS.indexOf(b) - at))
      return { skill, key: `k${ns.join()}${what}`, answer: ans, options: choices(ans, wrong), data: d }
    }
    const f: F = [n, t]
    const ans = fs(f)
    const d: D46 = { kind, q: `A bag has ${ns.map((x, j) => `${x} ${cols[j].en}`).join(', ')} ${thing}. You pick one without looking. What is the probability that it is ${what}?`, fil, fig: { t: 'bag', cols, ns }, hint: 'Probability = number of ways you want ÷ number of all the ways. Count all of them first.', steps: [`Ways you want: ${n}. All the ways: ${ns.join(' + ')} = ${t}.`, `P = ${n}/${t}${gcd(n, t) > 1 ? ` = ${ans}` : ''}`], v: {} }
    return { skill, key: `b${ns.join()}${what}`, answer: ans, options: choices(ans, fracWrong(f, [[n, t - n], [1, cols.length], [t - n, t], [n, t + 1], [n + 1, t]], 1)), data: d }
  }
  if (kind === 'spinner') {
    const s = pick([4, 5, 6, 8, 10])
    for (;;) {
      const cols = shuffle(c.colors).slice(0, rand(2, Math.min(4, s)))
      const secs = range(s).map(i => cols[i < cols.length ? i : rand(0, cols.length - 1)])
      const sh = shuffle(secs)
      const i = rand(0, cols.length - 1)
      const n = sh.filter(x => x === cols[i]).length
      if (n === 0) continue
      const f: F = [n, s], ans = fs(f)
      const d: D46 = { kind, q: `The spinner has ${s} equal parts. What is the probability of landing on ${cols[i].en}?`, fil, fig: { t: 'spin', secs: sh }, figTest: true, hint: `Count the ${cols[i].en} parts. All the parts are the same size, so each one is 1/${s}.`, steps: [`${n} of the ${s} equal parts are ${cols[i].en}.`, `P = ${n}/${s}${gcd(n, s) > 1 ? ` = ${ans}` : ''}`], txt: `Spinner, ${s} equal parts: ${cols.map(c2 => `${sh.filter(x => x === c2).length} ${c2.en}`).join(', ')}. P(${cols[i].en}) = ?`, v: {} }
      return { skill, key: `s${sh.map(x => x.en[0]).join('')}${i}`, answer: ans, options: choices(ans, fracWrong(f, [[1, cols.length], [n, s - n], [s - n, s], [1, s], [n + 1, s]], 1)), data: d }
    }
  }
  if (kind === 'die') {
    const e = pick(DIE)
    const n = [1, 2, 3, 4, 5, 6].filter(e.ok).length
    const f: F = [n, 6], ans = fs(f)
    const ways = [1, 2, 3, 4, 5, 6].filter(e.ok)
    const wrong = n === 0 ? ['1/6', '1', '1/2'] : n === 6 ? ['0', '5/6', '1/2'] : fracWrong(f, [[n, 6 - n || 1], [1, 6], [6 - n, 6], [n, 5], [1, n + 1]], 1)
    const d: D46 = { kind, q: `You roll a die (1 to 6). What is the probability of rolling ${e.en}?`, fil, fig: { t: 'die', ways }, hint: 'A die has 6 outcomes, all equally likely. Count the ones that fit.', steps: [n ? `The ones that fit: ${ways.join(', ')}: ${n} of 6.` : 'No side shows 7: 0 of 6.', `P = ${n}/6${n === 0 ? ' = 0 (impossible)' : n === 6 ? ' = 1 (certain)' : gcd(n, 6) > 1 ? ` = ${ans}` : ''}`], v: {} }
    return { skill, key: `d${e.en}`, answer: ans, options: choices(ans, wrong), data: d }
  }
  const si = rand(0, c.stories.length - 1)
  const s = c.stories[si]
  const a = rand(s.a[0], s.a[1]), b = rand(s.b[0], s.b[1])
  const ans = a * b
  const [name] = names2(c.names)
  const wrong = [a + b, ans + a, 2 * ans, ans - b, ...near(ans)].filter(v => v > 0 && v !== ans)
  const d: D46 = { kind, q: T(s.en, { name, a, b }), fil, fig: { t: 'tree', a, b }, hint: 'For each first choice, there are all the second choices. Multiply.', steps: [`Each of the ${a} first choices goes with each of the ${b} second choices.`, `${a} × ${b} = ${ans} outcomes`], v: { si } }
  return { skill, key: `o${si}-${a}-${b}`, answer: ans, options: choices(ans, wrong), data: d }
}

/** A clear jar of marbles, each with the first letter of its colour. */
function Bag({ cols, ns }: { cols: Color[]; ns: number[] }) {
  const balls = cols.flatMap((col, i) => range(ns[i]).map(() => col))
  const per = 7, r = 11
  const rows = Math.ceil(balls.length / per)
  const W = per * 2 * r + 30, H = rows * 2 * r + 28
  return (
    <svg class="m46-fig m46-bag" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A jar with ${cols.map((col, i) => `${ns[i]} ${col.en}`).join(', ')}`}>
      <path d={`M8 8 V${H - 10} Q8 ${H - 2} 18 ${H - 2} H${W - 18} Q${W - 8} ${H - 2} ${W - 8} ${H - 10} V8`} fill="#fff6e0" stroke="#6b3f12" stroke-width="2.5" />
      {balls.map((col, i) => {
        const x = 15 + r + (i % per) * 2 * r, y = H - 14 - r - Math.floor(i / per) * 2 * r
        return <g key={i}><circle cx={x} cy={y} r={r - 1} fill={col.hex} stroke="#6b3f12" stroke-width="1.5" /><text x={x} y={y + 4} text-anchor="middle" font-size="11" font-weight="800" fill={col.ink}>{col.en[0].toUpperCase()}</text></g>
      })}
    </svg>
  )
}

/** A spinner of equal parts, each with its colour's first letter. */
function Spinner({ secs }: { secs: Color[] }) {
  const n = secs.length, R = 70, cx = 80, cy = 80
  const pt = (a: number, r = R) => `${cx + r * Math.sin(a)},${cy - r * Math.cos(a)}`
  return (
    <svg class="m46-fig m46-spin" viewBox="0 0 160 160" role="img" aria-label={`Spinner with ${n} equal parts: ${secs.map(s => s.en).join(', ')}`}>
      {secs.map((col, i) => {
        const a0 = (i / n) * 2 * Math.PI, a1 = ((i + 1) / n) * 2 * Math.PI, am = (a0 + a1) / 2
        const [lx, ly] = pt(am, R * 0.62).split(',').map(Number)
        return <g key={i}><path d={`M${cx},${cy} L${pt(a0)} A${R},${R} 0 0 1 ${pt(a1)} Z`} fill={col.hex} stroke="#6b3f12" stroke-width="2" /><text x={lx} y={ly + 5} text-anchor="middle" font-size="14" font-weight="800" fill={col.ink}>{col.en[0].toUpperCase()}</text></g>
      })}
      <path d={`M${cx} ${cy} L${cx + 6} ${cy - 46}`} stroke="#2b2118" stroke-width="4" stroke-linecap="round" />
      <circle cx={cx} cy={cy} r="6" fill="#2b2118" />
    </svg>
  )
}

const Draw: Draw = ({ fig, solved }) => {
  if (!fig) return null
  if (fig.t === 'bag') return <Bag cols={fig.cols} ns={fig.ns} />
  if (fig.t === 'spin') return <Spinner secs={fig.secs} />
  if (fig.t === 'die') return <p class="m46-dice" aria-label="The six faces of a die">{[1, 2, 3, 4, 5, 6].map(n => <span key={n} class={solved && fig.ways.includes(n) ? 'on' : ''}>{n}</span>)}</p>
  if (fig.t === 'tree') return <p class="m46-est">{fig.a} first choices × {fig.b} second choices. Try listing them: (1st, 1st), (1st, 2nd), …</p>
  return null
}

export const probEngine = engine46({
  make,
  Draw,
  teach: () => ['bag', 'likely', 'die'],
  intro: () => ({
    title: 'How likely is it?',
    lines: [
      'Put 3 red and 1 yellow bottle cap in a can. Shake it and pick one without looking. Red is more likely, because there are more red caps.',
      'Probability = the number of ways you want ÷ the number of all the ways. Here, P(red) = 3/4 and P(yellow) = 1/4.',
      'A probability is from 0 (impossible) to 1 (certain). 1/2 means equally likely to happen or not.',
    ],
    fig: { t: 'bag', cols: [{ en: 'red', hex: '#e0533a', ink: '#ffffff' }, { en: 'yellow', hex: '#ffc233', ink: '#2b2118' }], ns: [3, 1] },
  }),
  how: 'Answer each question. Write probabilities as fractions in simplest form.',
})
