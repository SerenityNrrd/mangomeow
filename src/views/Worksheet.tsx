// Printable worksheet for one unit, with an answer key on its own page: for learners and classes with no phone.
// New questions every time it is opened. Print, or "Save as PDF" in the print dialog.
import { useEffect, useState } from 'preact/hooks'
import { Link } from '../app'
import { Bar } from '../lessons/BarLesson'
import { engineFor } from '../lessons/engines'
import { sounds } from '../lessons/Phonics'
import type { Item } from '../lessons/parts'
import { lessonContent, listPacks } from '../lib/packs'
import { SKILLS, skillById } from '../lib/skills'
import { MASTERED, PASS } from '../lib/mastery'

const ITEMS = 12

/** Lesson content from a saved pack, or fetched straight from the pack file (teachers may not have it saved). */
async function contentFor(id: string): Promise<any> {
  const saved = lessonContent(id)
  if (saved) return saved
  const packId = skillById(id)?.pack
  const info = (await listPacks()).find(p => p.id === packId)
  if (!info) throw new Error()
  const res = await fetch(info.url)
  if (!res.ok) throw new Error()
  return (await res.json()).lessons[id]
}

export function Worksheet() {
  const id = new URLSearchParams(location.search).get('unit') ?? ''
  const skill = skillById(id)
  const E = skill && engineFor(skill)
  const [content, setContent] = useState<any>(null)
  const [items, setItems] = useState<Item[]>([])
  const [err, setErr] = useState('')
  useEffect(() => {
    if (!skill || !E) return
    contentFor(skill.id).then(c => { setContent(c); setItems(E.items(skill, c, ITEMS)) }).catch(() => setErr('Could not get this unit. Check your signal and try again.'))
  }, [id])

  if (!skill || !E) {
    return (
      <section class="band"><div class="wrap">
        <h1 class="h2">Worksheets</h1>
        <p>One printable worksheet per unit, with an answer key on the second page. Each time you open one you get new questions.</p>
        <ul>{SKILLS.filter(s => s.lesson).map(s => <li key={s.id}><Link href={`/worksheet?unit=${s.id}`}>{s.title}</Link> <span class="note">{s.sub}</span></li>)}</ul>
      </div></section>
    )
  }
  const math = skill.subject === 'math'
  const story = math ? content?.story : null
  return (
    <section class="band printable"><div class="wrap">
      <div class="noprint">
        <h1 class="h2">Worksheet: {skill.title}</h1>
        <p>Two pages: the worksheet, then the answer key. Open it again for new questions.</p>
        <div class="row-actions">
          <button class="btn" disabled={!items.length} onClick={() => { try { print() } catch { /* printing blocked */ } }}>Print</button>
          <Link href="/worksheet" class="btn alt">All worksheets</Link>
        </div>
        {err && <p class="err" role="alert">{err}</p>}
      </div>
      {items.length > 0 && (
        <>
          <article class="sheet ws">
            <header class="sheet-head"><b>MangoMeow</b><span>{skill.title} · {skill.sub}</span></header>
            <div class="sigs">{['Name', 'Date'].map(l => <div class="sig" key={l}><span /><small>{l}</small></div>)}</div>
            {math ? (
              <>
                {story && (
                  <>
                    <h3>1. Draw it. Iguhit.</h3>
                    <p>{story.en} {story.fil}</p>
                    <p>Look at the bar model. Write the number sentence and the answer.</p>
                    <div class="wsbar"><Bar a={story.a} b={story.b} add={skill.lesson === 'bar-add'} whole="?" /></div>
                    <p class="wsline">_____ {skill.lesson === 'bar-add' ? '+' : '−'} _____ = _____</p>
                  </>
                )}
                <h3>{story ? 2 : 1}. Solve. Sagutin.</h3>
                <ol class="wsgrid">{items.map((it, i) => <li key={i}>{E.text(it)} <span class="blank" /></li>)}</ol>
              </>
            ) : (
              <>
                <h3>1. Say each sound, then write the word. Sabihin ang bawat tunog, saka isulat ang salita.</h3>
                <ol class="wsgrid">{items.map((it, i) => <li key={i}>{sounds(String(it.answer))} <span class="blank" /></li>)}</ol>
                <h3>2. Read these words to a grown-up. Basahin sa isang nakatatanda.</h3>
                <p class="wswords">{(content.words as string[]).join('   ')}</p>
                <p class="note">Grown-up: tick each word read correctly. {Math.ceil((content.words.length * MASTERED) / 100)} of {content.words.length} is the goal for this step.</p>
              </>
            )}
            <p class="sheet-foot">MangoMeow · free learning for Filipino children · {location.host}/learn</p>
          </article>
          <article class="sheet ws">
            <header class="sheet-head"><b>Answer key</b><span>{skill.title}</span></header>
            {story && <p><b>1.</b> {skill.lesson === 'bar-add' ? `${story.a} + ${story.b} = ${story.a + story.b}` : `${story.a} − ${story.b} = ${story.a - story.b}`}</p>}
            <ol class="wsgrid">{items.map((it, i) => <li key={i}>{math ? E.text(it) : sounds(String(it.answer))} <b>{it.answer}</b></li>)}</ol>
            <p>{Math.ceil((ITEMS * PASS) / 100)} or more of {ITEMS} right: ready for the next unit. Fewer: go over the missed ones with real objects (bottle caps, sticks, mangoes) first.</p>
          </article>
        </>
      )}
    </div></section>
  )
}
