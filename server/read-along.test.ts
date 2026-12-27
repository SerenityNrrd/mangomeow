import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { chapters, recording } from '../src/lib/life-cycles.js'
import { indexReading, wordAt } from '../src/lib/read-along.js'

test('the read-along is pinned to the measured MP3 edition and has one onset per word', () => {
  const file = new URL(recording, 'https://example.com')
  const hash = createHash('sha256').update(readFileSync('.' + file.pathname)).digest('hex')
  assert.equal(file.searchParams.get('v'), hash.slice(0, 12))
  assert.equal(chapters[0].start, 0)
  for (const [i, chapter] of chapters.entries()) {
    let last = -1
    for (const { text, ms } of chapter.paragraphs) {
      assert.equal(ms.length, text.split(/\s+/).length)
      for (const at of ms) {
        assert.ok(at > last && at < chapter.speechEnd, chapter.title)
        last = at
      }
    }
    const gap = ((chapters[i + 1]?.start ?? 1800) - chapter.start) * 1000 - chapter.speechEnd
    assert.ok(gap >= 0 && (gap < 5000 || chapter.task), chapter.title)
  }
})

test('sentence navigation follows the spoken word after seeks, including quiz labels', () => {
  const { words, sentences, text } = indexReading(chapters)
  assert.equal(wordAt(words, 0), -1)
  words.forEach(({ at }, i) => {
    assert.equal(wordAt(words, at), i)
    assert.equal(wordAt(words, at - 1), i - 1)
  })
  sentences.forEach((time, i) => assert.equal(words[wordAt(words, time)].sentence, i))
  assert.equal(chapters.filter(c => c.quiz).length, 5)
  for (const [i, { quiz, paragraphs }] of chapters.entries()) {
    if (!quiz) continue
    assert.equal(paragraphs[1].text, quiz.choices.map((choice, k) => 'ABC'[k] + '. ' + choice + '.').join(' '))
    assert.equal(text[i][1][0].sentence, text[i][1][1].sentence)
    assert.ok(quiz.choices[quiz.answer])
  }
})
