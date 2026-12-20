import type { Packet } from './month-packet.js'
import { preparedYear as edition } from './prepared-year.js'
import type { Stage } from './skills.js'
import type { Lang } from './voice.js'

// Fixed public asset names only. No learner, class or planner data goes in the link.
export function readyDownload(scope: Stage | 'all-grades') {
  const name = scope.replace(/^g/, 'grade-')
  const file = `MangoMeow-${name}-${edition.first}-to-${edition.last}-en-A4.zip`
  return {
    href: `https://github.com/SerenityNrrd/mangomeow/releases/download/${edition.tag}/${file}`,
    bytes: edition.sizes[scope],
  }
}

// A course starts on Monday, even if the planner selected another day that week.
export function matchesEdition(packet: Packet, months: number, lang: Lang) {
  const start = Date.parse(edition.start + 'T00:00:00Z') / 86400000
  const mondayWeek = (day: number) => Math.floor((day + 3) / 7)
  return packet.month === edition.first && months === 12 && lang === 'en' &&
    packet.size === 'A4' && !packet.extra && !packet.weekends &&
    mondayWeek(packet.start) === mondayWeek(start)
}
