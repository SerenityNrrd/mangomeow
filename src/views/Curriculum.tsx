import { MonthlyPlan } from './MonthlyPlan'
import { useCopy } from '../Language'
// The curriculum map for parents and teachers. Loaded only when opened, to keep the home page light.
import { useEffect, useState } from 'preact/hooks'
import { Link } from '../app'
import { Drawing, Grow } from '../Art'
import { BANDS, PHONICS, FIL_BANDS, FIL_PHONICS } from '../lib/curriculum'
import { REVIEW_DAYS, sizesFor, TEST_ITEMS } from '../lib/mastery'
import { SKILLS, type Subject } from '../lib/skills'

/** The units in each band are listed under their subject, so a long band stays easy to scan. */
export default function Curriculum() {
  const { tr, skillTitle, skillSub } = useCopy()
  const SUBJECTS: [Subject, string][] = [['math', tr('Mathematics', 'Matematika')], ['read', tr('English', 'Ingles')], ['fil', 'Filipino'], ['sci', tr('Science', 'Agham')]]

  const LOOP: [string, string][] = [
    [tr('Choose a lesson', 'Pumili ng aralin'), tr('Choose any open lesson. If it needs another skill first, you’ll see which one. Finish all lessons in every subject to move up.', 'Pumili ng bukas na aralin. Makikita kung aling aralin ang kailangan munang tapusin. Tapusin ang lahat ng aralin sa bawat asignatura para umakyat ng baitang.')],
    [tr('Try the quiz first', 'Subukan muna ang pagsusulit'), tr('Already know the skill? Pass the quiz to finish the lesson immediately. Otherwise, learn and practice before trying again.', 'Alam mo na ito? Ipasa ang pagsusulit para matapos agad ang aralin. Kung hindi pa pumasa, mag-aral at magsanay bago ulitin ito.')],
    [tr('Learn', 'Mag-aral'), tr('Real objects first, then a drawing, then the numbers or letters.', 'Mga tunay na bagay muna, saka larawan, at pagkatapos ay mga numero o titik.')],
    [tr('Practice', 'Pagsasanay'), tr('Hints after a wrong answer, and as many tries as it takes.', 'May pahiwatig kapag mali ang sagot. Puwedeng sumubok muli hanggang matutuhan ito.')],
    [tr('Lesson quiz', 'Pagsusulit sa aralin'), tr(`New questions, no hints: ${TEST_ITEMS} up to Grade 3, ${sizesFor('g4').test} in Grades 4 to 6, ${sizesFor('g7').test} in Grades 7 to 10 and ${sizesFor('g11').test} in Grades 11 and 12. From Grade 7, number answers are typed, not picked. One full quiz with at least 80% completes the lesson.`, `Mga bagong tanong na walang pahiwatig. May ${TEST_ITEMS} hanggang Baitang 3, ${sizesFor('g4').test} sa Baitang 4–6, ${sizesFor('g7').test} sa Baitang 7–10 at ${sizesFor('g11').test} sa Baitang 11–12. Mula Baitang 7, ita-type ang mga sagot na numero. Kailangan ng 80% o higit pa sa isang buong pagsusulit para matapos ang aralin.`)],
    [tr('Not yet?', 'Hindi pa pumasa?'), tr('See the exact questions missed, learn them again, practice, then retry.', 'Balikan ang mga tanong na mali ang sagot, pag-aralang muli, magsanay at sumubok ulit.')],
    [tr('Week test', 'Lingguhang pagsusulit'), tr('From Grade 4: once a week\'s skills are passed, one mixed test of this week\'s and earlier skills, so nothing is quietly forgotten.', 'Mula Baitang 4, pagkaraang maipasa ang mga aralin sa isang linggo, may pagsusulit sa mga kasanayan sa kasalukuyan at nakaraang mga linggo upang matandaan ang mga ito.')],
    [tr('Review', 'Balik-aral'), tr(`Passed units come back after about ${REVIEW_DAYS.join(', ').replace(/, (\d+)$/, ' and $1')} days so they stick.`, `Babalikan ang mga naipasang aralin pagkalipas ng mga ${REVIEW_DAYS.join(', ').replace(/, (\d+)$/, ' at $1')} araw para matandaan ang mga ito.`)],
  ]
  // Arriving from a stop on the home page's road (/curriculum#g1-3): go to that stage and mark it.
  const [here] = useState(() => location.hash.slice(1))
  useEffect(() => { if (here) document.getElementById(here)?.scrollIntoView() }, [])
  return (
    <>
      <section class="band"><div class="wrap doc wide">
        <div class="illustrated-heading"><Drawing name="lab" /></div>
        <h1 class="h2">{tr('What your child learns, from Pre-K to Grade 12', 'Mga matututuhan ng inyong anak mula Pre-K hanggang Baitang 12')}</h1>
        <p><Link href="/grades">{tr('Browse lessons by grade', 'Tingnan ang mga aralin sa bawat baitang')}</Link></p>
        <p>{tr('MangoMeow follows the DepEd curriculum (MATATAG for Kindergarten to Grade 10, the new Senior High School for Grades 11 and 12), so a child who learns at home stays in step with school. On top of it we add Singapore-style math, step-by-step phonics in Filipino and English, and moving up as soon as a skill is mastered, not when the school year ends.', 'Sinusunod ng MangoMeow ang kurikulum ng DepEd (MATATAG para sa Kinder hanggang Baitang 10 at ang bagong Senior High School para sa Baitang 11 at 12) para makasabay sa paaralan ang batang nag-aaral sa bahay. May matematika sa paraang Singapore at sunod-sunod na pag-aaral ng mga tunog sa Filipino at Ingles. Puwedeng umusad kapag bihasa na sa kasanayan kahit hindi pa tapos ang taon.')}</p>
        <p class="note">{tr('Version 1 of the map, December 2026. Some details are still being checked against the official DepEd curriculum guides.', 'Unang bersiyon, Disyembre 2026. May mga detalyeng inihahambing pa sa mga opisyal na gabay ng DepEd.')}</p>

        <MonthlyPlan />
        <h2>{tr('How every unit works', 'Paano isinasagawa ang bawat aralin')}</h2>
        <ol class="loop">{LOOP.map(([t, s]) => <li key={t}><b>{t}</b><span>{s}</span></li>)}</ol>
        <p>{tr('No phone? Every unit has a', 'Walang telepono? Bawat aralin ay may')} <Link href="/worksheet">{tr('printable worksheet', 'pagsasanay na puwedeng i-print')}</Link> {tr('with an answer key. Teachers get a', 'na may susi sa pagwawasto. May')} <Link href="/plan">{tr('weekly lesson plan', 'lingguhang plano ng aralin')}</Link> {tr('for each unit in DepEd\'s ILAW format.', 'din ang mga guro sa pormat na ILAW ng DepEd para sa bawat aralin.')}</p>

        <h2>{tr('The road, stage by stage', 'Mga antas ng pagkatuto')}</h2>
        <div class="bands">
          {BANDS.map((band, i) => {
            const b = tr(band, { ...band, ...FIL_BANDS[band.id], ages: band.ages.replace(' to ', '–') })
            return (
            <article class={'card band-' + b.status + (b.id === here ? ' here' : '')} id={b.id} key={b.id}>
              <header>
                <Grow stage={i} size={44} />
                <h3>{b.title}</h3>
                <span class="tag">{b.status === 'open' ? tr('Open now', 'Bukas na') : b.status === 'goal' ? tr('The goal', 'Layunin') : tr('Coming', 'Paparating')}</span>
              </header>
              <p class="note">{tr('Ages', 'Edad')} {b.ages} · {b.program}</p>
              <dl>{b.areas.map(([a, t]) => <div key={a}><dt>{a}</dt><dd>{t}</dd></div>)}</dl>
              <p><b>{tr('Learning goal', 'Layunin')}</b> {b.check}</p>
              {b.status === 'open' && (
                <>
                  <p><b>{tr('In the app now:', 'Nasa app ngayon')}</b></p>
                  {SUBJECTS.map(([sub, name]) => {
                    const units = SKILLS.filter(s => s.subject === sub && b.stages?.includes(s.stage))
                    return units.length > 0 && (
                      <details class="subj" key={sub}>
                        <summary><b>{name}</b> <span class="note">{units.length} {tr(units.length === 1 ? 'unit' : 'units', 'aralin')}</span></summary>
                        <ul class="units">
                          {units.map(s => <li key={s.id}>{skillTitle(s)} <span class="note">{skillSub(s)}</span> {s.lesson ? <><Link href={`/worksheet?unit=${s.id}`}>{tr('Worksheet', 'Pagsasanay')}</Link> · <Link href={`/plan?unit=${s.id}`}>{tr('Lesson plan', 'Plano ng aralin')}</Link></> : <span class="note">{tr('coming soon', 'malapit na')}</span>}</li>)}
                        </ul>
                      </details>
                    )
                  })}
                </>
              )}
            </article>
            )
          })}
        </div>

        <h2>{tr('The reading ladder', 'Mga hakbang sa pagbasa')}</h2>
        <p>{tr('Filipino spelling is regular, one letter, one sound, so it gives early wins. Children learn both languages side by side, with stories that only use the letters taught so far.', 'Dahil karaniwang iisa ang tunog ng bawat titik sa Filipino, mabilis makita ng bata ang unang tagumpay niya. Sabay na pinag-aaralan ang dalawang wika gamit ang mga kuwentong binubuo lang ng mga titik na naituro na.')}</p>
        <div class="scroll" role="region" aria-label={tr('Reading ladder', 'Mga hakbang sa pagbasa')} tabIndex={0}>
          <table class="ladder">
            <thead><tr><th>{tr('Step', 'Hakbang')}</th><th>{tr('Age', 'Edad')}</th><th>{tr('English', 'Ingles')}</th><th>Filipino</th><th>{tr('Learning goal', 'Layunin')}</th></tr></thead>
            <tbody>{tr(PHONICS, FIL_PHONICS).map((p, i) => <tr key={p.step}><td><b>{i + 1}. {p.step}</b></td><td>{p.age}</td><td>{p.en}</td><td>{p.fil}</td><td>{p.check}</td></tr>)}</tbody>
          </table>
        </div>

        <p><Link href="/learn" class="btn">{tr('Start learning', 'Magsimulang mag-aral')}</Link></p>
      </div></section>
    </>
  )
}
