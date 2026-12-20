// General Mathematics, statistics and data: mean, median, mode and range; standard deviation as spread
// (and computed for small sets made to come out whole); z-scores; reading bar and line graphs.
// Data sets are made from random numbers each time, so they never repeat.
import type { Item } from '../parts'
import { shuffle } from '../parts'
import { build, M, NAMES, num, opts, pick, Q, rint, round2, Table } from './kit'

type Kind = 'mean' | 'median' | 'mode' | 'range' | 'spread' | 'sd' | 'z' | 'bar' | 'line' | 'concept'
const KINDS: Kind[] = ['mean', 'median', 'mode', 'range', 'spread', 'sd', 'z', 'bar', 'line', 'concept']
const TAG: Record<Kind, string> = { mean: 'Mean', median: 'Median', mode: 'Mode', range: 'Range', spread: 'Spread and standard deviation', sd: 'Standard deviation', z: 'z-scores', bar: 'Reading a bar graph', line: 'Reading a line graph', concept: 'Ideas and terms' }
interface Graph { type: 'bar' | 'line'; title: string; cats: string[]; vals: number[]; unit?: string }
interface D { kind: Kind; ask: string; ctx?: string; data?: number[]; graph?: Graph; steps: string[]; tip: string; pct?: boolean }
export interface Concept { q: string; a: string; o: string[]; why: string }

const SETS = [
  { ctx: (n: number) => `Scores of ${n} students on a 20-item quiz:`, lo: 8, hi: 20 },
  { ctx: (n: number) => `Passengers on ${n} jeepney trips in one morning:`, lo: 9, hi: 24 },
  { ctx: (n: number) => `Eggs collected on a small farm on ${n} days:`, lo: 12, hi: 30 },
  { ctx: (n: number) => `Heights of ${n} pechay seedlings, in centimeters:`, lo: 5, hi: 19 },
  { ctx: (n: number) => `Rainfall in millimeters on ${n} days of typhoon season:`, lo: 10, hi: 45 },
  { ctx: (n: number) => `Hours of sleep reported by ${n} Grade 11 learners:`, lo: 4, hi: 10 },
]
const sum = (a: number[]) => a.reduce((s, v) => s + v, 0)
const sorted = (a: number[]) => [...a].sort((x, y) => x - y)
const list = (a: number[]) => a.map(num).join(', ')

const SURVEYS = [
  { title: 'How learners get to school', cats: ['Walk', 'Jeepney', 'Tricycle', 'Bicycle', 'Bus'] },
  { title: 'Favorite fruit of a Grade 11 class', cats: ['Mango', 'Banana', 'Lanzones', 'Pineapple', 'Rambutan'] },
  { title: 'Planned college course area', cats: ['Education', 'Engineering', 'Nursing', 'Business', 'Agriculture'] },
  { title: 'Main cooking fuel in a barangay survey', cats: ['LPG', 'Wood', 'Charcoal', 'Electric'] },
  { title: 'Hours spent online on a school day', cats: ['0 to 1', '1 to 2', '2 to 3', '3 to 4', 'Over 4'] },
]
const TRENDS = [
  { title: 'Price of a kilo of rice (₱)', lo: 42, hi: 58, unit: '₱' },
  { title: 'Rainfall (mm) in a Visayas town', lo: 40, hi: 260, unit: 'mm' },
  { title: 'Visitors to a barangay library', lo: 30, hi: 90, unit: '' },
  { title: 'Sacks of rice harvested by a cooperative', lo: 10, hi: 40, unit: '' },
]
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function make(skillId: string, c: any, want?: string): Item {
  const concepts: Concept[] = Array.isArray(c?.concepts) ? c.concepts : []
  const pool = ((c?.kinds as Kind[] | undefined) ?? KINDS).filter(k => KINDS.includes(k) && (k !== 'concept' || concepts.length))
  const kind: Kind = KINDS.includes(want as Kind) && (want !== 'concept' || concepts.length) ? (want as Kind) : pick(pool.length ? pool : KINDS.slice(0, -1))
  const item = (key: string, answer: string | number, options: (string | number)[], d: Omit<D, 'kind'>): Item => ({ skill: skillId, key: kind + ':' + key, answer, options, data: { kind, ...d } satisfies D })

  if (kind === 'mean' || kind === 'median' || kind === 'mode' || kind === 'range') {
    const S = pick(SETS)
    const n = kind === 'median' ? rint(5, 8) : rint(5, 7)
    let xs = Array.from({ length: n }, () => rint(S.lo, S.hi))
    if (kind === 'mean') {
      const r = sum(xs) % n
      if (r) xs[n - 1] += xs[n - 1] - r >= S.lo ? -r : n - r
    }
    if (kind === 'mode') {
      // One value three times, every other value at most once.
      const m = rint(S.lo, S.hi)
      const others = shuffle(Array.from({ length: S.hi - S.lo + 1 }, (_, i) => S.lo + i).filter(v => v !== m)).slice(0, n - 3)
      xs = shuffle([m, m, m, ...others])
    }
    const s = sorted(xs)
    const mean = round2(sum(xs) / n)
    const med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2
    const ctx = S.ctx(n)
    if (kind === 'mean') {
      return item(xs.join(), mean, opts(mean, [med, round2(sum(xs) / (n - 1)), mean + 1, mean - 1, sum(xs)]), {
        ask: 'What is the mean?', ctx, data: xs,
        steps: [`Add all the values: ${xs.join(' + ')} = ${sum(xs)}`, `There are ${n} values.`, `Mean = [[${sum(xs)}|${n}]] = ${num(mean)}`],
        tip: 'Add every value, then divide by how many values there are.',
      })
    }
    if (kind === 'median') {
      return item(xs.join(), med, opts(med, [xs[Math.floor(n / 2)], mean, s[Math.floor(n / 2)] === med ? s[Math.floor(n / 2) - 1] : s[Math.floor(n / 2)], round2((s[0] + s[n - 1]) / 2)], 4, () => med + pick([-2, -1, 1, 2])), {
        ask: 'What is the median?', ctx, data: xs,
        steps: [`Put the values in order: ${list(s)}`, n % 2 ? `There are ${n} values, an odd number, so the median is the middle one, value number ${(n + 1) / 2}.` : `There are ${n} values, an even number, so the median is halfway between the two middle values, ${s[n / 2 - 1]} and ${s[n / 2]}.`, `Median = ${num(med)}`],
        tip: 'Sort the values first. The middle of the unsorted list is not the median.',
      })
    }
    if (kind === 'mode') {
      const m = s.find(v => xs.filter(x => x === v).length === 3)!
      return item(xs.join(), m, opts(m, [med === m ? s[n - 1] : med, s[n - 1], s[0], Math.round(mean)], 4, () => m + pick([-2, -1, 1, 2])), {
        ask: 'What is the mode?', ctx, data: xs,
        steps: [`Put the values in order to see repeats: ${list(s)}`, `${m} appears 3 times. Every other value appears once.`, `Mode = ${m}`],
        tip: 'The mode is the value that appears most often.',
      })
    }
    const rg = s[n - 1] - s[0]
    return item(xs.join(), rg, opts(rg, [s[n - 1], s[n - 1] - s[1], s[n - 2] - s[0], Math.abs(xs[n - 1] - xs[0])].filter(v => v > 0), 4, () => rg + pick([-2, -1, 1, 2])), {
      ask: 'What is the range?', ctx, data: xs,
      steps: [`Highest value: ${s[n - 1]}. Lowest value: ${s[0]}.`, `Range = ${s[n - 1]} − ${s[0]} = ${rg}`],
      tip: 'Range = highest value − lowest value.',
    })
  }
  if (kind === 'spread') {
    const m = rint(15, 60)
    // Each pair is farther out on both sides than the one before, so the spread can be judged by eye.
    const pairs = shuffle([[1, 0], [2, 1], [3, 1], [4, 2], [5, 3], [7, 4], [9, 5]]).slice(0, 4)
    const sets = pairs.map(([a, b]) => sorted([m - a, m - b, m, m + b, m + a]))
    const spread = pairs.map(([a, b]) => a * a + b * b)
    const most = Math.random() < 0.6
    const best = spread.indexOf(most ? Math.max(...spread) : Math.min(...spread))
    const strs = sets.map(list)
    return item(`${m}|${pairs.join(';')}|${most}`, strs[best], opts(strs[best], strs.filter((_, i) => i !== best)), {
      ask: `Each set has a mean of ${m}. Which set has the ${most ? 'greatest' : 'smallest'} standard deviation?`,
      steps: ['Standard deviation measures how far the values are from the mean, on the whole.', `All four sets have the same mean, ${m}, so compare how far each set's values sit from ${m}.`, `${strs[best]} has values ${most ? 'farthest from' : 'closest to'} ${m}, so it has the ${most ? 'greatest' : 'smallest'} standard deviation.`],
      tip: 'Same mean: look at how far the values are from the mean. Farther apart means a bigger standard deviation.',
    })
  }
  if (kind === 'sd') {
    const t = rint(0, 2)
    let xs: number[], sd: number
    if (t === 0) { const k = rint(1, 3), m = rint(12, 40); xs = [2, 4, 4, 4, 5, 5, 7, 9].map(v => m + k * (v - 5)); sd = 2 * k }
    else if (t === 1) { const k = rint(1, 2), m = rint(20, 50); xs = [m - 7 * k, m - k, m + k, m + 7 * k]; sd = 5 * k }
    else { const d = rint(2, 6), m = rint(15, 40), h = rint(2, 3); xs = [...Array(h).fill(m - d), ...Array(h).fill(m + d)]; sd = d }
    xs = shuffle(xs)
    const n = xs.length, mu = sum(xs) / n
    const sq = xs.map(v => (v - mu) ** 2)
    const askVar = Math.random() < 0.3
    const ans = askVar ? sd * sd : sd
    const sample = round2(Math.sqrt(sum(sq) / (n - 1)))
    const mad = round2(sum(xs.map(v => Math.abs(v - mu))) / n)
    const wrong = askVar ? [sd, sd * 2, round2(sum(sq) / (n - 1)), sum(sq)] : [sd * sd, sample, mad, sd + 1, sd * 2]
    return item(`${xs.join()}|${askVar}`, ans, opts(ans, wrong, 4, () => ans + pick([1, 2, 3])), {
      ask: askVar ? 'Find the population variance, σ^2.' : 'Find the population standard deviation, σ.', ctx: 'Data set:', data: xs,
      steps: [`Mean: μ = [[${sum(xs)}|${n}]] = ${mu}`, `Squared distances from the mean: ${sq.join(' + ')} = ${sum(sq)}`, `Variance: σ^2 = [[${sum(sq)}|${n}]] = ${sd * sd}`, ...(askVar ? [] : [`Standard deviation: σ = √${sd * sd} = ${sd}`])],
      tip: 'Find the mean, square each distance from it, average those squares (that is the variance), then take the square root.',
    })
  }
  if (kind === 'z') {
    for (;;) {
      const mu = pick([50, 60, 70, 75, 80]), sg = pick([4, 5, 6, 8, 10]), z = pick([-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 2.5])
      const x = mu + z * sg
      if (!Number.isInteger(x) || x > 100 || x < 0) continue
      const name = pick(NAMES)
      const findX = Math.random() < 0.3
      const test = pick(['a division-wide math test', 'a science quiz bee qualifier', 'a reading test for all Grade 11 sections', 'a practice entrance exam'])
      if (findX) {
        return item(`x${mu},${sg},${z}`, x, opts(x, [mu + z, mu - z * sg, x + sg, mu + z * sg * 2], 4, () => x + pick([-2, -1, 1, 2])), {
          ask: `On ${test}, the mean was ${mu} and the standard deviation was ${sg}. What score has z = ${num(z)}?`,
          steps: ['z tells how many standard deviations a score is from the mean.', `x = μ + zσ = ${mu} + (${num(z)})(${sg})`, `x = ${num(x)}`],
          tip: 'Start at the mean, then move z standard deviations (up if z is positive).',
        })
      }
      return item(`z${mu},${sg},${z}`, z, opts(z, [x - mu, -z, z + 0.5, z - 0.5, round2((x - mu) / (sg * sg))].filter(v => v !== 0)), {
        ask: `On ${test}, the mean was ${mu} and the standard deviation was ${sg}. ${name} scored ${x}. What is ${name}'s z-score?`,
        steps: [`z = [[x − μ|σ]] = [[${x} − ${mu}|${sg}]]`, `z = [[${num(x - mu)}|${sg}]] = ${num(z)}`, z > 0 ? `${name} scored ${num(z)} standard deviations above the mean.` : `${name} scored ${num(-z)} standard deviations below the mean.`],
        tip: 'Subtract the mean from the score, then divide by the standard deviation.',
      })
    }
  }
  if (kind === 'bar') {
    const S = pick(SURVEYS)
    const n = S.cats.length
    const T = pick([20, 25, 50])
    let vals: number[]
    do {
      vals = Array.from({ length: n - 1 }, () => rint(1, Math.floor((T * 2) / n)))
      vals.push(T - sum(vals))
    } while (vals[n - 1] < 1 || new Set(vals).size < n)
    const t = rint(0, 2)
    const g: Graph = { type: 'bar', title: S.title, cats: S.cats, vals }
    const ctx = `${T} people answered.`
    const i = rint(0, n - 1)
    if (t === 0) {
      const pct = (vals[i] * 100) / T
      return item(`${S.title}|${vals}|${i}`, pct, opts(pct, [vals[i], pct + 10, pct - 5, (vals[i] * 100) / (T + 10), 100 - pct].filter(v => v > 0 && Number.isInteger(v)), 4, () => pct + pick([-10, -5, 5, 10])), {
        ask: `What percent chose “${S.cats[i]}”?`, ctx, graph: g, pct: true,
        steps: [`“${S.cats[i]}”: ${vals[i]} of the ${T} people.`, `Percent = [[${vals[i]}|${T}]] × 100%`, `= ${pct}%`],
        tip: 'Divide the bar by the total, then multiply by 100.',
      })
    }
    if (t === 1) {
      let j = rint(0, n - 1)
      while (j === i) j = rint(0, n - 1)
      const [a, b] = vals[i] >= vals[j] ? [i, j] : [j, i]
      const d = vals[a] - vals[b]
      return item(`${S.title}|${vals}|${a}-${b}`, d, opts(d, [vals[a] + vals[b], vals[a], d + 1, d - 1].filter(v => v > 0), 4, () => d + pick([1, 2, 3])), {
        ask: `How many more people chose “${S.cats[a]}” than “${S.cats[b]}”?`, ctx, graph: g,
        steps: [`“${S.cats[a]}”: ${vals[a]}. “${S.cats[b]}”: ${vals[b]}.`, `Difference: ${vals[a]} − ${vals[b]} = ${d}`],
        tip: 'Read both bars, then subtract the smaller from the larger.',
      })
    }
    const most = Math.random() < 0.5
    const k = vals.indexOf(most ? Math.max(...vals) : Math.min(...vals))
    return item(`${S.title}|${vals}|${most}`, S.cats[k], opts(S.cats[k], shuffle(S.cats.filter((_, j) => j !== k))), {
      ask: most ? 'Which answer is the mode (chosen most often)?' : 'Which answer was chosen least often?', ctx, graph: g,
      steps: [most ? 'The mode of data in categories is the category with the tallest bar.' : 'Look for the shortest bar.', `“${S.cats[k]}” has ${vals[k]}, ${most ? 'more than' : 'fewer than'} any other.`],
      tip: most ? 'Find the tallest bar.' : 'Find the shortest bar.',
    })
  }
  if (kind === 'line') {
    const S = pick(TRENDS)
    const start = rint(0, 6)
    const cats = MONTHS.slice(start, start + 6)
    const step = S.hi - S.lo > 100 ? 10 : 1
    let vals: number[], diffs: number[]
    do {
      vals = Array.from({ length: 6 }, () => step * rint(S.lo / step, S.hi / step))
      diffs = vals.slice(1).map((v, i) => v - vals[i])
    } while (diffs.filter(d => d === Math.max(...diffs)).length > 1 || Math.max(...diffs) <= 0 || diffs.filter(d => d === Math.min(...diffs)).length > 1 || Math.min(...diffs) >= 0)
    const g: Graph = { type: 'line', title: S.title, cats, vals, unit: S.unit }
    const t = rint(0, 2)
    if (t < 2) {
      const up = t === 0
      const k = diffs.indexOf(up ? Math.max(...diffs) : Math.min(...diffs))
      const name = (i: number) => `${cats[i]} to ${cats[i + 1]}`
      const ans = name(k)
      const tops = vals.indexOf(up ? Math.max(...vals) : Math.min(...vals))
      const wrong = [tops > 0 ? name(tops - 1) : name(1), ...shuffle([0, 1, 2, 3, 4].filter(i => i !== k)).map(name)]
      return item(`${S.title}|${vals}|${t}`, ans, opts(ans, wrong), {
        ask: up ? 'Between which two months was the increase greatest?' : 'Between which two months was the decrease greatest?', graph: g,
        steps: [`Find the change between each pair of months: ${diffs.map((d, i) => `${name(i)}: ${d > 0 ? '+' : ''}${num(d)}`).join('; ')}.`, `The ${up ? 'largest increase' : 'largest decrease'} is ${num(Math.abs(diffs[k]))}, from ${name(k)}.`, 'The steepest part of the line shows it.'],
        tip: up ? 'Look for the steepest rise, not the highest point.' : 'Look for the steepest drop, not the lowest point.',
      })
    }
    const d = vals[5] - vals[0]
    return item(`${S.title}|${vals}|all`, d, opts(d, [-d, vals[5], Math.max(...vals) - Math.min(...vals), d + step].filter(v => v !== 0), 4, () => d + step * pick([-2, -1, 1, 2])), {
      ask: `What was the change from ${cats[0]} to ${cats[5]}? (Use a minus sign for a decrease.)`, graph: g,
      steps: [`${cats[0]}: ${num(vals[0])}. ${cats[5]}: ${num(vals[5])}.`, `Change = last − first = ${num(vals[5])} − ${num(vals[0])} = ${num(d)}`, d > 0 ? 'It is positive, so it went up.' : 'It is negative, so it went down.'],
      tip: 'Change = the later value minus the earlier value.',
    })
  }
  const q = pick(concepts)
  return item(String(concepts.indexOf(q)), q.a, opts(q.a, shuffle(q.o)), { ask: q.q, steps: [q.why], tip: q.why.split('. ')[0] + '.' })
}

/** Charts draw on their own cream tile with dark ink, so they read the same in dark and high-contrast modes. */
const INK = '#2b2118'
const FILL = ['#ffc233', '#6dc08b', '#f08a6c', '#e8a64a', '#d98bb0', '#c9a56a']
/** A bar graph (values written on the bars) or a line graph (values at the points), drawn from the numbers. */
export function Chart({ g }: { g: Graph }) {
  const W = 340, H = 210, L = 36, B = 40, T = 14
  const max = Math.max(...g.vals), top = g.type === 'bar' ? Math.ceil(max / 5) * 5 : Math.ceil(max / 10) * 10
  const bottom = g.type === 'line' ? Math.max(0, Math.floor((Math.min(...g.vals) - 5) / 10) * 10) : 0
  const ph = H - B - T, bw = (W - L - 10) / g.cats.length
  const y = (v: number) => T + ph - ((v - bottom) / (top - bottom)) * ph
  const ticks = 5
  const label = `${g.title}. ${g.cats.map((c, i) => `${c}: ${g.vals[i]}`).join(', ')}`
  return (
    <figure class="shs-chart">
      <figcaption>{g.title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
        <rect width={W} height={H} rx="12" fill="#fffaee" />
        {Array.from({ length: ticks + 1 }, (_, i) => bottom + ((top - bottom) * i) / ticks).map(v => (
          <g key={v}>
            <path d={`M${L} ${y(v)} H${W - 6}`} stroke="#d3c3a3" stroke-width="1" />
            <text x={L - 5} y={y(v) + 4} text-anchor="end" font-size="10" fill={INK}>{num(round2(v))}</text>
          </g>
        ))}
        {g.type === 'bar' ? g.cats.map((c, i) => {
          const x = L + i * bw + bw * 0.18, w = bw * 0.64
          return (
            <g key={c}>
              <rect x={x} y={y(g.vals[i])} width={w} height={y(0) - y(g.vals[i])} fill={FILL[i % FILL.length]} stroke="#6b3f12" stroke-width="1.5" />
              <text x={x + w / 2} y={y(g.vals[i]) - 4} text-anchor="middle" font-size="12" font-weight="700" fill={INK}>{g.vals[i]}</text>
              <text x={x + w / 2} y={H - B + 15} text-anchor="middle" font-size={g.cats.length > 4 ? 10 : 11} fill={INK}>{c}</text>
            </g>
          )
        }) : (
          <g>
            <polyline points={g.vals.map((v, i) => `${L + (i + 0.5) * bw},${y(v)}`).join(' ')} fill="none" stroke="#b9472d" stroke-width="2.5" />
            {g.vals.map((v, i) => (
              <g key={i}>
                <circle cx={L + (i + 0.5) * bw} cy={y(v)} r="4" fill="#ffc233" stroke="#6b3f12" stroke-width="1.5" />
                <text x={L + (i + 0.5) * bw} y={y(v) - 8} text-anchor="middle" font-size="11" font-weight="700" fill={INK}>{num(v)}</text>
                <text x={L + (i + 0.5) * bw} y={H - B + 15} text-anchor="middle" font-size="11" fill={INK}>{g.cats[i]}</text>
              </g>
            ))}
          </g>
        )}
        <path d={`M${L} ${T} V${T + ph} H${W - 6}`} stroke="#6b3f12" stroke-width="2" fill="none" />
      </svg>
    </figure>
  )
}

const dataText = (d: D) => [d.ctx, d.data ? list(d.data) + '.' : '', d.graph ? `(${d.graph.title}: ${d.graph.cats.map((c, i) => `${c} ${num(d.graph!.vals[i])}`).join(', ')})` : ''].filter(Boolean).join(' ')

export const statsEngine = build({
  make: (skill, c, kind) => make(skill.id, c, kind),
  Body: ({ item }) => {
    const d = item.data as D
    return (
      <Q tag={TAG[d.kind]}>
        {d.ctx && <p class="shs-ctx">{d.ctx}</p>}
        {d.data && <p class="shs-data">{list(d.data)}</p>}
        {d.graph && <Chart g={d.graph} />}
        <p class="shs-stem"><M s={d.ask} /></p>
      </Q>
    )
  },
  steps: it => (it.data as D).steps,
  hint: it => (it.data as D).tip,
  text: it => { const d = it.data as D; return `${dataText(d)} ${d.ask.replace('σ^2', 'σ²')}`.trim() },
  sheet: { how: 'Use the data to answer. Show your work.', blank: true },
  input: it => (typeof it.answer === 'number' ? { type: 'number' } : {}),
  show: (v, it) => (typeof v === 'number' ? ((it.data as D).pct ? `${num(v)}%` : num(v)) : v),
  print: it => {
    const d = it.data as D
    return <span class="shs-print">{d.graph ? <><b>{d.graph.title}</b><Table head={d.graph.cats} rows={[d.graph.vals]} /><span>{d.ctx} {d.ask}</span></> : <span>{dataText(d)} <M s={d.ask} /></span>}</span>
  },
})
