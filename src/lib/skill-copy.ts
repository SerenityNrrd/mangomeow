// Localized catalog copy stays separate from the teaching language, skill IDs and answers.
import type { Stage } from './skills.js'

export function filGrade(id: Stage) {
  if (id === 'k') return 'Kinder'
  if (id === 'prek1' || id === 'prek2') return id === 'prek1' ? 'Pre-K1' : 'Pre-K2'
  return `Baitang ${id.slice(1)}`
}
