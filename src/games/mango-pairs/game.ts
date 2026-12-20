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

export const earned = (round: number) => rounds.slice(0, round).reduce((sum, n) => sum + n, 0)
export const complete = (game: Game) => game.found.length === rounds[game.round]
export const victory = (game: Game) => complete(game) && game.round === rounds.length - 1

function shuffle(items: number[]) {
  const deck = items.slice()
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}

export function deal(round = 0, best = 0, moves = 0): Game {
  const ids = Array.from({ length: rounds[round] }, (_, i) => earned(round) + i)
  const pictures = shuffle(ids)
  const labels = shuffle(ids)
  if (labels.every((id, i) => id === pictures[i])) labels.push(labels.shift()!)
  return { round, best, pictures, labels, moves, found: [], preview: true }
}

export function restore(value: string | null): Game {
  if (value) try {
    const game = JSON.parse(value)
    const { round, pictures, labels, moves, found, best, preview } = game
    const count = rounds[round]
    const start = earned(round)
    const valid = (items: number[], length: number) => Array.isArray(items) && items.length === length &&
      new Set(items).size === length && items.every(i => Number.isInteger(i) && i >= start && i < start + count)
    if (Number.isInteger(round) && round >= 0 && round < rounds.length && valid(pictures, count) && valid(labels, count) &&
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
  return victory(game) ? deal(0, game.best) : deal(game.round + 1, game.best, game.moves)
}
