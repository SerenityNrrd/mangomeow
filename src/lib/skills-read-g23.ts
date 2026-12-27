// Grade 2 and Grade 3 reading skills in English and Filipino. Data only (the server reads it too).
// Follows docs/CURRICULUM.md: phonics steps 4 to 6 (digraphs and blends, long vowels, r-controlled vowels and word parts;
// kambal-katinig, panlapi, pag-uulit and borrowed letters), sentences, and the check to move up: a grade-level passage
// with comprehension questions. Order inside a level and subject is the suggested order.
import type { Skill } from './skills.js'

export const G23_READ: Skill[] = [
  // Grade 2, English: formal English reading starts. Phonics steps 4 to 5, nouns and verbs, short stories.
  { id: 'g2-digraphs', stage: 'g2', subject: 'read', title: 'Digraphs: sh, ch, th, ck', sub: 'Two letters, one sound: ship, chin, thin, duck', lesson: 'r23-sounds', pack: 'grade2-read-week1' },
  { id: 'g2-blends', stage: 'g2', subject: 'read', title: 'Blends: st, bl, sp, fl, gr, tr', sub: 'Two sounds said fast: stop, black, flag', lesson: 'r23-sounds', pack: 'grade2-read-week2' },
  { id: 'g2-long-vowels', stage: 'g2', subject: 'read', title: 'Long vowels', sub: 'Silent e and vowel teams: cake, kite, rain, tree, boat', lesson: 'r23-sounds', pack: 'grade2-read-week3' },
  { id: 'g2-nouns-verbs', stage: 'g2', subject: 'read', title: 'Naming words and action words', sub: 'Nouns and verbs in sentences', lesson: 'r23-grammar', pack: 'grade2-read-week4' },
  { id: 'g2-stories', stage: 'g2', subject: 'read', title: 'Read a short story', sub: 'Who, what, where, why, and what happened next', lesson: 'r23-passage', pack: 'grade2-read-week4' },
  // Grade 2, Filipino: phonics step 5 and short stories.
  { id: 'g2-fil-kambal', stage: 'g2', subject: 'fil', title: 'Kambal-katinig at ng', sub: 'pr, bl, pl, tr, gr, ts at ng: prutas, blusa, tsinelas, ngipin', lesson: 'r23-sounds', pack: 'grade2-read-week1' },
  { id: 'g2-fil-panlapi', stage: 'g2', subject: 'fil', title: 'Panlapi: mag-, -um-, -in-', sub: 'Salitang-ugat at panlapi: maglaro, kumain, sinulat', lesson: 'r23-parts', pack: 'grade2-read-week2' },
  { id: 'g2-fil-kwento', stage: 'g2', subject: 'fil', title: 'Pagbasa ng maikling kuwento', sub: 'Sino, ano, saan, kailan, bakit', lesson: 'r23-passage', pack: 'grade2-read-week3' },
  // Grade 3, English: phonics step 6, tenses, reading for the main idea.
  { id: 'g3-r-vowels', stage: 'g3', subject: 'read', title: 'R-controlled vowels: ar, or, er', sub: 'car, fork, her, sister', lesson: 'r23-sounds', pack: 'grade3-read-week1' },
  { id: 'g3-word-parts', stage: 'g3', subject: 'read', title: 'Prefixes and suffixes', sub: 'un-, re-, -s, -ed, -ing: unhappy, replanted', lesson: 'r23-parts', pack: 'grade3-read-week2' },
  { id: 'g3-tenses', stage: 'g3', subject: 'read', title: 'Past and present', sub: 'Yesterday, every day, right now: cooked, cooks, is cooking', lesson: 'r23-grammar', pack: 'grade3-read-week2' },
  { id: 'g3-main-idea', stage: 'g3', subject: 'read', title: 'Main idea', sub: 'What a paragraph is mostly about, its best title, and details', lesson: 'r23-passage', pack: 'grade3-read-week3' },
  // Grade 3, Filipino: phonics step 6, then main idea, summary and reading with expression.
  { id: 'g3-fil-salita', stage: 'g3', subject: 'fil', title: 'Pag-uulit at hiram na titik', sub: 'araw-araw, tatakbo; c f j q v x z: Cebu, zipper', lesson: 'r23-parts', pack: 'grade3-read-week1' },
  { id: 'g3-fil-ideya', stage: 'g3', subject: 'fil', title: 'Pangunahing ideya at buod', sub: 'Pamagat, buod, detalye at pagbasa nang may damdamin', lesson: 'r23-passage', pack: 'grade3-read-week3' },
  // Hear it, spell it (src/lessons/Spell.tsx), with words from the phonics units above.
  { id: 'g2-spell', stage: 'g2', subject: 'read', title: 'Spelling: digraphs and blends', sub: 'Hear it, spell it: ship, chin, stop, flag', lesson: 'spell', pack: 'grade2-read-week2' },
  { id: 'g2-fil-baybay', stage: 'g2', subject: 'fil', title: 'Pagbaybay: kambal-katinig', sub: 'Pakinggan at isulat: prutas, blusa, tsinelas', lesson: 'spell', pack: 'grade2-read-week2' },
  { id: 'g3-spell', stage: 'g3', subject: 'read', title: 'Spelling: ar, or, er', sub: 'Hear it, spell it: farm, corn, sister', lesson: 'spell', pack: 'grade3-read-week2' },
  { id: 'g3-fil-baybay', stage: 'g3', subject: 'fil', title: 'Pagbaybay: inuulit at hiram', sub: 'Pakinggan at isulat: araw-araw, tatakbo, zipper', lesson: 'spell', pack: 'grade3-read-week2' },
]
