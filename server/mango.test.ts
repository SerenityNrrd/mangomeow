import { strict as assert } from 'node:assert'
import { readFileSync, statSync } from 'node:fs'
import { test } from 'node:test'
import { story, recording } from '../src/lib/mango.js'
import { clipUrl } from '../src/lib/voice.js'
import { TRACE_TIPS } from '../src/lib/writing.js'

const pack = JSON.parse(readFileSync('packs/k-read-week1.json', 'utf8'))

test('Kindergarten week one has the recorded story and practice prompts in both languages', () => {
  for (const lang of ['en', 'fil'] as const) {
    const lesson = pack.lessons[lang === 'en' ? 'k-sounds1' : 'k-titik1']
    for (const cue of story) {
      const [text, voice] = recording(cue, lang)
      assert.ok(lesson.say[voice].includes(text), text)
      assert.ok(pack.assets.includes(clipUrl(text, voice)), text)
    }
    const { start, stay, more } = TRACE_TIPS[lang]
    const feedback = lang === 'fil'
      ? ['Sa anong titik nagsisimula ang mangga?', 'Magaling!', 'Subukan ulit.']
      : ['Which letter does mango start with?', 'Good job!', 'Try again.']
    for (const text of [start, stay, more, ...feedback]) {
      assert.ok(pack.assets.includes(clipUrl(text, lang)), text)
    }
  }
  for (const asset of pack.assets) assert.ok(statSync('.' + asset).size > 0, asset)
})
