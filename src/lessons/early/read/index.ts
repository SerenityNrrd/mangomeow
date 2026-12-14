// Lesson engines for early reading in English and Filipino (Pre-K1, Pre-K2, Kindergarten), by the name a skill's `lesson` uses.
// Kindergarten blending and Filipino syllables reuse the Grade 1 'phonics' and 'listen' engines with their own pack content.
import type { Engine } from '../../parts'
import { clapEngine } from './Clap'
import { firstSoundEngine } from './FirstSound'
import { letterNameEngine, letterSoundEngine } from './Letters'
import { pictureEngine } from './Picture'
import { rhymeEngine } from './Rhyme'
import './early-read.css'

export const READ_ENGINES: Record<string, Engine> = {
  'er-picture': pictureEngine,
  'er-first-sound': firstSoundEngine,
  'er-rhyme': rhymeEngine,
  'er-letter-name': letterNameEngine,
  'er-letter-sound': letterSoundEngine,
  'er-clap': clapEngine,
}
