import { useCopy } from '../Language'
import { Icon } from '../Sketch'
import { apkPath, previewApkName } from './mango-links/download'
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
    <a class="btn" href={'/downloads/' + previewApkName} download aria-describedby="preview-apk">
      <Icon n="download"/>{tr('Download Android 1.12 preview', 'I-download ang Android 1.12 preview')}
    </a>
    <p id="preview-apk">{tr('Try offline Bisaya audio, including Grade 2 English and Filipino stories. Some clips are missing or may mispronounce words. Choose Bisaya + English under Lesson guide after saving the grade. Translations are still under review. This preview updates your installed app.', 'Subukan ang mga kuwento sa English at Filipino sa Baitang 2 na may offline na audio sa Bisaya. Pagkatapos i-save ang baitang, piliin ang Bisaya + English sa Gabay sa aralin. Sinusuri pa ang mga salin at pagbigkas. May mga kulang pang rekording. Papalitan ng preview ang naka-install na app.')}</p>
    <a class="btn" href={apkPath} download aria-describedby="games-apk">
      <Icon n="download"/>{tr('Download Android 1.8 APK', 'I-download ang Android 1.8 APK')}
    </a>
    <p id="games-apk">{tr('MangoMeow 1.8 · Android test app', 'MangoMeow 1.8 · Pansubok na app sa Android')}</p>
    <p>{tr('Choose a grade in Learn. Updates download only new or changed lessons and media. Mango Links is included. Download or update the other games in All games. Use the same sign-in card to sync lessons with the website.', 'Pumili ng baitang sa Mag-aral. Mga bago o binagong aralin, larawan at audio lang ang ida-download sa pag-update. Kasama na ang Mango Links. I-download o i-update ang iba sa Lahat ng laro. Gamitin ang parehong kard para i-sync ang mga aralin sa website.')}</p>
  </div>
}
