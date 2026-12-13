import type { Skill } from '../lib/skills'
import { mathEngine } from './BarLesson'
import { bondEngine } from './Bonds'
import { listenEngine } from './Listen'
import { makeTenEngine } from './MakeTen'
import { phonicsEngine } from './Phonics'
import type { Engine } from './parts'

const ENGINES: Record<NonNullable<Skill['lesson']>, Engine> = {
  'bar-add': mathEngine, 'bar-sub': mathEngine, bond: bondEngine, 'make-ten': makeTenEngine, phonics: phonicsEngine, listen: listenEngine,
}

/** The engine that plays a skill, or null while its lesson is still being made. */
export const engineFor = (s: Skill): Engine | null => (s.lesson ? ENGINES[s.lesson] : null)
