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
    <p id="games-apk">{tr('MangoMeow Games · Android test app', 'MangoMeow Games · Pansubok na app sa Android')}</p>
    <p>{tr('Mango Links is included. Open All games to find new games and download the ones you want to play offline. App scores are separate from web scores.', 'Kasama na ang Mango Links. Buksan ang Lahat ng laro para makakita ng mga bagong laro at i-download ang gusto mong laruin offline. Hiwalay ang puntos sa app at sa website.')}</p>
  </div>
}
