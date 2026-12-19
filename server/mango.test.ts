import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, statSync } from 'node:fs'
import { test } from 'node:test'
import { alphabet, storyFor } from '../src/lib/mango.js'
import { shadyArt } from '../src/lib/shady.js'
import { glyph } from '../src/lib/strokes.js'
import { clipUrl, YOUNG_PHRASES } from '../src/lib/voice.js'
import { TRACE_TIPS } from '../src/lib/writing.js'

const pack = JSON.parse(readFileSync('packs/k-read-week1.json', 'utf8'))

test('the player, installed icon and offline shell use the current Shady artwork', () => {
  const svg = readFileSync('public/icon.svg', 'utf8')
  const revision = createHash('sha256').update(svg).digest('hex').slice(0, 8)
  assert.equal(shadyArt, '/icon.svg?v=' + revision)
  for (const id of ['portrait', 'mango', 'shady-body', 'shady-face', 'shady-eyes']) {
    assert.ok(svg.includes(`id="${id}"`), id)
  }
  assert.equal(JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8')).icons[0].src, shadyArt)
  assert.ok(readFileSync('public/sw.js', 'utf8').includes(shadyArt))
})

test('M introduces the bird and ends on the air activity', () => {
  const en = storyFor('en', 'M')
  const fil = storyFor('fil', 'M')
  assert.match(en.cues[0].text, /Shady.*Mango.*bird/)
  assert.match(fil.cues[0].text, /Shady.*ibon.*Mango/)
  assert.equal(en.cues.at(-1)?.text, 'Can you trace the letter M in the air?')
  assert.equal(fil.cues.at(-1)?.text, 'Kaya mo bang bakasin ang titik M sa hangin?')
  for (const story of [en, fil]) {
    assert.deepEqual(story.cues.slice(-6).map(c => c.id), ['down', 'lift', 'slant', 'up', 'finish', 'try'])
    for (const cue of story.cues) assert.doesNotMatch(cue.text, /pencil|lapis|mangga|golden mango|capital letter/i)
  }
})

test('all 54 stories have both letter shapes, matched words, timed captions and a unique invitation', () => {
  const letters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']
  assert.deepEqual(alphabet.en, letters)
  assert.deepEqual(alphabet.fil, [...letters.slice(0, 14), 'Ñ', 'Ng', ...letters.slice(14)])
  const activities = new Set<string>()
  const urls = new Set<string>()
  for (const lang of ['en', 'fil'] as const) {
    for (const letter of alphabet[lang]) {
      const story = storyFor(lang, letter)
      const { cues, duration, word, url } = story
      assert.ok(glyph(letter) && glyph(letter.toLowerCase()), letter)
      assert.ok(word.toLowerCase().includes(letter.toLowerCase()), word)
      assert.equal(cues[0].start, 0)
      assert.equal(cues.at(-1)?.id, 'try')
      assert.ok(cues.some(c => c.id === 'write'))
      for (const cue of cues) assert.ok(cue.text && cue.seconds > 0 && cue.start < duration, url)
      assert.ok(Math.abs(cues.reduce((s, c) => s + c.seconds, 0) - duration) < .001)
      activities.add(cues.at(-1)!.text)
      urls.add(url)
    }
    const { start, stay, more } = TRACE_TIPS[lang]
    for (const text of [start, stay, more, ...YOUNG_PHRASES[lang]]) {
      assert.ok(pack.assets.includes(clipUrl(text, lang)), text)
    }
  }
  assert.equal(activities.size, 54)
  assert.equal(urls.size, 54)
  assert.deepEqual(pack.assets.filter((s: string) => s.startsWith('/packs/media/stories/')), [...urls].sort())
  for (const asset of pack.assets) assert.ok(statSync('.' + asset).size > 0, asset)
})
