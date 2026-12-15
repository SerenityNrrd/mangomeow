import type { Skill } from './skills.js'

// Senior High School (Grades 11 and 12). Grade 11: the core subjects every learner takes (General Mathematics,
// Effective Communication / Mabisang Komunikasyon, General Science). Grade 12: college entrance readiness.
// Engines are in src/lessons/shs; content is in packs/grade11-*.json and packs/grade12-*.json. Data only.
export const SHS: Skill[] = [
  // Grade 11, General Mathematics
  { id: 'g11-functions', stage: 'g11', subject: 'math', title: 'Functions', sub: 'General Math: evaluate, compose, inverse, piecewise', lesson: 'shs-func', pack: 'grade11-math-week1' },
  { id: 'g11-interest', stage: 'g11', subject: 'math', title: 'Interest, loans and annuities', sub: 'General Math: simple and compound interest', lesson: 'shs-money', pack: 'grade11-math-week1' },
  { id: 'g11-logic', stage: 'g11', subject: 'math', title: 'Logic', sub: 'General Math: propositions, conditionals, arguments', lesson: 'shs-logic', pack: 'grade11-math-week2' },
  { id: 'g11-statistics', stage: 'g11', subject: 'math', title: 'Statistics and data', sub: 'General Math: center, spread, graphs', lesson: 'shs-stats', pack: 'grade11-math-week2' },
  // Grade 11, Effective Communication (English)
  { id: 'g11-ec-reading', stage: 'g11', subject: 'read', title: 'Reading academic and functional texts', sub: 'Effective Communication: claim, evidence, purpose', lesson: 'shs-passage', pack: 'grade11-read-week1' },
  { id: 'g11-ec-writing', stage: 'g11', subject: 'read', title: 'Writing and revising', sub: 'Effective Communication: thesis, coherence, register', lesson: 'shs-bank', pack: 'grade11-read-week2' },
  // Grade 11, Mabisang Komunikasyon (Filipino)
  { id: 'g11-mk-teksto', stage: 'g11', subject: 'fil', title: 'Pagbasa ng iba’t ibang teksto', sub: 'Mabisang Komunikasyon: uri at layunin ng teksto', lesson: 'shs-passage', pack: 'grade11-read-week1' },
  { id: 'g11-mk-wastong', stage: 'g11', subject: 'fil', title: 'Pagsulat at wastong gamit', sub: 'Mabisang Komunikasyon: nang/ng, din/rin, may/mayroon', lesson: 'shs-bank', pack: 'grade11-read-week2' },
  // Grade 11, General Science
  { id: 'g11-gs-earth-life', stage: 'g11', subject: 'sci', title: 'Earth and life science', sub: 'General Science: Earth systems, hazards, cells, heredity', lesson: 'shs-bank', pack: 'grade11-sci-week1' },
  { id: 'g11-gs-sts', stage: 'g11', subject: 'sci', title: 'Science, technology and society', sub: 'General Science: testing claims, Philippine examples', lesson: 'shs-bank', pack: 'grade11-sci-week2' },
  // Grade 12, college entrance readiness
  { id: 'g12-numerical', stage: 'g12', subject: 'math', title: 'Numerical reasoning', sub: 'Entrance tests: series, quick math, word problems', lesson: 'shs-num', pack: 'grade12-math-week1' },
  { id: 'g12-abstract', stage: 'g12', subject: 'math', title: 'Abstract reasoning', sub: 'Entrance tests: figure series and matrices', lesson: 'shs-abstract', pack: 'grade12-math-week1' },
  { id: 'g12-precalc', stage: 'g12', subject: 'math', title: 'Pre-calculus basics', sub: 'For STEM: trig values, logs, sequences, conics', lesson: 'shs-precalc', pack: 'grade12-math-week2' },
  { id: 'g12-verbal', stage: 'g12', subject: 'read', title: 'Verbal reasoning', sub: 'Entrance tests: analogies, completion, errors', lesson: 'shs-bank', pack: 'grade12-read-week1' },
  { id: 'g12-rc-english', stage: 'g12', subject: 'read', title: 'Reading comprehension (timed)', sub: 'Entrance tests: inference, tone, main idea', lesson: 'shs-passage', pack: 'grade12-read-week2' },
  { id: 'g12-rc-filipino', stage: 'g12', subject: 'fil', title: 'Pag-unawa sa binasa (may oras)', sub: 'Entrance tests: hinuha, tono, pangunahing ideya', lesson: 'shs-passage', pack: 'grade12-read-week1' },
]
