import assert from 'node:assert/strict'
import { test } from 'node:test'
import { canLink, tileText, goal, harvest, hint, merge, newGame, restore, reward, total } from '../src/games/mango-links/game.js'

test('a chain starts with a pair, allows diagonals and doubles, and never reuses a tile', () => {
  const game = newGame()
  const { board } = game.round
  assert.ok(canLink(board, [2], 6))
  assert.ok(canLink(board, [0, 1], 6))
  assert.equal(canLink(board, [1], 2), false)
  assert.equal(canLink(board, [0, 1], 0), false)
  assert.equal(canLink(board, [0, 1], 13), false)
  assert.equal(canLink(board, [2, 6], 1), false)
  for (const path of [[], [0], [0, 1, 0], [0, 1, 12], [0, 1, 2, 7, 3, 4, 9], [-1, 0], [1, 2]]) {
    assert.equal(merge(game, path), null)
  }
  assert.equal(total(board, [0, 1, 2, 3]), 16)
  assert.equal(reward(12), 16)
  assert.equal(reward(16), 16)
})

test('gravity carries the result with its column and leaves the undo snapshot intact', () => {
  const game = newGame(90)
  const move = merge(game, [6, 2], () => 0)!
  assert.equal(move.destination, 2)
  assert.equal(move.next.round.board[2], 8)
  assert.equal(move.next.round.board[6], 2)
  assert.equal(move.falls[6], 1)
  assert.equal(move.next.round.score, 8)
  assert.equal(move.next.best, 90)
  assert.deepEqual(move.next.previous, newGame().round)
  assert.deepEqual(restore(JSON.stringify(move.next)), move.next)
  const above = merge(game, [11, 7], () => 0)!
  assert.equal(above.next.round.board[7], 32)
  const vertical = merge(game, [13, 12, 7], () => 0)!
  assert.equal(vertical.destination, 12)
  assert.equal(vertical.next.round.board[12], 32)
})

test('each crossed goal earns a mango, including multiple levels from one chain', () => {
  const game = newGame()
  game.round.board.fill(32)
  assert.equal(goal(game.round.board), 64)
  const first = merge(game, [0, 1])!
  assert.deepEqual(first.cleared, [1])
  assert.equal(harvest(first.next.round.board), 1)
  assert.equal(goal(first.next.round.board), 128)
  assert.deepEqual(merge(game, [0, 1, 2, 3, 4])!.cleared, [1, 2, 3])
  assert.deepEqual(merge(newGame(), [0, 1])!.cleared, [])
})

test('the original final tile is playable and enormous goals stay exact after reload and undo', () => {
  let game = newGame()
  game.round.board.fill(2 ** 20)
  game = restore(JSON.stringify(game))
  assert.equal(goal(game.round.board), 2 ** 21)
  for (let power = 21; power <= 2048; power++) {
    const board = game.round.board
    board.fill(Math.max(...board))
    const move = merge(game, [0, 1])!
    assert.deepEqual(move.cleared, [power - 5])
    assert.deepEqual(move.next.previous, game.round)
    assert.ok(move.next.round.score > game.round.score)
    game = restore(JSON.stringify(move.next))
    const { board: tiles, shift } = game.round
    assert.equal(harvest(tiles, shift), power - 5)
    assert.equal(tileText(goal(tiles), shift), '2^' + (power + 1))
    assert.ok(hint(tiles).length)
  }
})

test('hints keep working in long games, including a forced reshuffle', () => {
  let seed = 123
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  let game = newGame()
  game.round.board = Array.from({ length: 30 }, (_, i) => 2 ** (1 + (i % 2) + 2 * (Math.floor(i / 5) % 2)))
  assert.deepEqual(hint(game.round.board), [])
  game.round.board[1] = 2
  // Move the pair into the second cell and refill the top left with a 2.
  const shuffled = merge(game, [0, 1], () => 0)!
  assert.equal(shuffled.mixed, true)
  game = shuffled.next
  assert.ok(hint(game.round.board).length)
  for (let i = 0; i < 500; i++) {
    const move = merge(game, hint(game.round.board), random)!
    assert.ok(move.next.round.score > game.round.score)
    assert.equal(move.next.round.board.length, 30)
    assert.deepEqual(restore(JSON.stringify(move.next)), move.next)
    game = move.next
  }
})

test('malformed or incompatible saves fall back to the teaching board', () => {
  for (const raw of [null, 'null', '{', '{}', '{"round":{"board":[3],"score":2},"best":2}']) {
    assert.deepEqual(restore(raw), newGame())
  }
})
