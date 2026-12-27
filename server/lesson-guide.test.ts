import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { SKILLS, STAGES } from '../src/lib/skills.js'
import { filSkills } from '../src/lib/skill-copy.js'
import { lessonCue } from '../src/lib/lesson-cues.js'

test('Every grade and skill has guide copy in three languages', () => {
  const titles = JSON.parse(readFileSync('src/lib/ceb-titles.json','utf8'))
  assert.equal(new Set(SKILLS.map(s => s.stage)).size, STAGES.length)
  for (const skill of SKILLS) {
    assert.ok(titles[skill.id]?.ceb && filSkills[skill.id]?.[0], skill.id)
    if (skill.subject === 'fil') assert.ok(titles[skill.id]?.en,skill.id)
    const cue = lessonCue(skill.lesson ?? '')
    assert.ok(cue?.en && cue.fil && cue.ceb,skill.id)
  }
})

test('Paired pack phrases have Cebuano drafts with matching template variables', () => {
  const translations = JSON.parse(readFileSync('src/lib/ceb-prompts.json','utf8'))
  const seen = new Set<string>()
  for (const file of readdirSync('packs').filter(name => name.endsWith('.json'))) {
    JSON.parse(readFileSync('packs/' + file,'utf8'), (_, value) => {
      if (typeof value?.en === 'string' && typeof value.fil === 'string') {
        assert.ok(translations[value.en],value.en)
        const slots = (text:string) => (text.match(/\{\w+\}/g) ?? []).sort()
        assert.deepEqual(slots(translations[value.en]),slots(value.en),value.en)
        seen.add(value.en)
      }
      return value
    })
  }
  assert.ok(seen.size >= 247)
})

test('Kindergarten letter grids and tracing keep alphabet order, with Ñ before Ng', () => {
  const first = JSON.parse(readFileSync('packs/k-read-week1.json','utf8')).lessons
  const second = JSON.parse(readFileSync('packs/k-read-week2.json','utf8')).lessons
  assert.deepEqual(first['k-titik1'].letters.map((v:{l:string})=>v.l), [...'abeimosu'])
  assert.deepEqual(first['k-sounds1'].letters.map((v:{l:string})=>v.l), [...'adimnpst'])
  assert.deepEqual(second['k-sulat'].glyphs, [...'abdeghiklmnñ','ng',...'oprstuwy'])
})
