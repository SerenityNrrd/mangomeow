// Grade 4, 5 and 6 math skills. Data only (the server reads it too).
// Order within a grade is the suggested order. Engines are in src/lessons/g46/math, content in packs/grade4-math-week*.json,
// packs/grade5-math-week*.json and packs/grade6-math-week*.json.
import type { Skill } from './skills.js'

export const G46_MATH: Skill[] = [
  // Grade 4: multiplying and dividing larger numbers, factors and multiples, adding and subtracting fractions,
  // decimals (tenths and hundredths), and area and perimeter.
  { id: 'g4-muldiv', subject: 'math', stage: 'g4', title: 'Multiplying and dividing big numbers', sub: 'Area model, long division', lesson: 'm46-muldiv', pack: 'grade4-math-week1' },
  { id: 'g4-factors', subject: 'math', stage: 'g4', title: 'Factors and multiples', sub: 'Prime, composite, GCF, LCM', lesson: 'm46-factors', pack: 'grade4-math-week1' },
  { id: 'g4-fracadd', subject: 'math', stage: 'g4', title: 'Adding and subtracting fractions', sub: 'Like, unlike, mixed numbers', lesson: 'm46-fracadd', pack: 'grade4-math-week2' },
  { id: 'g4-decimals', subject: 'math', stage: 'g4', title: 'Decimals', sub: 'Tenths and hundredths', lesson: 'm46-decimals', pack: 'grade4-math-week2' },
  { id: 'g4-area', subject: 'math', stage: 'g4', title: 'Area and perimeter', sub: 'Rectangles and L-shapes', lesson: 'm46-area', pack: 'grade4-math-week3' },
  // Grade 5: multiplying and dividing fractions, decimal operations, ratio and percent with bar models,
  // volume, and line graphs.
  { id: 'g5-fracmul', subject: 'math', stage: 'g5', title: 'Multiplying and dividing fractions', sub: 'Fraction of a number, ×, ÷', lesson: 'm46-fracmul', pack: 'grade5-math-week1' },
  { id: 'g5-decops', subject: 'math', stage: 'g5', title: 'Working with decimals', sub: 'Add, subtract, multiply, divide', lesson: 'm46-decops', pack: 'grade5-math-week1' },
  { id: 'g5-pctratio', subject: 'math', stage: 'g5', title: 'Ratio and percent', sub: 'Bar models, out of 100', lesson: 'm46-pct5', pack: 'grade5-math-week2' },
  { id: 'g5-volume', subject: 'math', stage: 'g5', title: 'Volume', sub: 'Cubes and rectangular prisms', lesson: 'm46-volume', pack: 'grade5-math-week2' },
  { id: 'g5-linegraph', subject: 'math', stage: 'g5', title: 'Line graphs', sub: 'Reading change over time', lesson: 'm46-linegraph', pack: 'grade5-math-week3' },
  // Grade 6: ratio, proportion and rates, percent problems, circles, integers, algebraic expressions, probability.
  { id: 'g6-ratio', subject: 'math', stage: 'g6', title: 'Ratio, proportion and rates', sub: 'Ratio tables, speed', lesson: 'm46-ratio', pack: 'grade6-math-week1' },
  { id: 'g6-percent', subject: 'math', stage: 'g6', title: 'Percent problems', sub: 'Discount, VAT, increase', lesson: 'm46-pct6', pack: 'grade6-math-week1' },
  { id: 'g6-circles', subject: 'math', stage: 'g6', title: 'Circles', sub: 'Circumference and area', lesson: 'm46-circles', pack: 'grade6-math-week2' },
  { id: 'g6-integers', subject: 'math', stage: 'g6', title: 'Integers', sub: 'Number line, add, subtract', lesson: 'm46-integers', pack: 'grade6-math-week2' },
  { id: 'g6-algebra', subject: 'math', stage: 'g6', title: 'Algebraic expressions', sub: 'Letters for numbers', lesson: 'm46-algebra', pack: 'grade6-math-week3' },
  { id: 'g6-probability', subject: 'math', stage: 'g6', title: 'Probability', sub: 'Chance as a fraction', lesson: 'm46-prob', pack: 'grade6-math-week3' },
]
