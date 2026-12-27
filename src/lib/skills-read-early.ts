// Early reading skills in English and Filipino: Pre-K1, Pre-K2 and Kindergarten. Data only (the server reads it too).
// Follows the phonics ladder in docs/CURRICULUM.md: naming and listening at 3, sound play (step 1) at 4,
// first letters and blending (steps 2 to 3) at 5. Order inside a level and subject is the suggested order.
import type { Skill } from './skills.js'

export const EARLY_READ: Skill[] = [
  // Pre-K1 (age 3): hear a word, tap its picture.
  { id: 'pk1-hayop', stage: 'prek1', subject: 'fil', title: 'Mga hayop', sub: 'Animals: hear the name, tap the picture', lesson: 'er-picture', pack: 'prek1-read-week1' },
  { id: 'pk1-pamilya', stage: 'prek1', subject: 'fil', title: 'Pamilya at katawan', sub: 'Family and body: nanay, lola, mata, kamay', lesson: 'er-picture', pack: 'prek1-read-week2' },
  { id: 'pk1-animals', stage: 'prek1', subject: 'read', title: 'Animal names', sub: 'Hear the name, tap the picture', lesson: 'er-picture', pack: 'prek1-read-week1' },
  { id: 'pk1-home', stage: 'prek1', subject: 'read', title: 'Food and things at home', sub: 'Mango, egg, cup, bed and more', lesson: 'er-picture', pack: 'prek1-read-week2' },
  // Pre-K2 (age 4): phonics step 1, sound play, into the first letters.
  { id: 'pk2-pantig', stage: 'prek2', subject: 'fil', title: 'Palakpak sa pantig', sub: 'Clap the syllables: a·so, ka·la·baw', lesson: 'er-clap', pack: 'prek2-read-week1' },
  { id: 'pk2-first-sound', stage: 'prek2', subject: 'read', title: 'First sounds', sub: 'Which picture starts with /m/?', lesson: 'er-first-sound', pack: 'prek2-read-week1' },
  { id: 'pk2-rhyme', stage: 'prek2', subject: 'read', title: 'Rhyming words', sub: 'Cat and hat, moon and spoon', lesson: 'er-rhyme', pack: 'prek2-read-week2' },
  { id: 'pk2-letters', stage: 'prek2', subject: 'read', title: 'Letter names', sub: '10 letters: a b c d i m n p s t', lesson: 'er-letter-name', pack: 'prek2-read-week2' },
  // Kindergarten (age 5): phonics steps 2 to 3, letter sounds, blending, Filipino syllables.
  { id: 'k-titik1', stage: 'k', subject: 'fil', title: 'Mga titik: m s a i o e u b', sub: 'Hear the sound, tap the letter', lesson: 'er-letter-sound', pack: 'k-read-week1' },
  { id: 'k-pantig1', stage: 'k', subject: 'fil', title: 'Pantig: ma me mi mo mu', sub: 'Syllables with m, s and b', lesson: 'listen', pack: 'k-read-week2' },
  { id: 'k-salita1', stage: 'k', subject: 'fil', title: 'Salitang may dalawang pantig', sub: 'Read 20 words: aso, mesa, baso', lesson: 'listen', pack: 'k-read-week3' },
  { id: 'k-sounds1', stage: 'k', subject: 'read', title: 'Letter sounds: s a t p i n m d', sub: 'Hear the sound, tap the letter', lesson: 'er-letter-sound', pack: 'k-read-week1' },
  { id: 'k-cvc1', stage: 'k', subject: 'read', title: 'Blend 3 sounds: sat, pin, map', sub: 'Read 20 CVC words', lesson: 'phonics', pack: 'k-read-week2' },
  // Writing letters: trace with a finger on writing lines, capital and small (src/lessons/Trace.tsx).
  { id: 'pk2-write-abc', stage: 'prek2', subject: 'read', title: 'Writing letters', sub: 'Trace a b c d i m n p s t, big and small', lesson: 'trace', pack: 'prek2-read-week2' },
  { id: 'k-sulat', stage: 'k', subject: 'fil', title: 'Pagsulat ng titik', sub: 'Bakasin ang abakada, pati ng at ñ', lesson: 'trace', pack: 'k-read-week2' },
  { id: 'k-write-abc', stage: 'k', subject: 'read', title: 'Writing a to z', sub: 'Trace every letter, capital and small', lesson: 'trace', pack: 'k-read-week3' },
]
