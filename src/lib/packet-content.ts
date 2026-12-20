import { savedPacks, type Pack } from './packs'
import type { Skill } from './skills'

// One fetch per pack, even if a unit appears on every day of several weeks.
// Prefer the current edition used by the PDF server. Saved packs work offline.
export async function loadMonth(papers: { unit: Skill }[]) {
  const ids = [...new Set(papers.map(p => p.unit.pack!))]
  const packs = await Promise.all(ids.map(async id => {
    try {
      const response = await fetch('/packs/' + id + '.json')
      if (!response.ok) throw Error()
      return await response.json() as Pack
    } catch {
      return savedPacks()[id]?.pack
    }
  }))
  const contents = Object.assign({}, ...packs.map(pack => pack?.lessons))
  if (papers.some(({ unit }) => !contents[unit.id])) throw Error('Incomplete month')
  return contents
}
