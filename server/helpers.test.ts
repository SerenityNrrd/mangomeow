import { strict as assert } from 'node:assert'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { helperFor, helpers } from '../src/lib/helpers.js'
import { helperClip, helperLines, helperVoices } from '../src/lib/helperVoice.js'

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

test('only the six chosen helpers have bilingual introductions, cheers and encouragement', () => {
  assert.deepEqual(Object.keys(helperVoices).sort(), helpers.map(h => h.id).sort())
  assert.deepEqual(helpers.map(h => helperVoices[h.id].voice), ['Zephyr', 'Puck', 'Leda', 'Achird', 'Laomedeia', 'Charon'])
  const unique = new Set<string>()
  for (const lang of ['en', 'fil'] as const) {
    const files = new Set<string>()
    for (const cat of helpers) {
      for (const line of helperLines) {
        const clip = helperClip(cat.id, lang, line)
        assert.equal(clip.lang, lang)
        assert.ok(clip.text.length > 0)
        if (line === 'intro') assert.ok(clip.text.includes(cat.name))
        const audio = readFileSync('public' + clip.url)
        assert.equal(audio.toString('ascii', 0, 3), 'ID3')
        assert.ok(audio.length > 3000)
        files.add(clip.url.split('/').pop()!)
        unique.add(createHash('sha256').update(audio).digest('hex'))
      }
    }
    assert.deepEqual(readdirSync('public/audio/helpers/' + lang).filter(f => f.endsWith('.mp3')).sort(), [...files].sort())
  }
  assert.equal(unique.size, 36)
})
