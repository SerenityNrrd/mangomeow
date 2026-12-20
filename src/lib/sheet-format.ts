// Paper response formats. The question, answer sheet and key must agree even when the
// lesson translates choices, draws them as pictures or has numeric distractors.
interface PaperItem {
  answer: string | number
  options: (string | number)[]
  data: { kind?: string; typed?: boolean; lines?: unknown }
}

export function paperChoices(lesson: string, it: PaperItem) {
  const { kind, typed, lines } = it.data
  const count = it.options.length
  const none = { letters: '', append: false }
  if (count < 2) return none
  const lower = 'abcdefgh'.slice(0, count)
  const upper = lower.toUpperCase()

  // These render the choices themselves, in the same order as the engine.
  if (lesson === 'shs-abstract' || (kind === 'pick' && ['m23-clock', 'm23-frac1'].includes(lesson))) {
    return { letters: upper, append: false }
  }
  if (lesson.startsWith('m710-')) return typed ? none : { letters: lines ? upper : lower, append: false }
  if (lesson.includes('-passage') || lesson.startsWith('r46-') || lesson.startsWith('r710-') ||
      lesson.startsWith('s36-') || ['s710-sci', 'shs-logic', 'shs-bank'].includes(lesson)) {
    return { letters: lower, append: false }
  }

  // A typed calculation can stand alone. A selection like "Which number is prime?"
  // cannot, even when every option is a number.
  const needsChoices =
    (lesson === 'm46-factors' && ['factor', 'notfactor', 'multiple', 'prime', 'composite'].includes(kind ?? '')) ||
    (lesson === 'shs-func' && kind === 'domain') ||
    (lesson === 'm23-frac2' && kind !== 'missing') ||
    (lesson === 'm23-groups' && kind === 'sentence') ||
    (typeof it.answer === 'string' && (
      (lesson.startsWith('m46-') && !['m46-muldiv', 'm46-fracadd', 'm46-fracmul'].includes(lesson)) ||
      lesson.startsWith('shs-')
    ))
  return needsChoices ? { letters: lower, append: true } : none
}

/** A page holds up to six full-size handwriting rows. Keep case pairs together. */
export function tracingPages(forms: string[]): string[][] {
  const paired = forms.some(g => g.toUpperCase() !== g.toLowerCase())
  const pages = Math.ceil(forms.length / 6)
  const result: string[][] = []
  let from = 0
  for (let left = pages; left > 0; left--) {
    const unit = paired ? 2 : 1
    const size = Math.ceil((forms.length - from) / left / unit) * unit
    result.push(forms.slice(from, from + size))
    from += size
  }
  return result
}
