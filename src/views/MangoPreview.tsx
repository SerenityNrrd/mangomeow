import { Link } from '../app'
import { useCopy } from '../Language'
import { Icon } from '../Sketch'
import { MangoLesson } from '../lessons/early/read/mango/MangoLesson'

export function MangoPreview() {
  const { lang, tr } = useCopy()
  return (
    <section class="page-row m-preview">
      <div class="lesson-head">
        <Link href="/grades?grade=k"><Icon n="back"/>{tr('Kindergarten', 'Kinder')}</Link>
        <Link href={'/try?unit=' + tr('k-sounds1', 'k-titik1')}>{tr('Letter sounds', 'Tunog ng mga titik')}<Icon n="next"/></Link>
      </div>
      <h1 class="visually-hidden">{tr('Letter stories with Shady and Mango', 'Mga kuwento nina Shady at Mango')}</h1>
      <MangoLesson lang={lang} initial={new URLSearchParams(location.search).get('letter') ?? 'M'}/>
    </section>
  )
}
