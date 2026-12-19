import { Drawing } from '../Art'
import { Link } from '../app'
import { Marker, Icon, Scene } from '../Sketch'
import { useCopy } from '../Language'
import { getLearner } from '../lib/store'
import { speak } from '../lib/speak'
import { useActivities } from './MiniLesson'
import './grade-friends.css'

function Activities() {
  const { lang, tr } = useCopy()
  const activities = [
    ...useActivities().map(a => ({ ...a, href: '/try?activity=' + a.id })),
    { id: 'time', href: '/try?unit=g2-time', title: tr('Set the clock', 'Itakda ang oras'), level: tr('Grade 2', 'Baitang 2'), sketch: 'tiny' },
    { id: 'living', href: '/try?unit=g3-sci-living', title: tr('Living things', 'Mga bagay na may buhay'), level: tr('Grade 3', 'Baitang 3'), sketch: 'bird' },
    { id: 'equation', href: '/try?unit=g7-linear-eq', title: tr('Solve for x', 'Hanapin ang x'), level: tr('Grade 7', 'Baitang 7'), sketch: 'lab' },
  ] as const
  return (
    <section class="activities">
      <div class="page-row">
        <h2 id="activities" tabIndex={-1}>
          <i aria-hidden="true" />
          {tr('Try a mini lesson', 'Subukan ang maikling aralin')}
          <i aria-hidden="true" />
        </h2>
        <p class="try-note">{tr(
          'Try three questions. Get a hint if you need one. No sign-up or saved scores.',
          'Sagutan ang tatlong tanong. May pahiwatig kapag kailangan. Walang rehistrasyon o itatalang marka.',
        )}</p>
        <div class="choices">
          {activities.map((a) => (
            <Link class={'sample ' + a.id} href={a.href} key={a.id}
              onFollow={'opening' in a ? () => speak(a.opening, lang) : undefined}>
              <Drawing name={a.sketch} />
              <div>
                <span>{a.level}</span>
                <h3>{a.title}</h3>
              </div>
              <Icon n="next" />
            </Link>
          ))}
        </div>
        <div class="story-link">
          <Link href="/try?activity=mango">
            <Icon n="book"/>{tr('Watch letter stories with Shady and Mango', 'Panoorin ang mga kuwento ng titik nina Shady at Mango')}<Icon n="next"/>
          </Link>
        </div>
      </div>
    </section>
  )
}
export function Home() {
  const { tr } = useCopy()
  const returning = !!getLearner()
  return (
    <>
      <section class="intro page-row">
        <div class="pitch">
          <h1>
            {tr('Let’s learn', 'Tara, mag-aral')}
            <br />{' '}
            <span>
              {tr('together!', 'tayo!')}
              <Marker />
            </span>
          </h1>
          <p>
            {tr(
              'Free lessons in English and Filipino for Pre-K to Grade 12. Learn at your own pace, even offline.',
              'Libreng mga aralin sa Ingles at Filipino mula Pre-K hanggang Baitang 12. Matuto kahit walang internet.',
            )}
          </p>
          <div class="actions">
            <Link class="primary" href="/learn">
              {returning ? tr('Keep learning', 'Magpatuloy') : tr('Start learning', 'Magsimula')} <Icon n="next" />
            </Link>
            <Link class="secondary" href="/worksheet">
              <Icon n="print" />
              {tr('Print worksheets', 'Mag-print')}
            </Link>
          </div>
          <ul class="benefits">
            {[tr('No ads', 'Walang ad'), tr('No fees', 'Walang bayad'), tr('No account needed', 'Walang account')].map((t) => (
              <li key={t}>
                <Icon n="check" />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <Scene />
      </section>
      <Activities />
      <section class="page-row about">
        <div class="grade-friends">
          <Drawing name="playful" />
          <Drawing name="badminton" />
        </div>
        <div>
          <h2>{tr('Find your grade', 'Piliin ang baitang')}</h2>
          <p>
            {tr(
              'Pick a grade and a subject to try an actual lesson. See how it works, then practice without creating a profile.',
              'Pumili ng baitang at paksa. Tingnan ang halimbawa at magsanay kahit walang profile.',
            )}
          </p>
          <Link class="link" href="/grades">
            {tr('Try lessons by grade', 'Subukan ang mga aralin')} <Icon n="next" />
          </Link>
        </div>
      </section>
    </>
  )
}
export function Families() {
  const { tr } = useCopy()
  return (
    <section class="page-row compact">
      <Drawing name="lab" />
      <h1>{tr('For grown-ups', 'Para sa mga magulang at guro')}</h1>
      <p>
        {tr(
          'Try a short activity together or choose a lesson by grade. You can practice without signing in or changing your child’s progress.',
          'Subukan ang isang maikling gawain. Hindi kailangan ng account at walang itatalang marka.',
        )}
      </p>
      <Link class="primary" href="/#activities">
        {tr('Try a mini lesson', 'Subukan ang aralin')} <Icon n="next" />
      </Link>
      <h2>{tr('Learning at home', 'Pag-aaral sa bahay')}</h2>
      <p>
        {tr(
          'Choose a nickname and grade to follow a learning path. Download the week’s lessons on Wi-Fi, then open them offline. Without a class code or parent sign-in, answers stay on this device.',
          'Pumili ng palayaw at baitang. I-download ang mga aralin sa Wi-Fi para makapag-aral kahit walang signal. Sa device lang mananatili ang mga sagot kung walang class code o account ng magulang.',
        )}
      </p>
      <div class="row-actions">
        <Link href="/learn" class="link">
          {tr('Start learning', 'Magsimula')}
        </Link>
        <Link href="/signin" class="link">
          {tr('Use a sign-in card', 'Gumamit ng sign-in card')}
        </Link>
      </div>
      <h2>{tr('Following progress', 'Pagsubaybay sa pag-aaral')}</h2>
      <p>
        {tr(
          'Each unit starts with a quick check. After teaching and practice, 80% on the unit test opens the next skill. A score of 90% marks mastery. Reviews bring the skill back after 1, 7 and 30 days.',
          'May maikling pagsusulit sa simula ng bawat aralin. Matapos magsanay, 80% ang kailangan para sa susunod na aralin at 90% para sa lubos na pagkatuto. May balik-aral pagkalipas ng 1, 7 at 30 araw.',
        )}
      </p>
      <Link href="/curriculum" class="link">
        {tr('See the curriculum map', 'Tingnan ang kurikulum')}
        <Icon n="next" />
      </Link>
      <h2>{tr('Teaching a class', 'Pagtuturo sa klase')}</h2>
      <p>
        {tr(
          'Create a class and share its code with families. Collect signed consent before receiving scores. You can also print a worksheet or weekly lesson plan without a class.',
          'Bumuo ng klase at ibigay ang code sa mga magulang. Kailangan ang pahintulot nila bago matanggap ang mga marka. Puwede ring mag-print kahit walang klase.',
        )}
      </p>
      <div class="row-actions">
        <Link class="primary" href="/teacher">
          {tr('Teacher page', 'Para sa guro')}
        </Link>
        <Link class="secondary" href="/plan">
          {tr('Lesson plans', 'Mga plano')}
        </Link>
        <Link class="secondary" href="/worksheet">
          {tr('Worksheets', 'Pagsasanay')}
        </Link>
        <Link class="secondary" href="/resources">
          <Icon n="speaker" />{tr('Audio library', 'Mga rekording')}
        </Link>
      </div>
    </section>
  )
}
