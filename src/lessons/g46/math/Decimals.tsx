// Decimals: tenths and hundredths (Grade 4). Reading a shaded hundred grid, fractions out of 10 and 100 as decimals
// and back, the place and value of each digit, comparing (0.5 is more than 0.45, though it has fewer digits) and money.
// Pictorial: the hundred grid and a place-value chart with the decimal points lined up.
import { choices, engine46, fixed, fmt, near, peso, pick, r4, rand, shuffle, type D46, type Draw } from './kit'
import type { Item } from '../../parts'

type Kind = 'grid' | 'fracdec' | 'decfrac' | 'place' | 'value' | 'compare' | 'money'
export interface DecimalsContent { kinds: Kind[]; cue: Record<string, string> }

const PLACES = ['tens', 'ones', 'tenths', 'hundredths']
/** The four digits of a number like 52.86: tens, ones, tenths, hundredths. */
const dig = (x: number) => { const n = Math.round(x * 100); return [Math.floor(n / 1000) % 10, Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10] }
const s2 = (x: number) => fixed(x, 2)

function make(skill: string, c: DecimalsContent, force?: string): Item {
  const kind = (force ?? pick(c.kinds)) as Kind
  const fil = c.cue[kind]
  if (kind === 'grid') {
    const whole = Math.random() < 0.3 ? rand(1, 2) : 0
    const n = Math.random() < 0.25 ? rand(1, 9) * 10 : rand(1, 99)
    const ans = r4(whole + n / 100)
    const rev = n % 10 ? (n % 10) * 10 + Math.floor(n / 10) : n
    const wrong = [r4(whole + n / 10), r4(whole + rev / 100), r4(whole + n / 1000), r4(n / 100), r4(whole + 1 + n / 100), ...near(ans, 0.01)].filter(x => x !== ans && x > 0)
    const d: D46 = {
      kind, q: whole ? 'Each grid is 1 whole. What decimal do the shaded parts show?' : 'The grid is 1 whole. What decimal does the shaded part show?', fil,
      fig: { t: 'grid', whole, n }, figTest: true,
      hint: 'Each small square is one hundredth (0.01). Each full column is one tenth (0.1).',
      steps: [`Each small square is 1/100 = 0.01. ${n} small squares are shaded: ${n}/100 = ${s2(n / 100)}.`, ...(whole ? [`${whole} full grid${whole > 1 ? 's' : ''} make${whole > 1 ? '' : 's'} ${whole} whole${whole > 1 ? 's' : ''}: ${whole} + ${s2(n / 100)} = ${fmt(ans)}.`] : [])],
      v: { whole, n },
    }
    return { skill, key: `g${whole}-${n}`, answer: ans, options: choices(ans, wrong), data: d }
  }
  if (kind === 'fracdec') {
    const hund = Math.random() < 0.65
    const den = hund ? 100 : 10
    const whole = Math.random() < 0.35 ? rand(1, 9) : 0
    const n = hund ? (Math.random() < 0.35 ? rand(1, 9) : rand(11, 99)) : rand(1, 9)
    const ans = r4(whole + n / den)
    const wrong = hund ? [r4(whole + n / 10), r4(whole + n / 1000), r4(n + whole / 10), r4(whole + n / 100 + 0.1)] : [r4(whole + n / 100), r4(n + whole / 10), r4(whole * 10 + n), r4(whole + n / 10 + 0.01)]
    const f = `${whole ? whole + ' ' : ''}${n}/${den}`
    const d: D46 = {
      kind, q: 'Write as a decimal.', fil, big: `${f} = ?`, fig: { t: 'grid', whole: 0, n: hund ? n : n * 10, tenths: !hund },
      hint: hund ? 'Hundredths take two places after the decimal point. 7 hundredths is 0.07.' : 'Tenths take one place after the decimal point. 7 tenths is 0.7.',
      steps: [`${n}/${den} is ${n} ${hund ? 'hundredth' : 'tenth'}${n > 1 ? 's' : ''}.`, hund ? `Hundredths are the second place after the point: ${n}/100 = ${s2(n / 100)}.` : `Tenths are the first place after the point: ${n}/10 = ${fmt(n / 10)}.`, ...(whole ? [`The whole number ${whole} goes before the point: ${fmt(ans)}.`] : [])],
      v: { whole, n, den },
    }
    return { skill, key: `fd${f}`, answer: ans, options: choices(ans, wrong, x => x > 0), data: d }
  }
  if (kind === 'decfrac') {
    const hund = Math.random() < 0.6
    const n = hund ? rand(11, 99) : rand(1, 9)
    const den = hund ? 100 : 10
    const x = n / den
    const ans = `${n}/${den}`
    // Same digits over the wrong denominator, and a fraction made of the two digits (0.35 → 3/5).
    const wrong = shuffle(hund ? [`${n}/10`, `${n}/1000`, `${Math.floor(n / 10)}/${n % 10}`] : [`${n}/100`, `1/${n}`, `${n}/1`]).filter(w => { const [a, b] = w.split('/').map(Number); return b > 0 && Math.abs(a / b - x) > 1e-9 })
    const d: D46 = { kind, q: `Which fraction is equal to ${hund ? s2(x) : fmt(x)}?`, fil, fig: { t: 'grid', whole: 0, n: hund ? n : n * 10, tenths: !hund }, hint: 'Read the decimal in words: 0.35 is "35 hundredths", so it is 35/100.', steps: [`${hund ? s2(x) : fmt(x)} is read "${n} ${hund ? 'hundredths' : 'tenth' + (n > 1 ? 's' : '')}".`, `So it is ${n}/${den}.`], v: { n, den } }
    return { skill, key: `df${n}/${den}`, answer: ans, options: choices(ans, wrong), data: d }
  }
  if (kind === 'place' || kind === 'value') {
    let ds: number[]
    do { ds = [rand(1, 9), rand(1, 9), rand(1, 9), rand(1, 9)] } while (new Set(ds).size < 4)
    const x = r4(ds[0] * 10 + ds[1] + ds[2] / 10 + ds[3] / 100)
    const p = kind === 'place' ? pick([2, 3, 1]) : pick([2, 3, 0, 1])
    const vals = [10, 1, 0.1, 0.01]
    if (kind === 'place') {
      const ans = ds[p]
      const wrong = shuffle(ds.filter((_, i) => i !== p))
      const d: D46 = { kind, q: `In ${s2(x)}, which digit is in the ${PLACES[p]} place?`, fil, fig: { t: 'pv', xs: [x] }, hint: 'After the decimal point come the tenths, then the hundredths.', steps: [`${s2(x)}: ${ds[0]} ${ds[0] === 1 ? 'ten' : 'tens'}, ${ds[1]} ${ds[1] === 1 ? 'one' : 'ones'}, ${ds[2]} ${ds[2] === 1 ? 'tenth' : 'tenths'}, ${ds[3]} ${ds[3] === 1 ? 'hundredth' : 'hundredths'}.`, `The ${PLACES[p]} digit is ${ans}.`], v: { x } }
      return { skill, key: `p${x}-${p}`, answer: ans, options: choices(ans, wrong), data: d }
    }
    const ans = r4(ds[p] * vals[p])
    const wrong = [0, 1, 2, 3].filter(i => i !== p).map(i => r4(ds[p] * vals[i]))
    const d: D46 = { kind, q: `What is the value of the ${ds[p]} in ${s2(x)}?`, fil, fig: { t: 'pv', xs: [x] }, hint: 'Find the digit\'s place first. A digit in the tenths place is that many tenths: 7 tenths is 0.7.', steps: [`The ${ds[p]} is in the ${PLACES[p]} place.`, `${ds[p]} ${PLACES[p]} = ${fmt(ans)}.`], v: { x } }
    return { skill, key: `v${x}-${p}`, answer: ans, options: choices(ans, shuffle(wrong)), data: d }
  }
  if (kind === 'compare') {
    // One with fewer digits that is bigger, and ones with more digits that are smaller: the usual trap.
    for (;;) {
      const t = rand(2, 9), w = Math.random() < 0.3 ? rand(1, 5) : 0
      const a = r4(w + t / 10)
      const b = r4(w + (t - 1) / 10 + rand(1, 9) / 100)
      const cc = r4(w + rand(0, 9) / 10 + rand(1, 9) / 100)
      const xs = shuffle([a, b, cc])
      if (new Set(xs).size < 3) continue
      const most = Math.random() < 0.6
      const ans = most ? Math.max(...xs) : Math.min(...xs)
      const sorted = [...xs].sort((p, q) => q - p)
      const d: D46 = { kind, q: most ? 'Which decimal is the greatest?' : 'Which decimal is the least?', fil: c.cue[most ? 'compare' : 'least'] ?? fil, big: xs.map(fmt).join('   '), fig: { t: 'pv', xs }, hint: 'Line up the decimal points. Write a 0 at the end so each has two places (0.5 = 0.50), then compare place by place from the left.', steps: [`Line up the points and give each two places: ${xs.map(s2).join(', ')}.`, `From greatest to least: ${sorted.map(s2).join(' > ')}.`], v: { xs } }
      return { skill, key: `c${xs.join()}${most}`, answer: ans, options: xs, data: d }
    }
  }
  // Money: pesos and centavos are a decimal with two places.
  const p = rand(1, 99), ct = Math.random() < 0.4 ? rand(1, 9) : rand(1, 19) * 5
  const x = r4(p + ct / 100)
  if (Math.random() < 0.5) {
    const wrong = [r4(ct < 10 ? p + ct / 10 : p + (ct % 10) / 10 + Math.floor(ct / 10) / 100), r4(p / 10 + ct / 100), r4(p * 10 + ct / 100), r4(x + 1), r4(x + 0.1)].filter(v => v !== x && v > 0)
    const d: D46 = { kind, q: `How do you write ${p} pesos and ${ct} centavo${ct > 1 ? 's' : ''} in pesos?`, fil: c.cue.money, money: true, hint: '100 centavos make 1 peso, so centavos are hundredths of a peso: two places after the point.', steps: [`${ct} centavo${ct > 1 ? 's' : ''} = ${ct}/100 of a peso = ₱${s2(ct / 100)}.`, `${p} pesos and ${ct} centavo${ct > 1 ? 's' : ''} = ${peso(x)}.`], v: { p, ct } }
    return { skill, key: `mo${p}-${ct}`, answer: x, options: choices(x, wrong), data: d }
  }
  const wrong = [ct < 10 ? ct * 10 : Math.floor(ct / 10), 100 - ct, ct + 10, p, ...near(ct)].filter(v => v !== ct && v > 0 && v < 100)
  const d: D46 = { kind, q: `${peso(x)} is ${p} peso${p > 1 ? 's' : ''} and how many centavos?`, fil: c.cue.centavos ?? c.cue.money, hint: 'The two digits after the point are the centavos. ₱5.08 is 5 pesos and 8 centavos.', steps: [`In ${peso(x)}, the digits after the point are ${s2(ct / 100).slice(2)}.`, `That is ${ct} centavo${ct > 1 ? 's' : ''}.`], v: { p, ct } }
  return { skill, key: `ce${p}-${ct}`, answer: ct, options: choices(ct, wrong), data: d }
}

/** One or more hundred grids: full grids first, then `n` hundredths shaded column by column. */
export function Grid({ whole, n, tenths }: { whole: number; n: number; tenths?: boolean }) {
  const s = 11, g = 10 * s, gap = 14
  const grids = whole + 1
  return (
    <svg class="m46-fig m46-grid" viewBox={`0 0 ${grids * (g + gap) - gap + 4} ${g + 4}`} role="img" aria-label={`${whole ? whole + ' full grids and ' : ''}${n} of 100 small squares shaded`}>
      {Array.from({ length: grids }, (_, k) => {
        const x0 = 2 + k * (g + gap), m = k < whole ? 100 : n
        return (
          <g key={k}>
            {Array.from({ length: 100 }, (_, i) => {
              const col = Math.floor(i / 10), row = i % 10
              return <rect key={i} x={x0 + col * s} y={2 + row * s} width={s} height={s} fill={i < m ? '#ffc233' : '#fff6e0'} stroke="#c9a46a" stroke-width=".6" />
            })}
            {Array.from({ length: 11 }, (_, i) => <path key={'l' + i} d={`M${x0 + i * s} 2 v${g}`} stroke="#6b3f12" stroke-width={i % 10 === 0 || tenths ? 1.6 : 0} />)}
            <rect x={x0} y={2} width={g} height={g} fill="none" stroke="#6b3f12" stroke-width="2" />
          </g>
        )
      })}
    </svg>
  )
}

/** Place-value chart with the decimal points lined up. */
function PV({ xs }: { xs: number[] }) {
  return (
    <table class="m46-pv">
      <thead><tr><th>Tens</th><th>Ones</th><th aria-label="decimal point" /><th>Tenths</th><th>Hundredths</th></tr></thead>
      <tbody>{xs.map((x, i) => { const d = dig(x); return <tr key={i}><td>{d[0] || ''}</td><td>{d[1]}</td><td>.</td><td>{d[2]}</td><td>{d[3]}</td></tr> })}</tbody>
    </table>
  )
}

const Draw: Draw = ({ fig }) => {
  if (fig.t === 'grid') return <Grid whole={fig.whole} n={fig.n} tenths={fig.tenths} />
  if (fig.t === 'pv') return <PV xs={fig.xs} />
  return null
}

export const decimalsEngine = engine46({
  make,
  Draw,
  teach: (c: DecimalsContent) => ['grid', pick(['fracdec', 'value']), 'compare'].filter(k => c.kinds.includes(k as Kind)),
  intro: () => ({
    title: 'Tenths and hundredths',
    lines: [
      'Think of ₱1 as 100 centavos. One centavo is one hundredth of a peso: 1/100 = 0.01.',
      'Ten centavos make one tenth of a peso: 10/100 = 1/10 = 0.1.',
      'In the grid, the whole square is 1. Each column is one tenth, and each small square is one hundredth. Here 0.37 is shaded: 3 tenths and 7 hundredths.',
      'After the decimal point come the tenths, then the hundredths.',
    ],
    fig: { t: 'grid', whole: 0, n: 37 },
  }),
  how: 'Answer each question. Sagutin ang bawat tanong.',
})
