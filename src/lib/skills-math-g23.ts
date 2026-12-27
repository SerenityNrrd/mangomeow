// Grade 2 and Grade 3 math skills. Data only (the server reads it too).
// Order within a grade is the suggested order. Engines are in src/lessons/g23/math, content in packs/grade2-math-week*.json
// and packs/grade3-math-week*.json.
import type { Skill } from './skills.js'

export const G23_MATH: Skill[] = [
  // Grade 2: numbers to 1,000, adding and subtracting with regrouping, word problems with bar models,
  // multiplication and division meaning (2, 3, 4, 5, 10), unit fractions, and time.
  { id: 'g2-place1000', subject: 'math', stage: 'g2', title: 'Numbers to 1,000', sub: 'Hundreds, tens and ones', lesson: 'm23-place', pack: 'grade2-math-week1' },
  { id: 'g2-addsub100', subject: 'math', stage: 'g2', title: 'Adding and subtracting to 100', sub: 'Carrying and borrowing', lesson: 'm23-addsub', pack: 'grade2-math-week1' },
  { id: 'g2-addsub1000', subject: 'math', stage: 'g2', title: 'Adding and subtracting to 1,000', sub: 'Regrouping in columns', lesson: 'm23-addsub', pack: 'grade2-math-week2' },
  { id: 'g2-bar', subject: 'math', stage: 'g2', title: 'Word problems with bar models', sub: 'Join, take away, compare', lesson: 'm23-bar', pack: 'grade2-math-week2' },
  { id: 'g2-groups', subject: 'math', stage: 'g2', title: 'Equal groups and arrays', sub: 'Multiplying by 2, 3, 4, 5, 10', lesson: 'm23-groups', pack: 'grade2-math-week3' },
  { id: 'g2-share', subject: 'math', stage: 'g2', title: 'Sharing equally', sub: 'Dividing by 2, 3, 4, 5, 10', lesson: 'm23-share', pack: 'grade2-math-week3' },
  { id: 'g2-fractions', subject: 'math', stage: 'g2', title: 'Halves, thirds and fourths', sub: 'Of a shape and of a set', lesson: 'm23-frac1', pack: 'grade2-math-week4' },
  { id: 'g2-time', subject: 'math', stage: 'g2', title: 'Telling time', sub: 'Hour, half hour, quarter hour', lesson: 'm23-clock', pack: 'grade2-math-week4' },
  // Grade 3: numbers to 10,000, tables to 10 (90% by the end of the year), division with remainders,
  // equivalent and comparing fractions, perimeter, and bar graphs.
  { id: 'g3-place10000', subject: 'math', stage: 'g3', title: 'Numbers to 10,000', sub: 'Thousands, hundreds, tens, ones', lesson: 'm23-place', pack: 'grade3-math-week1' },
  { id: 'g3-times', subject: 'math', stage: 'g3', title: 'Times tables to 10', sub: 'Arrays and skip counting', lesson: 'm23-times', pack: 'grade3-math-week1' },
  { id: 'g3-divrem', subject: 'math', stage: 'g3', title: 'Division with remainders', sub: 'How many groups, how many left', lesson: 'm23-divrem', pack: 'grade3-math-week2' },
  { id: 'g3-fractions', subject: 'math', stage: 'g3', title: 'Equal and bigger fractions', sub: 'Equivalent fractions, comparing', lesson: 'm23-frac2', pack: 'grade3-math-week2' },
  { id: 'g3-perimeter', subject: 'math', stage: 'g3', title: 'Perimeter', sub: 'All the way around a shape', lesson: 'm23-perim', pack: 'grade3-math-week3' },
  { id: 'g3-graphs', subject: 'math', stage: 'g3', title: 'Reading bar graphs', sub: 'Scales of 1, 2, 5 and 10', lesson: 'm23-graph', pack: 'grade3-math-week3' },
]
