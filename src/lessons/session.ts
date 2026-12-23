import { createContext } from 'preact'
import { useContext } from 'preact/hooks'

// Only the website course provides this context. The standalone activities,
// classroom and Android player keep their own controls.
export const LessonSession = createContext<{ focus: boolean; paused: boolean } | null>(null)
export const useLessonSession = () => useContext(LessonSession)
