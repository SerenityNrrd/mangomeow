// A one-week lesson plan for a unit in DepEd's ILAW format, ready to print in landscape.
// The teacher types their own details into the shaded fields before printing; nothing typed here leaves the device.
// Loaded only when opened, to keep the home page light.
import { Drawing } from '../Art'
import { useEffect, useRef, useState } from 'preact/hooks'
import { Link } from '../app'
import { unitContent } from '../lib/packs'
import { planFor, type Plan } from '../lib/plans'
import { earlyMathPlan } from '../lib/plans-math-early'
import { earlyReadPlan } from '../lib/plans-read-early'
import { g23MathPlan } from '../lib/plans-math-g23'
import { g23ReadPlan } from '../lib/plans-read-g23'
import { g46MathPlan } from '../lib/plans-math-g46'
import { g46ReadPlan } from '../lib/plans-read-g46'
import { g710MathPlan } from '../lib/plans-math-g710'
import { g710ReadPlan } from '../lib/plans-read-g710'
import { g36SciPlan } from '../lib/plans-sci-g36'
import { g710SciPlan } from '../lib/plans-sci-g710'
import { shsPlan } from '../lib/plans-shs'
import { SKILLS, skillById, STAGES, stageOf, type Skill, type Subject } from '../lib/skills'

const DAYS = [1, 2, 3, 4, 5]
const SUBJECTS: [Subject, string][] = [['math', 'Mathematics'], ['read', 'English'], ['fil', 'Filipino'], ['sci', 'Science']]
const AI_USE = 'This plan was drafted by MangoMeow with an AI assistant (Claude, by Anthropic) from its lessons. The teacher named above reviewed it and adapted it for this class.'

/** The plan for a unit, from its level's plan maker: Pre-K and Kinder, Grades 2 and 3, or Grade 1 (plans.ts). */
// Each band's plan maker answers only for its own skills (null for the rest); the first answer wins.
const MAKERS = [earlyMathPlan, earlyReadPlan, g23MathPlan, g23ReadPlan, g46MathPlan, g46ReadPlan, g710MathPlan, g710ReadPlan, g36SciPlan, g710SciPlan, shsPlan]
const planOf = (skill: Skill, content: any) => {
  // Grade 1's first units are in plans.ts; its spelling units share the Grade 2 and 3 spelling plan.
  if (skill.stage === 'g1') { const p = planFor(skill, content); if (p) return p }
  for (const make of MAKERS) { try { const p = make(skill, content); if (p) return p } catch { /* another band's maker */ } }
  return null
}

// The teacher's own details, kept on this device so they are typed once, not on every plan.
const KEY = 'mm.plan'
type Kept = Record<string, string>
const kept = (): Kept => { try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') } catch { return {} } }
const keep = (k: string, v: string) => { try { localStorage.setItem(KEY, JSON.stringify({ ...kept(), [k]: v })) } catch { /* private mode: just not remembered */ } }

/** A field the teacher types into. With `save`, it is remembered on this device under that name. */
function Fill({ text = '', hint, save, tall }: { text?: string; hint?: string; save?: string; tall?: boolean }) {
  const el = useRef<HTMLDivElement>(null)
  // Set once, then leave the element alone so typing is never overwritten by a redraw.
  useEffect(() => { if (el.current) el.current.textContent = (save && kept()[save]) || text }, [])
  // A remembered field can appear twice on the page (the teacher's name is in the header and the signature): keep them the same.
  const done = (me: HTMLDivElement) => {
    if (!save) return
    const v = me.textContent ?? ''
    keep(save, v)
    document.querySelectorAll<HTMLElement>(`[data-save="${save}"]`).forEach(o => { if (o !== me) o.textContent = v })
  }
  return <div ref={el} class={'fill' + (tall ? ' tall' : '')} contentEditable data-ph={hint} data-save={save} role="textbox" aria-label={hint} onBlur={e => done(e.currentTarget)} />
}

function Band({ name, about }: { name: string; about: string }) {
  return <tr class="bandrow"><th scope="row">{name}</th><td colSpan={5}>{about}</td></tr>
}

function Label({ name, hint }: { name: string; hint?: string }) {
  return <th scope="row">{name}{hint && <small>{hint}</small>}</th>
}

function Sheet({ title, sub, id, plan, level }: { title: string; sub: string; id: string; plan: Plan; level: string }) {
  return (
    <article class="sheet plan">
      <table class="ilaw">
        <colgroup><col class="lab" />{DAYS.map(d => <col key={d} />)}</colgroup>
        <thead>
          <tr><th colSpan={6} class="ttl">ILAW LESSON PLAN</th></tr>
          <tr><td colSpan={6} class="term"><Fill save="term" hint="Term ___ · Week ___ · Dates ________" /></td></tr>
        </thead>
        <tbody>
          <tr><Label name="Lesson Title" /><td colSpan={5}><b>{title}</b> ({sub})</td></tr>
          <tr><Label name="Learning Area/s" /><td colSpan={5}><Fill text={plan.area} hint="Learning area" /></td></tr>
          <tr><Label name="Name of Teacher/s" /><td colSpan={5}><Fill save="teacher" hint="Your name" /></td></tr>
          <tr><Label name="Grade Level and Section" /><td colSpan={5}><Fill save="section" text={`${level}, `} hint="Grade and section" /></td></tr>
          <tr class="days"><Label name="No. of Sessions" />{plan.days.map((d, i) => <td key={i}><b>DAY {i + 1}</b><span>{d.title}</span></td>)}</tr>
          <tr>
            <Label name="References" hint="Books, websites, toolkits" />
            <td colSpan={5}><Fill text={`MangoMeow lesson, practice and unit test for "${title}", with the printable worksheet and answer key (${location.host}/worksheet?unit=${id}). Curriculum guide: `} hint="References" /></td>
          </tr>
          <tr><Label name="Declaration of AI use" hint="How AI was used in making this plan" /><td colSpan={5}><Fill text={AI_USE} hint="How AI was used" /></td></tr>

          <Band name="INTENTIONS" about="What learners should master by the end of the week, and who these learners are." />
          <tr>
            <Label name="Learning Competency and Curriculum Standards" hint="From your curriculum guide" />
            <td colSpan={5}>{plan.competency}<Fill hint="Competency code and content or performance standard from your curriculum guide" /></td>
          </tr>
          <tr>
            <Label name="Learning Objectives" hint="By the end of the sessions, learners can:" />
            <td colSpan={5}><ol>{plan.objectives.map(o => <li key={o}>{o}</li>)}</ol></td>
          </tr>
          <tr>
            <Label name="Learning Context" hint="Your own learners: strengths, interests, barriers" />
            <td colSpan={5}><Fill tall hint="What you have seen in this class lately: who is ahead, who needs real objects for longer, languages spoken at home, who has no phone, anything that gets in the way of learning." /></td>
          </tr>

          <Band name="LEARNING EXPERIENCE" about="Each day builds on the last: real things, a drawing, the numbers or letters, a check for mastery, then reteach and stretch." />
          <tr><Label name="Pre-Lesson" hint="Getting learners ready" />{plan.days.map((d, i) => <td key={i}>{d.pre}</td>)}</tr>
          <tr>
            <Label name="Flow" hint="I do, we do, you do: show it, do it together, then learners try with a partner and alone" />
            {plan.days.map((d, i) => <td key={i}><ol>{d.flow.map(f => <li key={f}>{f}</li>)}</ol></td>)}
          </tr>
          <tr>
            <Label name="Learning Resources" hint="With a fallback when there is no device or no signal" />
            {plan.days.map((d, i) => <td key={i}><ul>{d.resources.map(r => <li key={r}>{r}</li>)}</ul></td>)}
          </tr>
          <tr><Label name="Opportunities for Integration" hint="Other learning areas" /><td colSpan={5}><Fill text={plan.integration} hint="Links to other learning areas, or N/A" /></td></tr>

          <Band name="ASSESSMENT" about="What learners have gained and what they still need help with, so tomorrow's session can change." />
          <tr><Label name="Formative Assessment" hint="What to watch and ask, every session" />{plan.days.map((d, i) => <td key={i}>{d.check}</td>)}</tr>

          <Band name="WAYS FORWARD" about="Learning beyond the classroom, and what to change next time." />
          <tr>
            <Label name="Extended Learning Opportunities" hint="Outside class hours" />
            <td colSpan={5}><ul>{plan.extended.map(x => <li key={x}>{x}</li>)}</ul></td>
          </tr>
          <tr class="reflect"><Label name="Reflections" hint="After each session: what to change tomorrow, what to share with co-teachers, parents or your school head" />{DAYS.map(d => <td key={d}><Fill tall hint="Write after the session" /></td>)}</tr>
        </tbody>
      </table>
      <div class="plansigs">
        <div><small>Submitted by:</small><Fill save="teacher" hint="Name" /><Fill save="role" hint="Position" /></div>
        <div><small>Checked by:</small><Fill save="checker" hint="Name" /><Fill save="checkerRole" hint="Position" /></div>
      </div>
      <p class="sheet-foot">MangoMeow · free learning for Filipino children · {location.host}/plan</p>
    </article>
  )
}

export default function PlanPage() {
  const id = new URLSearchParams(location.search).get('unit') ?? ''
  const skill = skillById(id)
  const [plan, setPlan] = useState<Plan | null>(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    if (!skill) return
    unitContent(skill.id).then(c => { const p = planOf(skill, c); p ? setPlan(p) : setErr('This unit has no lesson plan yet.') }).catch(() => setErr('Could not get this unit. Check your signal and try again.'))
  }, [id])

  if (!skill) {
    return (
      <section class="band"><div class="wrap doc">
        <div class="illustrated-heading"><Drawing name="lab" /></div>
        <h1 class="h2">Weekly lesson plans</h1>
        <p>One ready plan per unit in DepEd's ILAW format: Intentions, Learning experience, Assessment and Ways forward, across Day 1 to Day 5. Type in your name, section and what you know about your learners, then print.</p>
        {STAGES.filter(st => SKILLS.some(s => s.stage === st.id && s.lesson)).map(st => (
          <div key={st.id}>
            <h2>{st.title} <span class="note">{st.ages}</span></h2>
            {SUBJECTS.filter(([sub]) => SKILLS.some(s => s.stage === st.id && s.subject === sub && s.lesson)).map(([sub, name]) => (
              <div key={sub}>
                <h3>{name}</h3>
                <ul class="units">{SKILLS.filter(s => s.stage === st.id && s.subject === sub && s.lesson).map(s => <li key={s.id}><Link href={`/plan?unit=${s.id}`}>{s.title}</Link> <span class="note">{s.sub}</span> · <Link href={`/worksheet?unit=${s.id}`}>Worksheet</Link></li>)}</ul>
              </div>
            ))}
          </div>
        ))}
        <p class="note">These plans are a starting point written by MangoMeow, not an official DepEd document. Check each one against your curriculum guide and change it for your class.</p>
      </div></section>
    )
  }
  return (
    <section class="band printable"><div class="wrap">
      <div class="noprint">
        <h1 class="h2">Lesson plan: {skill.title}</h1>
        <p>One week in the ILAW format. Tap any shaded field to type in it. Your name, section and checker are remembered on this device only, and nothing you type is sent anywhere.</p>
        <ul class="plannotes">
          <li><b>Competency code:</b> the competency is in our own words. Add the code and standards from your curriculum guide.</li>
          <li><b>AI declaration:</b> filled in for how this plan was made. Change it if you use AI differently when you adapt the plan.</li>
          <li><b>Printing:</b> the plan prints sideways (landscape). If your browser asks, choose Landscape.</li>
        </ul>
        <div class="row-actions">
          <button class="btn" disabled={!plan} onClick={() => { try { print() } catch { /* printing blocked */ } }}>Print</button>
          <Link href={`/worksheet?unit=${skill.id}`} class="btn alt">Worksheet for this unit</Link>
          <Link href="/plan" class="btn alt">All lesson plans</Link>
        </div>
        {err && <p class="err" role="alert">{err}</p>}
      </div>
      {plan && <div class="planscroll" role="region" aria-label="Weekly lesson plan" tabIndex={0}><Sheet title={skill.title} sub={skill.sub} id={skill.id} plan={plan} level={stageOf(skill.stage).title} /></div>}
    </div></section>
  )
}
