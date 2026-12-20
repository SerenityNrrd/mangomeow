// These keys are the only drawings that can be a child's lesson helper.
// The site mascot and lesson illustrations stay outside the picker.
export const helpers = [
  { id: 'round', name: 'Haley', en: 'Bug lover', fil: 'Mahilig sa insekto' },
  { id: 'playful', name: 'Z', en: 'Food lover', fil: 'Mahilig sa pagkain' },
  { id: 'typing', name: 'Zora', en: 'Gamer', fil: 'Gamer' },
  { id: 'badminton', name: 'Teo', en: 'Athlete', fil: 'Atleta' },
  { id: 'tiny', name: 'Pip', en: 'Actor', fil: 'Aktor' },
  { id: 'lab', name: 'Myles', en: 'Science lover', fil: 'Mahilig sa agham' },
  { id: 'guide', name: 'Yen', en: 'Tour guide', fil: 'Gabay sa biyahe' },
] as const

export type HelperId = typeof helpers[number]['id']
export const helperFor = (value: unknown) => helpers.find(cat => cat.id === value) ?? helpers[0]

// Like a level choice, this belongs to one learner on this device, not their answer history.
const key = (learnerId?: string) => 'mm.helper.' + (learnerId ?? 'guest')

export function readHelper(learnerId?: string): HelperId | null {
  try {
    const id = localStorage.getItem(key(learnerId))
    return helpers.find(cat => cat.id === id)?.id ?? null
  } catch { return null }
}

export function saveHelper(id: HelperId | null, learnerId?: string) {
  try {
    if (id === null) localStorage.removeItem(key(learnerId))
    else localStorage.setItem(key(learnerId), helperFor(id).id)
  } catch { /* The current lesson can still use the in-memory choice. */ }
}
