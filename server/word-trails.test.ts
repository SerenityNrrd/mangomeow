import test from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { words } from '../src/games/word-trails/words.js'
import { advance, extend, hint, puzzle, restore, roundSize, spell, wordIndex } from '../src/games/word-trails/puzzle.js'

test('Every Word Trails clue has a picture, two recordings and a solvable board on replays', () => {
  assert.equal(words.length % roundSize, 0)
  for (const lang of ['en', 'fil'] as const) {
    const list = words.map(pair => pair[lang === 'en' ? 0 : 1])
    assert.equal(new Set(list).size, words.length)
    list.forEach((word, i) => {
      assert.ok(statSync('packs/media/pics/read/' + words[i][0] + '.svg').size)
      assert.ok(statSync('packs/media/' + lang + '/' + word + '.mp3').size)
      for (let tour = 0; tour < 32; tour++) {
        const b = puzzle(i, lang, tour)
        assert.equal(b.letters.length, b.size ** 2)
        assert.match(b.letters.join(''), new RegExp('^[A-Z]{' + b.letters.length + '}$'))
        const route = hint(b, [])
        assert.ok(route)
        assert.equal(new Set(route).size, word.length)
        assert.equal(spell(b, route), word.toUpperCase())
        assert.deepEqual(puzzle(i, lang, tour), b)
      }
    })
  }
})

test('Tap, swipe and hints only follow touching unused letters, including repeated letters', () => {
  const cat = puzzle(0, 'en', 0)
  assert.deepEqual(hint(cat, []), [0,1,2])
  assert.deepEqual(hint(puzzle(0, 'fil', 0), []), [0,1,2,5])
  assert.deepEqual(extend(cat, [0], 4), [0,4])
  for (const i of [0,-1,2,8,99]) assert.deepEqual(extend(cat, [0], i), [0])
  assert.equal(hint(cat, [1]), undefined)
  const repeat = { letters: [...'BALLLLXYZ'], size: 3, answer: 'BALL' }
  assert.deepEqual(hint(repeat, [0,1,4]), [0,1,4,2])
  assert.deepEqual(extend(repeat, [2], 3), [2])
})

test('new trails cover every picture, mix up the clues and grow without shrinking tap targets indefinitely', () => {
  const order = words.map((_, i) => i)
  for (const tour of [1, 2, 22, 1700]) {
    const sequence = order.map(i => wordIndex(i, tour))
    assert.notDeepEqual(order, sequence)
    assert.deepEqual(new Set(sequence), new Set(order))
    assert.equal(puzzle(sequence[0], 'en', tour).size, tour === 1 ? 5 : 6)
  }
})

test('Trail progress survives reloads and continues past the old finish', () => {
  let state = restore(null)
  for (let i = 0; i < words.length; i++) state = restore(JSON.stringify(advance(state)))
  assert.deepEqual(state, { solved: words.length, tour: 0 })
  assert.deepEqual(advance(state), { solved: 0, tour: 1 })
  for (const raw of ['{}','null','oops','{"solved":-1,"tour":1}','{"solved":37,"tour":0}']) assert.deepEqual(restore(raw), restore(null))
})
