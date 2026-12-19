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
              'Choose a unit for a practice sheet, unit test and answer key. Each set number gives you different questions.',
              'Pumili ng aralin para sa pagsasanay, pagsusulit at susi sa pagwawasto. May iba’t ibang tanong sa bawat set.',
            )
          : tr(
              'Open a subject and pick a lesson to see an example and try three questions. No sign-up needed. Practice here won’t change your progress.',
              'Pumili ng paksa at aralin para makakita ng halimbawa at sumagot ng tatlong tanong. Walang kailangang account at walang itatalang marka.',
            )}
      </p>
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
