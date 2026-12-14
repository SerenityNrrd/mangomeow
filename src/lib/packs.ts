// Weekly lesson packs: download a week of lessons on Wi-Fi, then learn with no mobile data.
// The pack's lesson content is kept in localStorage (small JSON, read instantly);
// its media and the app itself are kept in Cache Storage, which the service worker serves offline.
import { SKILLS, skillById, type Stage } from './skills'
import { getMastery, sync } from './store'
import { PASS } from './mastery'

export interface PackInfo { id: string; title: string; grade: string; week: number; skills: string[]; url: string; bytes: number; assets: string[] }
export interface Pack { id: string; title: string; week: number; skills: string[]; lessons: Record<string, any>; assets: string[] }
interface Saved { pack: Pack; savedAt: number; bytes: number }

export const PACK_CACHE = 'mangomeow-packs'
export const WEEK_MS = 7 * 24 * 3600 * 1000

const readSaved = (): Record<string, Saved> => { try { return JSON.parse(localStorage.getItem('mm.packs') || '{}') } catch { return {} } }
const writeSaved = (v: Record<string, Saved>) => { try { localStorage.setItem('mm.packs', JSON.stringify(v)) } catch { /* full */ } }

export const savedPacks = readSaved
export const isSaved = (id: string) => !!readSaved()[id]

/** Lesson content for a skill, from a saved pack. */
export function lessonContent(skillId: string): any | null {
  const packId = SKILLS.find(s => s.id === skillId)?.pack
  return packId ? readSaved()[packId]?.pack.lessons[skillId] ?? null : null
}

/** The pack list is cached so the week card still shows offline. */
export async function listPacks(): Promise<PackInfo[]> {
  try {
    const res = await fetch('/api/packs')
    if (!res.ok) throw new Error()
    const { packs } = await res.json()
    try { localStorage.setItem('mm.packlist', JSON.stringify(packs)) } catch { /* ignore */ }
    return packs
  } catch {
    try { return JSON.parse(localStorage.getItem('mm.packlist') || '[]') } catch { return [] }
  }
}

/**
 * The packs for the child's level: this week's (the first week with a skill not yet passed) and next week's,
 * so they don't run out. A week can have more than one pack (math, reading).
 */
export function weekPacks(all: PackInfo[], stage: Stage): PackInfo[] {
  const mine = all.filter(p => p.skills.some(id => skillById(id)?.stage === stage))
  if (!mine.length) return []
  const m = getMastery()
  const weeks = [...new Set(mine.map(p => p.week))].sort((a, b) => a - b)
  const open = weeks.find(w => mine.some(p => p.week === w && p.skills.some(s => (m[s] ?? 0) < PASS)))
  const at = open === undefined ? weeks.length - 1 : weeks.indexOf(open)
  const pick = weeks.slice(at, at + 2)
  return mine.filter(p => pick.includes(p.week))
}

/** 'wifi' | 'cellular' | 'unknown'. Only some phones (Chrome on Android) report this. */
export function connectionType(): 'wifi' | 'cellular' | 'unknown' {
  const c = (navigator as any).connection
  if (!c?.type) return 'unknown'
  return c.type === 'wifi' || c.type === 'ethernet' ? 'wifi' : c.type === 'cellular' ? 'cellular' : 'unknown'
}

/** Downloads packs, keeps the app itself for offline use, and sends queued answers in the same trip. */
export async function downloadPacks(packs: PackInfo[], onProgress: (done: number, total: number) => void): Promise<void> {
  const total = packs.reduce((n, p) => n + p.bytes, 0)
  let done = 0
  const saved = readSaved()
  const cache = 'caches' in self ? await caches.open(PACK_CACHE) : null
  for (const info of packs) {
    const res = await fetch(info.url, { cache: 'no-cache' })
    if (!res.ok) throw new Error(`Could not download ${info.title}`)
    const text = await res.text()
    done += text.length; onProgress(done, total)
    for (const url of info.assets) {
      const r = await fetch(url)
      if (!r.ok) throw new Error(`Could not download ${url}`)
      const blob = await r.blob()
      await cache?.put(url, new Response(blob, { headers: r.headers }))
      done += blob.size; onProgress(done, total)
    }
    saved[info.id] = { pack: JSON.parse(text), savedAt: Date.now(), bytes: info.bytes }
  }
  writeSaved(saved)
  // Ask the browser not to clear our storage when the phone runs low on space.
  try { await navigator.storage?.persist?.() } catch { /* not supported */ }
  // Make sure the app itself is stored too (the service worker does the work).
  try { navigator.serviceWorker?.controller?.postMessage('cache-shell') } catch { /* no service worker */ }
  await sync()
}

export function removePack(id: string) {
  const saved = readSaved(); delete saved[id]; writeSaved(saved)
}

export const daysAgo = (t: number) => Math.floor((Date.now() - t) / (24 * 3600 * 1000))

/** Lesson content for a unit: from a saved pack, or fetched straight from the pack file (teachers may not have it saved). */
export async function unitContent(skillId: string): Promise<any> {
  const saved = lessonContent(skillId)
  if (saved) return saved
  const packId = skillById(skillId)?.pack
  const info = (await listPacks()).find(p => p.id === packId)
  if (!info) throw new Error('no pack')
  const res = await fetch(info.url)
  if (!res.ok) throw new Error('no pack')
  return (await res.json()).lessons[skillId]
}
