import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { demoClips } from '../src/lib/demo.js'
import { storyFor } from '../src/lib/mango.js'
import { clipUrl, recordingUrl, voiceRevision } from '../src/lib/voice.js'

test('the audio library contains every lesson and demo recording exactly once, with no unused files', () => {
  const library = JSON.parse(readFileSync('src/lib/audio-library.json', 'utf8'))
  const needed = new Set(demoClips())
  for (const file of readdirSync('packs').filter(name => name.endsWith('.json'))) {
    const pack = JSON.parse(readFileSync('packs/' + file, 'utf8'))
    for (const url of pack.assets) if (/^\/packs\/media\/(en|fil)\//.test(url)) needed.add(url)
  }
  for (const lang of ['en', 'fil'] as const) {
    const dir = '/packs/media/' + lang + '/'
    const urls = library[lang].map((text: string) => clipUrl(text, lang)).sort()
    const disk = readdirSync('.' + dir).filter(f => f.endsWith('.mp3')).map(f => dir + f).sort()
    assert.deepEqual(urls, disk)
    assert.deepEqual(urls, [...needed].filter(url => url.startsWith(dir)).sort())
  }
  execFileSync(process.execPath, ['dist-server/scripts/voices.js', '--check'])
})

test('web recordings refresh without changing classroom paths, pictures or timed narration', () => {
  for (const url of demoClips()) {
    assert.ok(url.endsWith('.mp3'))
    assert.equal(recordingUrl(url), url + '?v=' + voiceRevision)
  }
  for (const url of [storyFor('fil', 'Ñ').url, storyFor('en', 'M').url, '/packs/media/pics/read/aso.svg']) {
    assert.equal(recordingUrl(url), url)
  }
})
