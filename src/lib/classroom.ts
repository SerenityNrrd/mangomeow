import { Capacitor, registerPlugin } from '@capacitor/core'
import type { Pack } from './packs'

export const classroom = import.meta.env.MODE === 'classroom'
export const android = classroom && Capacitor.getPlatform() === 'android'
export interface Result { value: string; ssid?: string; password?: string }
const native = registerPlugin<{run(input: {action: string; arg: string}): Promise<Result>}>('Classroom')
export function transfer(action: string, arg = '') {
  if (!classroom) throw Error('Open the MangoMeow classroom app.')
  return native.run({ action, arg })
}

// Keep only the lesson text/index in memory. Neither blobs nor a year
// of lesson JSON belong in the WebView's small localStorage quota.
export let installed: Record<string, Pack> = {}
export let catalogError = ''
export async function loadLessons() {
  try {
    const data: Pack[] = JSON.parse((await transfer('lessons')).value)
    installed = Object.fromEntries(data.map(p => [p.id, p]))
    catalogError = ''
  } catch {
    catalogError = 'Could not open the verified lesson library. Restart or update MangoMeow.'
    throw Error(catalogError)
  }
}

// A small bounded cache allows recently heard clips to replay synchronously.
const recent = new Map<string, string>()
export async function localMedia(path: string) {
  const cached = recent.get(path)
  if (cached) return cached
  const { value } = await transfer('media', path)
  const mime = path.endsWith('.mp3') ? 'audio/mpeg' : 'image/svg+xml'
  const url = 'data:' + mime + ';base64,' + value
  if (value.length < 160_000) {
    if (recent.size >= 48) recent.delete(recent.keys().next().value!)
    recent.set(path, url)
  }
  return url
}
