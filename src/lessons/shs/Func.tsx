// General Mathematics, functions: evaluate, shift, compose, invert, piecewise functions and their domain.
// Every question is made from random numbers, and the wrong choices come from the usual slips
// (squaring a negative wrongly, composing in the wrong order, undoing in the wrong order, using the wrong piece).
import type { Item } from '../parts'
import { build, M, nearFill, num, nz, opts, pick, plain, poly, Q, rint, signed } from './kit'

type Kind = 'eval' | 'shift' | 'comp' | 'compx' | 'inv' | 'invval' | 'piece' | 'domain' | 'rate'
const KINDS: Kind[] = ['eval', 'shift', 'comp', 'compx', 'inv', 'invval', 'piece', 'domain', 'rate']
const TAG: Record<Kind, string> = {
  eval: 'Evaluate a function', shift: 'Evaluate at an expression', comp: 'Composite function', compx: 'Composite function',
  inv: 'Inverse function', invval: 'Inverse function', piece: 'Piecewise function', domain: 'Domain', rate: 'Piecewise function in context',
}

interface Piece { f: string; cond: string }
interface D { kind: Kind; ask: string; defs: string[]; pieces?: Piece[]; ctx?: string; steps: string[]; tip: string }

const val = (cs: number[], x: number) => cs.reduce((s, c) => s * x + c, 0)
/** a(k)² + b(k) + c with k put in, written out. */
function subst(cs: number[], k: number): string {
  const deg = cs.length - 1
  const parts: string[] = []
  cs.forEach((c, i) => {
    const p = deg - i
    if (!c) return
    const a = Math.abs(c)
    const body = p === 0 ? String(a) : `${a === 1 ? '' : a}(${num(k)})${p > 1 ? '^' + p : ''}`
    parts.push(parts.length ? `${c < 0 ? ' − ' : ' + '}${body}` : `${c < 0 ? '−' : ''}${body}`)
  })
  return parts.join('')
}

const RATES = [
  { en: (b: number, q: number, r: number) => `In one town, a tricycle ride costs ₱${b} for the first ${q} km and ₱${r} for each kilometer after that. The fare for a ride of x km is f(x).`, unit: 'km', q: [3, 4, 5], b: [20, 25, 30], r: [5, 6, 8], what: 'km' },
  { en: (b: number, q: number, r: number) => `A barangay water bill is ₱${b} for the first ${q} cubic meters and ₱${r} for each cubic meter after that. The bill for x cubic meters is f(x).`, unit: 'cubic meters', q: [10], b: [150, 200, 250], r: [25, 30, 35], what: 'cubic meters' },
  { en: (b: number, q: number, r: number) => `A mall's parking fee is ₱${b} for the first ${q} hours and ₱${r} for each hour after that. The fee for x hours is f(x).`, unit: 'hours', q: [2, 3], b: [40, 50, 60], r: [10, 15, 20], what: 'hours' },
  { en: (b: number, q: number, r: number) => `A printing shop charges ₱${b} for the first ${q} pages and ₱${r} for each page after that. The charge for x pages is f(x).`, unit: 'pages', q: [10, 20], b: [30, 50], r: [2, 3], what: 'pages' },
]

function make(skillId: string, c: any, want?: string): Item {
  const pool = (c?.kinds as Kind[] | undefined)?.filter(k => KINDS.includes(k)) ?? KINDS
  const kind: Kind = KINDS.includes(want as Kind) ? (want as Kind) : pick(pool.length ? pool : KINDS)
  const item = (key: string, answer: string | number, options: (string | number)[], d: Omit<D, 'kind'>): Item => ({ skill: skillId, key: kind + ':' + key, answer, options, data: { kind, ...d } satisfies D })

  if (kind === 'eval') {
    const cs = [pick([1, 2, 3, -1, -2]), rint(-6, 6), rint(-9, 9)]
    const k = nz(-4, 4)
    const ans = val(cs, k)
    const wrong = [cs[0] * -(k * k) + cs[1] * k + cs[2], val([cs[0], -cs[1], cs[2]], k), ans - cs[2], cs[0] * cs[0] * k * k + cs[1] * k + cs[2]]
    return item(`${cs}|${k}`, ans, opts(ans, wrong, 4, nearFill(ans)), {
      ask: `f(x) = ${poly(cs)}. Find f(${num(k)}).`, defs: [`f(x) = ${poly(cs)}`],
      steps: [`Put ${num(k)} in place of every x: f(${num(k)}) = ${subst(cs, k)}`, `Square first: (${num(k)})^2 = ${k * k}. A negative number squared is positive.`, `Multiply, then add from left to right: f(${num(k)}) = ${num(ans)}`],
      tip: `Put ${num(k)} in place of x, in brackets, and square before you multiply.`,
    })
  }
  if (kind === 'shift') {
    const a = rint(2, 6), b = nz(-9, 9), h = nz(-4, 4)
    const ans = poly([a, a * h + b])
    const wrong = [poly([a, b + h]), poly([a, a * h]), poly([a + h, b]), poly([a, b - a * h])]
    return item(`${a},${b},${h}`, ans, opts(ans, wrong, 4, () => poly([a, a * h + b + nz(-3, 3)])), {
      ask: `f(x) = ${poly([a, b])}. Which expression is f(x${signed(h)})?`, defs: [`f(x) = ${poly([a, b])}`],
      steps: [`Put (x${signed(h)}) in place of x: f(x${signed(h)}) = ${a}(x${signed(h)})${signed(b)}`, `Multiply out the bracket: ${a}x${signed(a * h)}${signed(b)}`, `Combine the numbers: ${ans}`],
      tip: 'Replace x with the whole expression in brackets, then multiply the bracket out.',
    })
  }
  if (kind === 'comp' || kind === 'compx') {
    for (;;) {
      const a = nz(-4, 5), b = nz(-6, 6), cc = nz(-4, 4), d = nz(-6, 6)
      if (Math.abs(a) === 1 && Math.abs(cc) === 1) continue
      const F = [a, b], G = [cc, d]
      const fog = (x: number) => val(F, val(G, x)), gof = (x: number) => val(G, val(F, x))
      const fName = `f(x) = ${poly(F)}`, gName = `g(x) = ${poly(G)}`
      if (kind === 'compx') {
        const ans = poly([a * cc, a * d + b]), other = poly([a * cc, cc * b + d])
        if (ans === other) continue
        const wrong = [other, poly([a * cc, b + d]), poly([a + cc, b + d]), poly([a * cc, b * d])]
        return item(`${F}|${G}`, ans, opts(ans, wrong, 4, () => poly([a * cc, a * d + b + nz(-3, 3)])), {
          ask: `${fName} and ${gName}. Which expression is f(g(x))?`, defs: [fName, gName],
          steps: [`f(g(x)) means: put g(x) into f. Write f with (${poly(G)}) in place of x: ${a === 1 ? '' : a === -1 ? '−' : num(a)}(${poly(G)})${signed(b)}`, `Multiply out: ${poly([a * cc, a * d])}${signed(b)}`, `Combine: f(g(x)) = ${ans}. (Doing it the other way, g(f(x)) = ${other}, is a different function.)`],
          tip: 'Work from the inside out: g(x) goes inside f.',
        })
      }
      const k = nz(-3, 3)
      const flip = Math.random() < 0.4
      const ans = flip ? gof(k) : fog(k)
      const other = flip ? fog(k) : gof(k)
      if (ans === other) continue
      const inner = flip ? val(F, k) : val(G, k)
      const outer = flip ? 'g' : 'f', inName = flip ? 'f' : 'g'
      const wrong = [other, val(F, k) * val(G, k), val(F, k) + val(G, k), inner]
      return item(`${F}|${G}|${k}|${flip}`, ans, opts(ans, wrong, 4, nearFill(ans)), {
        ask: `${fName} and ${gName}. Find ${outer}(${inName}(${num(k)})).`, defs: [fName, gName],
        steps: [`Inside first: ${inName}(${num(k)}) = ${subst(flip ? F : G, k)} = ${num(inner)}`, `Then put that into ${outer}: ${outer}(${num(inner)}) = ${subst(flip ? G : F, inner)}`, `${outer}(${inName}(${num(k)})) = ${num(ans)}`],
        tip: `Find ${inName}(${num(k)}) first, then put the result into ${outer}.`,
      })
    }
  }
  if (kind === 'inv') {
    const a = rint(2, 6), b = nz(-9, 9)
    const m = Math.abs(b), s = b > 0 ? '−' : '+', s2 = b > 0 ? '+' : '−'
    const ans = `[[x ${s} ${m}|${a}]]`
    const wrong = [`[[x ${s2} ${m}|${a}]]`, `${a}x ${s} ${m}`, `[[x|${a}]] ${s} ${m}`]
    return item(`${a},${b}`, ans, opts(ans, wrong), {
      ask: `f(x) = ${poly([a, b])}. Which is the inverse function, f^{−1}(x)?`, defs: [`f(x) = ${poly([a, b])}`],
      steps: [`Write y = ${poly([a, b])}, then swap x and y: x = ${poly([a, b], 'y')}`, `Undo the ${b > 0 ? 'adding' : 'subtracting'} first: x ${s} ${m} = ${a}y`, `Then undo the multiplying: y = ${ans}, so f^{−1}(x) = ${ans}`],
      tip: 'Swap x and y, then solve for y. Undo the operations in reverse order: the adding or subtracting first, then the multiplying.',
    })
  }
  if (kind === 'invval') {
    const a = nz(-5, 6), b = nz(-9, 9), mm = nz(-5, 6)
    if (Math.abs(a) === 1) return make(skillId, c, kind)
    const k = a * mm + b
    const wrong = [a * k + b, k - b, (k + b) / a, mm + 1, -mm]
    return item(`${a},${b},${k}`, mm, opts(mm, wrong.filter(Number.isInteger), 4, nearFill(mm)), {
      ask: `f(x) = ${poly([a, b])}. Find f^{−1}(${num(k)}).`, defs: [`f(x) = ${poly([a, b])}`],
      steps: [`f^{−1}(${num(k)}) is the x that f sends to ${num(k)}. Solve ${poly([a, b])} = ${num(k)}.`, `${poly([a, 0])} = ${num(k)}${signed(-b)} = ${num(k - b)}`, `x = ${num(k - b)} ÷ ${num(a)} = ${num(mm)}. Check: f(${num(mm)}) = ${num(k)}.`],
      tip: `Find the x with f(x) = ${num(k)}: set ${poly([a, b])} equal to ${num(k)} and solve.`,
    })
  }
  if (kind === 'piece') {
    const t1 = rint(-3, 1), t2 = t1 + rint(2, 4)
    const e1 = Math.random() < 0.5, e2 = Math.random() < 0.5
    const forms = [[pick([1, -1, 2]), rint(-5, 5)], [1, 0, rint(-4, 4)], [rint(-6, 9)], [pick([2, 3, -2]), rint(-4, 6)]]
    const [p0, p1, p2] = [forms[0], pick([forms[1], forms[3]]), forms[2]]
    const P = [p0, p1, p2]
    const conds = [e1 ? `x ≤ ${num(t1)}` : `x < ${num(t1)}`, `${num(t1)} ${e1 ? '<' : '≤'} x ${e2 ? '≤' : '<'} ${num(t2)}`, e2 ? `x > ${num(t2)}` : `x ≥ ${num(t2)}`]
    const which = (k: number) => (k < t1 || (k === t1 && e1) ? 0 : k < t2 || (k === t2 && e2) ? 1 : 2)
    const k = pick([t1, t2, t1 - rint(1, 2), t2 + rint(1, 2), rint(t1 + 1, t2 - 1)])
    const w = which(k)
    const ans = val(P[w], k)
    const wrong = [0, 1, 2].filter(i => i !== w).map(i => val(P[i], k))
    const pieces = P.map((p, i) => ({ f: poly(p), cond: conds[i] }))
    return item(`${P.join('|')}|${t1},${t2},${e1},${e2},${k}`, ans, opts(ans, [...wrong, ans + 1, ans - 1], 4, nearFill(ans)), {
      ask: `Find f(${num(k)}).`, defs: [], pieces,
      steps: [`Find the piece whose condition ${num(k)} meets: ${conds[w].replace(/x/g, num(k))} is true.`, `Use only that piece: f(x) = ${poly(P[w])}`, `f(${num(k)}) = ${P[w].length > 1 ? subst(P[w], k) + ' = ' : ''}${num(ans)}`],
      tip: `Check each condition with x = ${num(k)}. Watch < and ≤ at the boundary.`,
    })
  }
  if (kind === 'domain') {
    const a = nz(-7, 7), n = rint(1, 9)
    if (Math.random() < 0.5) {
      const wrong = [-a, 0, n, a + 1].filter(v => v !== a)
      return item(`r${a},${n}`, a, opts(a, wrong, 4, nearFill(a)), {
        ask: `f(x) = [[${n}|x${signed(-a)}]]. Which value of x is NOT in the domain of f?`, defs: [],
        steps: [`A fraction cannot have 0 as its denominator.`, `x${signed(-a)} = 0 when x = ${num(a)}.`, `So x = ${num(a)} is not in the domain. Every other real number is.`],
        tip: 'Look for the x that makes the denominator 0.',
      })
    }
    const ans = a - rint(1, 5)
    const wrong = [a, a + rint(1, 3), a + rint(4, 9)]
    return item(`s${a},${ans}`, ans, opts(ans, wrong), {
      ask: `f(x) = √(x${signed(-a)}). Which value of x is NOT in the domain of f? (Real numbers only.)`, defs: [],
      steps: [`The number under √ cannot be negative: x${signed(-a)} ≥ 0.`, `So x ≥ ${num(a)}.`, `${num(ans)} is less than ${num(a)}, so it is not in the domain.`],
      tip: 'The number under the square root sign must be 0 or more.',
    })
  }
  // A charge with a flat part and a rate after it: a piecewise function in a real setting.
  const R = pick(RATES)
  const q = pick(R.q), b = pick(R.b), r = pick(R.r)
  const x = pick([rint(1, q), q + rint(1, 8), q + rint(1, 8)])
  const ans = x <= q ? b : b + r * (x - q)
  const wrong = [b + r * x, x <= q ? b + r : b, b + r * (x - q + 1), r * Math.max(1, x - q)]
  return item(`${R.unit}${q},${b},${r},${x}`, ans, opts(ans, wrong, 4, nearFill(ans, r)), {
    ask: `Find f(${x}): the charge for ${x} ${R.what}.`, ctx: R.en(b, q, r), defs: [],
    pieces: [{ f: String(b), cond: `0 < x ≤ ${q}` }, { f: `${b} + ${r}(x − ${q})`, cond: `x > ${q}` }],
    steps: x <= q
      ? [`${x} is not more than ${q}, so use the first piece.`, `f(${x}) = ${b}`]
      : [`${x} is more than ${q}, so use the second piece.`, `Only the ${R.what} after the first ${q} cost extra: ${x} − ${q} = ${x - q}.`, `f(${x}) = ${b} + ${r}(${x - q}) = ${b} + ${r * (x - q)} = ${ans}`],
    tip: `Only the part above ${q} is charged at ₱${r} each.`,
  })
}

function Pieces({ pieces }: { pieces: Piece[] }) {
  return (
    <div class="shs-piece" role="group" aria-label="f(x) is defined in pieces">
      <span class="shs-fx"><M s="f(x) =" /></span>
      <table><tbody>{pieces.map((p, i) => <tr key={i}><td><M s={p.f} /></td><td>if <M s={p.cond} /></td></tr>)}</tbody></table>
    </div>
  )
}

const textOf = (d: D) => [d.ctx, ...d.defs.filter(x => !d.ask.includes(x)), d.pieces ? 'f(x) = ' + d.pieces.map(p => `${p.f} if ${p.cond}`).join('; ') + '.' : '', d.ask].filter(Boolean).join(' ')

export const funcEngine = build({
  make: (skill, c, kind) => make(skill.id, c, kind),
  Body({ item }) {
    const d = item.data as D
    return (
      <Q tag={TAG[d.kind]}>
        {d.ctx && <p class="shs-ctx">{d.ctx}</p>}
        {d.pieces && <Pieces pieces={d.pieces} />}
        <p class="shs-stem"><M s={d.ask} /></p>
      </Q>
    )
  },
  steps: it => (it.data as D).steps,
  hint: it => (it.data as D).tip,
  text: it => plain(textOf(it.data as D)),
  print: it => <M s={textOf(it.data as D)} />,
  sheet: { how: 'Work it out on paper, then write the answer.', blank: true },
  input: it => (typeof it.answer === 'number' ? { type: 'number' } : {}),
  show: (v, it) => (typeof v === 'number' ? ((it.data as D).kind === 'rate' ? '₱' + v.toLocaleString('en-US') : num(v)) : v),
})
