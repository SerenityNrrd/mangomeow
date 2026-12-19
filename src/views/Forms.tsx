import { useCopy } from '../Language'
// Printable paper forms. Schools keep the signed copies; MangoMeow never receives them or any real names.
// DRAFT wording: have a lawyer review before real use, and have Filipino and local-language versions checked by teachers.
import { useEffect, useState } from 'preact/hooks'
import { getTeacherClass } from '../lib/store'
import { Link } from '../app'
import { SignInCard } from './SignIn'

const line = (label: string) => <div class="sig"><span /><small>{label}</small></div>

export function ConsentForms() {
  const { tr } = useCopy()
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
        <h1 class="h2">{tr('Consent forms for', 'Mga pormularyo ng pahintulot para sa')} {cls.name}</h1>
        <p>{tr('One page per seat,', 'Isang pahina bawat upuan,')} {list.length} {tr('pages. Write the student\'s name on your own class list next to the seat number, then send the matching form home. When it comes back signed, mark that seat "Received" on your class page and keep the form with the school\'s records.', 'pahina. Isulat sa sarili mong listahan ang pangalan ng bata sa tabi ng numero ng upuan. Ipauwi ang katugmang pormularyo. Kapag naibalik nang pirmado, markahan ang upuan bilang “Natanggap” sa pahina ng klase at itago ang pormularyo sa mga talaan ng paaralan.')}</p>
        <div class="row-actions">
          <button class="btn" onClick={() => { try { print() } catch { /* printing blocked */ } }}>{tr('Print', 'I-print')}</button>
          <label class="inline"><input type="checkbox" checked={all} onChange={e => setAll(e.currentTarget.checked)} /> {tr('Include seats already received', 'Isama ang mga upuang may pirmadong pormularyo na')}</label>
          <Link href="/teacher" class="btn alt">{tr('Back to class', 'Bumalik sa klase')}</Link>
        </div>
      </div>
      {list.map(s => (
        <article class="sheet" key={s.seat}>
          <header class="sheet-head"><b>MangoMeow</b><span>{tr('Parent or guardian consent · Pahintulot ng magulang o tagapag-alaga', 'Pahintulot ng magulang o tagapag-alaga')}</span></header>
          <div class="seatbox"><div><small>{tr('Class code', 'Code ng klase')}</small><b>{cls.code}</b></div><div><small>{tr('Seat number', 'Numero ng upuan')}</small><b>{s.seat}</b></div><div><small>{tr('Class', 'Klase')}</small><b>{cls.name}{cls.grade ? `, ${tr(cls.grade, cls.grade.replace(/^Grade /, 'Baitang '))}` : ''}</b></div></div>
          {line(tr('School', 'Paaralan'))}{line(tr('Teacher', 'Guro'))}
          <p>{tr('Your child\'s class uses', 'Ginagamit ng klase ng inyong anak ang')} <b>MangoMeow</b>{tr(', a free learning app for math and reading practice. It has no ads and costs nothing. We ask your permission before your child\'s teacher can see their practice results.', ', isang libreng app para sa pagsasanay sa matematika at pagbasa. Wala itong ad o bayad. Hinihingi namin ang inyong pahintulot bago makita ng guro ang mga resulta ng pagsasanay ng inyong anak.')}</p>
          <h2>{tr('What the teacher will see', 'Makikita ng guro')}</h2>
          <ul>
            <li>{tr('A nickname your child chooses (not their real name).', 'Palayaw na pinili ng inyong anak (hindi tunay na pangalan).')}</li>
            <li>{tr('For each practice question: the skill, whether it was right or wrong, and when.', 'Kasanayan sa bawat tanong, kung tama o mali ang sagot, at kung kailan sumagot.')}</li>
          </ul>
          <p>{tr('Only the teacher\'s own class list says which child sits in seat', 'Sa listahan lang ng guro nakatala kung sinong bata ang nasa upuang bilang')} {s.seat}{tr('. MangoMeow never receives your child\'s name, or this form.', '. Hindi natatanggap ng MangoMeow ang pangalan ng inyong anak o ang pormularyong ito.')}</p>
          <h2>{tr('What is never collected', 'Hindi kinokolekta')}</h2>
          <p>{tr('Real name, birthday, address, phone number, email, photos, voice, location, contacts, or anything for advertising.', 'Tunay na pangalan, kaarawan, tirahan, numero ng telepono, email, mga larawan, boses, lokasyon, mga kontak o anumang datos para sa patalastas.')}</p>
          <h2>{tr('How long, and your rights', 'Tagal ng pag-iimbak at inyong mga karapatan')}</h2>
          <p>{tr('Results are deleted 13 months after your child\'s last lesson. You can see or delete them any time in the app under "My data", or ask the teacher to withdraw this consent: the teacher\'s tap deletes your child\'s results at once. If you do not sign, your child can still use MangoMeow at home; nothing is shared.', 'Binubura ang mga resulta 13 buwan matapos ang huling aralin ng inyong anak. Maaari ninyo itong tingnan o burahin anumang oras sa “Aking datos”, o bawiin ang pahintulot sa guro. Isang pindot lang ng guro ay mabubura agad ang mga resulta. Kahit hindi kayo pumirma, magagamit pa rin ng bata ang MangoMeow sa bahay nang walang ibinabahaging datos.')}</p>
          <p class="agree">{tr('☐ I am this child\'s parent or legal guardian. I agree that my child may use MangoMeow in this class, and that the results described above are shared with the teacher.', '☐ Ako ang magulang o legal na tagapag-alaga ng batang ito. Pumapayag akong gamitin niya ang MangoMeow sa klaseng ito at ibahagi sa guro ang mga resultang nakasaad sa itaas.')}</p>
          <div class="sigs">{line(tr('Parent or guardian name', 'Pangalan ng magulang o tagapag-alaga'))}{line(tr('Relationship to child', 'Kaugnayan sa bata'))}{line(tr('Signature', 'Lagda'))}{line(tr('Date', 'Petsa'))}</div>
          <footer class="sheet-foot">{tr('For the teacher: when this comes back signed, mark seat', 'Para sa guro, kapag naibalik ito nang pirmado, markahan ang upuang bilang')} {s.seat} {tr('as "Received" in MangoMeow, and keep this form with the school\'s records. Privacy policy: on the MangoMeow website, under Privacy.', 'bilang “Natanggap” sa MangoMeow at itago ito sa talaan ng paaralan. Ang patakaran sa pagkapribado ay nasa “Pagkapribado” sa website ng MangoMeow.')}</footer>
        </article>
      ))}
    </div></section>
  )
}

export function SchoolAgreement() {
  const { tr } = useCopy()
  const cls = getTeacherClass()
  return (
    <section class="band printable"><div class="wrap">
      <div class="noprint">
        <h1 class="h2">{tr('School agreement', 'Kasunduan sa paaralan')}</h1>
        <p>{tr('One copy for the school head to sign, once per school. It lets teachers use MangoMeow for classroom learning, and sets out how student data is handled.', 'Isang kopya ang pipirmahan ng punong-guro, isang beses bawat paaralan. Pinahihintulutan nito ang mga guro na gamitin ang MangoMeow sa klase at nililinaw kung paano pinangangasiwaan ang datos ng mga mag-aaral.')}</p>
        <div class="row-actions">
          <button class="btn" onClick={() => { try { print() } catch { /* printing blocked */ } }}>{tr('Print', 'I-print')}</button>
          <Link href="/teacher" class="btn alt">{tr('Back to class', 'Bumalik sa klase')}</Link>
        </div>
      </div>
      <article class="sheet">
        <header class="sheet-head"><b>MangoMeow</b><span>{tr('School use and data agreement', 'Kasunduan sa paggamit sa paaralan at sa datos')}</span></header>
        {line(tr('School name', 'Pangalan ng paaralan'))}{line(tr('School address', 'Tirahan ng paaralan'))}
        <p>{tr('This agreement is between the school above (the School) and the operator of MangoMeow, and covers teachers at the School using MangoMeow', 'Ang kasunduang ito ay sa pagitan ng paaralang nakasaad sa itaas (ang Paaralan) at ng nagpapatakbo ng MangoMeow. Saklaw nito ang mga guro ng Paaralan na gumagamit ng MangoMeow')}{cls ? tr(`, starting with class ${cls.name} (${cls.code})`, `, simula sa klaseng ${cls.name} (${cls.code})`) : ''}.</p>
        <ol>
          <li><b>{tr('Purpose.', 'Layunin.')}</b> {tr('MangoMeow is used only for children\'s learning and for teachers to follow their progress. It is free, with no ads.', 'Para lamang sa pag-aaral ng mga bata at pagsubaybay ng guro sa kanilang pag-unlad ang MangoMeow. Libre ito at walang ad.')}</li>
          <li><b>{tr('The School\'s records.', 'Mga talaan ng Paaralan.')}</b> {tr('The School keeps its own list matching seat numbers to students, and the signed parent consent forms. MangoMeow never receives students\' names or the forms.', 'Ang Paaralan ang magtatago ng listahan ng mga mag-aaral at numero ng upuan at ng pirmadong pahintulot ng mga magulang. Hindi natatanggap ng MangoMeow ang mga pangalan o pormularyo.')}</li>
          <li><b>{tr('Data MangoMeow keeps.', 'Datos na iniimbak ng MangoMeow.')}</b> {tr('Class name and grade, class code, seat numbers, nicknames, and practice results (skill, right or wrong, time). Nothing is kept for a seat until the teacher marks its signed consent form as received.', 'Pangalan at baitang ng klase, code ng klase, mga numero ng upuan, palayaw at resulta ng pagsasanay (kasanayan, tama o mali, oras). Walang itinatabi para sa isang upuan hangga’t hindi minamarkahan ng guro na natanggap na ang pirmadong pahintulot.')}</li>
          <li><b>{tr('What MangoMeow will not do.', 'Hindi gagawin ng MangoMeow.')}</b> {tr('Sell data, show ads, build profiles, share data with anyone except its hosting provider, or use student data to train AI.', 'Magbenta ng datos, magpakita ng ad, gumawa ng mga profile, magbahagi ng datos kaninuman maliban sa tagapagbigay ng hosting, o gumamit ng datos ng mag-aaral sa pagsasanay ng AI.')}</li>
          <li><b>{tr('Deletion.', 'Pagbura.')}</b> {tr('Results are deleted 13 months after a child\'s last lesson. A teacher can delete a seat\'s data or a whole class at any time, which takes effect at once. On ending this agreement, the School\'s classes are deleted.', 'Binubura ang mga resulta 13 buwan matapos ang huling aralin ng bata. Maaaring burahin agad ng guro ang datos ng isang upuan o buong klase anumang oras. Kapag nagwakas ang kasunduan, buburahin ang mga klase ng Paaralan.')}</li>
          <li><b>{tr('Security and breaches.', 'Seguridad at paglabag.')}</b> {tr('Data is sent over HTTPS and class data needs the teacher\'s private key. If student data is ever exposed, MangoMeow will tell the School within 72 hours.', 'Ipinadadala ang datos sa pamamagitan ng HTTPS. Kailangan ang lihim na susi ng guro para sa datos ng klase. Kung malantad ang datos ng mag-aaral, ipaaalam ito ng MangoMeow sa Paaralan sa loob ng 72 oras.')}</li>
          <li><b>{tr('Laws.', 'Mga batas.')}</b> {tr('Both sides follow the Philippine Data Privacy Act of 2012, and where they apply, US COPPA and FERPA and the EU GDPR. The School acts as the controller of student records; MangoMeow processes data only on the School\'s behalf.', 'Susunod ang magkabilang panig sa Philippine Data Privacy Act of 2012, at kung naaangkop, sa COPPA at FERPA ng US at GDPR ng EU. Ang Paaralan ang nangangasiwa sa talaan ng mag-aaral. Pinoproseso lamang ng MangoMeow ang datos sa ngalan ng Paaralan.')}</li>
          <li><b>{tr('Ending.', 'Pagwawakas.')}</b> {tr('Either side can end this agreement in writing at any time.', 'Maaaring wakasan ng alinmang panig ang kasunduan sa pamamagitan ng sulat anumang oras.')}</li>
        </ol>
        <div class="sigs">{line(tr('School head name and position', 'Pangalan at katungkulan ng pinuno ng paaralan'))}{line(tr('Signature and date', 'Lagda at petsa'))}{line(tr('For MangoMeow: name', 'Pangalan ng kinatawan ng MangoMeow'))}{line(tr('Signature and date', 'Lagda at petsa'))}</div>
        <footer class="sheet-foot">{tr('Draft agreement, pending legal review. Keep a signed copy at the School and send a copy to MangoMeow.', 'Burador ng kasunduan na susuriin pa ng abogado. Magtabi ng pirmadong kopya sa Paaralan at magpadala ng kopya sa MangoMeow.')}</footer>
      </article>
    </div></section>
  )
}

function NoClass() {
  const { tr } = useCopy()
  return <section class="band"><div class="wrap"><h1>{tr('Class forms', 'Mga pormularyo ng klase')}</h1><p>{tr('Open your class on the', 'Buksan muna ang klase sa')} <Link href="/teacher">{tr('teacher page', 'pahina ng guro')}</Link> {tr('first.', '.')}</p></div></section>
}

/** Sign-in cards for every seat that has one, to cut out and give to the children. */
export function ClassCards() {
  const { tr } = useCopy()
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
        <h1 class="h2">{tr('Sign-in cards for', 'Mga kard sa pag-sign in para sa')} {cls.name}</h1>
        <p>{list.length} {tr('cards. A card appears once a seat\'s signed form is received and the child has opened the app online once. Children use it to sign in on any new phone. Reprint one any time a card is lost.', 'kard. Lalabas ang kard kapag natanggap na ang pirmadong pahintulot at nabuksan na ng bata ang app habang may internet. Magagamit ito sa pag-sign in sa bagong telepono. Mag-print muli kung mawala ang kard.')}</p>
        <div class="row-actions">
          <button class="btn" onClick={() => { try { print() } catch { /* printing blocked */ } }}>{tr('Print', 'I-print')}</button>
          <Link href="/teacher" class="btn alt">{tr('Back to class', 'Bumalik sa klase')}</Link>
        </div>
      </div>
      <div class="cards">{list.map(s => <SignInCard key={s.seat} nickname={s.nickname ?? tr(`Seat ${s.seat}`, `Upuan ${s.seat}`)} code={s.signInCode!} sub={tr(`${cls.name}, seat ${s.seat}`, `${cls.name}, upuan ${s.seat}`)} />)}</div>
    </div></section>
  )
}
