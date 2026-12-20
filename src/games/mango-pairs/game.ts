import { levelRandom, shuffled } from '../random.js'
import { words } from '../word-trails/words.js'

export const rounds = [3, 3, 3, 3, 6, 6, 6, 6]
export const savedKey = (lang: string) => 'mm.mango-pairs.v1.' + lang
export type Game = {
  round: number
  pictures: number[]
  labels: number[]
  found: number[]
  moves: number
  preview: boolean
  best: number
}

// Each basket still covers the same 36 words, so the fewest-turns record
// remains comparable. Round numbers continue between baskets.
export function basket(round: number) {
  if (round < 8) return 0
  if (round < 14) return 1
  if (round < 22) return 2 + Math.floor((round - 14) / 4)
  return 4 + Math.floor((round - 22) / 3)
}
export const size = (round: number) => rounds[round] ?? (round < 14 ? 6 : round < 22 ? 9 : 12)
export function earned(round: number) {
  if (round < 8) return rounds.slice(0, round).reduce((sum, n) => sum + n, 0)
  const start = round < 14 ? 8 : round < 22 ? 14 : 22
  return ((round - start) * size(round)) % words.length
}
export const complete = (game: Game) => game.found.length === size(game.round)
export const victory = (game: Game) => complete(game) && earned(game.round) + size(game.round) === words.length

function deck(round: number) {
  const set = basket(round)
  const all = words.map((_, id) => id)
  const ids = set ? shuffled(all, levelRandom(set * 1877)) : all
  return ids.slice(earned(round), earned(round) + size(round))
}

export function deal(round = 0, best = 0, moves = 0): Game {
  const ids = deck(round)
  const roll = (n: number) => Math.floor(Math.random() * n)
  const pictures = shuffled(ids, roll)
  const labels = shuffled(ids, roll)
  if (labels.every((id, i) => id === pictures[i])) labels.push(labels.shift()!)
  // Give a study round when the board grows. Peek is always available.
  const preview = round < rounds.length || round === 14 || round === 22
  return { round, best, pictures, labels, moves, found: [], preview }
}

export function restore(value: string | null): Game {
  if (value) try {
    const game = JSON.parse(value)
    const { round, pictures, labels, moves, found, best, preview } = game
    if (!Number.isSafeInteger(round) || round < 0) return deal()
    const ids = deck(round)
    const count = ids.length
    const start = earned(round)
    const valid = (items: number[], length: number) => Array.isArray(items) && items.length === length &&
      new Set(items).size === length && items.every(i => ids.includes(i))
    if (valid(pictures, count) && valid(labels, count) &&
        valid(found, found.length) && typeof preview === 'boolean' && (!preview || !found.length) &&
        Number.isSafeInteger(moves) && moves >= start + found.length &&
        Number.isSafeInteger(best) && (best === 0 || best >= words.length)) return game
  } catch { /* Ignore incomplete local saves. */ }
  return deal()
}

export function turn(game: Game, picture: number, label: number): Game {
  if (game.preview || !game.pictures.includes(picture) || !game.labels.includes(label) ||
    game.found.includes(picture) || game.found.includes(label)) return game
  const moves = game.moves + 1
  const found = picture === label ? [...game.found, picture] : game.found
  const next = { ...game, moves, found }
  if (victory(next) && (!next.best || moves < next.best)) next.best = moves
  return next
}

export function advance(game: Game) {
  if (!complete(game)) return game
  return deal(game.round + 1, game.best, victory(game) ? 0 : game.moves)
}
