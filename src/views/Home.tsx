import { useEffect, useState } from 'preact/hooks'
import { Cat, Mango } from '../Art'
import { Link } from '../app'
import { bytesThisVisit, formatBytes } from '../lib/store'

const ROAD = [
  { t: 'Pre-K', s: 'Ages 3 to 4, play and sounds' },
  { t: 'Kinder', s: 'Letters, counting to 20' },
  { t: 'Grades 1 to 3', s: 'Phonics, bar models', pilot: true },
  { t: 'Grades 4 to 6', s: 'Fractions, reading for meaning' },
  { t: 'Grades 7 to 10', s: 'Algebra, science, essays' },
  { t: 'Grades 11 to 12', s: 'Core subjects, two tracks' },
  { t: 'College test', s: 'Review and mock exams', goal: true },
]

const DATA = [
  { t: 'Text-only lesson', v: 'under 80 KB', w: 5 },
  { t: 'Lesson with drawings', v: 'about 300 KB', w: 20 },
  { t: 'Animated lesson, 5 min', v: 'about 1.5 MB', w: 100 },
]

export function Home() {
  const [used, setUsed] = useState(0)
  useEffect(() => { const t = setTimeout(() => setUsed(bytesThisVisit()), 800); return () => clearTimeout(t) }, [])
  return (
    <>
      <section class="band hero">
        <div class="wrap">
          <h1>Free lessons from <span class="nw">Pre-K</span> to <span class="nw">Grade 12</span>,<br /> made for <span class="nw">Filipino homes</span></h1>
          <p>Short lessons in English and Filipino, practice that waits until your child truly gets it, and a clear road all the way to the college entrance test. No ads, no fees, and light on mobile data.</p>
          <div class="cta">
            <Link href="/learn" class="btn">Start learning</Link>
            <Link href="/teacher" class="btn alt">I'm a teacher</Link>
          </div>
          <ol class="road" aria-label="Levels from Pre-K to college entrance">
            {ROAD.map(r => (
              <li key={r.t} class={r.pilot ? 'pilot' : r.goal ? 'goal' : ''}>
                {r.pilot && <span class="cat"><Cat size={64} /></span>}
                <span class="stop" />
                <div><b>{r.t}</b><small>{r.s}</small>{r.pilot && <span class="tag">Open now</span>}</div>
              </li>
            ))}
          </ol>
          <p class="roadmore"><Link href="/curriculum">See the full curriculum map, stage by stage</Link></p>
        </div>
      </section>

      <section class="band"><div class="wrap">
        <h2>Every lesson follows the same four steps</h2>
        <p>Math uses the concrete, pictorial, abstract method behind Singapore Math. Reading starts with sounds and blending before whole words.</p>
        <div class="grid4">
          <div class="card">
            <svg class="ic" viewBox="0 0 56 56" aria-hidden="true"><rect x="4" y="10" width="48" height="34" rx="6" fill="var(--ube)" /><path d="M23 19v16l13-8z" fill="#fff" /><rect x="18" y="47" width="20" height="4" rx="2" fill="var(--ube)" /></svg>
            <h3>Watch</h3><p>A 3 to 5 minute story with the MangoMeow characters introduces one skill.</p>
          </div>
          <div class="card">
            <div class="ic"><Mango size={30} /><Mango size={30} /></div>
            <h3>Try it with things</h3><p>Tap and move mangoes, coins or letter tiles before any numbers appear.</p>
          </div>
          <div class="card">
            <svg class="ic" viewBox="0 0 56 56" aria-hidden="true"><rect x="4" y="20" width="30" height="16" fill="#ffc229" stroke="var(--ink)" stroke-width="2.5" /><rect x="34" y="20" width="18" height="16" fill="#43b773" stroke="var(--ink)" stroke-width="2.5" /><path d="M4 12h48" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="4 3" /></svg>
            <h3>Draw it</h3><p>Bar models and sound boxes turn the idea into a picture kids can reuse.</p>
          </div>
          <div class="card">
            <svg class="ic" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="22" fill="var(--leaf)" /><path d="M17 29l8 8 15-17" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round" /></svg>
            <h3>Show mastery</h3><p>A 10-question unit test: 8 right unlocks the next skill, 9 marks it mastered. Passed skills come back for review after 1, 7 and 30 days.</p>
          </div>
        </div>
      </div></section>

      <section class="band data"><div class="wrap split">
        <div>
          <h2>Built for any signal, from weak LTE to 5G</h2>
          <p>Once a week, download the week's lessons wherever there is Wi-Fi: school, a library, a neighbour's. Then the whole week works with no mobile data at all. Answers wait on the phone and go to the teacher in one tiny batch, under 1 KB a week.</p>
          {used > 0 && <p><b>This page used {formatBytes(used)} of data to load.</b></p>}
          <p class="note">Lesson sizes are design targets, not measurements yet.</p>
        </div>
        <div class="meter" aria-label="Target data per lesson">
          {DATA.map(d => (
            <div class="mrow" key={d.t}><span>{d.t}</span><span class="mbar"><i style={{ width: d.w + '%' }} /></span><span>{d.v}</span></div>
          ))}
        </div>
      </div></section>

      <section class="band"><div class="wrap">
        <h2>For kids, parents and teachers</h2>
        <div class="grid3">
          <div class="card"><h3>Kids</h3><p>Pick a nickname and follow your own road. Stars and streaks, no leaderboards that shame anyone.</p></div>
          <div class="card"><h3>Parents</h3><p>No account, no email, no photos, no ads: only a nickname. Without a class code, nothing leaves the phone. See or delete your child's data any time.</p></div>
          <div class="card"><h3>Teachers</h3><p>Make a class, share the join code, and see who has passed each skill and who needs help, without grading anything.</p></div>
        </div>
      </div></section>

      <footer class="band foot"><div class="wrap footrow">
        <div><b class="footname">MangoMeow</b><p>Free home learning for Filipino children. Not a replacement for school.</p></div>
        <Link href="/learn" class="btn sun">Start learning</Link>
        <p class="footlinks"><Link href="/curriculum">Curriculum map</Link> · <Link href="/worksheet">Worksheets</Link> · <Link href="/privacy">Privacy policy</Link></p>
      </div></footer>
    </>
  )
}
