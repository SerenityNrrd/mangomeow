import { levelRandom, shuffled } from '../random.js'
import { words } from './words.js'

export const roundSize = 6
export type Progress = { solved: number; tour: number }
export type Puzzle = { size: number; letters: string[]; answer: string }

export function restore(raw: string | null): Progress {
  if (raw) try {
    const { solved, tour } = JSON.parse(raw)
    if (Number.isInteger(solved) && solved >= 0 && solved <= words.length &&
        Number.isSafeInteger(tour) && tour >= 0) return { solved, tour }
  } catch { /* A stale or incomplete save starts at the first picture. */ }
  return { solved: 0, tour: 0 }
}

export function advance({ solved, tour }: Progress): Progress {
  return solved === words.length ? { solved: 0, tour: tour + 1 } : { solved: solved + 1, tour }
}

export function adjacent(a: number, b: number, size: number) {
  return a !== b && Math.abs(a % size - b % size) <= 1 &&
    Math.abs(Math.floor(a / size) - Math.floor(b / size)) <= 1
}

export function wordIndex(index: number, tour: number) {
  if (!tour) return index
  return shuffled(words.map((_, i) => i), levelRandom(tour * 1987))[index]
}

// Recreate a board on reload. A new trip through the pictures uses different paths.
export function puzzle(index: number, lang: 'en' | 'fil', tour: number): Puzzle {
  const answer = words[index][lang === 'en' ? 0 : 1].toUpperCase()
  const size = !tour ? (index < 2 * roundSize ? 3 : 4) : tour === 1 ? 5 : 6
  const roll = levelRandom((index + 7 + tour * 127) * (lang === 'en' ? 47 : 83))
  const cells = Array.from({ length: size ** 2 }, (_, i) => i)
  function route(path: number[]): number[] | undefined {
    if (path.length === answer.length) return path
    const options = cells.filter(i => !path.includes(i) && (!path.length || adjacent(i, path[path.length - 1], size)))
    while (options.length) {
      const [next] = options.splice(roll(options.length), 1)
      const result = route([...path, next])
      if (result) return result
    }
  }
  const path = !tour && !index ? [0, 1, 2, 5] : route([])!
  const pool = [...(lang === 'fil' ? 'ABDEGHIKLMNOPRSTUWY' : 'ABCDEFGHIJKLMNOPRSTUVWY')]
    .filter(c => tour || index >= 2 * roundSize || !answer.includes(c))
  // First boards avoid lookalikes. Later tours scatter more false starts and
  // tempting repeated letters around the guaranteed route.
  const letters = cells.map(() => {
    if (!tour) return pool.splice(roll(pool.length), 1)[0]
    if (roll(10) < Math.min(6, tour)) return answer[roll(answer.length)]
    return pool[roll(pool.length)]
  })
  for (let i = 0; i < answer.length; i++) letters[path[i]] = answer[i]
  return { size, letters, answer }
}

export function spell(board: Puzzle, path: number[]) {
  return path.map(i => board.letters[i]).join('')
}

export function extend(board: Puzzle, path: number[], cell: number) {
  if (path.length >= board.answer.length || path.includes(cell) || !board.letters[cell] ||
      path.length && !adjacent(path[path.length - 1], cell, board.size)) return path
  return [...path, cell]
}

// Repeated letters can lead to more than one route. Keep a child's own valid
// prefix, even if it isn't the route originally used to build the board.
export function hint(board: Puzzle, path: number[]): number[] | undefined {
  if (!board.answer.startsWith(spell(board, path))) return
  if (path.length === board.answer.length) return path
  for (let i = 0; i < board.letters.length; i++) {
    if (board.letters[i] !== board.answer[path.length]) continue
    const next = extend(board, path, i)
    if (next !== path) {
      const found = hint(board, next)
      if (found) return found
    }
  }
}
