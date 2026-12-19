import { Drawing } from '../Art'
import { Link } from '../app'
import { Marker, Icon, Scene } from '../Sketch'
import { useCopy } from '../Language'
import { getLearner } from '../lib/store'
import { useActivities } from './MiniLesson'

function Activities() {
  const { tr } = useCopy()
  const activities = useActivities()
  return (
    <section class="activities">
      <div class="page-row">
        <h2 id="activities" tabIndex={-1}>
          <i aria-hidden="true" />
          {tr('Try a mini lesson', 'Subukan ang maikling aralin')}
          <i aria-hidden="true" />
        </h2>
        <div class="choices">
          {activities.map((a) => (
            <Link class={'sample ' + a.id} href={'/try?activity=' + a.id} key={a.id}>
              <Drawing name={a.sketch} />
              <div>
                <span>{a.level}</span>
                <h3>{a.title}</h3>
              </div>
              <Icon n="next" />
            </Link>
          ))}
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
        <Drawing name="lab" />
        <div>
          <h2>{tr('Find your grade', 'Piliin ang baitang')}</h2>
          <p>
            {tr(
              'See what your child can practice this year, from the first sounds of a word to a senior high science experiment.',
              'Tingnan ang mga aralin ngayong taon, mula sa mga unang tunog hanggang sa agham sa senior high.',
            )}
          </p>
          <Link class="link" href="/grades">
            {tr('Explore by grade', 'Tingnan ang kurikulum')} <Icon n="next" />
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
          'Try a short activity together. The three mini lessons work without signing in and leave your child’s progress untouched.',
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
      </div>
    </section>
  )
}
