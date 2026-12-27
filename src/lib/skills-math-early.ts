// Early math skills: Pre-K1, Pre-K2 and Kindergarten. Data only (the server reads it too).
// Order within a level is the suggested order. Engines are in src/lessons/early/math, content in packs/*-math-week*.json.
import type { Skill } from './skills.js'

export const EARLY_MATH: Skill[] = [
  // Pre-K1 (age 3): counting to 5 then 10, colors, shapes, big and small; matching and sorting in every Learn step.
  { id: 'pk1-count5', subject: 'math', stage: 'prek1', title: 'Counting to 5', sub: 'Touch each one and count', lesson: 'em-count', pack: 'prek1-math-week1' },
  { id: 'pk1-color', subject: 'math', stage: 'prek1', title: 'Colors', sub: 'Pula, dilaw, berde, asul, kahel', lesson: 'em-color', pack: 'prek1-math-week1' },
  { id: 'pk1-shape', subject: 'math', stage: 'prek1', title: 'Circle, square, triangle', sub: 'Bilog, parisukat, tatsulok', lesson: 'em-shape', pack: 'prek1-math-week1' },
  { id: 'pk1-count10', subject: 'math', stage: 'prek1', title: 'Counting to 10', sub: 'One touch for each thing', lesson: 'em-count', pack: 'prek1-math-week2' },
  { id: 'pk1-size', subject: 'math', stage: 'prek1', title: 'Big and small', sub: 'Malaki at maliit', lesson: 'em-size', pack: 'prek1-math-week2' },
  // Pre-K2 (age 4): counting objects to 20, more and fewer, four shapes, AB patterns.
  { id: 'pk2-count20', subject: 'math', stage: 'prek2', title: 'Counting to 20', sub: 'Count objects one by one', lesson: 'em-count', pack: 'prek2-math-week1' },
  { id: 'pk2-more', subject: 'math', stage: 'prek2', title: 'More and fewer', sub: 'Mas marami, mas kaunti', lesson: 'em-more', pack: 'prek2-math-week1' },
  { id: 'pk2-shape', subject: 'math', stage: 'prek2', title: 'Four shapes', sub: 'Adds the rectangle (parihaba)', lesson: 'em-shape', pack: 'prek2-math-week2' },
  { id: 'pk2-pattern', subject: 'math', stage: 'prek2', title: 'What comes next?', sub: 'AB patterns', lesson: 'em-pattern', pack: 'prek2-math-week2' },
  // Kindergarten (age 5): numbers to 100, bonds to 10 with objects, adding and taking away within 10 with pictures, coins.
  { id: 'k-num100', subject: 'math', stage: 'k', title: 'Numbers to 100', sub: 'Before, after, which number', lesson: 'em-number', pack: 'k-math-week1' },
  { id: 'k-bond10', subject: 'math', stage: 'k', title: 'Number bonds to 10', sub: 'Parts and whole, with things', lesson: 'em-bond', pack: 'k-math-week1' },
  { id: 'k-addsub10', subject: 'math', stage: 'k', title: 'Adding and taking away', sub: 'Within 10, with pictures', lesson: 'em-addsub', pack: 'k-math-week2' },
  { id: 'k-coins', subject: 'math', stage: 'k', title: 'Coins', sub: '1, 5, 10 and 20 piso', lesson: 'em-coins', pack: 'k-math-week2' },
  // Writing numerals: trace with a finger on writing lines, stroke by stroke (src/lessons/Trace.tsx).
  { id: 'pk1-write15', subject: 'math', stage: 'prek1', title: 'Writing 1 to 5', sub: 'Trace each number with a finger', lesson: 'trace', pack: 'prek1-math-week2' },
  { id: 'pk2-write09', subject: 'math', stage: 'prek2', title: 'Writing 0 to 9', sub: 'Trace the numbers, stroke by stroke', lesson: 'trace', pack: 'prek2-math-week2' },
]
