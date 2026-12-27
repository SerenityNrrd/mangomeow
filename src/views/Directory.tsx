import { Reprint } from './WorksheetTools'
import { classroom } from '../lib/classroom'
import { useState } from 'preact/hooks'
import { Link } from '../app'
import { Drawing } from '../Art'
import { Icon } from '../Sketch'
import { filSkills } from '../lib/skill-copy'
import { useCopy } from '../Language'
import { SKILLS, STAGES, type Subject } from '../lib/skills'
import { getLearner, learnerStage } from '../lib/store'

/** Browse without changing the learner's level or unlocking course work. */
export function Directory({ paper = false }: { paper?: boolean } = {}) {
  const { tr, lang, gradeName, ages, skillTitle, skillSub } = useCopy()
  const [grade, select] = useState<string>(
    () => new URLSearchParams(location.search).get('grade') ?? (paper ? '' : learnerStage(getLearner())),
  )
  const [query, search] = useState('')
  const subjects: [Subject, string][] = [
    ['math', tr('Math', 'Matematika')],
    ['read', tr('English', 'Ingles')],
    ['fil', 'Filipino'],
    ['sci', tr('Science', 'Agham')],
  ]
  const matching = SKILLS.filter(
    (s) =>
      s.lesson &&
      (!grade || grade === s.stage) &&
      [s.title, s.sub, ...(filSkills[s.id] ?? []), s.lesson].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <section class="page-row compact directory">
      <Drawing name={paper ? 'typing' : 'lab'} />
      <h1>
        {paper ? tr('Worksheets and tests', 'Mga pagsasanay at pagsusulit') : tr('Lessons by grade', 'Mga aralin sa bawat baitang')}
      </h1>
      <p>
        {paper
          ? tr(
              'Choose a lesson to make 1, 5 or 30 versions of a worksheet or test. Each has a matching answer key.',
              'Pumili ng aralin para gumawa ng 1, 5 o 30 bersiyon ng pagsasanay o pagsusulit na may katugmang susi.',
            )
          : tr(
              'Open a subject and pick a lesson to see an example and try three questions. No sign-up needed. Practice here won’t change your progress.',
              'Pumili ng paksa at aralin para makakita ng halimbawa at sumagot ng tatlong tanong. Walang kailangang account at walang itatalang marka.',
            )}
      </p>
      {paper && <Reprint />}
      {paper && <Link class="btn month-shortcut" href={grade ? '/curriculum?grade=' + encodeURIComponent(grade) + '#calendar' : '/curriculum#calendar'}>
        <Icon n="print" />{tr('Download worksheets by month or school year', 'I-download ang pagsasanay para sa buwan o buong taon')}
      </Link>}
      {paper && !classroom && (
        <section class="worksheet-guide" aria-labelledby="guide-title">
          <img src="/downloads/MangoMeow-worksheets-preview.jpg" width="719" height="451" alt="" />
          <div>
            <h2 id="guide-title">{tr('All worksheets at a glance', 'Lahat ng pagsasanay sa isang tingin')}</h2>
            <p>{tr(`Zoom in on all ${SKILLS.length} units by grade. The PDF shows every student page in set 5461. Choose any preview to open its printable set.`, `Tingnan ang ${SKILLS.length} aralin ayon sa baitang. Nasa PDF ang bawat pahina para sa mag-aaral sa set 5461. Pumili ng larawan para buksan ang set na maiimprenta.`)}</p>
            <div class="row-actions">
              <a class="btn" href="/downloads/MangoMeow-worksheets.jpg" download><Icon n="download" />{tr('Download poster', 'I-download ang poster')} · JPG</a>
              <a class="btn alt" href="/downloads/MangoMeow-worksheets.pdf" download><Icon n="download" />{tr('Download guide', 'I-download ang buong gabay')} · PDF</a>
            </div>
            <small>{tr('Poster about 6 MB · PDF about 30 MB · Answer keys stay separate', 'Poster mga 6 MB · PDF mga 30 MB · Hiwalay ang mga susi sa pagwawasto')}</small>
          </div>
        </section>
      )}
      <Link class="link" href={paper ? '/plan' : '/curriculum'}>
        {paper ? tr('Weekly lesson plans', 'Mga lingguhang plano') : tr('Full curriculum map', 'Buong kurikulum')} <Icon n="next" />
      </Link>
      <div class="filters">
        <label>
          {tr('Grade level', 'Baitang')}
          <select value={grade} onChange={(e) => select(e.currentTarget.value)}>
            <option value="">{tr('All grades', 'Lahat ng baitang')}</option>
            {STAGES.map((s) => (
              <option key={s.id} value={s.id}>
                {gradeName(s.id)} · {ages(s.ages)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {tr('Find a topic', 'Maghanap ng paksa')}
          <input type="search" value={query} onInput={(e) => search(e.currentTarget.value)} />
        </label>
      </div>
      <p class="match-count" role="status">
        {matching.length
          ? tr(matching.length === 1 ? '1 unit' : matching.length + ' units', matching.length + ' aralin')
          : tr('No matches. Try another word or grade.', 'Walang nakita. Sumubok ng ibang salita o baitang.')}
      </p>
      {STAGES.map((stage) => {
        const list = matching.filter((s) => s.stage === stage.id)
        if (!list.length) return null
        return (
          <div class="catalog" key={stage.id}>
            <h2>{gradeName(stage.id)}</h2>
            {subjects.map(([subject, label]) => {
              const units = list.filter((s) => s.subject === subject)
              if (!units.length) return null
              return (
                <details key={subject + query.trim()} open={!!query.trim()}>
                  <summary>
                    {label} ({units.length})
                  </summary>
                  <ul>
                    {units.map((s) => (
                      <li key={s.id}>
                        <div lang={s.subject === 'fil' ? 'fil' : lang}>
                          <Link href={(paper ? '/worksheet' : '/try') + '?unit=' + s.id}>{skillTitle(s)}</Link>
                          <span>{skillSub(s)}</span>
                          {s.id === 'g4-sci-cycles' && <Link href="/read/life-cycles">{tr('Science read-along · 30 min', 'Pagbasa sa Agham · 30 minuto')}</Link>}
                        </div>
                        {!paper && <Link href={'/worksheet?unit=' + s.id}>{tr('Worksheet', 'Pagsasanay')}</Link>}
                        <Link href={'/plan?unit=' + s.id}>{tr('Lesson plan', 'Plano')}</Link>
                      </li>
                    ))}
                  </ul>
                </details>
              )
            })}
          </div>
        )
      })}
      <Link href="/learn" class="primary">
        {tr('Start learning', 'Magsimula')} <Icon n="next" />
      </Link>
    </section>
  )
}
