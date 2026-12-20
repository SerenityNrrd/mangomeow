import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, complete, deal, earned, restore, rounds, savedKey, turn, victory } from '../src/games/mango-pairs/game.js'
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

test('A full game saves its best turn count, resumes after victory and deals fresh cards on replay', () => {
  let game = deal()
  for (const mistakes of [2, 0, 1]) {
    for (const round of rounds.keys()) {
      assert.equal(game.round, round)
      assert.ok(game.preview)
      game = { ...game, preview: false }
      if (!round) for (let i = 0; i < mistakes; i++) game = turn(game, 0, 1)
      for (const id of game.labels) game = turn(game, id, id)
      assert.ok(complete(game))
      assert.deepEqual(restore(JSON.stringify(game)), game)
      if (round === rounds.length - 1) {
        assert.ok(victory(game))
        assert.equal(game.moves, words.length + mistakes)
        assert.equal(game.best, words.length + (mistakes === 2 ? 2 : 0))
      } else assert.ok(!victory(game))
      game = advance(game)
    }
    assert.equal(game.moves, 0)
    assert.equal(game.round, 0)
    assert.deepEqual(game.found, [])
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
