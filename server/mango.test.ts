import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, statSync } from 'node:fs'
import { test } from 'node:test'
import { alphabet, storyFor } from '../src/lib/mango.js'
import { mascotArt } from '../src/lib/mascot.js'
import { helpers } from '../src/lib/helpers.js'
import { airWriting } from '../src/lib/airWriting.js'
import { glyph, strokeLength } from '../src/lib/strokes.js'
import { clipUrl, YOUNG_PHRASES } from '../src/lib/voice.js'
import { TRACE_TIPS } from '../src/lib/writing.js'

const pack = JSON.parse(readFileSync('packs/k-read-week1.json', 'utf8'))

test('the player, installed icon and offline shell use the current Mango artwork', () => {
  const svg = readFileSync('public/icon.svg', 'utf8')
  const revision = createHash('sha256').update(svg).digest('hex').slice(0, 8)
  assert.equal(mascotArt, '/assets/mango-' + revision + '.svg')
  for (const id of ['portrait', 'mango', 'mango-body', 'mango-face', 'mango-eyes']) {
    assert.ok(svg.includes(`id="${id}"`), id)
  }
  assert.equal(JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8')).icons[0].src, mascotArt)
  assert.ok(readFileSync('public/sw.js', 'utf8').includes(mascotArt))
})

test('Mango opens each alphabet and introduces Jack on M', () => {
  for (const lang of ['en', 'fil'] as const) {
    for (const letter of ['A', 'M']) assert.equal(storyFor(lang, letter).name, 'Mango')
    const story = storyFor(lang, 'M')
    assert.equal(story.word, 'Mango')
    assert.match(story.cues[0].text, /Mango.*Jack/)
    assert.equal(story.cues[2].text, '/m/, /m/, Mango!')
    assert.deepEqual(new Set(alphabet[lang].map(l => storyFor(lang, l).host)),
      new Set(['mango', ...helpers.map(h => h.id)]))
  }
  assert.match(storyFor('fil', 'Ng').cues[2].text, /^\/ng\//)
  assert.match(storyFor('en', 'X').cues[2].text, /^\/ks\//)
})

test('each case starts at the first stroke and finishes the last one, including dots and accents', () => {
  for (const letter of alphabet.fil) {
    for (const text of [letter, letter.toLowerCase()]) {
      const g = glyph(text)!
      const lengths = g.strokes.map(strokeLength)
      const first = airWriting(g, lengths, 0)
      assert.deepEqual([first.x, first.y], g.strokes[0][0])
      const last = airWriting(g, lengths, 1)
      assert.equal(last.i, g.strokes.length - 1)
      assert.ok(last.drawn > .999)
      const [x, y] = g.strokes.at(-1)!.at(-1)!
      assert.ok(Math.hypot(x - last.x, y - last.y) < .001, text)
    }
  }
})

test('all 54 recordings model a sound and finish with big and little air tracing', () => {
  const letters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']
  assert.deepEqual(alphabet.en, letters)
  assert.deepEqual(alphabet.fil, [...letters.slice(0, 14), 'Ñ', 'Ng', ...letters.slice(14)])
  const urls = new Set<string>()
  for (const lang of ['en', 'fil'] as const) {
    for (const letter of alphabet[lang]) {
      const story = storyFor(lang, letter)
      const { cues, duration, word, url } = story
      assert.ok(glyph(letter) && glyph(letter.toLowerCase()), letter)
      assert.ok(word.toLowerCase().includes(letter.toLowerCase()), word)
      assert.equal(cues[0].start, 0)
      assert.deepEqual(cues.map(c => c.id), ['look', 'letter', 'sound', 'upper', 'lower'])
      assert.match(cues[2].text, /^\/[^/]+\/, /)
      assert.ok(cues[2].text.endsWith(word + '!'))
      assert.ok(cues[3].text.includes(lang === 'fil' ? 'malaking ' + letter : 'big ' + letter))
      assert.ok(cues[4].text.includes((lang === 'fil' ? 'maliit na ' : 'little ') + letter.toLowerCase()))
      for (const cue of cues.slice(-2)) {
        assert.ok(cue.seconds >= 5, url)
        assert.match(cue.text, lang === 'fil' ? /sa hangin/ : /in the air/)
      }
      for (const cue of cues) assert.ok(cue.text && cue.seconds > 0 && cue.start < duration, url)
      assert.ok(Math.abs(cues.reduce((s, c) => s + c.seconds, 0) - duration) < .001)
      urls.add(url)
    }
    const { start, stay, more } = TRACE_TIPS[lang]
    for (const text of [start, stay, more, ...YOUNG_PHRASES[lang]]) {
      assert.ok(pack.assets.includes(clipUrl(text, lang)), text)
    }
  }
  assert.equal(urls.size, 54)
  assert.deepEqual(pack.assets.filter((s: string) => s.startsWith('/packs/media/stories/')), [...urls].sort())
  for (const asset of pack.assets) assert.ok(statSync('.' + asset).size > 0, asset)
})
