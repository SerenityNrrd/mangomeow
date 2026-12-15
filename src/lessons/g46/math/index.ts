// Lesson engines for Grade 4 to 6 math, by the name a skill's `lesson` uses.
// Content (word problems, names, graph data, Filipino cues) is in packs/grade4-math-week*.json, grade5-… and grade6-….
import type { Engine } from '../../parts'
import { algebraEngine } from './Algebra'
import { areaEngine } from './Area'
import { circlesEngine } from './Circles'
import { decimalsEngine } from './Decimals'
import { decOpsEngine } from './DecOps'
import { factorsEngine } from './Factors'
import { fracAddEngine } from './FracAdd'
import { fracMulEngine } from './FracMul'
import { integersEngine } from './Integers'
import { lineGraphEngine } from './LineGraph'
import { mulDivEngine } from './MulDiv'
import { pct5Engine } from './Pct5'
import { pct6Engine } from './Pct6'
import { probEngine } from './Prob'
import { ratio6Engine } from './Ratio6'
import { volumeEngine } from './Volume'
import './m46.css'

export const G46_MATH_ENGINES: Record<string, Engine> = {
  'm46-muldiv': mulDivEngine,
  'm46-factors': factorsEngine,
  'm46-fracadd': fracAddEngine,
  'm46-decimals': decimalsEngine,
  'm46-area': areaEngine,
  'm46-fracmul': fracMulEngine,
  'm46-decops': decOpsEngine,
  'm46-pct5': pct5Engine,
  'm46-volume': volumeEngine,
  'm46-linegraph': lineGraphEngine,
  'm46-ratio': ratio6Engine,
  'm46-pct6': pct6Engine,
  'm46-circles': circlesEngine,
  'm46-integers': integersEngine,
  'm46-algebra': algebraEngine,
  'm46-prob': probEngine,
}
