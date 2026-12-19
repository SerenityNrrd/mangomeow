import { filMessage } from './lib/messages'
import { filGrade } from './lib/skill-copy'
import { stageOf, type Stage } from './lib/skills'
import { createContext } from 'preact'
import { useContext } from 'preact/hooks'
import type { Lang } from './lib/voice'

export const Language = createContext<Lang>('en')

/** The landing pages and sample activities are bilingual. Full lessons keep their teaching language. */
export function useCopy() {
  const lang = useContext(Language)
  const tr = <T,>(en: T, fil: T): T => lang === 'fil' ? fil : en
  const gradeName = (stage: Stage) => tr(stageOf(stage).title, filGrade(stage))
  const message = (text: string) => tr(text, filMessage(text))
  return { lang, tr, gradeName, message }
}
