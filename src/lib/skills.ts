// Skill catalog for the Grades 1 to 3 pilot (docs/CURRICULUM.md). Order inside a subject is the unlock order.
// New skills go at the end, so the teacher grid's columns keep their order.
export type Subject = 'math' | 'read' | 'fil'

export interface Skill {
  id: string
  subject: Subject
  title: string
  sub: string
  /** Lesson engine that plays this skill, or null while the lesson is still being made. */
  lesson: 'bar-add' | 'bar-sub' | 'bond' | 'make-ten' | 'phonics' | 'listen' | null
  /** Weekly pack that carries this lesson's content (see /packs). */
  pack?: string
}

export const SKILLS: Skill[] = [
  { id: 'add10', subject: 'math', title: 'Adding by joining', sub: 'Grade 1, bar models', lesson: 'bar-add', pack: 'grade1-week1' },
  { id: 'sub10', subject: 'math', title: 'Taking away', sub: 'Grade 1, bar models', lesson: 'bar-sub', pack: 'grade1-week2' },
  { id: 'bond10', subject: 'math', title: 'Number bonds to 10', sub: 'Grade 1, parts and whole', lesson: 'bond', pack: 'grade1-week3' },
  { id: 'add20', subject: 'math', title: 'Adding within 20', sub: 'Grade 1, make 10 first', lesson: 'make-ten', pack: 'grade1-week4' },
  { id: 'cvc-a', subject: 'read', title: 'Short a words', sub: 'Phonics, blending', lesson: 'phonics', pack: 'grade1-week1' },
  { id: 'cvc-i', subject: 'read', title: 'Short i words', sub: 'Phonics, blending', lesson: 'phonics', pack: 'grade1-week2' },
  { id: 'sight1', subject: 'read', title: 'First sight words', sub: 'the, a, is, I, to, and…', lesson: 'listen', pack: 'grade1-week3' },
  { id: 'fil-pantig1', subject: 'fil', title: 'Pantig: m, s, b', sub: 'Unang pantig: ma, sa, ba', lesson: 'listen', pack: 'grade1-week1' },
  { id: 'fil-pantig2', subject: 'fil', title: 'Abakada words', sub: 'Mga salita: bata, tasa, gatas', lesson: 'listen', pack: 'grade1-week2' },
]

export const skillById = (id: string): Skill | undefined => SKILLS.find(s => s.id === id)
export const SKILL_IDS = new Set(SKILLS.map(s => s.id))
