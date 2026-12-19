import { useCopy } from '../Language'
// A one-week lesson plan for a unit in DepEd's ILAW format, ready to print in landscape.
// The teacher types their own details into the shaded fields before printing; nothing typed here leaves the device.
// Loaded only when opened, to keep the home page light.
import { Drawing } from '../Art'
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { Link } from '../app'
import { unitContent } from '../lib/packs'
import { planFor, type Plan } from '../lib/plans'
import { filPlan } from '../lib/plans-fil'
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
import { SKILLS, skillById, STAGES, type Skill, type Subject } from '../lib/skills'

const planLabels: Record<string, string> = {
  Mathematics: 'Matematika', Science: 'Agham', English: 'Ingles',
  'Language and early literacy (English)': 'Wika at panimulang pagbasa at pagsulat (Ingles)',
  'Reading and Literacy (English)': 'Pagbasa at pagsulat (Ingles)',
  'Reading and Literacy (Filipino)': 'Pagbasa at pagsulat (Filipino)',
  'Literacy (Filipino)': 'Pagbasa at pagsulat (Filipino)', 'Literacy (English)': 'Pagbasa at pagsulat (Ingles)',
  'Real things': 'Mga tunay na bagay', 'Write it': 'Isulat ito', 'Draw it': 'Iguhit ito',
  'Show mastery': 'Ipakita ang natutuhan', 'Reteach and stretch': 'Balikan at palawakin',
  'Show me': 'Ipakita mo', Explore: 'Tuklasin', 'See, say, spell': 'Tingnan, bigkasin, baybayin',
  'Read in sentences': 'Basahin sa pangungusap', 'Write sentences': 'Sumulat ng mga pangungusap',
  'Write and practise': 'Sumulat at magsanay', 'Write about your week': 'Sumulat tungkol sa linggo mo',
}

const DAYS = [1, 2, 3, 4, 5]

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
  // Switch the suggested text with the language. Never replace a teacher's edits.
  const edited = useRef(false)
  useLayoutEffect(() => {
    if (el.current && !edited.current) el.current.textContent = (save && kept()[save]) || text
  }, [text, save])
  // A remembered field can appear twice on the page (the teacher's name is in the header and the signature): keep them the same.
  const done = (me: HTMLDivElement) => {
    if (!save || !edited.current) return
    const v = me.textContent ?? ''
    keep(save, v)
    document.querySelectorAll<HTMLElement>(`[data-save="${save}"]`).forEach(o => { if (o !== me) o.textContent = v })
  }
  return <div ref={el} class={'fill' + (tall ? ' tall' : '')} contentEditable onInput={() => { edited.current = true }} data-ph={hint} data-save={save} role="textbox" aria-label={hint} onBlur={e => done(e.currentTarget)} />
}

function Band({ name, about }: { name: string; about: string }) {
  return <tr class="bandrow"><th scope="row">{name}</th><td colSpan={5}>{about}</td></tr>
}

function Label({ name, hint }: { name: string; hint?: string }) {
  return <th scope="row">{name}{hint && <small>{hint}</small>}</th>
}

function Sheet({ title, sub, id, plan, level }: { title: string; sub: string; id: string; plan: Plan; level: string }) {
  const { tr } = useCopy()
  const AI_USE = tr('This plan was drafted by MangoMeow with an AI assistant (Claude, by Anthropic) from its lessons. The teacher named above reviewed it and adapted it for this class.', 'Binalangkas ng MangoMeow ang planong ito mula sa mga aralin nito sa tulong ng AI (Claude ng Anthropic). Sinuri at iniangkop ng gurong nakasaad sa itaas ang plano para sa klaseng ito.')
  return (
    <article class="sheet plan">
      <table class="ilaw">
        <colgroup><col class="lab" />{DAYS.map(d => <col key={d} />)}</colgroup>
        <thead>
          <tr><th colSpan={6} class="ttl">{tr('ILAW LESSON PLAN', 'PLANO NG ARALIN SA ILAW')}</th></tr>
          <tr><td colSpan={6} class="term"><Fill save="term" hint={tr('Term ___ · Week ___ · Dates ________', 'Markahan ___ · Linggo ___ · Petsa ________')} /></td></tr>
        </thead>
        <tbody>
          <tr><Label name={tr('Lesson Title', 'Pamagat ng aralin')} /><td colSpan={5}><b>{title}</b> ({sub})</td></tr>
          <tr><Label name={tr('Learning Area/s', 'Mga asignatura')} /><td colSpan={5}><Fill text={tr(plan.area, planLabels[plan.area] ?? plan.area)} hint={tr('Learning area', 'Asignatura')} /></td></tr>
          <tr><Label name={tr('Name of Teacher/s', 'Pangalan ng guro')} /><td colSpan={5}><Fill save="teacher" hint={tr('Your name', 'Pangalan mo')} /></td></tr>
          <tr><Label name={tr('Grade Level and Section', 'Baitang at seksiyon')} /><td colSpan={5}><Fill save="section" text={`${level}, `} hint={tr('Grade and section', 'Baitang at seksiyon')} /></td></tr>
          <tr class="days"><Label name={tr('No. of Sessions', 'Bilang ng sesyon')} />{plan.days.map((d, i) => <td key={i}><b>{tr('DAY', 'ARAW')} {i + 1}</b><span>{tr(d.title, planLabels[d.title] ?? d.title)}</span></td>)}</tr>
          <tr>
            <Label name={tr('References', 'Mga sanggunian')} hint={tr('Books, websites, toolkits', 'Mga aklat, website at kagamitan')} />
            <td colSpan={5}><Fill text={tr(`MangoMeow lesson, practice and unit test for "${title}", with the printable worksheet and answer key (${location.host}/worksheet?unit=${id}). Curriculum guide: `, `Aralin, pagsasanay at pagsusulit ng MangoMeow sa “${title}”, kasama ang napi-print na pagsasanay at susi sa pagwawasto (${location.host}/worksheet?unit=${id}). Gabay sa kurikulum — `)} hint={tr('References', 'Mga sanggunian')} /></td>
          </tr>
          <tr><Label name={tr('Declaration of AI use', 'Pahayag sa paggamit ng AI')} hint={tr('How AI was used in making this plan', 'Paano ginamit ang AI sa paggawa ng plano')} /><td colSpan={5}><Fill text={AI_USE} hint={tr('How AI was used', 'Paano ginamit ang AI')} /></td></tr>

          <Band name={tr('INTENTIONS', 'MGA LAYUNIN')} about={tr('What learners should master by the end of the week, and who these learners are.', 'Mga dapat matutuhan sa pagtatapos ng linggo at mga katangian ng mag-aaral.')} />
          <tr>
            <Label name={tr('Learning Competency and Curriculum Standards', 'Kasanayang pampagkatuto at pamantayan ng kurikulum')} hint={tr('From your curriculum guide', 'Mula sa gabay sa kurikulum')} />
            <td colSpan={5}>{plan.competency}<Fill hint={tr('Competency code and content or performance standard from your curriculum guide', 'Code ng kasanayan at pamantayan sa nilalaman o pagganap mula sa gabay sa kurikulum')} /></td>
          </tr>
          <tr>
            <Label name={tr('Learning Objectives', 'Mga layunin sa pagkatuto')} hint={tr('By the end of the sessions, learners can:', 'Sa pagtatapos ng mga sesyon, magagawa ng mga mag-aaral ang sumusunod.')} />
            <td colSpan={5}><ol>{plan.objectives.map(o => <li key={o}>{o}</li>)}</ol></td>
          </tr>
          <tr>
            <Label name={tr('Learning Context', 'Konteksto ng pagkatuto')} hint={tr('Your own learners: strengths, interests, barriers', 'Kakayahan, interes at mga balakid ng mga mag-aaral')} />
            <td colSpan={5}><Fill tall hint={tr('What you have seen in this class lately: who is ahead, who needs real objects for longer, languages spoken at home, who has no phone, anything that gets in the way of learning.', 'Mga napansin sa klase kamakailan, gaya ng mga nauuna, nangangailangan pa ng mga bagay na mahahawakan, wikang gamit sa bahay, walang telepono, at iba pang balakid sa pag-aaral.')} /></td>
          </tr>

          <Band name={tr('LEARNING EXPERIENCE', 'KARANASAN SA PAGKATUTO')} about={tr('Each day builds on the last: real things, a drawing, the numbers or letters, a check for mastery, then reteach and stretch.', 'Magkakaugnay ang mga gawain sa bawat araw, mula sa mga bagay, larawan, numero o titik hanggang sa pagtataya, muling pagtuturo at pagpapalawak.')} />
          <tr><Label name={tr('Pre-Lesson', 'Bago ang aralin')} hint={tr('Getting learners ready', 'Paghahanda ng mga mag-aaral')} />{plan.days.map((d, i) => <td key={i}>{d.pre}</td>)}</tr>
          <tr>
            <Label name={tr('Flow', 'Daloy')} hint={tr('I do, we do, you do: show it, do it together, then learners try with a partner and alone', 'Ipakita, gawin nang sama-sama, saka ipagawa nang magkapares at mag-isa')} />
            {plan.days.map((d, i) => <td key={i}><ol>{d.flow.map(f => <li key={f}>{f}</li>)}</ol></td>)}
          </tr>
          <tr>
            <Label name={tr('Learning Resources', 'Mga kagamitan')} hint={tr('With a fallback when there is no device or no signal', 'May pamalit kung walang aparato o signal')} />
            {plan.days.map((d, i) => <td key={i}><ul>{d.resources.map(r => <li key={r}>{r}</li>)}</ul></td>)}
          </tr>
          <tr><Label name={tr('Opportunities for Integration', 'Mga pagkakataong mag-ugnay')} hint={tr('Other learning areas', 'Ibang asignatura')} /><td colSpan={5}><Fill text={plan.integration} hint={tr('Links to other learning areas, or N/A', 'Ugnayan sa ibang asignatura, o N/A')} /></td></tr>

          <Band name={tr('ASSESSMENT', 'PAGTATAYA')} about={tr('What learners have gained and what they still need help with, so tomorrow\'s session can change.', 'Ano na ang natutuhan at saan pa kailangan ng tulong para maiangkop ang susunod na sesyon.')} />
          <tr><Label name={tr('Formative Assessment', 'Pormatibong pagtataya')} hint={tr('What to watch and ask, every session', 'Mga pagmamasdan at itatanong sa bawat sesyon')} />{plan.days.map((d, i) => <td key={i}>{d.check}</td>)}</tr>

          <Band name={tr('WAYS FORWARD', 'MGA SUSUNOD NA HAKBANG')} about={tr('Learning beyond the classroom, and what to change next time.', 'Pagkatuto sa labas ng silid-aralan at mga babaguhin sa susunod.')} />
          <tr>
            <Label name={tr('Extended Learning Opportunities', 'Karagdagang pagkakataong matuto')} hint={tr('Outside class hours', 'Sa labas ng oras ng klase')} />
            <td colSpan={5}><ul>{plan.extended.map(x => <li key={x}>{x}</li>)}</ul></td>
          </tr>
          <tr class="reflect"><Label name={tr('Reflections', 'Mga pagninilay')} hint={tr('After each session: what to change tomorrow, what to share with co-teachers, parents or your school head', 'Pagkatapos ng sesyon, ano ang babaguhin bukas at ibabahagi sa mga kapwa guro, magulang o punong-guro')} />{DAYS.map(d => <td key={d}><Fill tall hint={tr('Write after the session', 'Isulat pagkatapos ng sesyon')} /></td>)}</tr>
        </tbody>
      </table>
      <div class="plansigs">
        <div><small>{tr('Submitted by:', 'Isinumite ni')}</small><Fill save="teacher" hint={tr('Name', 'Pangalan')} /><Fill save="role" hint={tr('Position', 'Katungkulan')} /></div>
        <div><small>{tr('Checked by:', 'Sinuri ni')}</small><Fill save="checker" hint={tr('Name', 'Pangalan')} /><Fill save="checkerRole" hint={tr('Position', 'Katungkulan')} /></div>
      </div>
      <p class="sheet-foot">{tr('MangoMeow · free learning for Filipino children ·', 'MangoMeow · libreng pag-aaral para sa mga batang Pilipino ·')} {location.host}/plan</p>
    </article>
  )
}

export default function PlanPage() {
  const { tr, message, skillTitle, skillSub, gradeName, ages } = useCopy()
  const SUBJECTS: [Subject, string][] = [['math', tr('Mathematics', 'Matematika')], ['read', tr('English', 'Ingles')], ['fil', 'Filipino'], ['sci', tr('Science', 'Agham')]]
  const id = new URLSearchParams(location.search).get('unit') ?? ''
  const skill = skillById(id)
  const [plans, setPlans] = useState<{ en: Plan; fil: Plan } | null>(null)
  const plan = plans && tr(plans.en, plans.fil)
  const [err, setErr] = useState('')
  useEffect(() => {
    if (!skill) return
    unitContent(skill.id).then(c => {
      const en = planOf(skill, c)
      if (en) setPlans({ en, fil: filPlan(skill, c, en) })
      else setErr('This unit has no lesson plan yet.')
    }).catch(() => setErr('Could not get this unit. Check your signal and try again.'))
  }, [id])

  if (!skill) {
    return (
      <section class="band"><div class="wrap doc">
        <div class="illustrated-heading"><Drawing name="lab" /></div>
        <h1 class="h2">{tr('Weekly lesson plans', 'Mga lingguhang plano ng aralin')}</h1>
        <p>{tr('One ready plan per unit in DepEd\'s ILAW format: Intentions, Learning experience, Assessment and Ways forward, across Day 1 to Day 5. Type in your name, section and what you know about your learners, then print.', 'Bawat aralin ay may plano sa pormat na ILAW ng DepEd para sa limang araw. Kasama ang mga layunin, karanasan sa pagkatuto, pagtataya at mga susunod na hakbang. Ilagay ang pangalan, seksiyon at alam mo tungkol sa mga mag-aaral, saka i-print.')}</p>
        {STAGES.filter(st => SKILLS.some(s => s.stage === st.id && s.lesson)).map(st => (
          <div key={st.id}>
            <h2>{gradeName(st.id)} <span class="note">{ages(st.ages)}</span></h2>
            {SUBJECTS.filter(([sub]) => SKILLS.some(s => s.stage === st.id && s.subject === sub && s.lesson)).map(([sub, name]) => (
              <div key={sub}>
                <h3>{name}</h3>
                <ul class="units">{SKILLS.filter(s => s.stage === st.id && s.subject === sub && s.lesson).map(s => <li key={s.id}><Link href={`/plan?unit=${s.id}`}>{skillTitle(s)}</Link> <span class="note">{skillSub(s)}</span> · <Link href={`/worksheet?unit=${s.id}`}>{tr('Worksheet', 'Pagsasanay')}</Link></li>)}</ul>
              </div>
            ))}
          </div>
        ))}
        <p class="note">{tr('These plans are a starting point written by MangoMeow, not an official DepEd document. Check each one against your curriculum guide and change it for your class.', 'Mga panimulang plano ng MangoMeow ang mga ito. Hindi ito opisyal na dokumento ng DepEd. Ihambing sa gabay sa kurikulum at iangkop sa klase.')}</p>
      </div></section>
    )
  }
  return (
    <section class="band printable"><div class="wrap">
      <div class="noprint">
        <h1 class="h2">{tr('Lesson plan:', 'Plano ng aralin —')} {skillTitle(skill)}</h1>
        <p>{tr('One week in the ILAW format. Tap any shaded field to type in it. Your name, section and checker are remembered on this device only, and nothing you type is sent anywhere.', 'Isang linggo sa pormat na ILAW. Pindutin ang bahaging may kulay para sulatan. Dito lang sa aparatong ito itinatabi ang pangalan, seksiyon at tagasuri. Walang ipinadadalang impormasyon.')}</p>
        <ul class="plannotes">
          <li><b>{tr('Competency code:', 'Code ng kasanayan —')}</b> {tr('the competency is in our own words. Add the code and standards from your curriculum guide.', 'sarili naming pananalita ang paglalarawan sa kasanayan. Idagdag ang code at pamantayan mula sa gabay sa kurikulum.')}</li>
          <li><b>{tr('AI declaration:', 'Pahayag sa paggamit ng AI —')}</b> {tr('filled in for how this plan was made. Change it if you use AI differently when you adapt the plan.', 'nakalagay na kung paano ginawa ang planong ito. Baguhin kung iba ang paggamit mo ng AI sa pag-angkop ng plano.')}</li>
          <li><b>{tr('Printing:', 'Pag-print —')}</b> {tr('the plan prints sideways (landscape). If your browser asks, choose Landscape.', 'pahalang ang pag-print ng plano. Piliin ang Landscape kung tatanungin ng browser.')}</li>
        </ul>
        <div class="row-actions">
          <button class="btn" disabled={!plan} onClick={() => { try { print() } catch { /* printing blocked */ } }}>{tr('Print', 'I-print')}</button>
          <Link href={`/worksheet?unit=${skill.id}`} class="btn alt">{tr('Worksheet for this unit', 'Pagsasanay para sa araling ito')}</Link>
          <Link href="/plan" class="btn alt">{tr('All lesson plans', 'Lahat ng plano ng aralin')}</Link>
        </div>
        {err && <p class="err" role="alert">{message(err)}</p>}
      </div>
      {plan && <div class="planscroll" role="region" aria-label={tr('Weekly lesson plan', 'Lingguhang plano ng aralin')} tabIndex={0}><Sheet title={skillTitle(skill)} sub={skillSub(skill)} id={skill.id} plan={plan} level={gradeName(skill.stage)} /></div>}
    </div></section>
  )
}
