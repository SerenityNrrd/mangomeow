// The curriculum map for parents and teachers. Loaded only when opened, to keep the home page light.
import { useEffect, useState } from 'preact/hooks'
import { Link } from '../app'
import { Drawing, Grow } from '../Art'
import { BANDS, PHONICS } from '../lib/curriculum'
import { MASTERED, PASS, QUICK_CHECK, REVIEW_DAYS, sizesFor, TEST_ITEMS } from '../lib/mastery'
import { SKILLS, type Subject } from '../lib/skills'

/** The units in each band are listed under their subject, so a long band stays easy to scan. */
const SUBJECTS: [Subject, string][] = [['math', 'Mathematics'], ['read', 'English'], ['fil', 'Filipino'], ['sci', 'Science']]

const LOOP: [string, string][] = [
  ['Quick check', `${QUICK_CHECK} questions first. All right? Skip straight to the unit test.`],
  ['Learn', 'Real objects first, then a drawing, then the numbers or letters.'],
  ['Practice', 'Hints after a wrong answer, and as many tries as it takes.'],
  ['Unit test', `New questions, no hints: ${TEST_ITEMS} up to Grade 3, ${sizesFor('g4').test} in Grades 4 to 6, ${sizesFor('g7').test} in Grades 7 to 10 and ${sizesFor('g11').test} in Grades 11 and 12. From Grade 7, number answers are typed, not picked. ${PASS}% passes and opens the next unit; ${MASTERED}% is mastered.`],
  ['Not yet?', 'See the exact questions missed, learn them again, practice, then retry.'],
  ['Week test', 'From Grade 4: once a week\'s skills are passed, one mixed test of this week\'s and earlier skills, so nothing is quietly forgotten.'],
  ['Review', `Passed units come back after about ${REVIEW_DAYS.join(', ').replace(/, (\d+)$/, ' and $1')} days so they stick.`],
]

export default function Curriculum() {
  // Arriving from a stop on the home page's road (/curriculum#g1-3): go to that stage and mark it.
  const [here] = useState(() => location.hash.slice(1))
  useEffect(() => { if (here) document.getElementById(here)?.scrollIntoView() }, [])
  return (
    <>
      <section class="band"><div class="wrap doc wide">
        <div class="illustrated-heading"><Drawing name="lab" /></div>
        <h1 class="h2">What your child learns, from Pre-K to Grade 12</h1>
        <p><Link href="/grades">Browse lessons by grade</Link></p>
        <p>MangoMeow follows the DepEd curriculum (MATATAG for Kindergarten to Grade 10, the new Senior High School for Grades 11 and 12), so a child who learns at home stays in step with school. On top of it we add Singapore-style math, step-by-step phonics in Filipino and English, and moving up as soon as a skill is mastered, not when the school year ends.</p>
        <p class="note">Version 1 of the map, December 2026. Some details are still being checked against the official DepEd curriculum guides.</p>

        <h2>How every unit works</h2>
        <ol class="loop">{LOOP.map(([t, s]) => <li key={t}><b>{t}</b><span>{s}</span></li>)}</ol>
        <p>No phone? Every unit has a <Link href="/worksheet">printable worksheet</Link> with an answer key. Teachers get a <Link href="/plan">weekly lesson plan</Link> for each unit in DepEd's ILAW format.</p>

        <h2>The road, stage by stage</h2>
        <div class="bands">
          {BANDS.map((b, i) => (
            <article class={'card band-' + b.status + (b.id === here ? ' here' : '')} id={b.id} key={b.id}>
              <header>
                <Grow stage={i} size={44} />
                <h3>{b.title}</h3>
                <span class="tag">{b.status === 'open' ? 'Open now' : b.status === 'goal' ? 'The goal' : 'Coming'}</span>
              </header>
              <p class="note">Ages {b.ages} · {b.program}</p>
              <dl>{b.areas.map(([a, t]) => <div key={a}><dt>{a}</dt><dd>{t}</dd></div>)}</dl>
              <p><b>To move up:</b> {b.check}</p>
              {b.status === 'open' && (
                <>
                  <p><b>In the app now:</b></p>
                  {SUBJECTS.map(([sub, name]) => {
                    const units = SKILLS.filter(s => s.subject === sub && b.stages?.includes(s.stage))
                    return units.length > 0 && (
                      <details class="subj" key={sub}>
                        <summary><b>{name}</b> <span class="note">{units.length} {units.length === 1 ? 'unit' : 'units'}</span></summary>
                        <ul class="units">
                          {units.map(s => <li key={s.id}>{s.title} <span class="note">{s.sub}</span> {s.lesson ? <><Link href={`/worksheet?unit=${s.id}`}>Worksheet</Link> · <Link href={`/plan?unit=${s.id}`}>Lesson plan</Link></> : <span class="note">coming soon</span>}</li>)}
                        </ul>
                      </details>
                    )
                  })}
                </>
              )}
            </article>
          ))}
        </div>

        <h2>The reading ladder</h2>
        <p>Filipino spelling is regular, one letter, one sound, so it gives early wins. Children learn both languages side by side, with stories that only use the letters taught so far.</p>
        <div class="scroll" role="region" aria-label="Reading ladder" tabIndex={0}>
          <table class="ladder">
            <thead><tr><th>Step</th><th>Age</th><th>English</th><th>Filipino</th><th>To move up</th></tr></thead>
            <tbody>{PHONICS.map((p, i) => <tr key={p.step}><td><b>{i + 1}. {p.step}</b></td><td>{p.age}</td><td>{p.en}</td><td>{p.fil}</td><td>{p.check}</td></tr>)}</tbody>
          </table>
        </div>

        <p><Link href="/learn" class="btn">Start learning</Link></p>
      </div></section>
    </>
  )
}
