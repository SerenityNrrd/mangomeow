// Lesson engines for early math (Pre-K1, Pre-K2, Kindergarten), by the name a skill's `lesson` uses.
import type { Engine } from '../../parts'
import { addSubEngine } from './AddSub'
import { bondKEngine } from './Bond'
import { coinEngine } from './Coins'
import { colorEngine } from './Colors'
import { countEngine } from './Count'
import { moreEngine } from './More'
import { numberEngine } from './Numbers'
import { patternEngine } from './Pattern'
import { shapeEngine } from './Shapes'
import { sizeEngine } from './Sizes'
import './math.css'

export const MATH_ENGINES: Record<string, Engine> = {
  'em-count': countEngine,
  'em-color': colorEngine,
  'em-shape': shapeEngine,
  'em-size': sizeEngine,
  'em-more': moreEngine,
  'em-pattern': patternEngine,
  'em-number': numberEngine,
  'em-bond': bondKEngine,
  'em-addsub': addSubEngine,
  'em-coins': coinEngine,
}
