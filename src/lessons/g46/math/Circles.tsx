// Circles (Grade 6): radius and diameter, circumference and area with π as 3.14 or as 22/7 (when the radius is a multiple
// of 7, so the answer comes out whole), and word problems (a bilao's rim, a round table top, a tricycle wheel, a well cover).
import { choices, engine46, fmt, names2, near, pick, r4, rand, T, type D46, type Draw } from './kit'
import type { Item } from '../../parts'

type Kind = 'parts' | 'circ' | 'circ227' | 'area' | 'area227' | 'word'
interface Story { op: 'circ' | 'area' | 'turns' | 'parts'; en: string; unit: 'cm' | 'm'; r: [number, number]; given: 'r' | 'd'; pi?: '3.14' | '22/7' }
export interface CirclesContent { kinds: Kind[]; cue: Record<string, string>; names: string[]; stories: Story[] }

interface Fig { r: number; given: 'r' | 'd'; u: string; q?: boolean }

/** Circumference or area of a circle, with π as 3.14 or 22/7; rounded to hundredths. */
function solve(what: 'circ' | 'area', r: number, pi: '3.14' | '22/7', u: string) {
  const p = pi === '3.14' ? 3.14 : 22 / 7
  const ans = r4(what === 'circ' ? p * 2 * r : p * r * r)
  const d = 2 * r
  // Using r for d (or d for r), mixing up the two formulas, and 2 × r × r.
  const wrong = what === 'circ'
    ? [r4(p * r), r4(p * r * r), r4(2 * d), r4(p * d * d), r4(ans * 2)]
    : [r4(p * d), r4(p * d * d), r4(p * 2 * r), r4(2 * p * r * r), r4(ans * 2)]
  const ps = pi === '3.14' ? '3.14' : '22/7'
  const steps = what === 'circ'
    ? [`C = π × d. The diameter is ${fmt(d)} ${u}.`, `C = ${ps} × ${fmt(d)} = ${fmt(ans)} ${u}`]
    : [`A = π × r × r. The radius is ${fmt(r)} ${u}.`, `A = ${ps} × ${fmt(r)} × ${fmt(r)} = ${ps} × ${fmt(r * r)} = ${fmt(ans)} ${u}²`]
  return { ans, wrong: wrong.filter(x => x > 0 && x !== ans), steps }
}

function make(skill: string, c: CirclesContent, force?: string): Item {
  const kind = (force ?? pick(c.kinds)) as Kind
  const fil = c.cue[kind]
  const u = pick(['cm', 'cm', 'm'])
  if (kind === 'parts') {
    const r = rand(2, 30), toD = Math.random() < 0.5
    const ans = toD ? 2 * r : r
    const wrong = toD ? [r, 4 * r, r + 2, r4(3.14 * r)] : [2 * r, 4 * r, r + 1, r * 2 - 2]
    const d: D46 = { kind, q: toD ? `The radius of a circle is ${r} ${u}. What is its diameter?` : `The diameter of a circle is ${2 * r} ${u}. What is its radius?`, fil, fig: { r, given: toD ? 'r' : 'd', u } satisfies Fig, figTest: true, unit: u, hint: 'The diameter goes all the way across, through the center. It is 2 radii long.', steps: [toD ? `d = 2 × r = 2 × ${r} = ${2 * r} ${u}` : `r = d ÷ 2 = ${2 * r} ÷ 2 = ${r} ${u}`], v: { r } }
    return { skill, key: `p${r}${toD}${u}`, answer: ans, options: choices(ans, wrong.filter(x => x !== ans && x > 0)), data: d }
  }
  const what = kind === 'circ' || kind === 'circ227' ? 'circ' : kind === 'area' || kind === 'area227' ? 'area' : null
  if (what) {
    const pi = kind.endsWith('227') ? '22/7' : '3.14'
    // With 22/7 the diameter is a multiple of 7, so the answers stay exact (r = 3.5 gives C = 22, A = 38.5).
    const r = pi === '22/7' ? 3.5 * rand(1, 12) : rand(1, 25)
    const given = Math.random() < 0.5 ? 'r' : 'd'
    const S = solve(what, r, pi, u)
    const sq = what === 'area' ? '²' : ''
    const d: D46 = {
      kind, q: `${given === 'r' ? `The radius is ${r} ${u}` : `The diameter is ${2 * r} ${u}`}. Use π = ${pi}. What is the ${what === 'circ' ? 'circumference' : 'area'} of the circle, in ${u}${sq}?`, fil,
      fig: { r, given, u } satisfies Fig, figTest: true, unit: u + sq,
      hint: what === 'circ' ? `Circumference = π × diameter.${given === 'r' ? ' Double the radius first.' : ''}` : `Area = π × radius × radius.${given === 'd' ? ' Halve the diameter first.' : ''}`,
      steps: S.steps, v: { r, given },
    }
    return { skill, key: `${kind}${r}${given}${u}`, answer: S.ans, options: choices(S.ans, S.wrong), data: d }
  }
  const si = rand(0, c.stories.length - 1)
  const s = c.stories[si]
  const pi = s.pi ?? '3.14'
  const r = pi === '22/7' ? 7 * rand(Math.max(1, Math.ceil(s.r[0] / 7)), Math.max(1, Math.floor(s.r[1] / 7))) : rand(s.r[0], s.r[1])
  const [name] = names2(c.names)
  const vals = { name, r, d: 2 * r, u: s.unit, pi }
  let ans: number, wrong: number[], steps: string[], hint: string, unit: string
  if (s.op === 'turns') {
    const n = rand(5, 20) * 10
    const S = solve('circ', r, pi, s.unit)
    ans = r4(S.ans * n); wrong = [r4(S.ans), r4(S.ans * n / 2), ...S.wrong.map(x => r4(x * n))]
    steps = [...S.steps, `One turn goes ${fmt(S.ans)} ${s.unit}. ${n} turns: ${fmt(S.ans)} × ${n} = ${fmt(ans)} ${s.unit}`]
    hint = 'One turn of the wheel rolls its circumference. Find it, then multiply by the number of turns.'
    unit = s.unit
    Object.assign(vals, { n })
  } else if (s.op === 'parts') {
    ans = s.given === 'r' ? 2 * r : r; wrong = [s.given === 'r' ? r : 2 * r, 4 * r, ...near(ans)]
    steps = [s.given === 'r' ? `d = 2 × ${r} = ${2 * r}` : `r = ${2 * r} ÷ 2 = ${r}`]; hint = 'The diameter is twice the radius.'; unit = s.unit
  } else {
    const S = solve(s.op, r, pi, s.unit)
    ans = S.ans; wrong = S.wrong; steps = S.steps
    hint = s.op === 'circ' ? 'The distance around a circle is its circumference: π × diameter.' : 'The space a circle covers is its area: π × radius × radius.'
    unit = s.op === 'area' ? `${s.unit}²` : s.unit
  }
  const d: D46 = { kind, q: T(s.en, vals), fil: c.cue[s.op] ?? fil, fig: { r, given: s.given, u: s.unit } satisfies Fig, hint, steps, unit, v: { si } }
  return { skill, key: `w${si}-${r}-${ans}`, answer: ans, options: choices(ans, wrong.filter(x => x > 0 && x !== ans)), data: d }
}

/** A circle with its center, and the radius or the diameter drawn and labeled. */
function Circle({ f }: { f: Fig }) {
  const R = 70, cx = 100, cy = 84
  const lab = `${f.given === 'r' ? fmt(f.r) : fmt(2 * f.r)} ${f.u}`
  return (
    <svg class="m46-fig m46-circle" viewBox="0 0 200 168" role="img" aria-label={`A circle with ${f.given === 'r' ? 'radius' : 'diameter'} ${lab}`}>
      <circle cx={cx} cy={cy} r={R} fill="#fff6e0" stroke="#6b3f12" stroke-width="2.5" />
      <circle cx={cx} cy={cy} r="3.5" fill="#6b3f12" />
      {f.given === 'r'
        ? <path d={`M${cx} ${cy} L${cx + R * 0.94} ${cy - R * 0.34}`} stroke="#c06a2b" stroke-width="3" />
        : <path d={`M${cx - R} ${cy} L${cx + R} ${cy}`} stroke="#c06a2b" stroke-width="3" />}
      <text x={f.given === 'r' ? cx + R * 0.45 : cx} y={f.given === 'r' ? cy - R * 0.22 - 8 : cy - 8} text-anchor="middle" font-size="14" font-weight="700" fill="currentColor">{lab}</text>
      <text x={cx} y={cy + 22} text-anchor="middle" font-size="11" fill="currentColor">{f.given === 'r' ? 'radius' : 'diameter'}</text>
    </svg>
  )
}

const Draw: Draw = ({ fig }) => <Circle f={fig} />

export const circlesEngine = engine46({
  make,
  Draw,
  teach: c => ['parts', 'circ', c.kinds.includes('area227') ? 'area227' : 'area'],
  intro: () => ({
    title: 'Around and across a circle',
    lines: [
      'Wrap a string around a round plate or a bilao, then lay the string straight. Compare it with the distance across the middle.',
      'The string is always a little more than 3 times the distance across. That number is π (pi), about 3.14 or 22/7.',
      'The distance across, through the center, is the diameter (d). Half of it is the radius (r).',
      'Circumference = π × d. Area = π × r × r: how many unit squares the circle covers.',
    ],
    fig: { r: 7, given: 'r', u: 'cm' },
  }),
  how: 'Solve. Use π = 3.14 or 22/7 as given. Write the unit.',
})
