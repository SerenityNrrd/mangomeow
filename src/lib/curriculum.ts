// The curriculum map (docs/CURRICULUM.md) as data for the /curriculum page.
// The docs file is the full version with sources; keep the two in step.
// This file is only loaded by the /curriculum page, so it costs nothing on the home page or in the kid app.

import type { Stage } from './skills'

export interface Band {
  id: string
  /** Levels in the app that belong to this band. */
  stages?: Stage[]
  title: string
  ages: string
  program: string
  /** Learning area and its core competencies, in short. */
  areas: [string, string][]
  /** What a learner must show to move up. */
  check: string
  status: 'open' | 'planned' | 'goal'
}

export const BANDS: Band[] = [
  {
    id: 'prek', stages: ['prek1', 'prek2'], title: 'Pre-K1 and Pre-K2', ages: '3 to 4', program: 'ECCD Council, National Early Learning Curriculum', status: 'open',
    areas: [
      ['Early literacy', 'Stories, rhymes and songs in Filipino and English; first sounds (phonics step 1); own name; names 10 letters'],
      ['Early math', 'Counting to 10, then objects to 20; sorting by color, shape and size; more and fewer; AB patterns'],
      ['Whole child', 'Feelings, taking turns, po and opo; crayon grip and tracing; family, animals, weather, Filipino lore'],
    ],
    check: 'Short games a parent watches: says first sounds, counts 10 objects, continues an AB pattern. No timed tests.',
  },
  {
    id: 'k', stages: ['k'], title: 'Kindergarten', ages: '5', program: 'DepEd MATATAG', status: 'open',
    areas: [
      ['Literacy', 'Phonics steps 2 to 3: letter sounds, blending CVC words, Filipino syllables (ma, me, mi); writing letters'],
      ['Numeracy', 'Numbers to 100; number bonds to 10 with objects; add and subtract within 10; coins; days of the week'],
      ['Themes', 'Myself, my family, my school and community, the world around me; larong Pinoy'],
    ],
    check: 'Reads 20 CVC or 2-syllable words; adds and subtracts within 10; number bonds to 10 at 90%.',
  },
  {
    id: 'g1-3', stages: ['g1', 'g2', 'g3'], title: 'Grades 1 to 3', ages: '6 to 8', program: 'DepEd MATATAG', status: 'open',
    areas: [
      ['Reading (Filipino and English)', 'Phonics steps 3 to 6, then reading with expression and summarizing; English reading formally starts in Grade 2'],
      ['Mathematics', 'Place value; add and subtract with number bonds and make-10; bar models for word problems; times tables to 10; fractions; time, money, length'],
      ['Makabansa, GMRC, Science', 'Family, community and region; respect and honesty; Science starts in Grade 3'],
    ],
    check: 'Unit tests, then a band test: addition within 20 fluent by end of Grade 1, times tables by end of Grade 3, a grade-level passage with questions.',
  },
  {
    id: 'g4-6', stages: ['g4', 'g5', 'g6'], title: 'Grades 4 to 6', ages: '9 to 11', program: 'DepEd MATATAG', status: 'open',
    areas: [
      ['Filipino and English', 'Main idea and details, inference, text types, figurative language; paragraphs to essays'],
      ['Mathematics', 'Fractions and decimals, percent, ratio and proportion, area and volume, integers, first algebra'],
      ['Science and Araling Panlipunan', 'Matter, life cycles, body systems, energy, earth and space with local hazards; Philippine geography and history'],
    ],
    check: 'Unit and band tests; bar model problems solved without hints at 80%.',
  },
  {
    id: 'g7-10', stages: ['g7', 'g8', 'g9', 'g10'], title: 'Grades 7 to 10', ages: '12 to 15', program: 'DepEd MATATAG', status: 'open',
    areas: [
      ['Mathematics', 'Algebra, linear and quadratic functions, geometry, trigonometric ratios, statistics and probability'],
      ['Science', 'Spiral: biology, chemistry, physics and earth science every year'],
      ['Literature and reasoning', 'Philippine, Afro-Asian, Anglo-American and world literature; Ibong Adarna to El Filibusterismo; daily reasoning puzzles'],
    ],
    check: 'Unit and quarterly tests; entrance-exam style items from Grade 9; CB-NCAE practice in Grades 9 and 10.',
  },
  {
    id: 'g11-12', stages: ['g11', 'g12'], title: 'Grades 11 to 12', ages: '16 to 17', program: 'Strengthened Senior High School', status: 'open',
    areas: [
      ['5 core subjects', 'Effective Communication, General Mathematics, General Science, Life and Career Skills, Kasaysayan at Lipunang Pilipino'],
      ['Electives', 'STEM and ASSH first (pre-calculus, basic calculus, biology, chemistry, physics); TechPro later'],
    ],
    check: 'Unit tests at entrance-exam level; essays and reading tests.',
  },
  {
    id: 'college', title: 'College entrance', ages: '17', program: 'UPCAT, ACET, DCAT, USTET', status: 'goal',
    areas: [
      ['Shared skills', 'Math, science, English and Filipino reading, and reasoning (abstract, verbal, numerical, logical)'],
      ['Practice', 'Timed reading passages from Grade 9; original full-length mock exams and monthly timed essays in Grade 12'],
    ],
    check: 'Mock exams give a predicted score band and the units to review.',
  },
]

/** The phonics ladder, English and Filipino side by side. */
export const PHONICS: { step: string; age: string; en: string; fil: string; check: string }[] = [
  { step: 'Sound play', age: '3 to 4', en: 'Rhymes, clapping syllables, first sounds', fil: 'Tugma, pantig', check: 'First sound of 8 of 10 spoken words' },
  { step: 'First letters', age: '4 to 5', en: 's a t p i n m d; blend sat, pin', fil: 'm s a, then i o e u b', check: 'Says each letter’s sound; blends 3 sounds' },
  { step: 'All single letters', age: '5', en: 'Short vowels, CVC words', fil: 'Abakada; syllables ma, me, mi', check: '20 words at 90%' },
  { step: 'Blends and digraphs', age: '6', en: 'sh ch th ck, st bl', fil: 'Kambal-katinig (pr, bl, ts), ng', check: 'Decodable text at 90%' },
  { step: 'Long vowels', age: '6 to 7', en: 'Silent e, ai ee oa, y as a vowel', fil: 'Longer words; mag-, -um-, -in-', check: 'About 60 words a minute' },
  { step: 'Complex patterns', age: '7 to 8', en: 'ar or er, diphthongs, prefixes and suffixes', fil: 'Reduplication; c f j q v x z', check: 'About 90 words a minute, 4 of 5 questions' },
  { step: 'Fluency to meaning', age: '8 and up', en: 'Morphology, vocabulary, comprehension', fil: 'Pag-unawa sa binasa', check: 'Moves to the comprehension ladder' },
]
