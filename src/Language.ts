import { filMessage } from './lib/messages'
import { createContext } from 'preact'
import { useContext } from 'preact/hooks'
import { filGrade, filSkills } from './lib/skill-copy'
import { stageOf, type Stage, type Skill } from './lib/skills'
import type { Lang } from './lib/voice'

import { cebSite } from './lib/ceb-site'
import titles from './lib/ceb-titles.json'

export type SiteLanguage = Lang | 'ceb'
export const Language = createContext<SiteLanguage>('en')

/** Translate display copy without changing stored IDs, answers or learner input. */
export function useCopy() {
  const siteLanguage = useContext(Language)
  // The lesson engine and its original voice tracks still use en/fil.
  const lang: Lang = siteLanguage === 'ceb' ? 'en' : siteLanguage
  const tr = <T,>(en: T, fil: T): T => lang === 'fil' ? fil : siteLanguage === 'ceb' && typeof en === 'string' ? cebSite(en) as T : en
  // In Filipino mode use Filipino instructions even for English practice.
  // Word lists, speech keys and expected answers still use the lesson's language.
  const lessonLang = (teaching: Lang) => tr(teaching, 'fil')
  const skillTitle = (s: Skill) => siteLanguage === 'ceb' ? (titles as Record<string,{ceb:string}>)[s.id]?.ceb ?? s.title : tr(s.title, filSkills[s.id]?.[0] ?? s.title)
  const skillSub = (s: Skill) => tr(s.sub, filSkills[s.id]?.[1] ?? s.sub)
  const gradeName = (stage: Stage) => tr(stageOf(stage).title, filGrade(stage))
  const ages = (age: string) => tr(age, age.replace(/^Age /, 'Edad '))
  const message = (text: string) => tr(text, filMessage(text))
  return { siteLanguage, lang, tr, lessonLang, message, skillTitle, skillSub, gradeName, ages }
}
