// Skill catalog for every level in the app (docs/CURRICULUM.md). Order inside a level and subject is the suggested order.
// New skills go at the end of their list, so the teacher grid's columns keep their order.
// This file is also compiled into the server (it checks skill ids), so it holds data only.
import { EARLY_MATH } from './skills-math-early.js'
import { EARLY_READ } from './skills-read-early.js'
import { G23_MATH } from './skills-math-g23.js'
import { G23_READ } from './skills-read-g23.js'
import { G46_MATH } from './skills-math-g46.js'
import { G46_READ } from './skills-read-g46.js'
import { G710_MATH } from './skills-math-g710.js'
import { G710_READ } from './skills-read-g710.js'
import { G36_SCI } from './skills-sci-g36.js'
import { G710_SCI } from './skills-sci-g710.js'
import { SHS } from './skills-shs.js'

export type Subject = 'math' | 'read' | 'fil' | 'sci'
/** Levels a learner can be on: Pre-K1 is age 3, Pre-K2 age 4, Kindergarten age 5, then Grades 1 to 12. */
export type Stage = 'prek1' | 'prek2' | 'k' | 'g1' | 'g2' | 'g3' | 'g4' | 'g5' | 'g6' | 'g7' | 'g8' | 'g9' | 'g10' | 'g11' | 'g12'

export const STAGES: { id: Stage; title: string; ages: string }[] = [
  { id: 'prek1', title: 'Pre-K1', ages: 'Age 3' },
  { id: 'prek2', title: 'Pre-K2', ages: 'Age 4' },
  { id: 'k', title: 'Kindergarten', ages: 'Age 5' },
  { id: 'g1', title: 'Grade 1', ages: 'Age 6' },
  { id: 'g2', title: 'Grade 2', ages: 'Age 7' },
  { id: 'g3', title: 'Grade 3', ages: 'Age 8' },
  { id: 'g4', title: 'Grade 4', ages: 'Age 9' },
  { id: 'g5', title: 'Grade 5', ages: 'Age 10' },
  { id: 'g6', title: 'Grade 6', ages: 'Age 11' },
  { id: 'g7', title: 'Grade 7', ages: 'Age 12' },
  { id: 'g8', title: 'Grade 8', ages: 'Age 13' },
  { id: 'g9', title: 'Grade 9', ages: 'Age 14' },
  { id: 'g10', title: 'Grade 10', ages: 'Age 15' },
  { id: 'g11', title: 'Grade 11', ages: 'Age 16' },
  { id: 'g12', title: 'Grade 12', ages: 'Age 17' },
]
export const stageOf = (id: Stage) => STAGES.find(s => s.id === id) ?? STAGES[STAGES.length - 1]
/** Pre-readers: every instruction is spoken, a grown-up sits with them, and the wording is gentler. */
export const isYoung = (stage: Stage) => stage === 'prek1' || stage === 'prek2' || stage === 'k'

export interface Skill {
  id: string
  subject: Subject
  stage: Stage
  title: string
  sub: string
  /** Lesson engine that plays this skill (see src/lessons/engines.ts), or null while the lesson is still being made. */
  lesson: string | null
  /** Weekly pack that carries this lesson's content (see /packs). */
  pack?: string
}

const GRADE1: Skill[] = [
  { id: 'add10', stage: 'g1', subject: 'math', title: 'Adding by joining', sub: 'Grade 1, bar models', lesson: 'bar-add', pack: 'grade1-week1' },
  { id: 'sub10', stage: 'g1', subject: 'math', title: 'Taking away', sub: 'Grade 1, bar models', lesson: 'bar-sub', pack: 'grade1-week2' },
  { id: 'bond10', stage: 'g1', subject: 'math', title: 'Number bonds to 10', sub: 'Grade 1, parts and whole', lesson: 'bond', pack: 'grade1-week3' },
  { id: 'add20', stage: 'g1', subject: 'math', title: 'Adding within 20', sub: 'Grade 1, make 10 first', lesson: 'make-ten', pack: 'grade1-week4' },
  { id: 'cvc-a', stage: 'g1', subject: 'read', title: 'Short a words', sub: 'Phonics, blending', lesson: 'phonics', pack: 'grade1-week1' },
  { id: 'cvc-i', stage: 'g1', subject: 'read', title: 'Short i words', sub: 'Phonics, blending', lesson: 'phonics', pack: 'grade1-week2' },
  { id: 'sight1', stage: 'g1', subject: 'read', title: 'First sight words', sub: 'the, a, is, I, to, and…', lesson: 'listen', pack: 'grade1-week3' },
  { id: 'fil-pantig1', stage: 'g1', subject: 'fil', title: 'Pantig: m, s, b', sub: 'Unang pantig: ma, sa, ba', lesson: 'listen', pack: 'grade1-week1' },
  { id: 'fil-pantig2', stage: 'g1', subject: 'fil', title: 'Abakada words', sub: 'Mga salita: bata, tasa, gatas', lesson: 'listen', pack: 'grade1-week2' },
  // Hear it, spell it (src/lessons/Spell.tsx), with words from the phonics units above.
  { id: 'g1-fil-baybay', stage: 'g1', subject: 'fil', title: 'Pagbaybay', sub: 'Pakinggan at isulat: bata, tasa, gatas', lesson: 'spell', pack: 'grade1-week3' },
  { id: 'g1-spell', stage: 'g1', subject: 'read', title: 'Spelling: short a and i', sub: 'Hear it, spell it: cat, map, pin, big', lesson: 'spell', pack: 'grade1-week4' },
]

export const SKILLS: Skill[] = [...GRADE1, ...EARLY_MATH, ...EARLY_READ, ...G23_MATH, ...G23_READ, ...G46_MATH, ...G46_READ, ...G710_MATH, ...G710_READ, ...G36_SCI, ...G710_SCI, ...SHS]

export const skillById = (id: string): Skill | undefined => SKILLS.find(s => s.id === id)
export const SKILL_IDS = new Set(SKILLS.map(s => s.id))
