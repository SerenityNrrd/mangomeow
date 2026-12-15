// Lesson engines for Grade 2 and 3 math, by the name a skill's `lesson` uses.
// Content (stories, phrases, ranges) is in packs/grade2-math-week*.json and packs/grade3-math-week*.json.
import type { Engine } from '../../parts'
import { addSubEngine } from './AddSub'
import { barEngine } from './Bar'
import { clockEngine } from './Clock'
import { divRemEngine } from './DivRem'
import { frac1Engine } from './Frac1'
import { frac2Engine } from './Frac2'
import { graphEngine } from './Graph'
import { groupsEngine } from './Groups'
import { perimEngine } from './Perim'
import { placeEngine } from './Place'
import { shareEngine } from './Share'
import { timesEngine } from './Times'
import './m23.css'

export const G23_MATH_ENGINES: Record<string, Engine> = {
  'm23-place': placeEngine,
  'm23-addsub': addSubEngine,
  'm23-bar': barEngine,
  'm23-groups': groupsEngine,
  'm23-share': shareEngine,
  'm23-frac1': frac1Engine,
  'm23-clock': clockEngine,
  'm23-times': timesEngine,
  'm23-divrem': divRemEngine,
  'm23-frac2': frac2Engine,
  'm23-perim': perimEngine,
  'm23-graph': graphEngine,
}
