// Weekly lesson packs: download a week of lessons on Wi-Fi, then learn with no mobile data.
// The pack's lesson content is kept in localStorage (small JSON, read instantly);
// its media and the app itself are kept in Cache Storage, which the service worker serves offline.
// A week comes in two parts: the lessons (text and pictures, always) and the voices (recorded clips, optional).
// Whole voice packs come with the lessons on Wi-Fi by default. Individual prompts play on demand (speak.ts).
import { classroom, installed } from './classroom'
import { SKILLS, skillById, type Stage } from './skills'
import { getTests, sync } from './store'
import { complete } from './progression'
import { demoClips } from './demo'
import type { HelperId } from './helpers'
import { helperClip, helperLines } from './helperVoice'
import { recordingUrl, voiceRevision, type Lang } from './voice'

export interface PackInfo { id: string; title: string; grade: string; week: number; skills: string[]; url: string; bytes: number; voiceBytes?: number; assets: string[] }
export interface Pack { id: string; title: string; grade?: string | number; quarter?: number; week: number; skills: string[]; lessons: Record<string, any>; assets: string[] }
/** clips: the voice clips saved for this pack. Packs saved before voices were optional have none listed: all of theirs were saved. */
interface Saved { pack: Pack; savedAt: number; bytes: number; clips?: string[]; voiceRevision?: string }

export const PACK_CACHE = 'mangomeow-packs'
export const WEEK_MS = 7 * 24 * 3600 * 1000

const readSaved = (): Record<string, Saved> => { try { return JSON.parse(localStorage.getItem('mm.packs') || '{}') } catch { return {} } }
const writeSaved = (v: Record<string, Saved>) => { clipSet = null; try { localStorage.setItem('mm.packs', JSON.stringify(v)) } catch { /* full */ } }

export const isClip = (url: string) => url.endsWith('.mp3')
function clipsOf(s: Saved) {
  const clips = s.clips ?? s.pack.assets.filter(isClip)
  return s.voiceRevision === voiceRevision ? clips : clips.filter(url => recordingUrl(url) === url)
}
let clipSet: Set<string> | null = null
/** Every voice clip saved on this phone (read once, then kept until packs change). */
export function savedClips(): Set<string> {
  if (classroom) return new Set(Object.values(installed).flatMap(p => p.assets.filter(isClip)))
  if (!clipSet) clipSet = new Set(Object.values(readSaved()).flatMap(clipsOf))
  return clipSet
}
if (typeof window !== 'undefined') window.addEventListener('storage', e => { if (e.key === 'mm.packs') clipSet = null })

// Demos can be cached outside the weekly index. Keep previous downloads
// available offline until a family chooses to refresh the pack.
export async function offlineRecording(url: string) {
  if (!navigator.serviceWorker?.controller || !('caches' in window)) return
  const current = recordingUrl(url)
  if (await caches.match(current).catch(() => undefined)) return current
  if (current !== url) {
    // Older vocabulary downloads may use a previous revision. Stories use
    // distinct filenames, so their captions can never pick up an older track.
    const previous = await caches.open(PACK_CACHE).then(cache => cache.keys(url, { ignoreSearch: true })).catch(() => [])
    return previous[previous.length - 1]?.url
  }
}

/** When voice clips may download: ask first when not on Wi-Fi (the default), always, or never. */
export type VoiceDownloads = 'ask' | 'always' | 'never'
export function voiceDownloads(): VoiceDownloads {
  try {
    const v = localStorage.getItem('mm.voicedl')
    return v === 'always' || v === 'never' ? v : 'ask'
  } catch { return 'ask' }
}
export const setVoiceDownloads = (v: VoiceDownloads) => { try { localStorage.setItem('mm.voicedl', v) } catch { /* ignore */ } }
/** Whether the entire week's recordings may download now without asking. */
export const voicesWithoutAsking = () => voiceDownloads() === 'always' || (voiceDownloads() === 'ask' && connectionType() === 'wifi')

/** Size of a pack without its voices. */
export const lessonBytes = (p: PackInfo) => p.bytes - (p.voiceBytes ?? 0)
/** Voice clips of these packs not yet on the phone, and roughly how big they are. */
export function missingVoices(packs: PackInfo[]): { urls: string[]; bytes: number } {
  const have = savedClips(); const urls: string[] = []; let bytes = 0
  for (const p of packs) {
    const clips = p.assets.filter(isClip), miss = clips.filter(u => !have.has(u))
    urls.push(...miss)
    if (clips.length) bytes += (p.voiceBytes ?? 0) * (miss.length / clips.length)
  }
  return { urls, bytes: Math.round(bytes) }
}

export const savedPacks = readSaved
export const isSaved = (id: string) => classroom ? !!installed[id] : !!readSaved()[id]

/** Lesson content for a skill, from a saved pack. */
export function lessonContent(skillId: string): any | null {
  const packId = SKILLS.find(s => s.id === skillId)?.pack
  if (classroom) return packId ? installed[packId]?.lessons[skillId] ?? null : null
  return packId ? readSaved()[packId]?.pack.lessons[skillId] ?? null : null
}

/** The pack list is cached so the week card still shows offline. */
export async function listPacks(): Promise<PackInfo[]> {
  if (classroom) return []
  const cached = (): PackInfo[] => {
    try { return JSON.parse(localStorage.getItem('mm.packlist') || '[]') } catch { return [] }
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return cached()
  try {
    const res = await fetch('/api/packs')
    if (!res.ok) throw new Error()
    const { packs } = await res.json()
    try { localStorage.setItem('mm.packlist', JSON.stringify(packs)) } catch { /* ignore */ }
    return packs
  } catch { return cached() }
}

/**
 * The packs for the child's level: this week's (the first week with a skill not yet passed) and next week's,
 * so they don't run out. A week can have more than one pack (math, reading).
 */
export function weekPacks(all: PackInfo[], stage: Stage): PackInfo[] {
  const mine = all.filter(p => p.skills.some(id => skillById(id)?.stage === stage))
  if (!mine.length) return []
  const tests = getTests()
  const weeks = [...new Set(mine.map(p => p.week))].sort((a, b) => a - b)
  const open = weeks.find(w => mine.some(p => p.week === w && p.skills.some(s => !complete(tests, s))))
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

/** Saves one file in the pack cache, skipping it if it is already there. Returns the bytes fetched. */
async function save(cache: Cache | null, url: string): Promise<number> {
  const key = recordingUrl(url)
  if (await cache?.match(key)) return 0
  const r = await fetch(key)
  if (!r.ok) throw new Error(`Could not download ${url}`)
  const blob = await r.blob()
  await cache?.put(key, new Response(blob, { headers: r.headers }))
  if (key !== url) await cache?.delete(url)
  return blob.size
}

/** Save the short demo recordings after the app is ready, independently of weekly packs. */
export async function saveDemoVoices() {
  if (!navigator.onLine || voiceDownloads() === 'never' || !('caches' in window)) return
  const cache = await caches.open(PACK_CACHE)
  await Promise.allSettled(demoClips().map(url => save(cache, url)))
}

/** Keep just the chosen cat's three lines in the current language for offline lessons.
 * Classroom builds already include these files with the app. */
export async function saveHelperVoices(id: HelperId, lang: Lang) {
  if (classroom || !navigator.onLine || voiceDownloads() === 'never' || !('caches' in window)) return
  const cache = await caches.open(PACK_CACHE)
  await Promise.allSettled(helperLines.map(line => save(cache, helperClip(id, lang, line).url)))
}

/**
 * Downloads packs: lessons and pictures always, voice clips only with `voices`.
 * Keeps the app itself for offline use, and sends queued answers in the same trip.
 */
export async function downloadPacks(packs: PackInfo[], onProgress: (done: number, total: number) => void, voices = false): Promise<void> {
  const total = packs.reduce((n, p) => n + (voices ? p.bytes : lessonBytes(p)), 0)
  let done = 0
  const saved = readSaved()
  const cache = 'caches' in self ? await caches.open(PACK_CACHE) : null
  for (const info of packs) {
    const res = await fetch(info.url, { cache: 'no-cache' })
    if (!res.ok) throw new Error(`Could not download ${info.title}`)
    const text = await res.text()
    done += text.length; onProgress(done, total)
    const pack: Pack = JSON.parse(text)
    for (const url of pack.assets.filter(u => !isClip(u))) { done += await save(cache, url); onProgress(done, total) }
    // Clips saved before stay saved (they are still in the cache); new ones come only with `voices`.
    const before = new Set(saved[info.id] ? clipsOf(saved[info.id]) : [])
    const clips: string[] = []
    for (const url of pack.assets.filter(isClip)) {
      if (voices) { done += await save(cache, url); onProgress(done, total); clips.push(url) }
      else if (before.has(url)) clips.push(url)
    }
    saved[info.id] = { pack, savedAt: Date.now(), bytes: info.bytes, clips, voiceRevision }
  }
  writeSaved(saved)
  // Ask the browser not to clear our storage when the phone runs low on space.
  try { await navigator.storage?.persist?.() } catch { /* not supported */ }
  // Make sure the app itself is stored too (the service worker does the work).
  try { navigator.serviceWorker?.controller?.postMessage('cache-shell') } catch { /* no service worker */ }
  await sync()
}

/** Adds the voices to packs already saved. */
export async function downloadVoices(packs: PackInfo[], onProgress: (done: number, total: number) => void): Promise<void> {
  const { bytes: total } = missingVoices(packs)
  let done = 0
  const saved = readSaved()
  const cache = 'caches' in self ? await caches.open(PACK_CACHE) : null
  for (const info of packs) {
    const s = saved[info.id]
    if (!s) continue
    const clips = info.assets.filter(isClip)
    for (const url of clips) { done += await save(cache, url); onProgress(Math.min(done, total), total || 1) }
    s.clips = clips
    s.voiceRevision = voiceRevision
    writeSaved(saved)
  }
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
