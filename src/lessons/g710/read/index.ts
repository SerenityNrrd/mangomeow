// Lesson engines for Grades 7 to 10 English and Filipino, by the name a skill's `lesson` uses.
// Two engines carry all sixteen skills; each skill's pack content says what to teach (see packs/grade7-read-week1.json).
//   r710-passage  passages (original texts, or our own summaries of public-domain classics) with mixed questions
//   r710-choose   rules with many short items: grammar, fallacies, research, essay structure, gramatika, panghihikayat
import type { Engine } from '../../parts'
import { chooseEngine } from './Choose'
import { passageEngine } from './Passage'
import './r710.css'

export const G710_READ_ENGINES: Record<string, Engine> = {
  'r710-passage': passageEngine,
  'r710-choose': chooseEngine,
}
