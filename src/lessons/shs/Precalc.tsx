// Pre-calculus basics for STEM-bound learners (college entrance level): exact trig values of special angles,
// degrees and radians, logarithms and exponential equations, arithmetic and geometric sequences and series,
// circles and parabolas in standard form. All exact, no calculator.
import type { Item } from '../parts'
import { build, M, nearFill, num, nz, opts, pick, plain, poly, Q, rint, signed } from './kit'

type Kind = 'trig' | 'rad' | 'log' | 'logeq' | 'expeq' | 'arith' | 'geom' | 'circle' | 'vertex'
const KINDS: Kind[] = ['trig', 'trig', 'rad', 'log', 'logeq', 'expeq', 'arith', 'geom', 'circle', 'vertex']
const TAG: Record<Kind, string> = { trig: 'Trigonometric values', rad: 'Radian measure', log: 'Logarithms', logeq: 'Logarithmic equations', expeq: 'Exponential equations', arith: 'Arithmetic sequences', geom: 'Geometric sequences', circle: 'Circles', vertex: 'Parabolas' }
interface D { kind: Kind; ask: string; steps: string[]; tip: string }

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a))
/** An angle in degrees as a multiple of π: 150 → "[[5π|6]]". */
function radOf(d: number): string {
  if (d === 0) return '0'
  const g = gcd(d, 180), k = d / g, m = 180 / g
  const top = `${k === 1 ? '' : k}π`
  return m === 1 ? top : `[[${top}|${m}]]`
}
const EXACT: [number, string][] = [[0, '0'], [0.5, '[[1|2]]'], [Math.SQRT2 / 2, '[[√2|2]]'], [Math.sqrt(3) / 2, '[[√3|2]]'], [1, '1'], [Math.sqrt(3) / 3, '[[√3|3]]'], [Math.sqrt(3), '√3']]
function exact(x: number): string {
  if (!Number.isFinite(x) || Math.abs(x) > 1e6) return 'undefined'
  const e = EXACT.find(([v]) => Math.abs(v - Math.abs(x)) < 1e-6)
  if (!e) return num(x)
  return x < -1e-9 && e[1] !== '0' ? '−' + e[1] : e[1]
}
const F = { sin: (d: number) => Math.sin((d * Math.PI) / 180), cos: (d: number) => Math.cos((d * Math.PI) / 180), tan: (d: number) => (Math.abs(Math.cos((d * Math.PI) / 180)) < 1e-9 ? Infinity : Math.tan((d * Math.PI) / 180)) }
const ANGLES = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330]
const ref = (d: number) => { const m = d % 180; return Math.min(m, 180 - m) }
/** 5 + 2 − 1 − 4: a series written with its signs. */
const series = (t: number[]) => t.map((v, i) => (i ? (v < 0 ? ` − ${num(-v)}` : ` + ${num(v)}`) : num(v))).join('')
const quad = (d: number) => (d < 90 ? 'I' : d < 180 ? 'II' : d < 270 ? 'III' : 'IV')

function make(skillId: string, c: any, want?: string): Item {
  const pool = ((c?.kinds as Kind[] | undefined) ?? KINDS).filter(k => KINDS.includes(k))
  const kind: Kind = KINDS.includes(want as Kind) ? (want as Kind) : pick(pool.length ? pool : KINDS)
  const item = (key: string, answer: string | number, options: (string | number)[], d: Omit<D, 'kind'>): Item => ({ skill: skillId, key: kind + ':' + key, answer, options, data: { kind, ...d } satisfies D })

  if (kind === 'trig') {
    const fn = pick(['sin', 'cos', 'tan'] as const), d = pick(ANGLES)
    const ans = exact(F[fn](d))
    const other = fn === 'sin' ? 'cos' : 'sin'
    const neg = ans === '0' || ans === 'undefined' ? '1' : ans.startsWith('−') ? ans.slice(1) : '−' + ans
    const pool2 = ['0', '1', '−1', '[[1|2]]', '−[[1|2]]', '[[√2|2]]', '[[√3|2]]', '−[[√3|2]]', '√3', '[[√3|3]]', 'undefined']
    const useRad = Math.random() < 0.35 && d !== 0
    const angle = useRad ? radOf(d) : `${d}°`
    const r = ref(d)
    return item(`${fn}${d}${useRad}`, ans, opts(ans, [neg, exact(F[other](d)), exact(F[fn](r === 30 ? 60 : r === 60 ? 30 : r + 45))], 4, () => pick(pool2)), {
      ask: `Find the exact value: ${fn} ${angle}`,
      steps: [
        ...(useRad ? [`${angle} = ${d}°`] : []),
        d % 90 === 0 ? `${d}° lies on an axis. On the unit circle the point is (${exact(F.cos(d))}, ${exact(F.sin(d))}): cos is x, sin is y, tan is [[y|x]].` : `${d}° is in quadrant ${quad(d)}, with reference angle ${r}°.`,
        ...(d % 90 === 0 ? [] : [`${fn} ${r}° = ${exact(F[fn](r))}. In quadrant ${quad(d)}, ${fn} is ${F[fn](d) > 0 ? 'positive' : 'negative'}.`]),
        `${fn} ${angle} = ${ans}`,
      ],
      tip: 'Find the reference angle, use the 30°-60°-90° or 45°-45°-90° triangle, then fix the sign by the quadrant (All Students Take Calculus: I all, II sin, III tan, IV cos).',
    })
  }
  if (kind === 'rad') {
    const d = pick([30, 45, 60, 90, 120, 135, 150, 210, 225, 240, 270, 300, 315, 330])
    const toRad = Math.random() < 0.6
    if (toRad) {
      const ans = radOf(d)
      const g = gcd(d, 180)
      const flip = d / g === 1 ? `${180 / g}π` : `[[${180 / g === 1 ? '' : 180 / g}π|${d / g}]]`
      return item(`r${d}`, ans, opts(ans, [flip, radOf(Math.abs(180 - d) || 90), radOf(d + 30 > 359 ? d - 30 : d + 30), radOf(d === 90 ? 45 : 90)]), {
        ask: `Write ${d}° in radians.`,
        steps: ['180° = π radians, so multiply by [[π|180°]].', `${d}° × [[π|180°]] = [[${d}π|180]]`, `Simplify: ${ans}`],
        tip: 'Multiply the degrees by π/180 and simplify the fraction.',
      })
    }
    const s = radOf(d)
    const wrong = [d + 30 > 359 ? d - 30 : d + 30, 180 - d === 0 ? 90 : Math.abs(180 - d), d * 2 > 359 ? d / 2 : d * 2, (d * 180) / 360 + 15]
    return item(`d${d}`, d, opts(d, wrong.filter(x => Number.isInteger(x) && x > 0), 4, nearFill(d, 15)), {
      ask: `Write ${s} radians in degrees.`,
      steps: ['π radians = 180°, so put 180° in place of π.', `${s} → ${plain(s).replace(/^π/, '180°').replace('π', ' × 180°')}`, `= ${d}°`],
      tip: 'Replace π with 180° and work it out.',
    })
  }
  if (kind === 'log' || kind === 'logeq') {
    const [b, k] = pick([[2, rint(1, 6)], [3, rint(1, 4)], [5, rint(1, 3)], [10, rint(1, 4)], [2, -rint(1, 3)], [10, -rint(1, 3)], [4, rint(1, 3)]])
    const x = b ** k
    const xs = k < 0 ? (b === 10 ? String(x) : `[[1|${b ** -k}]]`) : String(x)
    if (kind === 'log') {
      return item(`${b},${k}`, k, opts(k, [-k, k + 1, k - 1, x / b, b * k].filter(v => Number.isInteger(v) && v !== k)), {
        ask: `Find log_{${b}} ${xs}.`,
        steps: [`log_{${b}} ${xs} asks: ${b} to what power gives ${xs}?`, `${b}^{${num(k)}} = ${xs}`, `So log_{${b}} ${xs} = ${num(k)}`],
        tip: `Write ${xs} as a power of ${b}.`,
      })
    }
    const kk = Math.abs(k), X = b ** kk
    return item(`${b},${kk}eq`, X, opts(X, [b * kk, kk ** b, b + kk, X / b].filter(v => Number.isInteger(v) && v !== X), 4, nearFill(X, b)), {
      ask: `Solve for x: log_{${b}} x = ${kk}`,
      steps: ['Rewrite the logarithm as a power: log_{b} x = k means b^{k} = x.', `x = ${b}^{${kk}}`, `x = ${num(X)}`],
      tip: 'A logarithm is an exponent: change log form to power form.',
    })
  }
  if (kind === 'expeq') {
    const b = pick([2, 3, 5]), m = b === 2 ? rint(3, 7) : rint(2, 4), cc = nz(-3, 3)
    const ans = m - cc
    const rhs = b ** m
    const expr = `x${signed(cc)}`
    return item(`${b},${m},${cc}`, ans, opts(ans, [m, m + cc, rhs / b, ans + 1].filter(v => Number.isInteger(v) && v !== ans), 4, nearFill(ans)), {
      ask: `Solve for x: ${b}^{${expr}} = ${rhs}`,
      steps: [`Write ${rhs} as a power of ${b}: ${rhs} = ${b}^{${m}}`, `Same base, so the exponents are equal: ${expr} = ${m}`, `x = ${num(ans)}`],
      tip: `Write both sides as powers of ${b}, then set the exponents equal.`,
    })
  }
  if (kind === 'arith') {
    const a = rint(-10, 20), d = nz(-6, 8), n = rint(10, 30)
    const an = a + (n - 1) * d
    const terms = [0, 1, 2, 3].map(i => a + i * d)
    const seq = terms.map(num).join(', ')
    if (Math.random() < 0.5) {
      return item(`a${a},${d},${n}`, an, opts(an, [a + n * d, n * d, an - d, a + (n - 1) + d].filter(v => v !== an), 4, nearFill(an, Math.abs(d))), {
        ask: `In the arithmetic sequence ${seq}, …, what is the ${n}th term?`,
        steps: [`First term a_{1} = ${num(a)}, common difference d = ${num(d)}`, `a_{n} = a_{1} + (n − 1)d = ${num(a)} + (${n} − 1)(${num(d)})`, `a_{${n}} = ${num(a)} + ${num((n - 1) * d)} = ${num(an)}`],
        tip: 'Use a_n = a_1 + (n − 1)d. The 1st term already counts as one, so multiply d by n − 1.',
      })
    }
    const nn = rint(8, 20), S = (nn * (2 * a + (nn - 1) * d)) / 2
    const last = a + (nn - 1) * d
    return item(`s${a},${d},${nn}`, S, opts(S, [nn * (a + last), (nn * (a + a + nn * d)) / 2, nn * last, S + d].filter(v => Number.isInteger(v) && v !== S), 4, nearFill(S, 10)), {
      ask: `Find the sum of the first ${nn} terms of the arithmetic series ${series(terms)} + …`,
      steps: [`a_{1} = ${num(a)}, d = ${num(d)}, so the ${nn}th term is ${num(a)} + ${nn - 1}(${num(d)}) = ${num(last)}`, `S_{n} = [[n|2]](a_{1} + a_{n}) = [[${nn}|2]](${num(a)} + ${num(last)})`, `S_{${nn}} = ${num(S)}`],
      tip: 'Average the first and last terms, then multiply by how many terms there are.',
    })
  }
  if (kind === 'geom') {
    const a = rint(1, 5), r = pick([2, 3, -2]), n = r === 3 ? rint(4, 6) : rint(5, 8)
    const terms = [0, 1, 2, 3].map(i => a * r ** i)
    const seq = terms.map(num).join(', ')
    if (Math.random() < 0.5) {
      const an = a * r ** (n - 1)
      return item(`g${a},${r},${n}`, an, opts(an, [a * r ** n, a * r ** (n - 2), a * r * (n - 1), -an].filter(v => v !== an), 4, nearFill(an, Math.abs(r))), {
        ask: `In the geometric sequence ${seq}, …, what is the ${n}th term?`,
        steps: [`a_{1} = ${a}, common ratio r = ${num(r)}`, `a_{n} = a_{1} · r^{n − 1} = ${a} · (${num(r)})^{${n - 1}}`, `a_{${n}} = ${a} · ${num(r ** (n - 1))} = ${num(an)}`],
        tip: 'Use a_n = a_1 · r^(n − 1).',
      })
    }
    const S = (a * (r ** n - 1)) / (r - 1)
    return item(`gs${a},${r},${n}`, S, opts(S, [a * r ** n, (a * (r ** (n - 1) - 1)) / (r - 1), a * r ** (n - 1), S + a].filter(v => Number.isInteger(v) && v !== S), 4, nearFill(S, a)), {
      ask: `Find the sum of the first ${n} terms of the geometric series ${series(terms)} + …`,
      steps: [`a_{1} = ${a}, r = ${num(r)}, n = ${n}`, `S_{n} = [[a_{1}(r^{n} − 1)|r − 1]] = [[${a}((${num(r)})^{${n}} − 1)|${num(r)} − 1]] = [[${a}(${num(r ** n)} − 1)|${num(r - 1)}]]`, `S_{${n}} = ${num(S)}`],
      tip: 'Use S_n = a_1(r^n − 1)/(r − 1).',
    })
  }
  if (kind === 'circle') {
    const h = nz(-6, 6), k = nz(-6, 6), r = rint(2, 9)
    const sq = (v: string, s: number) => `(${v}${signed(-s)})^2`
    const f = (x: number, y: number, rr: number) => `center (${num(x)}, ${num(y)}), r = ${rr}`
    const ans = f(h, k, r)
    return item(`${h},${k},${r}`, ans, opts(ans, [f(-h, -k, r), f(h, k, r * r), f(-h, -k, r * r), f(k, h, r)], 4, () => f(h + nz(-2, 2), k, r)), {
      ask: `Find the center and radius of the circle ${sq('x', h)} + ${sq('y', k)} = ${r * r}`,
      steps: ['Standard form: (x − h)^2 + (y − k)^2 = r^2, with center (h, k).', `x${signed(-h)} = x − (${num(h)}), so h = ${num(h)}; y${signed(-k)} = y − (${num(k)}), so k = ${num(k)}.`, `r^2 = ${r * r}, so r = ${r}. Answer: ${ans}.`],
      tip: 'The signs inside the brackets are the opposite of the center. The number on the right is r², not r.',
    })
  }
  const b = 2 * nz(-5, 5), cc = rint(-9, 12)
  const p = -b / 2, q = cc - (b * b) / 4
  const f = (x: number, y: number) => `(${num(x)}, ${num(y)})`
  const ans = f(p, q)
  return item(`${b},${cc}`, ans, opts(ans, [f(-p, q), f(p, cc), f(p, -q), f(-p, cc + (b * b) / 4)], 4, () => f(p, q + nz(-3, 3))), {
    ask: `What is the vertex of the parabola y = ${poly([1, b, cc])}?`,
    steps: [`The vertex is at x = −[[b|2a]] = −[[${num(b)}|2]] = ${num(p)}`, `y = (${num(p)})^2${signed(b)}(${num(p)})${signed(cc)} = ${num(q)}`, `Vertex: ${ans}. (Or complete the square: y = (x${signed(-p)})^2${signed(q)}.)`],
    tip: 'Use x = −b/(2a), then put that x into the equation to get y.',
  })
}

export const precalcEngine = build({
  make: (skill, c, kind) => make(skill.id, c, kind),
  Body: ({ item }) => {
    const d = item.data as D
    return <Q tag={TAG[d.kind]}><p class="shs-stem"><M s={d.ask} /></p></Q>
  },
  steps: it => (it.data as D).steps,
  hint: it => (it.data as D).tip,
  text: it => plain((it.data as D).ask),
  print: it => <M s={(it.data as D).ask} />,
  sheet: { how: 'Exact answers, no calculator. Show your solution.', blank: true },
  input: it => (typeof it.answer === 'number' ? { type: 'number' } : {}),
  show: (v, it) => (typeof v === 'number' ? ((it.data as D).kind === 'rad' ? `${num(v)}°` : num(v)) : v),
})
