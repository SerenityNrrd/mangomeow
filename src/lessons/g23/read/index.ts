// Lesson engines for Grade 2 and 3 reading in English and Filipino, by the name a skill's `lesson` uses.
// Four engines carry all fourteen skills; each skill's pack content says what to teach (see packs/grade2-read-week*.json).
//   r23-sounds   letter patterns in words: digraphs, blends, long vowels, r-controlled vowels, kambal-katinig and ng
//   r23-parts    roots and what is added: prefixes and suffixes, panlapi, pag-uulit, borrowed letters
//   r23-grammar  naming and action words, and verb tenses
//   r23-passage  short stories and paragraphs with comprehension questions
import type { Engine } from '../../parts'
import { grammarEngine } from './Grammar'
import { partsEngine } from './Parts'
import { passageEngine } from './Passage'
import { soundsEngine } from './Sounds'
import './g23-read.css'

export const G23_READ_ENGINES: Record<string, Engine> = {
  'r23-sounds': soundsEngine,
  'r23-parts': partsEngine,
  'r23-grammar': grammarEngine,
  'r23-passage': passageEngine,
}
