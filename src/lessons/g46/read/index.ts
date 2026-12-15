// Lesson engines for Grades 4 to 6 reading in English and Filipino, by the name a skill's `lesson` uses.
// Five engines carry all sixteen skills; each skill's pack content says what to teach (packs/grade4-read-week*.json and on).
//   r46-passage  original passages with mixed comprehension questions (main idea, inference, purpose, structure, folk stories)
//   r46-grammar  subject-verb agreement and tenses (English); bahagi ng pananalita (Filipino)
//   r46-label    sentences sorted into kinds, and words from context: fact and opinion, figures of speech, tayutay, context clues
//   r46-para     building a paragraph: topic sentence, order, closing sentence, the sentence that does not belong
//   r46-essay    parts of an essay: introduction and thesis, body paragraphs, conclusion
// Nothing in these lessons is read aloud, so the weekly packs need no audio clips.
import type { Engine } from '../../parts'
import { essayEngine } from './Essay'
import { grammarEngine } from './Grammar'
import { labelEngine } from './Label'
import { paraEngine } from './Para'
import { passageEngine } from './Passage'
import './r46.css'

export const G46_READ_ENGINES: Record<string, Engine> = {
  'r46-passage': passageEngine,
  'r46-grammar': grammarEngine,
  'r46-label': labelEngine,
  'r46-para': paraEngine,
  'r46-essay': essayEngine,
}
