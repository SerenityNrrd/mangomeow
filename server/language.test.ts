import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SKILLS, STAGES } from '../src/lib/skills.js'
import { filGrade, filSkills } from '../src/lib/skill-copy.js'
import { filDirections } from '../src/lib/sheet-copy.js'
import { filMessage } from '../src/lib/messages.js'
import { BANDS, PHONICS, FIL_BANDS, FIL_PHONICS } from '../src/lib/curriculum.js'

test('Filipino covers every skill, worksheet engine and curriculum band', () => {
  assert.deepEqual(new Set(Object.keys(filSkills)), new Set(SKILLS.map(s => s.id)))
  for (const skill of SKILLS) {
    const [title, description] = filSkills[skill.id]
    assert.ok(title.trim() && description.trim(), skill.id)
    if (skill.lesson) assert.ok(filDirections[skill.lesson]?.trim(), skill.lesson)
  }
  for (const stage of STAGES) assert.ok(filGrade(stage.id))
  assert.equal(filGrade('g12'), 'Baitang 12')
  assert.equal(FIL_PHONICS.length, PHONICS.length)
  for (const b of BANDS) assert.equal(FIL_BANDS[b.id]?.areas.length, b.areas.length, b.id)
})

test('Filipino messages preserve seat numbers and leave unknown text alone', () => {
  assert.equal(filMessage('Seat 14 is not in this class. Check the number with your teacher.'), 'Walang upuang bilang 14 sa klaseng ito. Itanong ang numero sa guro mo.')
  assert.equal(filMessage('Class not found or wrong teacher key'), 'Walang ganitong klase o mali ang susi ng guro.')
  assert.equal(filMessage('Unknown message'), 'Unknown message')
})
