// Grades 7 to 10 (Junior High) English and Filipino. Data only (the server reads it too).
// Follows docs/CURRICULUM.md: English goes from Philippine literature in English and grammar review (Grade 7) to argument
// (Grade 8), reading critically and research (Grade 9), and long texts and the formal essay (Grade 10). Filipino reads the
// four traditional anchors (Ibong Adarna, Florante at Laura, Noli Me Tangere, El Filibusterismo) in our own summaries,
// with gramatika, panghihikayat and critical reading beside them. From Grade 9, timed passages and entrance-test style items.
// Order inside a level and subject is the suggested order.
import type { Skill } from './skills.js'

export const G710_READ: Skill[] = [
  // Grade 7
  { id: 'g7-eng-lit', stage: 'g7', subject: 'read', title: 'Philippine stories in English', sub: 'Stories, legends and a poem: main idea, inference, tone, character, theme', lesson: 'r710-passage', pack: 'grade7-read-week1' },
  { id: 'g7-eng-grammar', stage: 'g7', subject: 'read', title: 'Grammar review', sub: 'Active and passive voice, modifiers, parallelism, common errors', lesson: 'r710-choose', pack: 'grade7-read-week2' },
  { id: 'g7-fil-adarna', stage: 'g7', subject: 'fil', title: 'Ibong Adarna', sub: 'Mga tauhan, pangyayari at aral ng korido', lesson: 'r710-passage', pack: 'grade7-read-week1' },
  { id: 'g7-fil-gramatika', stage: 'g7', subject: 'fil', title: 'Pokus at aspekto ng pandiwa', sub: 'Perpektibo, imperpektibo, kontemplatibo; pokus sa tagaganap, layon at iba pa', lesson: 'r710-choose', pack: 'grade7-read-week2' },
  // Grade 8
  { id: 'g8-eng-argument', stage: 'g8', subject: 'read', title: 'Claim, evidence and reasoning', sub: 'Read arguments: the claim, the proof, the reasoning, the other side', lesson: 'r710-passage', pack: 'grade8-read-week1' },
  { id: 'g8-eng-fallacies', stage: 'g8', subject: 'read', title: 'Weak arguments and fallacies', sub: 'Ad hominem, hasty generalization, false choice, bandwagon and more', lesson: 'r710-choose', pack: 'grade8-read-week2' },
  { id: 'g8-fil-florante', stage: 'g8', subject: 'fil', title: 'Florante at Laura', sub: 'Mga tauhan, tagpuan, aral at talinghaga ng awit ni Balagtas', lesson: 'r710-passage', pack: 'grade8-read-week1' },
  { id: 'g8-fil-hikayat', stage: 'g8', subject: 'fil', title: 'Panghihikayat', sub: 'Ethos, pathos, logos; propaganda; katotohanan at opinyon', lesson: 'r710-choose', pack: 'grade8-read-week2' },
  // Grade 9
  { id: 'g9-eng-critical', stage: 'g9', subject: 'read', title: 'Reading critically', sub: 'Tone, mood, point of view and purpose in Anglo-American classics and essays', lesson: 'r710-passage', pack: 'grade9-read-week1' },
  { id: 'g9-eng-research', stage: 'g9', subject: 'read', title: 'Research basics', sub: 'Good sources, paraphrase or plagiarism, citing, fact and opinion', lesson: 'r710-choose', pack: 'grade9-read-week2' },
  { id: 'g9-fil-noli', stage: 'g9', subject: 'fil', title: 'Noli Me Tangere', sub: 'Mga kabanata, tauhan at paksang-diwa ng nobela ni Rizal', lesson: 'r710-passage', pack: 'grade9-read-week1' },
  { id: 'g9-fil-mapanuri', stage: 'g9', subject: 'fil', title: 'Mapanuring pagbasa', sub: 'Hinuha, tono, layunin, katotohanan at opinyon; may orasan', lesson: 'r710-passage', pack: 'grade9-read-week2' },
  // Grade 10
  { id: 'g10-eng-critical', stage: 'g10', subject: 'read', title: 'Reading longer texts', sub: 'World classics and essays: inference, structure, tone, entrance-test style', lesson: 'r710-passage', pack: 'grade10-read-week1' },
  { id: 'g10-eng-essay', stage: 'g10', subject: 'read', title: 'The formal essay', sub: 'Thesis, topic sentences, transitions, unity and conclusions', lesson: 'r710-choose', pack: 'grade10-read-week2' },
  { id: 'g10-fil-elfili', stage: 'g10', subject: 'fil', title: 'El Filibusterismo', sub: 'Mga kabanata, tauhan at paksang-diwa ng ikalawang nobela ni Rizal', lesson: 'r710-passage', pack: 'grade10-read-week1' },
  { id: 'g10-fil-mahaba', stage: 'g10', subject: 'fil', title: 'Pagbasa ng mahahabang teksto', sub: 'Sanaysay at editoryal: hinuha, balangkas, pangangatwiran; may orasan', lesson: 'r710-passage', pack: 'grade10-read-week2' },
]
