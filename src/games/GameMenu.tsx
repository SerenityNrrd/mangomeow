import { useCopy } from '../Language'
import { Icon } from '../Sketch'
import { apkPath } from './mango-links/download'
import './games.css'

export const gamePaths = { links: '/games/mango-links', trails: '/games/word-trails' }
export type Game = keyof typeof gamePaths

export function GameMenu({ current, select, download }: { current: Game; select?: (game: Game) => void; download?: boolean }) {
  const { tr } = useCopy()
  return <nav class="game-menu noprint" aria-label={tr('Choose a game', 'Pumili ng laro')}>
    {(['links','trails'] as const).map(id => {
      const label = <>{id === 'links' ? 'Mango Links' : 'Word Trails'}{download && id === 'trails' && <Icon n="download"/>}</>
      const active = current === id ? 'page' : undefined
      return select ? <button type="button" aria-current={active} onClick={() => select(id)}>{label}</button>
        : <a href={gamePaths[id]} aria-current={active}>{label}</a>
    })}
  </nav>
}

export function AndroidDownload() {
  const { tr } = useCopy()
  return <div class="game-download noprint">
    <a class="btn" href={apkPath} download aria-describedby="games-apk">
      <Icon n="download"/>{tr('Download Android APK', 'I-download ang Android APK')}
    </a>
    <p id="games-apk">{tr('MangoMeow Games · Android test app', 'MangoMeow Games · Pansubok na app sa Android')}</p>
    <p>{tr('Mango Links is included. Choose Word Trails in the app to download it for offline play. App scores are separate from web scores.', 'Kasama na ang Mango Links. Piliin ang Word Trails sa app para i-download at malaro kahit offline. Hiwalay ang puntos sa app at sa website.')}</p>
  </div>
}
