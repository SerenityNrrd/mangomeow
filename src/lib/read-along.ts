export interface Chapter {
  start: number // Seconds in the full recording
  title: string
  paragraphs: { text: string; ms: number[] }[]
  speechEnd: number // Milliseconds from chapter start, before quiet work time
  task?: string
  quiz?: { prompt: string; choices: string[]; answer: number; why: string }
}

export function indexReading(chapters: Chapter[]) {
  const sentences: number[] = []
  const words: { at: number; sentence: number }[] = []
  const text = chapters.map(ch => ch.paragraphs.map(({text, ms}) => {
    const tokens = text.split(/\s+/)
    return tokens.map((word, i) => {
      const at = ch.start * 1000 + ms[i]
      // A., B. and C. label the choices. Read each one together with its answer.
      if (!i || (/[.!?]$/.test(tokens[i - 1]) && !/^[A-C]\.$/.test(tokens[i - 1]))) sentences.push(at)
      const sentence = sentences.length - 1
      const index = words.push({ at, sentence }) - 1
      return { word, index, sentence }
    })
  }))
  return { text, words, sentences }
}

// Seeking and changing playback speed use the same media clock as ordinary playback.
export function wordAt(words: { at: number }[], time: number) {
  let lo = 0, hi = words.length
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if (words[mid].at <= time) lo = mid + 1
    else hi = mid
  }
  return lo - 1
}
