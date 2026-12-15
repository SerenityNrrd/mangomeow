// Lesson engines for Grades 7 to 10 science, by the name a skill's `lesson` uses.
// One engine plays every unit; each unit's material and question mix is in packs/grade{7-10}-sci-week*.json.
import type { Engine } from '../parts'
import { sciEngine } from './Sci'
import './s710.css'

export const G710_SCI_ENGINES: Record<string, Engine> = {
  's710-sci': sciEngine,
}
