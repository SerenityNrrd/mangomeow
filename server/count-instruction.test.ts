import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { countInstruction } from '../src/lib/count-instruction.js'
import { SKILLS } from '../src/lib/skills.js'

test('every counting lesson names the clickable objects in English and Filipino', () => {
  const skills = SKILLS.filter(s => s.lesson === 'em-count')
  assert.ok(skills.length > 0)
  for (const skill of skills) {
    const pack = JSON.parse(readFileSync(`packs/${skill.pack}.json`, 'utf8'))
    const { things } = pack.lessons[skill.id]
    assert.ok(things.length > 0)
    for (const thing of things) {
      const tip = countInstruction(thing, 4, 0)
      assert.equal(tip.en, `Touch or click the ${thing.many} to count with me.`)
      assert.equal(countInstruction(thing, 1, 0).en, `Touch or click the ${thing.alt} to count with me.`)
      assert.match(tip.fil, /^Pindutin o i-click ang bawat /)
      assert.ok(tip.fil.includes(thing.ask.fil.slice('Ilan ang '.length, -1)))
      assert.deepEqual(countInstruction(thing, 4, 3), tip)
      assert.deepEqual(countInstruction(thing, 4, 4), { en: 'All counted!', fil: 'Nabilang na lahat!' })
    }
  }
})
