import { Capacitor, registerPlugin } from '@capacitor/core'
import { activateGrade, type DownloadedUnit } from './grade-lessons'
import type { Stage } from './skills'
import type { Pack } from './packs'

// Both Android apps teach from locally installed packs. Only the classroom
// build uses the Capacitor transfer plugin.
export const family = import.meta.env.MODE === 'family'
export const classroom = import.meta.env.MODE === 'classroom' || family
export const android = !family && classroom && Capacitor.getPlatform() === 'android'
export interface Result { value: string; ssid?: string; password?: string }
const native = registerPlugin<{run(input: {action: string; arg: string}): Promise<Result>}>('Classroom')
export function transfer(action: string, arg = '') {
  if (family || !classroom) throw Error('Open the MangoMeow classroom app.')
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

let activeGrade = ''
export async function openGrade(id: Stage, signal: AbortSignal) {
  const result = await fetch('/school/' + id + '/lessons', { signal, cache: 'no-store' })
  if (!result.ok) throw Error('Grade unavailable')
  const { packs, skills }: { packs: Pack[]; skills?: DownloadedUnit[] } = await result.json()
  if (signal.aborted || !packs.length) throw Error('No lessons')
  activateGrade(id, packs, skills)
  installed = Object.fromEntries(packs.map(p => [p.id, p]))
  activeGrade = id
  recent.clear()
}

async function gradeMedia(path: string): Promise<Result> {
  const result = await fetch('/school/' + activeGrade + path, { cache: 'no-store' })
  if (!result.ok) throw Error('Media unavailable')
  return result.json()
}

// A small bounded cache allows recently heard clips to replay synchronously.
const recent = new Map<string, string>()
export async function localMedia(path: string) {
  const cached = recent.get(path)
  if (cached) return cached
  const grade = activeGrade
  const { value } = family ? await gradeMedia(path) : await transfer('media', path)
  const mime = path.endsWith('.mp3') ? 'audio/mpeg' : 'image/svg+xml'
  const url = 'data:' + mime + ';base64,' + value
  if (grade === activeGrade && value.length < 160_000) {
    if (recent.size >= 48) recent.delete(recent.keys().next().value!)
    recent.set(path, url)
  }
  return url
}
