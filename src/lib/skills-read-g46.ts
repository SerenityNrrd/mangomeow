// Grade 4 to Grade 6 reading skills in English and Filipino. Data only (the server reads it too).
// Follows docs/CURRICULUM.md, Grades 4 to 6: comprehension is the core (main idea and details, text structures,
// inference, author's purpose, drawing conclusions), with grammar, vocabulary from context, fact and opinion,
// building a paragraph, Philippine folk stories, figures of speech and the parts of an essay.
// Order inside a grade and subject is the suggested order.
import type { Skill } from './skills.js'

export const G46_READ: Skill[] = [
  // Grade 4, English: main idea and details, agreement and tense, building a paragraph.
  { id: 'g4-main-details', stage: 'g4', subject: 'read', title: 'Main idea and supporting details', sub: 'What a passage is mostly about, and the details that prove it', lesson: 'r46-passage', pack: 'grade4-read-week1' },
  { id: 'g4-agreement', stage: 'g4', subject: 'read', title: 'Subject-verb agreement and tenses', sub: 'She walks, they walk; walked, walks, will walk; is, are, was, were', lesson: 'r46-grammar', pack: 'grade4-read-week2' },
  { id: 'g4-paragraph', stage: 'g4', subject: 'read', title: 'Building a paragraph', sub: 'Topic sentence, details in order, closing sentence', lesson: 'r46-para', pack: 'grade4-read-week3' },
  // Grade 4, Filipino: pangunahing ideya, bahagi ng pananalita, pagbuo ng talata.
  { id: 'g4-fil-ideya', stage: 'g4', subject: 'fil', title: 'Pangunahing ideya at detalye', sub: 'Tungkol saan ang teksto, at ang mga detalyeng sumusuporta rito', lesson: 'r46-passage', pack: 'grade4-read-week1' },
  { id: 'g4-fil-bahagi', stage: 'g4', subject: 'fil', title: 'Bahagi ng pananalita', sub: 'Pangngalan, panghalip, pandiwa at pang-uri', lesson: 'r46-grammar', pack: 'grade4-read-week2' },
  { id: 'g4-fil-talata', stage: 'g4', subject: 'fil', title: 'Pagbuo ng talata', sub: 'Pangungusap na pantopiko, ayos ng mga pangungusap, pangwakas', lesson: 'r46-para', pack: 'grade4-read-week3' },
  // Grade 5, English: text types and structures, context clues, fact and opinion.
  { id: 'g5-text-structure', stage: 'g5', subject: 'read', title: 'Text types and structures', sub: 'Narrative or informational; sequence, cause and effect, compare', lesson: 'r46-passage', pack: 'grade5-read-week1' },
  { id: 'g5-context-clues', stage: 'g5', subject: 'read', title: 'Word meaning from context clues', sub: 'Synonym, antonym, definition and example clues', lesson: 'r46-label', pack: 'grade5-read-week2' },
  { id: 'g5-fact-opinion', stage: 'g5', subject: 'read', title: 'Fact and opinion', sub: 'What can be proved, and what someone thinks or feels', lesson: 'r46-label', pack: 'grade5-read-week3' },
  // Grade 5, Filipino: kuwentong-bayan, alamat at pabula; kahulugan mula sa konteksto.
  { id: 'g5-fil-kuwentong-bayan', stage: 'g5', subject: 'fil', title: 'Alamat, pabula at kuwentong-bayan', sub: 'Mga kuwento ng ating bayan: uri, tauhan, pangyayari at aral', lesson: 'r46-passage', pack: 'grade5-read-week1' },
  { id: 'g5-fil-konteksto', stage: 'g5', subject: 'fil', title: 'Kahulugan ng salita mula sa konteksto', sub: 'Kasingkahulugan, kasalungat, depinisyon at halimbawa', lesson: 'r46-label', pack: 'grade5-read-week2' },
  // Grade 6, English: inference, author's purpose and conclusions; figures of speech; parts of an essay.
  { id: 'g6-inference', stage: 'g6', subject: 'read', title: 'Inference, purpose and conclusions', sub: 'Read between the lines, why the author wrote it, what the facts show', lesson: 'r46-passage', pack: 'grade6-read-week1' },
  { id: 'g6-figures', stage: 'g6', subject: 'read', title: 'Figures of speech', sub: 'Simile, metaphor, personification and hyperbole', lesson: 'r46-label', pack: 'grade6-read-week2' },
  { id: 'g6-essay', stage: 'g6', subject: 'read', title: 'Parts of an essay', sub: 'Introduction and thesis, body paragraphs, conclusion', lesson: 'r46-essay', pack: 'grade6-read-week3' },
  // Grade 6, Filipino: paghihinuha, layunin ng may-akda at konklusyon; tayutay.
  { id: 'g6-fil-hinuha', stage: 'g6', subject: 'fil', title: 'Hinuha, layunin at konklusyon', sub: 'Pagbasa nang may pag-unawa sa hindi tuwirang sinabi', lesson: 'r46-passage', pack: 'grade6-read-week1' },
  { id: 'g6-fil-tayutay', stage: 'g6', subject: 'fil', title: 'Mga tayutay', sub: 'Pagtutulad, pagwawangis, pagsasatao at pagmamalabis', lesson: 'r46-label', pack: 'grade6-read-week2' },
]
