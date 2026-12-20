import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, basket, complete, deal, earned, restore, rounds, savedKey, turn, victory } from '../src/games/mango-pairs/game.js'
import { words } from '../src/games/word-trails/words.js'

test('Mango Pairs deals every picture with exactly one matching word across eight rounds', () => {
  assert.deepEqual(rounds, [3, 3, 3, 3, 6, 6, 6, 6])
  const seen = new Set<number>()
  for (const [round, size] of rounds.entries()) {
    const { pictures, labels } = deal(round)
    assert.equal(earned(round), seen.size)
    assert.equal(pictures.length, size)
    assert.equal(new Set(pictures).size, size)
    assert.deepEqual(new Set(labels), new Set(pictures))
    assert.notDeepEqual(pictures, labels)
    for (const id of pictures) {
      assert.ok(words[id][0] && words[id][1] && !seen.has(id))
      seen.add(id)
    }
  }
  assert.equal(seen.size, words.length)
})

test('Study, invalid and repeated picks do not score. A miss costs a turn and preserves matches', () => {
  const preview = deal()
  assert.equal(turn(preview, 0, 0), preview)
  const playing = { ...preview, preview: false }
  assert.equal(turn(playing, 4, 4), playing)
  const first = turn(playing, 0, 0)
  assert.equal(turn(first, 0, 0), first)
  assert.equal(turn(first, 1, 0), first)
  assert.equal(advance(first), first)
  const miss = turn(first, 2, 1)
  assert.equal(miss.moves, 2)
  assert.deepEqual(miss.found, [0])
  assert.deepEqual(restore(JSON.stringify(miss)), miss)
  assert.notEqual(savedKey('en'), savedKey('fil'))
})

test('endless rounds keep the best basket, all 36 clues and language saves as decks grow', () => {
  let game = deal()
  const seen = new Set<number>()
  for (let n = 0; n < 150; n++) {
    assert.equal(game.round, n)
    assert.equal(game.pictures.length, n < 4 ? 3 : n < 14 ? 6 : n < 22 ? 9 : 12)
    if (n === 8) assert.ok(!game.preview)
    assert.deepEqual(restore(JSON.stringify(game)), game)
    game = { ...game, preview: false }
    const mistakes = basket(n) === 0 ? 2 : basket(n) % 2 ? 0 : 1
    if (!seen.size) for (let i = 0; i < mistakes; i++) game = turn(game, game.labels[0], game.labels[1])
    for (const id of game.labels) {
      assert.ok(!seen.has(id))
      seen.add(id)
      game = turn(game, id, id)
    }
    assert.ok(complete(game))
    assert.deepEqual(restore(JSON.stringify(game)), game)
    if (victory(game)) {
      assert.equal(seen.size, words.length)
      assert.equal(game.moves, words.length + mistakes)
      assert.equal(game.best, words.length + (n === 7 ? 2 : 0))
      seen.clear()
    }
    game = advance(game)
    assert.deepEqual(game.found, [])
    if (!seen.size) assert.equal(game.moves, 0)
  }
})

test('Bad saves safely reset to the first study round', () => {
  const base = deal(1, 36, 8)
  for (const value of [null, '{', 'null', ...[
    { pictures: [3, 3, 5] }, { labels: [2, 3, 4] }, { round: 8 }, { moves: 2 },
    { found: [4] }, { found: [5, 5], preview: false }, { best: 4 }, { found: null },
  ].map(change => JSON.stringify({ ...base, ...change }))]) {
    const game = restore(value)
    assert.equal(game.round, 0)
    assert.equal(game.moves, 0)
    assert.ok(game.preview)
  }
})
