import type { Skill } from '../lib/skills'
import { mathEngine } from './BarLesson'
import { phonicsEngine } from './Phonics'
import type { Engine } from './parts'

const ENGINES: Record<NonNullable<Skill['lesson']>, Engine> = { 'bar-add': mathEngine, 'bar-sub': mathEngine, phonics: phonicsEngine }

/** The engine that plays a skill, or null while its lesson is still being made. */
export const engineFor = (s: Skill): Engine | null => (s.lesson ? ENGINES[s.lesson] : null)
