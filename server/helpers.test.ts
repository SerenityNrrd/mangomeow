import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { helperFor, helpers } from '../src/lib/helpers.js'

test('the six helper choices use stable artwork IDs and exclude Shady', () => {
  assert.deepEqual(helpers.map(cat => cat.id).sort(), ['badminton', 'lab', 'playful', 'round', 'tiny', 'typing'])
  for (const cat of helpers) assert.equal(helperFor(cat.id), cat)
  assert.equal(helperFor('round').name, 'Haley')
  assert.equal(helperFor('playful').name, 'Z')
  assert.equal(helperFor('badminton').name, 'Teo')
  assert.equal(helperFor('lab').name, 'Myles')
  assert.equal(helperFor('tiny').name, 'Pip')
  assert.equal(helperFor('tiny').en, 'Actor')
  for (const invalid of ['tall', 'shady', 'bird', null, undefined, '']) {
    assert.equal(helperFor(invalid), helpers[0])
  }
})
