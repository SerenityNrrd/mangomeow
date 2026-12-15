// Lesson engines for Grade 7 to 10 math, by the name a skill's `lesson` uses.
// Each skill is a set of question generators (g7.ts to g10.ts) run by one engine shape (kit.tsx).
// Pack content (packs/grade7-math-week*.json to grade10-math-week*.json) picks the kinds of question,
// the names in word problems, and the short Learn pages.
import type { Engine } from '../../parts'
import { makeEngine } from './kit'
import { G7 } from './g7'
import { G8 } from './g8'
import { G9 } from './g9'
import { G10 } from './g10'
import './m710.css'

const WORK = 'Show your working. Ipakita ang solusyon.'
const SOLVE = 'Solve. Show each step. Lutasin. Ipakita ang bawat hakbang.'

export const G710_MATH_ENGINES: Record<string, Engine> = {
  'm710-integers': makeEngine(G7.integers, WORK),
  'm710-expressions': makeEngine(G7.expressions, 'Simplify, evaluate or write the expression. Pasimplehin, hanapin ang halaga, o isulat ang expression.'),
  'm710-equations': makeEngine(G7.equations, SOLVE),
  'm710-inequalities': makeEngine(G7.inequalities, SOLVE),
  'm710-angles': makeEngine(G7.angles, 'Find the angle or the value of x. Hanapin ang anggulo o ang halaga ng x.'),
  'm710-stats': makeEngine(G7.stats, WORK),
  'm710-factoring': makeEngine(G8.factoring, 'Factor completely. Check by multiplying. I-factor nang buo. Suriin sa pagmu-multiply.'),
  'm710-linearfn': makeEngine(G8.linearfn, WORK),
  'm710-systems': makeEngine(G8.systems, SOLVE),
  'm710-probability': makeEngine(G8.probability, 'Write probabilities as fractions in lowest terms. Isulat ang probabilidad bilang fraction sa pinakamababang anyo.'),
  'm710-quadeq': makeEngine(G9.quadeq, SOLVE),
  'm710-quadfn': makeEngine(G9.quadfn, WORK),
  'm710-variation': makeEngine(G9.variation, 'Write the variation equation, find k, then answer. Isulat ang equation, hanapin ang k, saka sagutin.'),
  'm710-radicals': makeEngine(G9.radicals, 'Simplify. Give exact answers. Pasimplehin. Ibigay ang eksaktong sagot.'),
  'm710-trig': makeEngine(G9.trig, 'Give exact answers. No calculator. Ibigay ang eksaktong sagot. Walang calculator.'),
  'm710-sequences': makeEngine(G10.sequences, WORK),
  'm710-polynomials': makeEngine(G10.polynomials, WORK),
  'm710-circles': makeEngine(G10.circles, 'Find the measure. Give a reason. Hanapin ang sukat. Magbigay ng dahilan.'),
  'm710-coord': makeEngine(G10.coord, WORK),
  'm710-counting': makeEngine(G10.counting, WORK),
}
