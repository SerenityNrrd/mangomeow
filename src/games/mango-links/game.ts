export const COLS = 5
export const ROWS = 6
export const FINISH = 2 ** 20
export const SAVE_KEY = 'mm.mango-links.v1'

export interface Round {
  board: number[]
  score: number
}

export interface Game {
  round: Round
  previous?: Round
  best: number
}

// A first board with a visible example across the top. Replays get a fresh mix.
const opening = [
   2,  2,  4,  8, 16,
   8,  4, 16,  4,  2,
   4, 16,  8,  8,  4,
  16,  2,  4,  2,  8,
   2,  8,  2, 16, 16,
   4,  4, 16,  8,  2,
]

export const row = (i: number) => Math.floor(i / COLS)
export const column = (i: number) => i % COLS
export const goal = (board: number[]) => Math.min(FINISH, Math.max(64, Math.max(...board) * 2))
export const harvest = (board: number[]) => Math.max(0, Math.log2(Math.max(...board)) - 5)

export function canLink(board: number[], path: number[], i: number) {
  if (!board[i] || path.includes(i)) return false
  if (!path.length) return true
  const last = path[path.length - 1]
  if (Math.abs(row(last) - row(i)) > 1 || Math.abs(column(last) - column(i)) > 1) return false
  return board[i] === board[last] || (path.length > 1 && board[i] === board[last] * 2)
}

// A pair is both the minimum legal move and a complete test for a stuck board.
export function hint(board: number[]) {
  for (let i = 0; i < board.length; i++) {
    for (const next of [i + 1, i + COLS, i + COLS - 1, i + COLS + 1]) {
      if (canLink(board, [i], next)) return [i, next]
    }
  }
  return []
}

function shuffle(board: number[], random: () => number) {
  const copy = [...board]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  if (!hint(copy).length) {
    // There are more cells than possible values. Put a duplicate beside its twin.
    const twin = copy.findIndex((v, i) => copy.indexOf(v) < i)
    const first = copy.indexOf(copy[twin])
    const beside = column(first) ? first - 1 : first + 1
    ;[copy[twin], copy[beside]] = [copy[beside], copy[twin]]
  }
  return copy
}

export function newGame(best = 0, replay = false): Game {
  return { round: { board: replay ? shuffle(opening, Math.random) : [...opening], score: 0 }, best }
}

export const total = (board: number[], path: number[]) => path.reduce((sum, i) => sum + board[i], 0)
export const reward = (sum: number) => Math.min(FINISH, 2 ** Math.ceil(Math.log2(sum)))

export function merge(game: Game, path: number[], random = Math.random) {
  const { round } = game
  if (path.length < 2 || round.board.includes(FINISH) ||
      !path.every((i, j) => canLink(round.board, path.slice(0, j), i))) return null

  const value = reward(total(round.board, path))
  const score = round.score + value
  const board = [...round.board]
  const landing = path[path.length - 1]
  for (const i of path) board[i] = 0
  board[landing] = value

  // Collapse each column toward the floor. Retain travel distances for the animation.
  const falls = board.map(() => 0)
  let destination = landing
  const base = Math.max(1, Math.log2(Math.max(...board)) - 6)
  for (let x = 0; x < COLS; x++) {
    let write = (ROWS - 1) * COLS + x
    for (let read = write; read >= 0; read -= COLS) {
      if (!board[read]) continue
      board[write] = board[read]
      falls[write] = row(write) - row(read)
      if (read === landing) destination = write
      write -= COLS
    }
    const count = row(write) + 1
    while (write >= 0) {
      board[write] = 2 ** (base + Math.floor(random() * 4))
      falls[write] = count
      write -= COLS
    }
  }
  const mixed = !board.includes(FINISH) && !hint(board).length
  const next: Game = {
    round: { board: mixed ? shuffle(board, random) : board, score },
    previous: round, best: Math.max(game.best, score),
  }
  return { next, value, destination, falls, mixed }
}

function validRound(round: Round) {
  return round && Number.isSafeInteger(round.score) && round.score >= 0 &&
    Array.isArray(round.board) && round.board.length === COLS * ROWS &&
    round.board.every(v => typeof v === 'number' && v >= 2 && v <= FINISH && Number.isInteger(Math.log2(v)))
}

export function restore(raw: string | null): Game {
  try {
    const saved: Game = JSON.parse(raw || 'null')
    if (saved && validRound(saved.round) && Number.isSafeInteger(saved.best) && saved.best >= saved.round.score &&
        (!saved.previous || validRound(saved.previous)) && (saved.round.board.includes(FINISH) || hint(saved.round.board).length)) {
      return saved
    }
  } catch { /* A partial or unreadable save should never prevent play. */ }
  return newGame()
}
