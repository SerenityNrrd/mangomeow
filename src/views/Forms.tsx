// Printable paper forms. Schools keep the signed copies; MangoMeow never receives them or any real names.
// DRAFT wording: have a lawyer review before real use, and have Filipino and local-language versions checked by teachers.
import { useEffect, useState } from 'preact/hooks'
import { getTeacherClass } from '../lib/store'
import { Link } from '../app'
import { SignInCard } from './SignIn'

const line = (label: string) => <div class="sig"><span /><small>{label}</small></div>

export function ConsentForms() {
  const cls = getTeacherClass()
  const [seats, setSeats] = useState<{ seat: number; consentAt: number | null }[] | null>(null)
  const [all, setAll] = useState(false)
  useEffect(() => {
    if (!cls) return
    fetch(`/api/classes/${cls.code}`, { headers: { 'x-teacher-key': cls.teacherKey } })
      .then(r => r.json()).then(b => setSeats(b.seats)).catch(() => setSeats([]))
  }, [])
  if (!cls) return <NoClass />
  const list = (seats ?? []).filter(s => all || !s.consentAt)
  return (
    <section class="band printable"><div class="wrap">
      <div class="noprint">
        <h1 class="h2">Consent forms for {cls.name}</h1>
        <p>One page per seat, {list.length} pages. Write the student's name on your own class list next to the seat number, then send the matching form home. When it comes back signed, mark that seat "Received" on your class page and keep the form with the school's records.</p>
        <div class="row-actions">
          <button class="btn" onClick={() => { try { print() } catch { /* printing blocked */ } }}>Print</button>
          <label class="inline"><input type="checkbox" checked={all} onChange={e => setAll(e.currentTarget.checked)} /> Include seats already received</label>
          <Link href="/teacher" class="btn alt">Back to class</Link>
        </div>
      </div>
      {list.map(s => (
        <article class="sheet" key={s.seat}>
          <header class="sheet-head"><b>MangoMeow</b><span>Parent or guardian consent · Pahintulot ng magulang o tagapag-alaga</span></header>
          <div class="seatbox"><div><small>Class code</small><b>{cls.code}</b></div><div><small>Seat number</small><b>{s.seat}</b></div><div><small>Class</small><b>{cls.name}{cls.grade ? `, ${cls.grade}` : ''}</b></div></div>
          {line('School')}{line('Teacher')}
          <p>Your child's class uses <b>MangoMeow</b>, a free learning app for math and reading practice. It has no ads and costs nothing. We ask your permission before your child's teacher can see their practice results.</p>
          <h2>What the teacher will see</h2>
          <ul>
            <li>A nickname your child chooses (not their real name).</li>
            <li>For each practice question: the skill, whether it was right or wrong, and when.</li>
          </ul>
          <p>Only the teacher's own class list says which child sits in seat {s.seat}. MangoMeow never receives your child's name, or this form.</p>
          <h2>What is never collected</h2>
          <p>Real name, birthday, address, phone number, email, photos, voice, location, contacts, or anything for advertising.</p>
          <h2>How long, and your rights</h2>
          <p>Results are deleted 13 months after your child's last lesson. You can see or delete them any time in the app under "My data", or ask the teacher to withdraw this consent: the teacher's tap deletes your child's results at once. If you do not sign, your child can still use MangoMeow at home; nothing is shared.</p>
          <p class="agree">☐ I am this child's parent or legal guardian. I agree that my child may use MangoMeow in this class, and that the results described above are shared with the teacher.</p>
          <div class="sigs">{line('Parent or guardian name')}{line('Relationship to child')}{line('Signature')}{line('Date')}</div>
          <footer class="sheet-foot">For the teacher: when this comes back signed, mark seat {s.seat} as "Received" in MangoMeow, and keep this form with the school's records. Privacy policy: on the MangoMeow website, under Privacy.</footer>
        </article>
      ))}
    </div></section>
  )
}

export function SchoolAgreement() {
  const cls = getTeacherClass()
  return (
    <section class="band printable"><div class="wrap">
      <div class="noprint">
        <h1 class="h2">School agreement</h1>
        <p>One copy for the school head to sign, once per school. It lets teachers use MangoMeow for classroom learning, and sets out how student data is handled.</p>
        <div class="row-actions">
          <button class="btn" onClick={() => { try { print() } catch { /* printing blocked */ } }}>Print</button>
          <Link href="/teacher" class="btn alt">Back to class</Link>
        </div>
      </div>
      <article class="sheet">
        <header class="sheet-head"><b>MangoMeow</b><span>School use and data agreement</span></header>
        {line('School name')}{line('School address')}
        <p>This agreement is between the school above (the School) and the operator of MangoMeow, and covers teachers at the School using MangoMeow{cls ? `, starting with class ${cls.name} (${cls.code})` : ''}.</p>
        <ol>
          <li><b>Purpose.</b> MangoMeow is used only for children's learning and for teachers to follow their progress. It is free, with no ads.</li>
          <li><b>The School's records.</b> The School keeps its own list matching seat numbers to students, and the signed parent consent forms. MangoMeow never receives students' names or the forms.</li>
          <li><b>Data MangoMeow keeps.</b> Class name and grade, class code, seat numbers, nicknames, and practice results (skill, right or wrong, time). Nothing is kept for a seat until the teacher marks its signed consent form as received.</li>
          <li><b>What MangoMeow will not do.</b> Sell data, show ads, build profiles, share data with anyone except its hosting provider, or use student data to train AI.</li>
          <li><b>Deletion.</b> Results are deleted 13 months after a child's last lesson. A teacher can delete a seat's data or a whole class at any time, which takes effect at once. On ending this agreement, the School's classes are deleted.</li>
          <li><b>Security and breaches.</b> Data is sent over HTTPS and class data needs the teacher's private key. If student data is ever exposed, MangoMeow will tell the School within 72 hours.</li>
          <li><b>Laws.</b> Both sides follow the Philippine Data Privacy Act of 2012, and where they apply, US COPPA and FERPA and the EU GDPR. The School acts as the controller of student records; MangoMeow processes data only on the School's behalf.</li>
          <li><b>Ending.</b> Either side can end this agreement in writing at any time.</li>
        </ol>
        <div class="sigs">{line('School head name and position')}{line('Signature and date')}{line('For MangoMeow: name')}{line('Signature and date')}</div>
        <footer class="sheet-foot">Draft agreement, pending legal review. Keep a signed copy at the School and send a copy to MangoMeow.</footer>
      </article>
    </div></section>
  )
}

function NoClass() {
  return <section class="band"><div class="wrap"><h1>Class forms</h1><p>Open your class on the <Link href="/teacher">teacher page</Link> first.</p></div></section>
}

/** Sign-in cards for every seat that has one, to cut out and give to the children. */
export function ClassCards() {
  const cls = getTeacherClass()
  const [seats, setSeats] = useState<{ seat: number; nickname: string | null; signInCode: string | null }[] | null>(null)
  useEffect(() => {
    if (!cls) return
    fetch(`/api/classes/${cls.code}`, { headers: { 'x-teacher-key': cls.teacherKey } })
      .then(r => r.json()).then(b => setSeats(b.seats)).catch(() => setSeats([]))
  }, [])
  if (!cls) return <NoClass />
  const list = (seats ?? []).filter(s => s.signInCode)
  return (
    <section class="band printable"><div class="wrap">
      <div class="noprint">
        <h1 class="h2">Sign-in cards for {cls.name}</h1>
        <p>{list.length} cards. A card appears once a seat's signed form is received and the child has opened the app online once. Children use it to sign in on any new phone. Reprint one any time a card is lost.</p>
        <div class="row-actions">
          <button class="btn" onClick={() => { try { print() } catch { /* printing blocked */ } }}>Print</button>
          <Link href="/teacher" class="btn alt">Back to class</Link>
        </div>
      </div>
      <div class="cards">{list.map(s => <SignInCard key={s.seat} nickname={s.nickname ?? `Seat ${s.seat}`} code={s.signInCode!} sub={`${cls.name}, seat ${s.seat}`} />)}</div>
    </div></section>
  )
}
