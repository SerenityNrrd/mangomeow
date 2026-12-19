import { createContext, type ComponentChildren } from 'preact'
import { useCallback, useContext, useLayoutEffect, useRef, useState } from 'preact/hooks'
import './helper-reactions.css'

type Reaction = { kind: 'cheer' | 'encourage'; id: number }
export const ReactionContext = createContext<Reaction | null>(null)
export const AnswerSignal = createContext<(right: boolean | null) => void>(() => {})

// Only drawings subscribe to the changing value. Questions, scores and audio
// never depend on the duration of an animation.
export function AnswerReactions({ children }: { children: ComponentChildren }) {
  const [reaction, setReaction] = useState<Reaction | null>(null)
  const timer = useRef<number>()
  const serial = useRef(0)
  const signal = useCallback((right: boolean | null) => {
    clearTimeout(timer.current)
    setReaction(right === null ? null : { kind: right ? 'cheer' : 'encourage', id: ++serial.current })
    if (right !== null) timer.current = window.setTimeout(() => setReaction(null), 1600)
  }, [])
  useLayoutEffect(() => () => clearTimeout(timer.current), [])
  return (
    <AnswerSignal.Provider value={signal}>
      <ReactionContext.Provider value={reaction}>{children}</ReactionContext.Provider>
    </AnswerSignal.Provider>
  )
}

export function useHelperAnswer(question?: number) {
  const signal = useContext(AnswerSignal)
  useLayoutEffect(() => () => signal(null), [question, signal])
  return signal
}

export function ReactionMarks({ kind }: Pick<Reaction, 'kind'>) {
  return (
    <g class="helper-marks" stroke="#302320" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round">
      {kind === 'cheer' ? <>
        <g class="helper-spark">
          <path fill="#ffd053" d="M4 4L6.5 9L12 10L8 14L9 20L4 17L-1 20L0 14L-4 10L1.5 9Z"/>
          <path stroke="#fff6c6" fill="none" d="M3 10L1 11"/>
        </g>
        <g class="helper-spark">
          <path fill="#ffbd38" d="M94 0Q96 6 101 7Q95 9 94 16Q92 9 87 8Q93 6 94 0Z"/>
          <path d="M99 2L101 0M88 2L86 0"/>
        </g>
      </> : <g class="helper-heart">
        <path fill="#ff927e" d="M93 17C88 13 80 10 82 4Q85 -1 91 4C96 -3 103 1 101 7Q99 13 93 17Z"/>
        <path fill="none" stroke="#fff7dc" stroke-width="1.8" d="M95 5Q96 3 97 4"/>
      </g>}
    </g>
  )
}
