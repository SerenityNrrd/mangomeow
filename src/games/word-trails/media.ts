import { clipUrl, picUrl, recordingUrl, type Lang } from '../../lib/voice'

// On the website only request the current clue. The Android build embeds the
// same pictures and recordings in the optional Word Trails file for offline use.
export function picture(english: string) { return picUrl('read/' + english) }
export function recording(word: string, lang: Lang) { return recordingUrl(clipUrl(word, lang)) }
