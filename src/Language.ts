import { createContext } from 'preact'
import { useContext } from 'preact/hooks'
import type { Lang } from './lib/voice'

export const Language = createContext<Lang>('en')

/** The landing pages and sample activities are bilingual. Full lessons keep their teaching language. */
export function useCopy() {
  const lang = useContext(Language)
  const tr = <T,>(en: T, fil: T): T => lang === 'fil' ? fil : en
  return { lang, tr }
}
