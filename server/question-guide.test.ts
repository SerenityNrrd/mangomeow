import { test } from 'node:test'
import assert from 'node:assert/strict'
import { questionGuide } from '../src/lib/question-guide.js'

test('guide questions preserve generated values and never include the solution', () => {
  for (const pair of ['fil','ceb'] as const) {
    for (const value of [1,7,27,55,95]) {
      const ask = questionGuide('What is '+value+'% of 1,200?',pair)!
      assert.ok(ask.includes(value+'%') && ask.includes('1,200'))
      assert.ok(questionGuide('What is term number '+value+' of this geometric sequence?',pair)?.includes(String(value)))
    }
    assert.equal(questionGuide('unknown',pair),undefined)
    assert.equal(questionGuide('constructor',pair),undefined)
  }
})

import { readFileSync,readdirSync } from 'node:fs'
test('Every Grade 2 English story, line and question has both companion texts', () => {
  const copy = JSON.parse(readFileSync('src/lib/lesson-translations.json','utf8'))
  let count=0
  for (const file of readdirSync('packs').filter(name=>name.startsWith('grade2-read-'))) {
    const lessons = JSON.parse(readFileSync('packs/'+file,'utf8')).lessons
    for(const p of lessons['g2-stories']?.passages ?? []) {
      count++
      for(const key of [p.title,...p.lines,...p.qs.map((q:{q:string})=>q.q)]) {
        assert.equal(copy[key]?.length,2,key)
        for (const value of copy[key]) assert.ok(value.trim(),key)
      }
    }
  }
  assert.equal(count,10)
  assert.deepEqual(copy['Where is Joy from?'],['Taga-saan si Joy?','Taga-asa si Joy?'])
})

test('Science sorting translations retain exactly the visible variables on both sides', () => {
  const copy = JSON.parse(readFileSync('src/lib/lesson-translations.json','utf8'))
  const slots = (s:string) => (s.match(/\{\w+\}/g) ?? []).sort()
  const templates = new Set<string>()
  for (const file of readdirSync('packs').filter(name=>name.endsWith('.json'))) {
    const lessons = JSON.parse(readFileSync('packs/'+file,'utf8')).lessons
    for (const lesson of Object.values(lessons) as {sort?:{ask:string;back:string}[]}[]) {
      if (!Array.isArray(lesson.sort)) continue
      for (const group of lesson.sort) if (group.back) {
        templates.add(group.ask)
        templates.add(group.back)
      }
    }
  }
  assert.ok(templates.size>=35)
  for(const key of templates) {
    assert.equal(copy[key]?.length,2,key)
    for(const t of copy[key]) assert.deepEqual(slots(t),slots(key),key)
  }
})

test('Both translations preserve numeric values, blanks, placeholders and formula notation', () => {
  const copy:Record<string,string[]> = JSON.parse(readFileSync('src/lib/lesson-translations.json','utf8'))
  const tokens = (s:string) => (s.match(/\d+(?:\.\d+)?|\{\w+\}|_{2,}|[÷×±%°₱²³√≈≠≤≥₀-₉]/g) ?? []).sort()
  for (const [key,translations] of Object.entries(copy)) {
    assert.equal(translations.length,2,key)
    for (const line of translations) {
      assert.ok(line.trim(),key)
      assert.deepEqual(tokens(line),tokens(key),key)
    }
  }
})

test('Kubyerta has English and Cebuano for each paragraph and question, preserving the assessed term', () => {
  const copy = JSON.parse(readFileSync('src/lib/fil-source-translations.json','utf8'))
  const lesson = JSON.parse(readFileSync('packs/grade10-read-week1.json','utf8')).lessons['g10-fil-elfili']
  const passage = lesson.passages.find((p:{id:string}) => p.id === 'kubyerta')
  for (const key of [passage.title,...passage.paras,...passage.qs.map((q:{q:string}) => q.q)]) {
    assert.equal(copy[key]?.length,2,key)
    for (const line of copy[key]) {
      assert.ok(line.trim())
      if (key.includes('"umusad"')) assert.match(line,/“umusad”/)
    }
  }
})

test('Grade 2 Filipino stories retain the tested word in both guides', () => {
  const copy = JSON.parse(readFileSync('src/lib/fil-source-translations.json','utf8'))
  let count = 0
  for (const file of readdirSync('packs').filter(n=>n.startsWith('grade2-') && n.endsWith('.json'))) {
    const lessons = JSON.parse(readFileSync('packs/'+file,'utf8')).lessons
    for (const p of lessons['g2-fil-kwento']?.passages ?? []) {
      count++
      for (const key of [p.title,...p.lines,...p.qs.map((q:{q:string})=>q.q)]) {
        assert.equal(copy[key]?.length,2,key)
        const word = key.match(/^Ano ang ibig sabihin ng (.+)\?$/)?.[1]
        for (const value of copy[key]) {
          assert.ok(value.trim(),key)
          if (word) assert.ok(value.includes('“'+word+'”'),key)
        }
      }
    }
  }
  assert.equal(count,10)
})
