import { Fragment } from 'preact'
import { useEffect, useLayoutEffect, useState } from 'preact/hooks'
import { useCopy } from '../Language'
import { Link } from '../app'
import { unitContent } from '../lib/packs'
import type { Plan } from '../lib/plans'
import { dayNumber, monthPlan, type CalendarDay } from '../lib/schedule'
import { STAGES, isYoung, type Stage } from '../lib/skills'
import { getLearner, learnerStage } from '../lib/store'
import { readPacket } from '../lib/month-packet'
import { MonthDownloads, type PrintOptions } from './MonthDownloads'
import './monthly-plan.css'

const civilDate = (day: number) => new Date(day * 86400000)
const iso = (day: number) => civilDate(day).toISOString().slice(0, 10)
const sheet = (id: string, set: number, test = false) =>
  `/worksheet?unit=${id}&kind=${test ? 'test' : 'practice'}&set=${set}`

function Session({ day }: { day: CalendarDay }) {
  const { tr, lang, skillTitle } = useCopy()
  const { unit, review, weekday, optional, test, set, extraSet } = day
  const [plan, load] = useState<Plan | null>()
  useEffect(() => {
    if (optional) return
    let active = true
    Promise.all([import('../lib/plan-maker'), unitContent(unit.id)]).then(([maker, content]) => {
      const en = maker.planOf(unit, content)
      if (active) load(en && lang === 'fil' ? maker.filPlan(unit, content, en) : en)
    }).catch(() => { if (active) load(null) })
    return () => { active = false }
  }, [unit.id, lang, optional])
  const session = plan?.days[weekday]
  const challenges = isYoung(unit.stage) ? [
    tr('Show one answer with toys. Ask a grown-up to copy what you did.', 'Ipakita ang isang sagot gamit ang laruan. Ipagaya ito sa nakatatanda.'),
    tr('Draw an example. Point to each part and name it.', 'Gumuhit ng halimbawa. Ituro at pangalanan ang bawat bahagi.'),
    tr('Let a puppet make one mistake. Show it how to fix it.', 'Hayaang magkamali ang papet. Ipakita kung paano ito itatama.'),
  ] : [
    tr('Choose one answer. Explain your reasoning and give a second example.', 'Pumili ng isang sagot. Ipaliwanag at magbigay ng isa pang halimbawa.'),
    tr('Write a similar question. Give it to a partner and check their answer together.', 'Gumawa ng kahawig na tanong. Ipasagot sa kapareha at sabay na suriin ang sagot.'),
    tr('Show a common mistake, then explain the clue or step that fixes it.', 'Magpakita ng karaniwang pagkakamali. Ipaliwanag kung paano ito itatama.'),
    tr('Find a real example at home or in class. Draw or describe how it connects to the lesson.', 'Humanap ng halimbawa sa bahay o klase. Iguhit o ilarawan ang kaugnayan nito sa aralin.'),
  ]
  return (
    <div class="session">
      <p><b>{skillTitle(unit)}</b> · {optional ? tr('Optional practice', 'Opsiyonal na pagsasanay') : tr(`Day ${weekday + 1}`, `Araw ${weekday + 1}`)}</p>
      {optional ? <p>{tr('Choose a few questions to play together or take the day off.', 'Pumili ng ilang tanong na sasagutin nang magkasama o magpahinga muna.')}</p>
        : session ? <>
          <p>{session.pre}</p>
          <p>{session.flow[0]}</p>
          <details>
            <summary>{tr('Teaching steps and materials', 'Mga hakbang at kagamitan')}</summary>
            <ol start={2}>{session.flow.slice(1).map((step, i) => <li key={i}>{step}</li>)}</ol>
            <p>{session.resources.join(' · ')}</p>
            <p><b>{tr('Check learning', 'Pagtataya')}</b> · {session.check}</p>
          </details>
        </> : <p role="status">{plan === null ? tr('Lesson notes are unavailable. Try the weekly plan when online.', 'Hindi makuha ang tala. Buksan ang plano kapag may internet.') : tr('Loading lesson…', 'Kinukuha ang aralin…')}</p>}
      <p><b>{tr('Extra challenge', 'Dagdag na hamon')}</b> · {challenges[Math.abs(day.cycle + weekday) % challenges.length]}</p>
      <div class="row-actions">
        <Link class="btn" href={sheet(unit.id, set, test)}>{test ? tr('Unit test', 'Pagsusulit') : tr('Worksheet', 'Pagsasanay')} · {set}</Link>
        {!optional && <Link class="btn alt" href={'/plan?unit=' + unit.id}>{tr('Weekly plan', 'Lingguhang plano')}</Link>}
      </div>
      <p>{tr('Extra practice', 'Dagdag na pagsasanay')} · <Link href={sheet(review.id, extraSet)}>{skillTitle(review)} · {extraSet}</Link></p>
    </div>
  )
}

export function MonthlyPlan() {
  const { tr, gradeName, skillTitle } = useCopy()
  const today = dayNumber(new Date())
  // A class link can preselect the grade. Back from preview restores the print choices.
  const query = new URLSearchParams(location.search)
  const packet = readPacket(query)
  const grade = STAGES.find(s => s.id === query.get('grade'))?.id
  const [date, select] = useState<number>(() => history.state?.calendar?.date ??
    (packet ? Date.parse(packet.month + '-01T00:00:00Z') / 86400000 : today))
  const [stage, choose] = useState<Stage>(() => history.state?.calendar?.stage ?? grade ?? learnerStage(getLearner()))
  const [options, change] = useState<PrintOptions>(() => history.state?.calendar?.options ?? {
    size: packet?.size ?? 'A4', weekends: packet?.weekends ?? false, extra: packet?.extra ?? false,
  })
  const [start, begin] = useState(() => {
    if (history.state?.calendar?.start) return history.state.calendar.start as number
    if (packet) return packet.start
    try {
      const stored = localStorage.getItem('mm.courseStart')
      if (stored && /^\d{5}$/.test(stored)) return Number(stored)
    } catch { /* storage disabled */ }
    return Date.UTC(new Date().getFullYear(), 0, 1) / 86400000
  })
  useLayoutEffect(() => {
    history.replaceState({ ...history.state, calendar: { date, stage, start, options } }, '')
  }, [date, stage, start, options])
  useEffect(() => {
    // Keep a course going when January arrives, even when no start was selected.
    try { localStorage.setItem('mm.courseStart', String(start)) } catch { /* session only */ }
  }, [start])
  const selected = civilDate(date)
  const year = selected.getUTCFullYear(), month = selected.getUTCMonth()
  const days = monthPlan(stage, year, month, start)
  const day = days[selected.getUTCDate() - 1]
  const weekdayCount = days.filter(d => !d.optional).length
  const locale = tr('en-PH', 'fil-PH')
  const heading = selected.toLocaleDateString(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' })
  const full = (date: number) => civilDate(date).toLocaleDateString(locale, { dateStyle: 'full', timeZone: 'UTC' })
  const labels = tr(['Explore', 'Together', 'Practice', 'Test 1', 'Test 2', 'Optional', 'Optional'],
    ['Tuklas', 'Sabay', 'Sanay', 'Pagsubok 1', 'Pagsubok 2', 'Opsiyonal', 'Opsiyonal'])
  return (
    <section class="month-plan" id="calendar" aria-labelledby="calendar-title">
      <h2 id="calendar-title">{tr('Monthly lesson plan', 'Buwanang plano ng aralin')}</h2>
      <p>{tr('Choose a day to see the lesson and printable activities. Each week focuses on one unit. After all the units, topics return with new sets and challenges. Weekends are optional.', 'Pumili ng araw para makita ang aralin at mga gawaing maiimprenta. Isang aralin bawat linggo. Pagkatapos ng lahat ng aralin, babalikan ang mga paksa na may bagong set at hamon. Opsiyonal ang Sabado at Linggo.')}</p>
      <div class="filters">
        <label>{tr('Grade level', 'Baitang')}
          <select value={stage} onChange={e => choose(e.currentTarget.value as Stage)}>
            {STAGES.map(s => <option key={s.id} value={s.id}>{gradeName(s.id)}</option>)}
          </select>
        </label>
        <label>{tr('Month', 'Buwan')}
          <input type="month" min="2000-01" max="2199-12" value={iso(date).slice(0, 7)} onChange={e => {
            const field = e.currentTarget
            if (field.validity.valid && /^2[01]\d\d-(0[1-9]|1[0-2])$/.test(field.value)) select(Date.parse(field.value + '-01T00:00:00Z') / 86400000)
          }} />
        </label>
        <label>{tr('First week includes', 'Araw sa unang linggo')}
          <input type="date" value={iso(start)} min="2000-01-01" max="2199-12-31" onChange={e => {
            const field = e.currentTarget
            if (!field.value || !field.validity.valid) return
            const day = field.valueAsNumber / 86400000
            begin(day)
            select(day)
          }} />
        </label>
      </div>
      <div class="row-actions">
        <button class="btn alt" disabled={year === 2000 && month === 0} onClick={() => select(days[0].date - 1)}>{tr('Previous month', 'Nakaraang buwan')}</button>
        <button class="btn alt" onClick={() => select(today)}>{tr('Today', 'Ngayon')}</button>
        <button class="btn alt" disabled={year === 2199 && month === 11} onClick={() => select(days[days.length - 1].date + 1)}>{tr('Next month', 'Susunod na buwan')}</button>
      </div>
      <MonthDownloads packet={{ stage, month: iso(date).slice(0, 7), start, ...options }} days={days} heading={heading} change={change} />
      <h3 aria-live="polite">{heading} · {weekdayCount} {tr('weekdays', 'araw ng pasok')}</h3>
      <div class="dates" role="group" aria-label={heading}>
        {tr(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], ['Lun', 'Mar', 'Miy', 'Huw', 'Biy', 'Sab', 'Lin']).map(name => <b key={name} aria-hidden="true">{name}</b>)}
        {days.map((d, i) => (
          <Fragment key={d.date}>
            {(i === 0 || d.weekday === 0) && <span class="week-title">{skillTitle(d.unit)}</span>}
            <button aria-controls="day-plan" style={i === 0 ? { gridColumnStart: d.weekday + 1 } : undefined}
              aria-pressed={d.date === date} aria-current={d.date === today ? 'date' : undefined}
              aria-label={`${full(d.date)}, ${labels[d.weekday]}, ${skillTitle(d.unit)}`}
              class={d.optional ? 'optional' : ''} onClick={() => select(d.date)}>
              {i + 1}<small>{labels[d.weekday]}</small>
            </button>
          </Fragment>
        ))}
      </div>
      <div class="day-plan" id="day-plan">
        <h3 aria-live="polite">{full(date)} · {labels[day.weekday]}</h3>
        <Session key={stage + day.unit.id + String(day.optional) + locale} day={day} />
      </div>
      <p class="note">{tr('Use this schedule at your own pace. A calendar date never unlocks a unit. In the app, earn 100% on two different unit tests to move on. Track printed tests separately.', 'Sundin ang plano ayon sa bilis ng pagkatuto. Hindi petsa ang nagbubukas ng aralin. Sa app, kumuha ng 100% sa dalawang magkaibang pagsusulit para makapagpatuloy. Itala nang hiwalay ang marka sa papel.')}</p>
    </section>
  )
}
