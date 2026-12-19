// The curriculum map (docs/CURRICULUM.md) as data for the /curriculum page.
// The docs file is the full version with sources; keep the two in step.
// This file is only loaded by the /curriculum page, so it costs nothing on the home page or in the kid app.

import type { Stage } from './skills.js'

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

// Share the stage membership, program names and availability of the English map.
export const FIL_BANDS: Record<string, Pick<Band, 'title' | 'areas' | 'check'>> = {
  prek: {
    title: 'Pre-K1 at Pre-K2',
    areas: [
      ['Panimulang pagbasa', 'Mga kuwento, tugma at awit sa Filipino at Ingles, unang tunog (hakbang 1), sariling pangalan at pangalan ng 10 titik'],
      ['Panimulang matematika', 'Pagbilang hanggang 10 at ng mga bagay hanggang 20, pag-uuri ayon sa kulay, hugis at laki, mas marami at mas kaunti, padron na AB'],
      ['Kabuuang pag-unlad', 'Damdamin, paghihintay ng pagkakataon, po at opo, paghawak ng krayola at pagbakat, pamilya, hayop, panahon at kuwentong-bayan'],
    ],
    check: 'Sa maiikling larong pinanonood ng magulang, sabihin ang unang tunog, magbilang ng 10 bagay at ituloy ang padrong AB. Walang takdang oras.',
  },
  k: {
    title: 'Kinder',
    areas: [
      ['Pagbasa at pagsulat', 'Mga hakbang 2 at 3, tunog ng mga titik, pagsasama ng mga tunog sa mga salitang CVC, pantig sa Filipino (ma, me, mi) at pagsulat ng mga titik'],
      ['Pagbilang', 'Mga numero hanggang 100, mga pares na bumubuo sa 10 gamit ang mga bagay, pagdaragdag at pagbabawas hanggang 10, mga barya at araw ng linggo'],
      ['Mga paksa', 'Sarili, pamilya, paaralan, pamayanan, kapaligiran at larong Pinoy'],
    ],
    check: 'Bumasa ng 20 salitang CVC o may dalawang pantig, magdagdag at magbawas hanggang 10, at makakuha ng 90% sa mga pares na bumubuo sa 10.',
  },
  'g1-3': {
    title: 'Baitang 1 hanggang 3',
    areas: [
      ['Pagbasa sa Filipino at Ingles', 'Mga hakbang 3 hanggang 6, pagbasa nang may damdamin at pagbubuod. Pormal na nagsisimula ang pagbasa sa Ingles sa Baitang 2.'],
      ['Matematika', 'Halaga ng puwesto, pagdaragdag at pagbabawas sa pagbuo ng 10, mga modelong bar sa suliranin, talahanayan ng pagpaparami hanggang 10, praksiyon, oras, pera at haba'],
      ['Makabansa, GMRC at Agham', 'Pamilya, pamayanan at rehiyon, paggalang at katapatan. Nagsisimula ang Agham sa Baitang 3.'],
    ],
    check: 'Pagsusulit sa aralin at sa pangkat ng mga baitang. Mabilis na pagdaragdag hanggang 20 sa pagtatapos ng Baitang 1, talahanayan ng pagpaparami sa pagtatapos ng Baitang 3, at pagbasa ng teksto na may mga tanong.',
  },
  'g4-6': {
    title: 'Baitang 4 hanggang 6',
    areas: [
      ['Filipino at Ingles', 'Pangunahing ideya at mga detalye, paghihinuha, uri ng teksto, matalinghagang pananalita, mula talata hanggang sanaysay'],
      ['Matematika', 'Praksiyon at desimal, porsiyento, ratio at proporsiyon, lawak at bolyum, mga integer at panimulang alhebra'],
      ['Agham at Araling Panlipunan', 'Materya, siklo ng buhay, sistema ng katawan, enerhiya, daigdig at kalawakan, mga panganib sa lugar, heograpiya at kasaysayan ng Pilipinas'],
    ],
    check: 'Pagsusulit sa aralin at sa pangkat ng mga baitang. Lutasin ang mga suliraning may modelong bar nang walang pahiwatig at makakuha ng 80%.',
  },
  'g7-10': {
    title: 'Baitang 7 hanggang 10',
    areas: [
      ['Matematika', 'Alhebra, mga linyar at kuwadratikong function, heometriya, mga ratio sa trigonometriya, estadistika at probabilidad'],
      ['Agham', 'Taunang pagpapalalim ng biyolohiya, kimika, pisika at agham ng daigdig'],
      ['Panitikan at pangangatwiran', 'Panitikang Pilipino, Afro-Asyano, Anglo-Amerikano at pandaigdig, mula Ibong Adarna hanggang El Filibusterismo, at pang-araw-araw na palaisipan'],
    ],
    check: 'Pagsusulit sa aralin at bawat markahan. Mga tanong na gaya ng sa pagsusulit sa pagpasok sa kolehiyo mula Baitang 9 at pagsasanay sa CB-NCAE sa Baitang 9 at 10.',
  },
  'g11-12': {
    title: 'Baitang 11 at 12',
    areas: [
      ['5 pangunahing asignatura', 'Mabisang komunikasyon, pangkalahatang matematika at agham, mga kasanayan sa buhay at karera, kasaysayan at lipunang Pilipino'],
      ['Mga mapagpipiliang asignatura', 'STEM at ASSH muna (pre-calculus, batayang calculus, biyolohiya, kimika at pisika), saka TechPro'],
    ],
    check: 'Mga pagsusulit na kasinghirap ng sa pagpasok sa kolehiyo, sanaysay at pagsusulit sa pagbasa.',
  },
  college: {
    title: 'Pagpasok sa kolehiyo',
    areas: [
      ['Mga karaniwang kasanayan', 'Matematika, agham, pagbasa sa Ingles at Filipino, at pangangatwirang abstrakto, pasalita, pamilang at lohikal'],
      ['Pagsasanay', 'Pagbasa na may takdang oras mula Baitang 9, mga orihinal at buong pagsubok na pagsusulit at buwanang sanaysay na may takdang oras sa Baitang 12'],
    ],
    check: 'Makikita sa pagsubok na pagsusulit ang tinatayang saklaw ng marka at mga araling dapat balikan.',
  },
}

export const FIL_PHONICS: typeof PHONICS = [
  { step: 'Laro sa tunog', age: '3–4', en: 'Tugma, pagpalakpak sa mga pantig, unang tunog', fil: 'Tugma, pantig', check: 'Unang tunog ng 8 sa 10 binigkas na salita' },
  { step: 'Mga unang titik', age: '4–5', en: 's a t p i n m d, pagsamahin sa sat at pin', fil: 'm s a, saka i o e u b', check: 'Sabihin ang tunog ng bawat titik at pagsamahin ang 3 tunog' },
  { step: 'Lahat ng titik', age: '5', en: 'Maiikling patinig at mga salitang CVC', fil: 'Abakada, pantig na ma, me, mi', check: '20 salita, 90% ang tama' },
  { step: 'Pinagsamang tunog at digrapo', age: '6', en: 'sh ch th ck, st bl', fil: 'Kambal-katinig (pr, bl, ts), ng', check: 'Basahin ang teksto gamit ang mga tunog na natutuhan, 90% ang tama' },
  { step: 'Mahahabang patinig', age: '6–7', en: 'Di-binibigkas na e, ai ee oa, y bilang patinig', fil: 'Mas mahahabang salita, mag-, -um-, -in-', check: 'Mga 60 salita kada minuto' },
  { step: 'Mas masalimuot na padron', age: '7–8', en: 'ar or er, diptonggo, unlapi at hulapi', fil: 'Pag-uulit, c f j q v x z', check: 'Mga 90 salita kada minuto at 4 sa 5 tanong' },
  { step: 'Mula sa matatas na pagbasa tungo sa pag-unawa', age: '8 pataas', en: 'Morpolohiya, talasalitaan, pag-unawa', fil: 'Pag-unawa sa binasa', check: 'Sumulong sa mga hakbang sa pag-unawa' },
]
