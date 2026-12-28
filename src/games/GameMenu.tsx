import { useCopy } from '../Language'
import { Icon } from '../Sketch'
import { previewApkName } from './mango-links/download'
import './games.css'

const games = [
  ['/games/mango-links', 'Mango Links'],
  ['/games/word-trails', 'Word Trails'],
  ['/games/mango-pairs', 'Mango Pairs'],
  ['/games/mango-pop', 'Mango Pop'],
] as const

export function GameMenu({ current }: { current: string }) {
  const { tr } = useCopy()
  return <nav class="game-menu web-games noprint" aria-label={tr('Choose a game', 'Pumili ng laro')}>
    {games.map(([href, name]) =>
      <a key={href} href={href} aria-current={current === href ? 'page' : undefined}>{name}</a>
    )}
  </nav>
}

export function AndroidDownload() {
  const { tr } = useCopy()
  // Desktop-mode iPads report a Mac user agent but support multitouch.
  if (typeof navigator !== 'undefined' && (
    /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
  )) return null
  return <div class="game-download noprint">
    <a class="btn" href={'/downloads/' + previewApkName} download aria-describedby="preview-apk">
      <Icon n="download"/>{tr('Download Android 1.19 preview', 'I-download ang Android 1.19 preview')}
    </a>
    <p id="preview-apk">{tr('Save your grade, then choose Bisaya + English under Lesson guide. This preview includes offline Bisaya audio across all grades and updates your installed app. Translations and pronunciation are still under review.', 'I-save ang iyong baitang, saka piliin ang Bisaya + English sa Gabay sa aralin. May offline na audio sa Bisaya para sa lahat ng baitang ang preview na ito. Ia-update nito ang naka-install na app. Sinusuri pa ang mga salin at pagbigkas.')}</p>
    <p>{tr('Choose a grade in Learn. Updates download only new or changed lessons and media. Mango Links is included. Download or update the other games in All games. Use the same sign-in card to sync lessons with the website.', 'Pumili ng baitang sa Mag-aral. Mga bago o binagong aralin, larawan at audio lang ang ida-download sa pag-update. Kasama na ang Mango Links. I-download o i-update ang iba sa Lahat ng laro. Gamitin ang parehong kard para i-sync ang mga aralin sa website.')}</p>
  </div>
}
