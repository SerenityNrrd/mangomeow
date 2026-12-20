import { Zip, ZipPassThrough } from 'fflate'
import { packetLabels, packetQuery, schoolMonths, type Packet, type PacketFile } from './month-packet.js'
import { filGrade } from './skill-copy.js'
import { stageOf } from './skills.js'
import type { Lang } from './voice.js'

const copies: PacketFile[] = ['plans', 'paper', 'key']

// The PDF queue may be busy. Respect its Retry-After delay, but let the
// teacher cancel the wait immediately, just like a request in flight.
function waitForRetry(signal: AbortSignal, seconds: number) {
  signal.throwIfAborted()
  return new Promise<void>((resolve, reject) => {
    const cancel = () => { clearTimeout(timer); reject(signal.reason) }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', cancel)
      resolve()
    }, seconds * 1000)
    signal.addEventListener('abort', cancel, { once: true })
  })
}

export function yearFiles(packet: Packet, length: number, lang: Lang) {
  const months = schoolMonths(packet.month)
  if (!Number.isInteger(length) || length < 1 || length > months.length) throw Error('Invalid school year')
  const grade = lang === 'fil' ? filGrade(packet.stage) : stageOf(packet.stage).title
  const format = new Intl.DateTimeFormat(lang === 'fil' ? 'fil-PH' : 'en-PH', { month: 'long', timeZone: 'UTC' })
  return months.slice(0, length).flatMap(month => {
    const folder = month + ' ' + format.format(new Date(month + '-01T00:00:00Z'))
    const query = packetQuery({ ...packet, month })
    return copies.map((view, index) => ({
      month, view,
      path: `${folder}/0${index + 1} ${packetLabels[view][lang]} - ${grade} - ${month}.pdf`,
      url: '/api/worksheets/month?' + query + '&lang=' + lang + '&view=' + view,
    }))
  })
}

/** Append a complete PDF at a time. No year-long HTTP request, nested ZIPs or
 * extra server-side storage. A failed fetch leaves the last good file intact. */
export class YearArchive {
  private readonly parts: Blob[] = []
  private readonly zip = new Zip((error, data) => {
    if (error) throw error
    this.parts.push(new Blob([new Uint8Array(data)]))
  })
  private readonly files: ReturnType<typeof yearFiles>
  private next = 0

  constructor(packet: Packet, length: number, lang: Lang) {
    this.files = yearFiles(packet, length, lang)
  }

  async build(signal: AbortSignal, progress: (done: number, month: string, view: PacketFile, retrying: boolean) => void, request = fetch) {
    for (; this.next < this.files.length; this.next++) {
      signal.throwIfAborted()
      const { month, view, path, url } = this.files[this.next]
      progress(this.next, month, view, false)
      let res = await request(url, { signal })
      if ([502, 503, 504].includes(res.status)) {
        const seconds = Number(res.headers.get('Retry-After') ?? 2)
        if (seconds >= 0 && seconds <= 30) {
          progress(this.next, month, view, true)
          await waitForRetry(signal, seconds)
          res = await request(url, { signal })
        }
      }
      if (!res.ok || !res.headers.get('content-type')?.startsWith('application/pdf')) throw Error('PDF unavailable')
      const data = new Uint8Array(await res.arrayBuffer())
      signal.throwIfAborted()
      const decoder = new TextDecoder()
      if (decoder.decode(data.subarray(0, 5)) !== '%PDF-' || !decoder.decode(data.subarray(-1024)).trimEnd().endsWith('%%EOF')) {
        throw Error('Incomplete PDF')
      }
      const entry = new ZipPassThrough(path)
      this.zip.add(entry)
      entry.push(data, true)
    }
    this.zip.end()
    return new Blob(this.parts, { type: 'application/zip' })
  }
}
