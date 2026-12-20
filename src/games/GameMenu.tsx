import { useCopy } from '../Language'
import { Icon } from '../Sketch'
import { apkPath } from './mango-links/download'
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
  return <div class="game-download noprint">
    <a class="btn" href={apkPath} download aria-describedby="games-apk">
      <Icon n="download"/>{tr('Download Android APK', 'I-download ang Android APK')}
    </a>
    <p id="games-apk">{tr('MangoMeow 1.3 · Android test app', 'MangoMeow 1.3 · Pansubok na app sa Android')}</p>
    <p>{tr('Choose a grade in Learn to save lessons offline. Mango Links is included. Pick more games in All games. Your progress stays in the app, separate from the website.', 'Sa Mag-aral, pumili ng baitang para ma-save ang mga aralin offline. Kasama na ang Mango Links. Pumili pa sa Lahat ng laro. Nasa app ang progreso mo, hiwalay sa website.')}</p>
  </div>
}
