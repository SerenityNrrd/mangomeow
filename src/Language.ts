import { filMessage } from './lib/messages'
import { createContext } from 'preact'
import { useContext } from 'preact/hooks'
import { filGrade, filSkills } from './lib/skill-copy'
import { stageOf, type Stage, type Skill } from './lib/skills'
import type { Lang } from './lib/voice'

export const Language = createContext<Lang>('en')

/** Translate display copy without changing stored IDs, answers or learner input. */
export function useCopy() {
  const lang = useContext(Language)
  const tr = <T,>(en: T, fil: T): T => lang === 'fil' ? fil : en
  // In Filipino mode use Filipino instructions even for English practice.
  // Word lists, speech keys and expected answers still use the lesson's language.
  const lessonLang = (teaching: Lang) => tr(teaching, 'fil')
  const skillTitle = (s: Skill) => tr(s.title, filSkills[s.id]?.[0] ?? s.title)
  const skillSub = (s: Skill) => tr(s.sub, filSkills[s.id]?.[1] ?? s.sub)
  const gradeName = (stage: Stage) => tr(stageOf(stage).title, filGrade(stage))
  const ages = (age: string) => tr(age, age.replace(/^Age /, 'Edad '))
  const message = (text: string) => tr(text, filMessage(text))
  return { lang, tr, lessonLang, message, skillTitle, skillSub, gradeName, ages }
}
