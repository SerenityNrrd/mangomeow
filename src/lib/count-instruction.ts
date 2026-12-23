// Use the nouns already shipped with each question, including irregular
// plurals like "leaves" and "fish". Older offline packs have the same fields.
export function countInstruction(thing: { alt: string; many: string; ask: { fil: string } }, quantity: number, counted: number) {
  if (counted === quantity) return { en: 'All counted!', fil: 'Nabilang na lahat!' }
  const noun = quantity === 1 ? thing.alt : thing.many
  const fil = /^Ilan ang (.+)\?$/.exec(thing.ask.fil)?.[1] ?? 'larawan'
  return {
    en: `Touch or click the ${noun} to count with me.`,
    fil: `Pindutin o i-click ang bawat ${fil}. Sabay tayong magbilang!`,
  }
}
