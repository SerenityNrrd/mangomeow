import { Fragment } from 'preact'
import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { Link } from '../app'
import { useCopy } from '../Language'
import { Icon } from '../Sketch'
import { packetQuery, packetWeeks, readPacket, type Packet } from '../lib/month-packet'
import { loadMonth } from '../lib/packet-content'
import { dayChallenge, phaseLabels, planLabels } from '../lib/plan-labels'
import { planOf, filPlan } from '../lib/plan-maker'
import type { Plan } from '../lib/plans'
import './monthly-lessons.css'

type Week = ReturnType<typeof packetWeeks>[number]
const dateOf = (day: number) => new Date(day * 86400000)
const iso = (day: number) => dateOf(day).toISOString().slice(0, 10)

export function MonthlyPlans() {
  const { tr, lang } = useCopy()
  const packet = useMemo(() => readPacket(new URLSearchParams(location.search)), [location.search])
  if (!packet) return <section class="band"><div class="wrap">
    <h1>{tr('Choose a grade and month', 'Pumili ng baitang at buwan')}</h1>
    <Link href="/curriculum#calendar">{tr('Monthly lesson plan', 'Buwanang plano ng aralin')}</Link>
  </div></section>
  return <PlanPreview packet={packet} key={lang} />
}

function PlanPreview({ packet }: { packet: Packet }) {
  const { tr, gradeName, lang } = useCopy()
  const weeks = useMemo(() => packetWeeks(packet), [packet])
  const [plans, setPlans] = useState<Plan[]>([])
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [teacher, setTeacher] = useState('')
  const [section, setSection] = useState('')
  const root = useRef<HTMLDivElement>(null)
  const title = tr('Monthly lesson plans', 'Buwanang plano ng aralin')
  const month = dateOf(weeks[0][0].day.date).toLocaleDateString(tr('en-PH', 'fil-PH'), { month: 'long', year: 'numeric', timeZone: 'UTC' })
  const heading = gradeName(packet.stage) + ' · ' + month
  const count = weeks.flat().filter(s => !s.day.optional).length

  useEffect(() => {
    document.title = heading + ' · ' + title + ' · MangoMeow'
    let active = true
    const units = weeks.map(week => week[0].day.unit)
    loadMonth(units.map(unit => ({ unit }))).then(contents => {
      if (!active) return
      const result = units.map(unit => {
        const en = planOf(unit, contents[unit.id])
        if (!en) throw Error('No plan for ' + unit.id)
        const plan = lang === 'fil' ? filPlan(unit, contents[unit.id], en) : en
        if (plan.days.length !== 5 || plan.days.some(d => !d.pre || !d.flow.length || !d.resources.length || !d.check)) throw Error('Incomplete plan')
        return plan
      })
      setPlans(result)
    }).catch(() => { if (active) setState('failed') })
    return () => { active = false }
  }, [weeks, lang, heading, title])

  useEffect(() => {
    if (!plans.length) return
    const papers = root.current?.querySelectorAll('.lesson-page')
    if (papers?.length !== weeks.length + count) { setState('failed'); return }
    let active = true
    document.fonts.ready.then(() => { if (active) setState('ready') })
    return () => { active = false }
  }, [plans, weeks, count])

  return <section class="band printable monthly-print plan-preview" data-packet={state}>
    <div class="wrap">
      <div class="noprint">
        <h1 class="h2">{title}</h1>
        <p><strong>{heading}</strong> · {packet.size} · {tr(`${weeks.length} weekly overviews and ${count} daily lessons`, `${weeks.length} lingguhang buod at ${count} aralin`)}</p>
        <p>{tr('Match each date and set number to the student worksheets and teacher keys. Review these plans against your curriculum guide before teaching.', 'Itugma ang petsa at serye sa pagsasanay at susi sa pagwawasto. Suriin ang mga plano ayon sa gabay sa kurikulum bago magturo.')}</p>
        <div class="filters">
          <label>{tr('Teacher (optional)', 'Guro (opsiyonal)')}<input autoComplete="name" maxLength={60} value={teacher} onInput={e => setTeacher(e.currentTarget.value)} /></label>
          <label>{tr('Class section (optional)', 'Seksiyon (opsiyonal)')}<input maxLength={35} value={section} onInput={e => setSection(e.currentTarget.value)} /></label>
        </div>
        <p class="note">{tr('These details stay on this device. Print or save as PDF here to include them.', 'Nananatili sa aparatong ito ang mga detalye. I-print o i-save bilang PDF dito upang maisama ang mga ito.')}</p>
        <div class="row-actions">
          <button class="btn" disabled={state !== 'ready'} onClick={() => window.print()}><Icon n="print" />{tr('Print lesson plans', 'I-print ang mga plano')}</button>
          <Link class="btn alt" href={'/curriculum?' + packetQuery(packet) + '#calendar'}>{tr('Monthly downloads', 'Mga buwanang download')}</Link>
        </div>
        <p role="status">{state === 'loading' ? tr('Preparing the whole month…', 'Inihahanda ang buong buwan…') :
          state === 'ready' && tr('Ready to print or save as PDF.', 'Maaari nang i-print o i-save bilang PDF.')}</p>
        {state === 'failed' && <p role="alert">{tr('The full month could not load. Reconnect and try again.', 'Hindi nakuha ang buong buwan. Kumonekta at subukang muli.')} <button class="btn alt" onClick={() => location.reload()}>{tr('Retry', 'Ulitin')}</button></p>}
      </div>
      <div ref={root}>
        <style>{`@page monthlyLesson {
          size:${packet.size}; margin:12mm 13mm 15mm;
          @bottom-left{content:"MangoMeow · ${heading} · ILAW";font:9pt sans-serif;color:#314644}
          @bottom-right{content:counter(page) " / " counter(pages);font:9pt sans-serif;color:#314644}
        }`}</style>
        {plans.map((plan, i) => <WeekPlan key={weeks[i][0].day.date} week={weeks[i]} plan={plan} teacher={teacher} section={section} />)}
      </div>
    </div>
  </section>
}

function WeekPlan({ week, plan, teacher, section }: { week: Week; plan: Plan; teacher: string; section: string }) {
  const { tr, gradeName, skillTitle } = useCopy()
  const { unit } = week[0].day
  const phases = phaseLabels(tr)
  const locale = tr('en-PH', 'fil-PH')
  const stamp = (n: number, full = false, year = full) => dateOf(n).toLocaleDateString(locale, {
    day: 'numeric', month: 'short', year: year ? 'numeric' : undefined, weekday: full ? 'long' : 'short', timeZone: 'UTC',
  })
  const first = week[0].day.date, last = week[week.length - 1].day.date
  const range = (first === last ? '' : stamp(first) + ' – ') + stamp(last, false, true)
  const set = tr('Set', 'Serye')
  const grade = gradeName(unit.stage)
  const area = tr(plan.area, planLabels[plan.area] ?? plan.area)
  const extra = tr('Extra practice', 'Dagdag na pagsasanay')
  const title = skillTitle(unit)
  const practice = tr('Practice', 'Pagsasanay')
  const hasExtra = week[0].papers.length > 1
  const focus = (weekday: number) => {
    const session = plan.days[weekday]
    return session ? tr(session.title, planLabels[session.title] ?? session.title) : tr('Weekend practice', 'Pagsasanay sa katapusan ng linggo')
  }
  const steps = (list: string[]) => list.map((line, i) => <li key={i}>{line}</li>)

  return <Fragment>
    <article class="sheet lesson-page week-overview">
      <header>
        <div class="lesson-meta"><b>{grade} · {tr('Weekly overview', 'Lingguhang buod')}</b><span>{range}</span></div>
        <h2>{title}</h2>
        <p>{area} · {tr('ILAW lesson plan', 'Plano ng aralin sa ILAW')}</p>
      </header>
      <div class="lesson-fields">
        <span>{tr('Teacher', 'Guro')} <b>{teacher}</b></span>
        <span>{tr('Section', 'Seksiyon')} <b>{section}</b></span>
      </div>
      <h3>{tr('Intentions', 'Mga layunin')}</h3>
      <p>{plan.competency}</p>
      <ul>{steps(plan.objectives)}</ul>
      <h3>{tr('Worksheets for this week', 'Mga pagsasanay sa linggong ito')}</h3>
      <div class="week-columns" aria-hidden="true">
        <span>{tr('Date', 'Petsa')}</span><span>{tr('Worksheet', 'Pagsasanay')}</span>
        <span>{hasExtra ? extra : tr('Lesson focus', 'Pokus ng aralin')}</span>
      </div>
      <ol class="week-papers" role="list">
        {week.map(({ day, papers: [main, review] }) => (
          <li key={day.date}>
            <time dateTime={iso(day.date)}>{stamp(day.date)}</time>
            <span>{day.test || day.optional ? phases[day.weekday] : practice} <b>{set} {main.set}</b></span>
            {review ? <span><span><span class="extra-label">{extra} · </span>{skillTitle(review.unit)}</span> <b>{set} {review.set}</b></span> : <span>{focus(day.weekday)}</span>}
          </li>
        ))}
      </ol>
      {week.some(s => s.day.optional) && <p class="lesson-aside">{tr('Weekend practice is optional. Choose a few questions together or take the day off.', 'Opsiyonal ang pagsasanay sa Sabado at Linggo. Sagutin nang magkasama ang ilang tanong o magpahinga.')}</p>}
      <h3>{tr('Connections to other subjects', 'Ugnayan sa ibang asignatura')}</h3>
      <p>{plan.integration}</p>
      <h3>{tr('Ways forward', 'Mga susunod na hakbang')}</h3>
      <ul>{steps(plan.extended)}</ul>
      <p class="lesson-aside">{tr('MangoMeow · AI-assisted draft. Add your curriculum standard and adapt for your class.', 'MangoMeow · Burador na may tulong ng AI. Idagdag ang pamantayan ng kurikulum at iangkop sa klase.')}</p>
      <div class="lesson-line">{tr('Competency code', 'Code ng kasanayan')}</div>
      {week.length <= 5 && <div class="lesson-notes">
        <div class="lesson-line">{tr('Adjustments for this class', 'Pag-angkop para sa klase')}</div>
        <div class="lesson-line" />
      </div>}
    </article>
    {week.map(({ day, papers: [main, review] }) => {
      if (day.optional) return null
      const session = plan.days[day.weekday]
      return <article class="sheet lesson-page daily-lesson" key={day.date}>
        <header>
          <div class="lesson-meta"><b>{grade} · {area}</b><time dateTime={iso(day.date)}>{stamp(day.date, true)}</time></div>
          <h2>{title}</h2>
          <p>{tr('Day', 'Araw')} {day.weekday + 1} · {focus(day.weekday)}</p>
        </header>
        <div class="lesson-materials">
          <p><b>{day.test ? phases[day.weekday] : practice} · {set} {main.set}</b></p>
          {review && <p>{extra} · {skillTitle(review.unit)} · <b>{set} {review.set}</b></p>}
        </div>
        <h3>{tr('Materials', 'Mga kagamitan')}</h3>
        <ul>{steps(session.resources)}</ul>
        <h3>{tr('Before the lesson', 'Bago ang aralin')}</h3>
        <p>{session.pre}</p>
        <h3>{tr('Learning experience', 'Karanasan sa pagkatuto')}</h3>
        <ol>{steps(session.flow)}</ol>
        <h3>{tr('Assessment', 'Pagtataya')}</h3>
        <p>{session.check}</p>
        <h3>{tr('Extra challenge', 'Dagdag na hamon')}</h3>
        <p>{dayChallenge(day, tr)}</p>
        <div class="lesson-notes">
          <div class="lesson-line">{tr('Reflection and next steps', 'Pagninilay at susunod na hakbang')}</div>
          <div class="lesson-line" />
        </div>
      </article>
    })}
  </Fragment>
}
