// Deterministic level layouts let a child retry a challenge or reload offline.
export function levelRandom(seed: number) {
  return (n: number) => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return Math.floor(seed * n / 4294967296)
  }
}

export function shuffled(items: number[], roll: (n: number) => number) {
  const deck = items.slice()
  for (let i = deck.length - 1; i > 0; i--) {
    const j = roll(i + 1)
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}
