// Skill catalog for the Grades 1 to 3 pilot. Order inside a subject is the unlock order.
export type Subject = 'math' | 'read'

export interface Skill {
  id: string
  subject: Subject
  title: string
  sub: string
  /** Lesson engine that plays this skill, or null while the lesson is still being made. */
  lesson: 'bar-add' | 'bar-sub' | 'phonics' | null
  /** Weekly pack that carries this lesson's content (see /packs). */
  pack?: string
}

export const SKILLS: Skill[] = [
  { id: 'add10', subject: 'math', title: 'Adding by joining', sub: 'Grade 1, bar models', lesson: 'bar-add', pack: 'grade1-week1' },
  { id: 'sub10', subject: 'math', title: 'Taking away', sub: 'Grade 1, bar models', lesson: 'bar-sub', pack: 'grade1-week2' },
  { id: 'bond10', subject: 'math', title: 'Number bonds to 10', sub: 'Grade 1', lesson: null },
  { id: 'add20', subject: 'math', title: 'Adding within 20', sub: 'Grade 2', lesson: null },
  { id: 'cvc-a', subject: 'read', title: 'Short a words', sub: 'Phonics, blending', lesson: 'phonics', pack: 'grade1-week1' },
  { id: 'cvc-i', subject: 'read', title: 'Short i words', sub: 'Phonics, blending', lesson: 'phonics', pack: 'grade1-week2' },
  { id: 'sight1', subject: 'read', title: 'Sight words: the, is, a', sub: 'Reading', lesson: null },
]

export const skillById = (id: string): Skill | undefined => SKILLS.find(s => s.id === id)
export const SKILL_IDS = new Set(SKILLS.map(s => s.id))
