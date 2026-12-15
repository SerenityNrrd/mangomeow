import { useEffect, useState } from 'preact/hooks'
import { Grow, Mango } from '../Art'
import { Link } from '../app'
import { Bar } from '../lessons/BarLesson'
import { bytesThisVisit, formatBytes } from '../lib/store'

// One stop per stage of the curriculum map. `id` is that stage's card on /curriculum.
const ROAD = [
  { id: 'prek', t: 'Pre-K', s: 'Ages 3 to 4, play and sounds', pilot: true },
  { id: 'k', t: 'Kinder', s: 'Letters, counting to 20', pilot: true },
  { id: 'g1-3', t: 'Grades 1 to 3', s: 'Phonics, bar models', pilot: true },
  { id: 'g4-6', t: 'Grades 4 to 6', s: 'Fractions, reading for meaning', pilot: true },
  { id: 'g7-10', t: 'Grades 7 to 10', s: 'Algebra, science, essays', pilot: true },
  { id: 'g11-12', t: 'Grades 11 to 12', s: 'Core subjects, test practice', pilot: true },
  { id: 'college', t: 'College test', s: 'Review and mock exams', goal: true },
]

const DATA = [
  { t: 'Text-only lesson', v: 'under 80 KB', w: 5 },
  { t: 'Lesson with drawings', v: 'about 300 KB', w: 20 },
  { t: 'Animated lesson, 5 min', v: 'about 1.5 MB', w: 100 },
]

const TRUST = ['Follows the DepEd MATATAG curriculum', 'No ads, no fees', 'Works with no signal', 'No account needed']

/** A still picture of the product, built from the real lesson parts: what a child sees, and what a teacher sees. */
function Preview() {
  return (
    <div class="preview" aria-hidden="true">
      <div class="pv-phone">
        <div class="pv-top"><b>Adding by joining</b></div>
        <div class="prog"><i style={{ width: '40%' }} /></div>
        <div class="pv-stage">
          <div class="mangos">{Array.from({ length: 8 }, (_, i) => <span key={i} style={i === 5 ? { marginLeft: 12 } : undefined}><Mango size={26} /></span>)}</div>
          <Bar a={5} b={3} add whole="?" />
          <div class="eq">5 + 3 = ?</div>
          <div class="ans"><div>7</div><div class="ok">8</div><div>9</div></div>
        </div>
      </div>
      <div class="pv-card pv-offline"><b>Week 1 saved</b><span>Works with no signal</span></div>
      <div class="pv-card pv-teacher">
        <small>Teacher view</small>
        <div><span>Ana</span><span class="mc m">100</span><span class="mc m">90</span><span class="mc p">80</span></div>
        <div><span>Biboy</span><span class="mc m">90</span><span class="mc p">80</span><span class="mc w">40</span></div>
        <div><span>Carlo</span><span class="mc p">80</span><span class="mc w">70</span><span class="mc">–</span></div>
      </div>
    </div>
  )
}

export function Home() {
  const [used, setUsed] = useState(0)
  useEffect(() => { const t = setTimeout(() => setUsed(bytesThisVisit()), 800); return () => clearTimeout(t) }, [])
  return (
    <>
      <section class="band hero">
        <div class="wrap">
          <div>
            <p class="eyebrow">Free home learning · Pre-K to Grade 12</p>
            <h1>Lessons your child <em>truly masters</em>, made for <span class="nw">Filipino homes</span></h1>
            <p class="lead">Short lessons in English and Filipino that follow what school teaches. Your child moves on only when a skill is solid, all the way to the college entrance test.</p>
            <div class="cta">
              <Link href="/learn" class="btn">Start learning</Link>
              <Link href="/teacher" class="btn alt">I'm a teacher</Link>
            </div>
            <ul class="trust">{TRUST.map(t => <li key={t}>{t}</li>)}</ul>
          </div>
          <Preview />
        </div>
      </section>

      <section class="band roadband"><div class="wrap">
        <p class="eyebrow">The road</p>
        <h2>One clear road, from first sounds to the college test</h2>
        <p class="lead">Every stage follows the DepEd curriculum, so a child learning at home stays in step with school. Our mango grows up along the way. Tap a stage to see its plan.</p>
        <ol class="road" aria-label="Levels from Pre-K to college entrance">
          {ROAD.map((r, i) => (
            <li key={r.id} class={r.pilot ? 'pilot' : r.goal ? 'goal' : ''}>
              <Link href={`/curriculum#${r.id}`} class="roadlink">
                <span class="fig"><Grow stage={i} size={66} /></span>
                <span class="stop" />
                <span class="rtxt"><b>{r.t}</b><small>{r.s}</small>{r.pilot && <span class="tag">Open now</span>}</span>
              </Link>
            </li>
          ))}
        </ol>
        <p class="roadmore"><Link href="/curriculum">See the full curriculum map →</Link></p>
      </div></section>

      <section class="band"><div class="wrap">
        <p class="eyebrow">How it teaches</p>
        <h2>Every lesson follows the same four steps</h2>
        <p class="lead">Math uses the concrete, pictorial, abstract method behind Singapore Math. Reading starts with sounds and blending before whole words.</p>
        <div class="grid4">
          <div class="card">
            <div class="ic"><svg viewBox="0 0 56 56" aria-hidden="true"><rect x="6" y="11" width="44" height="30" rx="6" fill="var(--amber)" /><path d="M24 19v14l11-7z" fill="#fff6e0" /><rect x="19" y="45" width="18" height="4" rx="2" fill="var(--amber)" /></svg></div>
            <span class="step">Step 1</span>
            <h3>Watch</h3><p>A 3 to 5 minute story with the MangoMeow characters introduces one skill.</p>
          </div>
          <div class="card">
            <div class="ic"><Mango size={26} /><Mango size={26} /></div>
            <span class="step">Step 2</span>
            <h3>Try it with things</h3><p>Tap and move mangoes, coins or letter tiles before any numbers appear.</p>
          </div>
          <div class="card">
            <div class="ic"><svg viewBox="0 0 56 56" aria-hidden="true"><rect x="5" y="22" width="29" height="16" rx="3" fill="#ffc233" stroke="#5a3a14" stroke-width="2.5" /><rect x="34" y="22" width="17" height="16" rx="3" fill="#6dc08b" stroke="#5a3a14" stroke-width="2.5" /><path d="M5 14h46" stroke="var(--soft)" stroke-width="2.5" stroke-dasharray="4 3" /></svg></div>
            <span class="step">Step 3</span>
            <h3>Draw it</h3><p>Bar models and sound boxes turn the idea into a picture kids can reuse.</p>
          </div>
          <div class="card">
            <div class="ic"><svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="21" fill="var(--leaf)" /><path d="M18 29l7 7 14-15" stroke="#fff6e0" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round" /></svg></div>
            <span class="step">Step 4</span>
            <h3>Show mastery</h3><p>A unit test with no hints: 80% unlocks the next skill, 90% marks it mastered. Tests grow with the grade, from 10 questions in the early years to 25 in senior high. Passed skills come back for review after 1, 7 and 30 days.</p>
          </div>
        </div>
      </div></section>

      <section class="band data"><div class="wrap split">
        <div>
          <p class="eyebrow">Light on data</p>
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
        <p class="eyebrow">Who it is for</p>
        <h2>For kids, parents and teachers</h2>
        <div class="grid3">
          <div class="card"><h3>Kids</h3><p>Pick a nickname and follow your own road. Stars and streaks, no leaderboards that shame anyone. Warm colors and short eye-rest breaks keep long sessions gentle.</p><Link href="/learn" class="more">Start learning →</Link></div>
          <div class="card"><h3>Parents</h3><p>No account, no email, no photos, no ads: only a nickname. Without a class code, nothing leaves the phone. See or delete your child's data any time.</p><Link href="/curriculum" class="more">See what your child learns →</Link></div>
          <div class="card"><h3>Teachers</h3><p>Make a class, share the join code, and see who has passed each skill and who needs help, without grading anything. A ready weekly lesson plan and printable worksheets for every unit.</p><Link href="/teacher" class="more">Open the teacher page →</Link></div>
        </div>
      </div></section>

      <footer class="band foot"><div class="wrap footrow">
        <div><b class="footname">MangoMeow</b><p>Free home learning for Filipino children. Not a replacement for school.</p></div>
        <Link href="/learn" class="btn sun">Start learning</Link>
        <p class="footlinks"><Link href="/curriculum">Curriculum map</Link> · <Link href="/plan">Lesson plans</Link> · <Link href="/worksheet">Worksheets</Link> · <Link href="/privacy">Privacy policy</Link></p>
      </div></footer>
    </>
  )
}
