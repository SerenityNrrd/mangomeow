import { Link } from '../app'
import { useCopy } from '../Language'
import { Icon } from '../Sketch'
import { MangoLesson } from '../lessons/early/read/mango/MangoLesson'
import type { Story } from '../lib/mango'
import { storyLink } from '../lib/share'
import { syncHead } from '../pageHead'

// The letter picker changes the current lesson in place. Keep its link shareable
// without adding a browser history entry or restarting the player on every pick.
function shareStory({ letter, lang }: Story) {
  const path = storyLink(letter, lang)
  if (location.pathname + location.search !== path) {
    history.replaceState(history.state, '', path + location.hash)
    syncHead(document.title, lang)
  }
}

export function MangoPreview() {
  const { lang, tr } = useCopy()
  return (
    <section class="page-row m-preview">
      <div class="lesson-head">
        <Link href="/grades?grade=k"><Icon n="back"/>{tr('Kindergarten', 'Kinder')}</Link>
        <Link href={'/try?unit=' + tr('k-sounds1', 'k-titik1')}>{tr('Letter sounds', 'Tunog ng mga titik')}<Icon n="next"/></Link>
      </div>
      <h1 class="visually-hidden">{tr('Letter stories with Shady and Mango', 'Mga kuwento nina Shady at Mango')}</h1>
      <MangoLesson onStory={shareStory} lang={lang} initial={new URLSearchParams(location.search).get('letter') ?? 'M'}/>
    </section>
  )
}
