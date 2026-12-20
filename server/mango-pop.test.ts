import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, capacity, cells, center, levels, maxAngle, muzzle, outcome, pop, restore, shoot, start, step, trace } from '../src/games/mango-pop/game.js'

test('All 12 layouts are attached, fit the rails and offer legal landings across the full aiming range', () => {
  assert.equal(levels.length, 12)
  for (const [level, plan] of levels.entries()) {
    const game = start(level)
    const { board } = game
    assert.equal(outcome(game), 'playing')
    assert.ok(board.includes(game.current) && board.includes(game.next))
    assert.notEqual(game.next, game.current)
    plan.split(' ').forEach((row, i) => assert.equal(row.length, 9 - i % 2))
    assert.equal(board.filter(Boolean).length, plan.replace(/[0 ]/g, '').length)
    for (let angle = -maxAngle; angle <= maxAngle; angle++) {
      const { slot, points, banks } = trace(board, angle)
      assert.ok(cells.includes(slot))
      assert.equal(board[slot], 0)
      assert.equal(points[0], muzzle)
      assert.equal(points.length, banks + 3)
      assert.deepEqual(points.at(-1), center(slot))
      const hit = points.at(-2)!
      assert.ok(Math.hypot(hit.x - center(slot).x, hit.y - center(slot).y) <= 41)
      assert.equal(pop(board, 6, slot, false).fallen.length, 0)
    }
  }
})

test('The guide agrees with the shot after a bounce, and arrows find distinct targets', () => {
  const game = start()
  const guide = trace(game.board, 60)
  const bank = shoot(game, 60, false)!
  assert.ok(guide.banks >= 1)
  assert.deepEqual(bank.path, guide)
  const angle = step(game.board, 0, -1)
  assert.ok(angle < 0)
  assert.notEqual(trace(game.board, angle).slot, trace(game.board, 0).slot)
  const first = shoot(game, 0, false)!
  assert.equal(first.popped.length, 5)
  assert.equal(first.result.power, 5)
  assert.equal(first.points, 50)
  assert.equal(first.result.shots, game.shots - 1)
  assert.equal(game.power, 0)
  assert.equal(game.board[first.path.slot], 0)
})

test('A pop releases only the disconnected bubbles, and an ordinary miss sticks', () => {
  const board = start().board.fill(0)
  board[0] = board[9] = 1
  board[18] = board[27] = 2
  board[8] = 3
  const hit = pop(board, 1, 1, false)
  assert.deepEqual(new Set(hit.popped), new Set([0, 9, 1]))
  assert.deepEqual(hit.fallen, [18, 27])
  assert.equal(hit.board[8], 3)
  assert.equal(board[9], 1)
  const miss = pop(board, 3, 1, false)
  assert.deepEqual(miss.popped, [])
  assert.equal(miss.board[1], 3)
  assert.deepEqual(miss.fallen, [])
})

test('Charged blasts, combos, misses, last-shot wins and retry scores', () => {
  const game = start()
  game.board.fill(0)
  game.board[4] = 2
  game.current = 1
  game.next = 2
  game.combo = 5
  game.shots = 1
  const miss = shoot(game, 0, true)!
  assert.equal(miss.burst, false)
  assert.equal(miss.result.combo, 0)
  assert.equal(outcome(miss.result), 'lost')
  assert.equal(shoot(miss.result, 0, false), undefined)
  const retry = advance({ ...miss.result, score: 900, startScore: 500, best: 950 })
  assert.equal(retry.score, 500)
  assert.equal(retry.best, 950)
  const burst = shoot({ ...game, power: capacity }, 0, true)!
  assert.ok(burst.burst)
  assert.equal(burst.result.power, 0)
  assert.equal(burst.result.combo, 5)
  assert.equal(outcome(burst.result), 'won')
  assert.ok(burst.result.score > 0)
  assert.equal(advance(burst.result).level, 1)
  assert.equal(advance(burst.result).score, burst.result.score)
  const replay = advance({ ...burst.result, level: levels.length - 1 })
  assert.equal(replay.level, levels.length)
  assert.equal(replay.score, burst.result.score)
  assert.equal(replay.best, burst.result.score)
})

test('new islands are repeatable, stay connected, carry scores and offer reachable shots', () => {
  const seen = new Set<string>()
  for (let level = 12; level < 160; level++) {
    const game = start(level, 1000, 800)
    assert.equal(outcome(game), 'playing')
    assert.deepEqual(restore(JSON.stringify(game)), game)
    assert.deepEqual(advance({ ...game, shots: 0 }).board, game.board)
    assert.equal(advance({ ...game, board: [...game.board].fill(0) }).level, level + 1)
    const layout = game.board.join('')
    assert.ok(!seen.has(layout))
    seen.add(layout)
    for (let angle = -maxAngle; angle <= maxAngle; angle += 4) {
      const { slot } = trace(game.board, angle)
      assert.ok(cells.includes(slot) && slot < 90 && !game.board[slot])
      assert.equal(pop(game.board, 6, slot, false).fallen.length, 0)
    }
  }
  assert.ok(start(50).shots < start(12).shots)
  assert.ok(start(50).board.filter(Boolean).length > start(12).board.filter(Boolean).length)
})

test('Danger line and local save validation', () => {
  const game = shoot(start(), 0, false)!.result
  assert.deepEqual(restore(JSON.stringify(game)), game)
  game.board[90] = 1
  assert.equal(outcome(game), 'lost')
  assert.equal(restore(JSON.stringify(game)).shots, game.shots)
  for (const bad of [null, '{', 'null', ...[{shots: -1}, {level: -1}, {board: [1]}, {current: 7}, {power: 50}, {best: -1}]
    .map(values => JSON.stringify({ ...game, ...values }))]) {
    const reset = restore(bad)
    assert.equal(reset.score, 0)
    assert.equal(reset.level, 0)
    assert.equal(outcome(reset), 'playing')
  }
})
