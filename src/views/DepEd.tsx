import { useState } from 'preact/hooks'
import { useCopy } from '../Language'
import { Link } from '../Link'
import './books.css'

const portal = 'https://sites.google.com/deped.gov.ph/deped-lrportal/'
const lr = 'https://lrmds.deped.gov.ph/'
const senior = ['Effective Communication', 'General Mathematics', 'General Science', 'Life and Career Skills', 'Mabisang Komunikasyon', 'Pag-aaral ng Kasaysayan']

// Use the listing pages so readers always see the provider's sign-in rules and terms.
function activities(grade: number) {
  if (grade > 10) return senior.map(subject => ({
    subject, url: portal + 'strengthened-shs-learning-resources/shs-core-subject/shs-' + subject.toLowerCase().replaceAll(' ', '-'),
  }))
  const root = portal + 'revised-k-10-lms/'
  if (!grade) return [{ subject: 'Kindergarten', url: root + 'kindergarten-matatag-lms' }]
  const area = [6, 9, 10].includes(grade) ? 'revised' : 'matatag'
  const subjects = grade === 1 ? ['Language', 'Reading and Literacy', 'Mathematics'] : ['English', 'Filipino', 'Mathematics']
  if (grade >= 3) subjects.push('Science')
  return subjects.map(subject => ({
    subject, url: root + `grade-${grade}-${area}-lms/${subject.toLowerCase().replaceAll(' ', '-')}-${grade}`,
  }))
}

const supplements: Record<number, [string, number[]][]> = {
  1: [['Mathematics in Sinugbuanong Binisaya (2014)', [5774, 5775, 5777, 5778]], ['Mathematics in Tagalog (2013)', [4938, 4939, 4940, 4941]]],
  2: [['Mathematics in Sinugbuanong Binisaya (2013)', [4533, 4731, 4732, 4733]]],
  3: [['Let’s Get Better in Reading (2014)', [5939, 5941, 5983]], ['Let’s Explore Science for Daily Use (Unit 1)', [6041]]],
  6: [['Ang Anim na Magkakapatid (2023)', [23646]]],
  7: [['Self-Learning Kit for Grade VII Mathematics (2018)', [12750]], ['Life Science (2016)', [12333]]],
}

export default function DepEd() {
  const { tr } = useCopy()
  const [grade, setGrade] = useState(4)
  const label = (n: number) => n ? tr('Grade ', 'Baitang ') + n : 'Kindergarten'
  const items = activities(grade)
  return <section class="band"><div class="wrap book-shelf">
    <Link href="/resources">{tr('Back to the resource kit', 'Bumalik sa mga kagamitan')}</Link>
    <h1>{tr('Books and teaching guides', 'Mga aklat at gabay sa pagtuturo')}</h1>
    <p>{tr('Browse official resources from the Philippine Department of Education (DepEd). Each link opens the source so you can check its edition, access rules and permissions.', 'Tingnan ang mga opisyal na sanggunian ng Department of Education (DepEd). Buksan ang orihinal na pahina upang makita ang edisyon, mga tuntunin at pahintulot.')}</p>
    <label class="book-filter">{tr('Choose a grade', 'Pumili ng baitang')}
      <select value={grade} onChange={e => setGrade(Number(e.currentTarget.value))}>
        {Array.from({length: 13}, (_, n) => <option value={n} key={n}>{label(n)}</option>)}
      </select>
    </label>
    <p role="status">{label(grade)} · {items.length} {tr('subject collections', 'koleksiyon ng aralin')}</p>
    {grade === 4 && <aside class="book-example">
      <strong>{tr('MangoMeow original · Science · 30 minutes in English', 'Orihinal ng MangoMeow · Agham · 30 minuto sa Ingles')}</strong>
      <h2 lang="en">Two lives, two cycles</h2>
      <p>{tr('Listen, read along and draw the life cycles of a butterfly and a frog.', 'Makinig, sumabay sa pagbasa at iguhit ang siklo ng buhay ng paruparo at palaka.')}</p>
      <Link class="btn" href="/read/life-cycles">{tr('Open the read-along', 'Buksan ang babasahin')}</Link>
    </aside>}
    <h2>{tr('Curriculum and weekly plans', 'Kurikulum at lingguhang plano')}</h2>
    <ul>
      <li><a href={portal + 'three-term-budget-of-work-bow/' + (grade ? 'grade-'+grade : 'kindergarten')}>{label(grade)} · {tr('Three-term budget of work', 'Plano para sa tatlong termino')}</a></li>
      {grade <= 10 && <li><a href={portal + 'others-learning-resources/matatag-curriculum-guide'}>{tr('MATATAG curriculum guides by subject', 'Mga gabay sa kurikulum ng MATATAG ayon sa asignatura')}</a></li>}
    </ul>
    <h2>{grade > 10 ? tr('Senior high core subjects', 'Mga pangunahing asignatura sa senior high') : tr('Learning materials and activity sheets', 'Mga kagamitan at gawaing pampagkatuto')}</h2>
    <ul>{items.map(({subject,url}) => <li key={url}><a lang="en" href={url}>{subject}</a></li>)}
      {grade >= 1 && grade <= 3 && <li><a href={portal+'ks-1-workbooks-and-lesson-guide'}>{tr('Key Stage 1 workbooks and lesson guides', 'Mga aklat-sanayan at gabay para sa Key Stage 1')}</a></li>}
    </ul>
    <h2>{tr('Textbooks and teacher manuals', 'Mga aklat at manwal ng guro')}</h2>
    <p>{tr('Some books require a DepEd account. Check the conditions for each title before printing, sharing or recording it.', 'Kailangan ng DepEd account para sa ilang aklat. Suriin ang mga tuntunin ng bawat aklat bago mag-print, magbahagi o magrekord.')}</p>
    <ul>
      <li><a href={portal+'deped-lms'}>{tr('DepEd electronic textbooks by region', 'Mga elektronikong aklat ng DepEd ayon sa rehiyon')}</a></li>
      <li><a href={lr}>DepEd Learning Resource Portal</a> · <a href={lr+'terms'}>{tr('Terms of use', 'Mga tuntunin sa paggamit')}</a></li>
      <li><a href={portal+'national-learning-camp-modules'}>{tr('National Learning Camp modules', 'Mga modyul ng National Learning Camp')}</a></li>
      <li><a href={portal+'blr-reading-treasury-gawad-teodora-alonso-storybooks'}>Gawad Teodora Alonso · {tr('Storybooks', 'Mga kuwentong pambata')}</a></li>
    </ul>
    {supplements[grade] && <>
      <h2>{tr('Supplementary reading', 'Karagdagang babasahin')}</h2>
      <p>{tr('These older PDF records may follow an earlier curriculum. Check the learning goal before assigning a unit.', 'Maaaring mula sa naunang kurikulum ang mga PDF na ito. Suriin ang layunin bago ipagamit ang isang yunit.')}</p>
      <ul>{supplements[grade].map(([title,ids]) => <li key={title}>{ids.length === 1 ? <a href={lr+'detail/'+ids[0]}>{title}</a>
        : <>{title}<ul>{ids.map((id,i) => <li key={id}><a href={lr+'detail/'+id} aria-label={title+' · '+tr('Unit ', 'Yunit ')+(i+1)}>{tr('Unit ', 'Yunit ')}{i+1}</a></li>)}</ul></>}</li>)}</ul>
    </>}
  </div></section>
}
