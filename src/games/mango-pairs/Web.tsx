import { clipUrl, picUrl, recordingUrl } from '../../lib/voice'
import MangoPairs from './MangoPairs'

export default function Web() {
  return <MangoPairs picture={id => picUrl('read/' + id)} voice={(word, lang) => recordingUrl(clipUrl(word, lang))}/>
}
