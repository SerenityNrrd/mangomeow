import type { Skill } from '../lib/skills'
import { mathEngine } from './BarLesson'
import { bondEngine } from './Bonds'
import { MATH_ENGINES } from './early/math'
import { READ_ENGINES } from './early/read'
import { G23_MATH_ENGINES } from './g23/math'
import { G23_READ_ENGINES } from './g23/read'
import { G46_MATH_ENGINES } from './g46/math'
import { G46_READ_ENGINES } from './g46/read'
import { G710_MATH_ENGINES } from './g710/math'
import { G710_READ_ENGINES } from './g710/read'
import { G36_SCI_ENGINES } from './sci36'
import { G710_SCI_ENGINES } from './sci710'
import { SHS_ENGINES } from './shs'
import { listenEngine } from './Listen'
import { makeTenEngine } from './MakeTen'
import { phonicsEngine } from './Phonics'
import { spellEngine } from './Spell'
import { traceEngine } from './Trace'
import type { Engine } from './parts'

const ENGINES: Record<string, Engine> = {
  'bar-add': mathEngine, 'bar-sub': mathEngine, bond: bondEngine, 'make-ten': makeTenEngine, phonics: phonicsEngine, listen: listenEngine, trace: traceEngine, spell: spellEngine,
  ...MATH_ENGINES, ...READ_ENGINES, ...G23_MATH_ENGINES, ...G23_READ_ENGINES,
  ...G46_MATH_ENGINES, ...G46_READ_ENGINES, ...G710_MATH_ENGINES, ...G710_READ_ENGINES, ...G36_SCI_ENGINES, ...G710_SCI_ENGINES, ...SHS_ENGINES,
}

/** The engine that plays a skill, or null while its lesson is still being made. */
export const engineFor = (s: Skill): Engine | null => (s.lesson ? ENGINES[s.lesson] ?? null : null)
