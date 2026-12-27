import type { Skill } from './skills.js'

// Grade 7 to 10 mathematics (Junior High School). Data only. Order inside a grade is the suggested order.
// Lessons: src/lessons/g710/math (engines 'm710-…'); content: packs/grade7-math-week*.json to grade10-math-week*.json.
export const G710_MATH: Skill[] = [
  { id: 'g7-integers', subject: 'math', stage: 'g7', title: 'Integers and rational numbers', sub: 'Grade 7, operations and order', lesson: 'm710-integers', pack: 'grade7-math-week1' },
  { id: 'g7-expressions', subject: 'math', stage: 'g7', title: 'Algebraic expressions', sub: 'Grade 7, evaluate and simplify', lesson: 'm710-expressions', pack: 'grade7-math-week1' },
  { id: 'g7-linear-eq', subject: 'math', stage: 'g7', title: 'Linear equations', sub: 'Grade 7, solve and word problems', lesson: 'm710-equations', pack: 'grade7-math-week2' },
  { id: 'g7-inequalities', subject: 'math', stage: 'g7', title: 'Linear inequalities', sub: 'Grade 7, solve and graph', lesson: 'm710-inequalities', pack: 'grade7-math-week2' },
  { id: 'g7-angles', subject: 'math', stage: 'g7', title: 'Lines and angles', sub: 'Grade 7, angle pairs and parallel lines', lesson: 'm710-angles', pack: 'grade7-math-week3' },
  { id: 'g7-statistics', subject: 'math', stage: 'g7', title: 'Mean, median and mode', sub: 'Grade 7, statistics', lesson: 'm710-stats', pack: 'grade7-math-week3' },
  { id: 'g8-factoring', subject: 'math', stage: 'g8', title: 'Factoring', sub: 'Grade 8, common factor, squares, trinomials', lesson: 'm710-factoring', pack: 'grade8-math-week1' },
  { id: 'g8-linear-functions', subject: 'math', stage: 'g8', title: 'Linear functions and graphs', sub: 'Grade 8, slope and intercepts', lesson: 'm710-linearfn', pack: 'grade8-math-week1' },
  { id: 'g8-systems', subject: 'math', stage: 'g8', title: 'Systems of linear equations', sub: 'Grade 8, two equations, two unknowns', lesson: 'm710-systems', pack: 'grade8-math-week2' },
  { id: 'g8-probability', subject: 'math', stage: 'g8', title: 'Probability of simple events', sub: 'Grade 8, outcomes and chance', lesson: 'm710-probability', pack: 'grade8-math-week2' },
  { id: 'g9-quadratic-eq', subject: 'math', stage: 'g9', title: 'Quadratic equations', sub: 'Grade 9, factoring and the formula', lesson: 'm710-quadeq', pack: 'grade9-math-week1' },
  { id: 'g9-quadratic-fn', subject: 'math', stage: 'g9', title: 'Quadratic functions', sub: 'Grade 9, vertex, axis and graph', lesson: 'm710-quadfn', pack: 'grade9-math-week1' },
  { id: 'g9-variation', subject: 'math', stage: 'g9', title: 'Variation', sub: 'Grade 9, direct, inverse and joint', lesson: 'm710-variation', pack: 'grade9-math-week2' },
  { id: 'g9-radicals', subject: 'math', stage: 'g9', title: 'Radicals', sub: 'Grade 9, simplify and operate', lesson: 'm710-radicals', pack: 'grade9-math-week2' },
  { id: 'g9-trig-ratios', subject: 'math', stage: 'g9', title: 'Trigonometric ratios', sub: 'Grade 9, right triangles and special angles', lesson: 'm710-trig', pack: 'grade9-math-week3' },
  { id: 'g10-sequences', subject: 'math', stage: 'g10', title: 'Sequences and series', sub: 'Grade 10, arithmetic and geometric', lesson: 'm710-sequences', pack: 'grade10-math-week1' },
  { id: 'g10-polynomials', subject: 'math', stage: 'g10', title: 'Polynomial division', sub: 'Grade 10, remainder and factor theorems', lesson: 'm710-polynomials', pack: 'grade10-math-week1' },
  { id: 'g10-circles', subject: 'math', stage: 'g10', title: 'Circles', sub: 'Grade 10, arcs, chords and angles', lesson: 'm710-circles', pack: 'grade10-math-week2' },
  { id: 'g10-coordinate-geo', subject: 'math', stage: 'g10', title: 'Coordinate geometry', sub: 'Grade 10, distance, midpoint, circles', lesson: 'm710-coord', pack: 'grade10-math-week2' },
  { id: 'g10-counting', subject: 'math', stage: 'g10', title: 'Permutations and combinations', sub: 'Grade 10, counting ways', lesson: 'm710-counting', pack: 'grade10-math-week3' },
]
