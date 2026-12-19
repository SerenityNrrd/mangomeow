// The tracing lessons: every letter and numeral has strokes, and the check is kind to wobbly tracing
// but notices a letter drawn backwards, in the wrong order, or a different letter.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { capital, glyph, GLYPHS, marks, type Pt } from '../src/lib/strokes.js'
import { checkTrace } from '../src/lib/trace.js'
import { demoClips } from '../src/lib/demo.js'
import { statSync } from 'node:fs'

test('mini lessons have a recording for every prompt, number and hint', () => {
  for (const url of demoClips()) {
    assert.ok(statSync('.' + url).size > 0, url)
  }
})

const wobble = (strokes: Pt[][], size: number, seed = 1): Pt[][] =>
  strokes.map((s, k) => s.map(([x, y], i): Pt => [x + size * Math.sin(i / 3 + seed + k), y + size * Math.cos(i / 4 + seed * 2 + k)]))

test('every letter, numeral and Filipino letter has strokes', () => {
  for (const ch of 'abcdefghijklmnopqrstuvwxyzñ0123456789') {
    assert.ok(glyph(ch), ch)
    assert.ok(glyph(capital(ch)), capital(ch))
  }
  assert.equal(capital('ng'), 'Ng')
  assert.equal(capital('ñ'), 'Ñ')
  for (const g of ['ng', 'Ng', '10', '20']) assert.ok(glyph(g), g)
  assert.equal(glyph('?'), null)
  // Writing lines: letters sit between the top line and the base line, tails go below, only the tilde of Ñ goes above.
  for (const ch of GLYPHS) {
    const g = glyph(ch)!
    assert.ok(g.minY >= (ch === 'Ñ' ? -26 : 0) - 0.01, `${ch} top ${g.minY}`)
    assert.ok(g.maxY <= ('gjpqy'.includes(ch) ? 146 : 105), `${ch} bottom ${g.maxY}`)
  }
})

test('stroke numbers sit clear of the strokes and of each other', () => {
  for (const ch of [...GLYPHS, 'ng', 'Ng', '10']) {
    const g = glyph(ch)!
    const ms = marks(g.strokes)
    assert.equal(ms.length, g.strokes.length)
    for (const m of ms) for (const o of ms) if (m !== o) assert.ok(Math.hypot(m.label[0] - o.label[0], m.label[1] - o.label[1]) >= 18, `${ch}: numbers ${m.n} and ${o.n} touch`)
  }
})

test('a careful tracing passes, and so does a wobbly one', () => {
  for (const ch of [...GLYPHS, 'ng', 'Ng', '10']) {
    const g = glyph(ch)!
    assert.equal(checkTrace(g.strokes, g.strokes).verdict, 'ok', `${ch} exact`)
    const r = checkTrace(g.strokes, wobble(g.strokes, 5))
    assert.equal(r.verdict, 'ok', `${ch} wobbly ${JSON.stringify(r)}`)
  }
})

test('joining strokes without lifting is fine', () => {
  for (const ch of ['t', 'm', 'E', 'A', '4']) {
    const g = glyph(ch)!
    assert.equal(checkTrace(g.strokes, [g.strokes.flat()]).verdict, 'ok', ch)
  }
})

test('backwards or out of order is noticed, but a right shape is not called wrong', () => {
  for (const ch of ['l', 'L', 'Z', '7', 'c', 'S', '2', 'N']) {
    const g = glyph(ch)!
    const r = checkTrace(g.strokes, g.strokes.map(s => s.slice().reverse()).reverse())
    assert.equal(r.verdict, 'order', `${ch} backwards ${JSON.stringify(r)}`)
  }
  for (const ch of ['t', 'T', 'H', 'E', 'b', 'd']) {
    const g = glyph(ch)!
    const r = checkTrace(g.strokes, g.strokes.slice().reverse())
    assert.equal(r.verdict, 'order', `${ch} out of order ${JSON.stringify(r)}`)
  }
})

test('another letter, a scribble or a half-done letter does not pass', () => {
  for (const [want, drawn] of [['b', 'd'], ['p', 'q'], ['M', 'W'], ['6', '9'], ['E', 'F'], ['3', '8'], ['i', 'l'], ['h', 'n'], ['P', 'R'], ['O', 'C'], ['t', 'l']]) {
    const r = checkTrace(glyph(want)!.strokes, glyph(drawn)!.strokes)
    assert.notEqual(r.verdict, 'ok', `${drawn} for ${want} ${JSON.stringify(r)}`)
  }
  const zig: Pt[] = Array.from({ length: 40 }, (_, i) => [i * 2, i % 2 ? 10 : 90])
  assert.equal(checkTrace(glyph('a')!.strokes, [zig]).verdict, 'shape')
  const half = glyph('O')!.strokes[0]
  assert.equal(checkTrace(glyph('O')!.strokes, [half.slice(0, half.length / 3)]).verdict, 'short')
  assert.equal(checkTrace(glyph('O')!.strokes, []).verdict, 'empty')
})

test('tracing and spelling units have their content, voices and taught words in their packs', async () => {
  const { readFileSync, readdirSync } = await import('node:fs')
  const { SKILLS, skillById } = await import('../src/lib/skills.js')
  const { spellPhrases, tracePhrases, traceForms, unitWords } = await import('../src/lib/writing.js')
  const lessons: Record<string, any> = {}
  for (const f of readdirSync('./packs').filter(f => f.endsWith('.json'))) {
    const pack = JSON.parse(readFileSync(`./packs/${f}`, 'utf8'))
    for (const [id, c] of Object.entries(pack.lessons)) {
      const s = skillById(id)
      if (s?.pack === pack.id) lessons[id] = c
    }
  }
  const mine = SKILLS.filter(s => s.lesson === 'trace' || s.lesson === 'spell')
  assert.ok(mine.filter(s => s.lesson === 'trace').length >= 5 && mine.filter(s => s.lesson === 'spell').length >= 6)
  for (const s of mine) {
    const c = lessons[s.id]
    assert.ok(c, `${s.id} has content in ${s.pack}`)
    const want = s.lesson === 'trace' ? tracePhrases(c) : spellPhrases(c)
    for (const lang of ['en', 'fil'] as const) for (const t of want[lang]) assert.ok(c.say?.[lang]?.includes(t), `${s.id} says "${t}" (${lang}): run the pack update`)
    if (s.lesson === 'trace') {
      assert.match(s.stage, /^(prek1|prek2|k|g1)$/)
      for (const g of traceForms(c)) assert.ok(glyph(g), `${s.id}: no strokes for ${g}`)
    } else {
      assert.match(s.stage, /^g[1-3]$/)
      const taught = new Set(c.from.flatMap((id: string) => unitWords(lessons[id]).map(w => w.toLowerCase())))
      for (const w of c.words) {
        assert.ok(taught.has(w), `${s.id}: "${w}" is not in ${c.from.join(', ')}`)
        assert.equal(w, w.toLowerCase(), `${s.id}: "${w}" is typed in small letters`)
      }
    }
  }
})
