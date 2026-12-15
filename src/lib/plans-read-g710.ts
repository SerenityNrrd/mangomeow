// Weekly teacher lesson plans for the Grades 7 to 10 English and Filipino units, in the ILAW layout of plans.ts.
// Two kinds of unit, as in the app:
//   passage units (literature and critical reading): background, close reading together, then reading alone (timed from Grade 9)
//   rule units (grammar, fallacies, research, essay, gramatika, panghihikayat): notice the rule, practice it, use it in writing
// Days 4 and 5 (show mastery, reteach and stretch) are shared with every unit (lastDays in plans.ts).
// Titles, topics and characters come from the unit's pack, so the plan matches what learners see in the app.
import { passOf, QUICK_CHECK, sizesFor } from './mastery'
import { lastDays, type Plan, type PlanDay } from './plans'
import type { Skill } from './skills'

const quick = `Then the quick check: ${QUICK_CHECK} questions, on phones or read aloud. A learner with all ${QUICK_CHECK} right already knows this unit and can go to the stretch work.`
const arr = <T,>(x: unknown): T[] => (Array.isArray(x) ? (x as T[]) : [])
const str = (x: unknown, d = ''): string => (typeof x === 'string' ? x : d)

interface Session { title: string; pre: string; i: string; we: string; you: string; close: string; resources: string[]; check: string }
const day = (s: Session): PlanDay => ({ title: s.title, pre: s.pre, flow: [`I do: ${s.i}`, `We do: ${s.we}`, `You do: ${s.you}`, `Close: ${s.close}`], resources: s.resources, check: s.check })

interface Info {
  competency: string
  can: [string, string, string]
  /** Day 3 writing or speaking task, in a sentence. */
  task: string
  home: string
  stretch: string
  integration: string
}

const INFO: Record<string, Info> = {
  'g7-eng-lit': {
    competency: 'Reads Philippine stories, legends and poems in English with understanding: identifies the main idea, makes inferences, describes characters, tone and mood, and states the theme.',
    can: ['State the main idea of a story or poem and tell it apart from a detail.', 'Make an inference and point to the clue in the text that supports it.', 'Describe a character, the tone or the mood, and state a theme in a full sentence.'],
    task: 'write a paragraph of five to seven sentences on the theme of one story, quoting one line from it as support',
    home: 'At home: ask a grown-up for a legend or folk tale they heard as a child, and write it down in English in six to eight sentences.',
    stretch: 'retell one legend from the unit from another character\'s point of view (the turtle, the mother, the bell) in one paragraph.',
    integration: 'Filipino: compare a legend here with the Ibong Adarna\'s values. Araling Panlipunan: the rice terraces, Laguna and the Visayas as settings.',
  },
  'g7-eng-grammar': {
    competency: 'Uses grammar correctly in speaking and writing: active and passive voice, correctly placed modifiers, parallel structure, subject-verb agreement, and common usage errors.',
    can: ['Change a sentence between active and passive voice, keeping the tense, and say when each is better.', 'Find and fix a misplaced or dangling modifier and a sentence that is not parallel.', 'Make subjects and verbs agree and avoid common errors (its/it\'s, their/there, fewer/less, comma splices).'],
    task: 'write six sentences about a school event: two in the passive voice, one with an opening phrase used correctly, and one with three parallel items',
    home: 'At home: find three sentences in a newspaper, sign or label and decide whether each is active or passive. Rewrite one in the other voice.',
    stretch: 'edit a paragraph from their own earlier writing for voice, modifiers, parallelism and agreement, and explain two changes to a partner.',
    integration: 'Filipino: pokus ng pandiwa works like voice; compare "Binasa ni Mika ang tula" with "The poem was read by Mika". Science: lab reports often use the passive voice.',
  },
  'g7-fil-adarna': {
    competency: 'Nauunawaan ang mahahalagang pangyayari, tauhan at pagpapahalaga sa Ibong Adarna, at naiuugnay ang mga ito sa sariling karanasan. (Understands the main events, characters and values of the Ibong Adarna and relates them to own experience.)',
    can: ['Isalaysay ang mahahalagang pangyayari ng korido ayon sa pagkakasunod-sunod.', 'Ilarawan ang mga tauhan (Don Juan, Don Pedro, Don Diego, Donya Maria) batay sa kanilang kilos at pasya.', 'Tukuyin ang pagpapahalagang ipinakikita (pagpapatawad, katapatan, paggalang sa magulang) at iugnay ito sa sariling buhay.'],
    task: 'sumulat ng talatang may lima hanggang pitong pangungusap tungkol sa isang pagpapahalaga sa korido na makikita rin sa kanilang pamilya',
    home: 'Sa bahay: ikuwento sa isang nakatatanda ang bahaging pinakagusto mo sa Ibong Adarna, at itanong kung may kilala silang katulad ni Don Juan.',
    stretch: 'sumulat ng sariling saknong na may apat na taludtod tungkol kay Don Juan o sa Ibong Adarna.',
    integration: 'English: compare the values with Philippine legends in English. Edukasyon sa Pagpapakatao: pagpapatawad at pagmamahal sa pamilya.',
  },
  'g7-fil-gramatika': {
    competency: 'Nagagamit nang wasto ang aspekto (perpektibo, imperpektibo, kontemplatibo) at natutukoy ang pokus ng pandiwa (tagaganap, layon, ganapan, tagatanggap, gamit, sanhi, direksiyon). (Uses verb aspect correctly and identifies verb focus.)',
    can: ['Gamitin ang wastong aspekto ng pandiwa ayon sa pahiwatig ng panahon (kahapon, araw-araw, bukas).', 'Tukuyin ang paksa ng pangungusap at ang pokus ng pandiwa.', 'Bumuo ng mga pangungusap na may iba\'t ibang pokus mula sa iisang salitang-ugat.'],
    task: 'sumulat ng anim na pangungusap tungkol sa isang araw sa paaralan, na may tig-dalawa sa perpektibo, imperpektibo at kontemplatibo, at salungguhitan ang pandiwa',
    home: 'Sa bahay: isulat ang tatlong bagay na ginawa mo kahapon, ginagawa mo araw-araw, at gagawin mo bukas.',
    stretch: 'bumuo ng tatlong pangungusap mula sa iisang salitang-ugat (luto: nagluto, niluto, ipinagluto) at ipaliwanag ang pokus ng bawat isa.',
    integration: 'English: active and passive voice. Ibong Adarna: hanapin ang mga pandiwa sa isang buod at tukuyin ang aspekto.',
  },
  'g8-eng-argument': {
    competency: 'Analyzes an argument: identifies the claim, evidence, reasoning and counterargument, and judges whether the evidence is relevant and sufficient.',
    can: ['Identify the claim of an argument and tell it apart from a fact or a detail.', 'Pick the strongest evidence for a claim and explain the reasoning that links them.', 'Find the counterargument and judge how well the writer answers it.'],
    task: 'write a short argument (claim, two pieces of evidence, reasoning, and one counterargument with a reply) on a school or barangay issue',
    home: 'At home: find an advertisement or a social media post that argues for something. Write down its claim and its evidence, and rate the evidence as strong or weak.',
    stretch: 'take a passage from the unit and write the other side\'s argument in one paragraph, with its own evidence.',
    integration: 'Filipino: panghihikayat (ethos, pathos, logos). Araling Panlipunan: barangay issues such as flooding, plastic and road safety.',
  },
  'g8-eng-fallacies': {
    competency: 'Recognizes faulty reasoning (ad hominem, hasty generalization, false dilemma, bandwagon, slippery slope, false authority, circular reasoning, red herring, false cause, straw man) and judges the strength of evidence.',
    can: ['Name the fallacy in a short argument and explain why its reason does not support its claim.', 'Choose the strongest evidence for a claim and say why the others are weak.', 'Reply to an argument by answering its reasons instead of committing a fallacy.'],
    task: 'write a one-paragraph reply to a weak argument from the unit, pointing out the fallacy politely and answering the real issue',
    home: 'At home: listen to a TV or radio ad, or read a post, and write down one fallacy you notice and why it is weak.',
    stretch: 'write their own short "fallacy ad" for a made-up product using three fallacies, and trade with a partner to name them.',
    integration: 'Filipino: propaganda devices in panghihikayat. Media literacy: checking claims before sharing them.',
  },
  'g8-fil-florante': {
    competency: 'Nasusuri ang mga tauhan, tagpuan, talinghaga at aral ng Florante at Laura, at naiuugnay ang alegorya nito sa lipunan noong panahon ni Balagtas. (Analyzes characters, setting, figurative language and lessons of Florante at Laura and relates its allegory to Balagtas\'s society.)',
    can: ['Isalaysay ang mahahalagang pangyayari at ilarawan ang mga pangunahing tauhan.', 'Ipaliwanag ang kahulugan ng piling taludtod at talinghaga.', 'Iugnay ang mga suliranin sa Albanya sa kalagayan ng lipunan noong panahon ng Espanyol at ngayon.'],
    task: 'sumulat ng talatang nagpapaliwanag sa isang sinipi na taludtod mula sa unit at kung paano ito totoo pa rin ngayon',
    home: 'Sa bahay: basahin ang isang sinipi na taludtod sa isang nakatatanda at itanong kung ano ang kahulugan nito para sa kanila.',
    stretch: 'gumawa ng paghahambing nina Florante at Aladin (pagkakatulad at pagkakaiba) sa isang talahanayan o talata.',
    integration: 'English: argument and allegory. Araling Panlipunan: kolonyalismo at sensura noong ika-19 na siglo.',
  },
  'g8-fil-hikayat': {
    competency: 'Natutukoy at nagagamit ang mga paraan ng panghihikayat (ethos, pathos, logos), nakikilala ang mga propaganda device, naiiba ang katotohanan sa opinyon, at nagagamit ang mga pang-ugnay sa pangangatwiran. (Identifies and uses persuasive appeals, propaganda devices, fact and opinion, and connectors of reasoning.)',
    can: ['Tukuyin kung ethos, pathos o logos ang ginamit sa isang pahayag.', 'Kilalanin ang propaganda device sa isang patalastas o talumpati.', 'Gamitin ang wastong pang-ugnay (dahil, kaya, samakatuwid, gayunman, upang) sa isang talatang nanghihikayat.'],
    task: 'sumulat ng maikling talatang nanghihikayat tungkol sa isang isyu sa paaralan na gumagamit ng ethos, pathos at logos, at may tatlong pang-ugnay',
    home: 'Sa bahay: manood o makinig ng isang patalastas at isulat kung anong propaganda device ang ginamit nito.',
    stretch: 'gumawa ng sariling patalastas (poster o iskrip) para sa isang mabuting gawain sa barangay, at ipaliwanag ang paraan ng panghihikayat na ginamit.',
    integration: 'English: claim, evidence and fallacies. Media literacy: patalastas at kampanya.',
  },
  'g9-eng-critical': {
    competency: 'Reads critically: determines tone, mood, point of view and author\'s purpose, recognizes irony and figurative language, and answers inference questions in entrance-test style within a reasonable time.',
    can: ['Tell tone from mood and name each with a precise word, using word choice as evidence.', 'Identify the point of view and judge whether a narrator can be trusted.', 'State the author\'s purpose and answer "can be inferred" questions by choosing what the text best supports.'],
    task: 'write a paragraph analyzing the tone of one text from the unit, citing three word choices as evidence',
    home: 'At home: read a short news article and write one sentence each on its purpose, its tone, and one fact and one opinion in it.',
    stretch: 'rewrite one paragraph of a summary in a different tone (for example, from admiring to mocking) and explain which words changed.',
    integration: 'Filipino: tono at layunin sa mapanuring pagbasa. College readiness: timed passages for UPCAT-style reading.',
  },
  'g9-eng-research': {
    competency: 'Uses basic research skills: evaluates sources, tells primary from secondary sources, paraphrases without plagiarizing, cites sources, and distinguishes fact from opinion.',
    can: ['Choose the most reliable source for a research question and explain why.', 'Paraphrase a sentence in their own words and sentence pattern, with a citation.', 'Decide what needs a citation and write a simple reference and in-text citation.'],
    task: 'find two sources on a local topic (one primary, one secondary), paraphrase one sentence from each, and write both references',
    home: 'At home: interview a family member about how the barangay has changed. Write two facts from the interview and cite it as a primary source.',
    stretch: 'write a short research paragraph on a barangay issue that uses two paraphrased sources and one quotation, all cited.',
    integration: 'Science: lab reports and citing data. Araling Panlipunan: primary sources such as letters and photographs.',
  },
  'g9-fil-noli': {
    competency: 'Nasusuri ang Noli Me Tangere bilang nobelang panlipunan: ang mga tauhan, mahahalagang kabanata, paksang-diwa at ang kaugnayan nito sa lipunan noon at ngayon. (Analyzes the Noli as a social novel: characters, key chapters, themes and their relevance.)',
    can: ['Isalaysay at ipaliwanag ang mahahalagang kabanata ng nobela.', 'Ilarawan ang mga tauhan at ang kinakatawan nila sa lipunan (Sisa, Padre Damaso, Elias, Pilosopo Tasyo).', 'Tukuyin ang paksang-diwa at iugnay ito sa mga suliraning panlipunan ngayon.'],
    task: 'sumulat ng sanaysay na may tatlong talata tungkol sa isang tauhan ng Noli at kung sino ang katulad niya sa lipunan ngayon',
    home: 'Sa bahay: itanong sa isang nakatatanda kung sino ang paborito nilang tauhan sa Noli at bakit. Isulat ang kanilang sagot.',
    stretch: 'gumawa ng "liham" mula kay Elias o kay Sisa para sa isang kabataan ngayon, sa limang pangungusap.',
    integration: 'Araling Panlipunan: ang lipunan sa ilalim ng Espanya. English: reading critically (tone, purpose, symbol).',
  },
  'g9-fil-mapanuri': {
    competency: 'Nakababasa nang mapanuri ng mga tekstong impormatibo, naratibo at nanghihikayat: natutukoy ang pangunahing ideya, hinuha, tono, layunin, at katotohanan at opinyon, sa loob ng takdang oras. (Reads critically for main idea, inference, tone, purpose, and fact and opinion, within a time limit.)',
    can: ['Tukuyin ang pangunahing ideya at balangkas ng teksto.', 'Gumawa ng hinuha at ituro ang pahiwatig sa teksto na sumusuporta rito.', 'Tukuyin ang tono, layunin, at ang katotohanan at opinyon sa teksto.'],
    task: 'sumulat ng sariling maikling teksto (lima hanggang pitong pangungusap) na may malinaw na tono at layunin, saka ipabasa sa kapareha upang hulaan ang mga ito',
    home: 'Sa bahay: basahin ang isang balita o lathalain sa Filipino at isulat ang pangunahing ideya nito sa isang pangungusap.',
    stretch: 'gumawa ng tatlong tanong na estilong UPCAT para sa isang teksto mula sa unit, na may apat na pagpipilian bawat isa.',
    integration: 'English: reading critically. College readiness: Filipino reading comprehension sa UPCAT.',
  },
  'g10-eng-critical': {
    competency: 'Reads longer literary and informational texts critically: tracks structure, makes and supports inferences, recognizes irony and satire, and evaluates the author\'s purpose and evidence, at a steady pace.',
    can: ['Describe how a long text is organized and what each part does.', 'Answer inference, purpose and tone questions on a long text by citing the part that supports the answer.', 'Recognize irony and satire and explain what the writer really means.'],
    task: 'write a one-page response to one world classic from the unit: its theme, one example of irony, and whether its message still holds today',
    home: 'At home: read a long article or chapter and write a three-sentence summary and one question you would ask its author.',
    stretch: 'write a short satire of their own (one or two paragraphs) on a school or town problem, and explain the real criticism beneath it.',
    integration: 'Filipino: El Filibusterismo and long texts in Filipino. College readiness: timed long passages.',
  },
  'g10-eng-essay': {
    competency: 'Writes a formal essay with a clear thesis, topic sentences, unified and coherent body paragraphs, effective transitions, and a strong introduction and conclusion.',
    can: ['Write a thesis that takes an arguable position and hints at the reasons.', 'Write body paragraphs that each begin with a topic sentence and keep to its point.', 'Connect ideas with fitting transitions and write a conclusion that adds no new argument.'],
    task: 'outline and draft a five-paragraph argumentative essay on a local issue: thesis, three topic sentences, transitions and conclusion',
    home: 'At home: read the essay draft aloud to a family member and ask which paragraph was clearest and which needs more evidence.',
    stretch: 'revise the essay draft: sharpen the thesis, cut one sentence that breaks unity, and add two transitions.',
    integration: 'Filipino: pagsulat ng sanaysay at editoryal. College readiness: timed essay practice for ACET.',
  },
  'g10-fil-elfili': {
    competency: 'Nasusuri ang El Filibusterismo: ang mga tauhan, mahahalagang kabanata, simbolo at paksang-diwa, at ang tanong ng nobela tungkol sa paghihiganti at pagbabago. (Analyzes the Fili: characters, key chapters, symbols and themes, and its question of revenge and reform.)',
    can: ['Isalaysay at ipaliwanag ang mahahalagang kabanata ng nobela.', 'Ipaliwanag ang mga simbolo (Bapor Tabo, ang lampara, ang kayamanang itinapon sa dagat).', 'Paghambingin si Ibarra sa Noli at si Simoun sa Fili, at suriin ang aral ng huling kabanata.'],
    task: 'sumulat ng sanaysay na may tatlong talata: sang-ayon ka ba kay Padre Florentino na hindi makakamit ang kalayaan sa paghihiganti? Bakit?',
    home: 'Sa bahay: ikuwento sa isang nakatatanda ang kuwento ni Kabesang Tales, at itanong kung may kilala silang nakaranas ng katulad na kawalang-katarungan.',
    stretch: 'sumulat ng isang talumpati ni Isagani o ni Basilio para sa mga kabataan ngayon, sa isang pahina.',
    integration: 'Araling Panlipunan: ang mga isyu ng lupa at edukasyon. English: reading longer texts and the formal essay.',
  },
  'g10-fil-mahaba': {
    competency: 'Nakababasa nang mapanuri ng mahahabang teksto (editoryal, sanaysay, lathalain, talumpati, kuwento): natutukoy ang posisyon, balangkas, patunay, tono at hinuha, sa loob ng takdang oras. (Reads long texts critically for position, structure, evidence, tone and inference, within a time limit.)',
    can: ['Tukuyin ang posisyon at pangunahing ideya ng mahabang teksto.', 'Ilarawan ang balangkas ng teksto at ang ginagawa ng bawat talata.', 'Gumawa ng hinuha at suriin ang tono at mga patunay ng may-akda.'],
    task: 'sumulat ng editoryal na may apat na talata tungkol sa isang isyu sa barangay: suliranin, sanhi, solusyon at panawagan',
    home: 'Sa bahay: basahin ang isang editoryal sa pahayagan o online at isulat ang posisyon nito at isang patunay na ginamit.',
    stretch: 'sumulat ng liham sa patnugot tungkol sa isang isyu sa paaralan na kumikilala sa kabilang panig.',
    integration: 'English: reading longer texts and the formal essay. College readiness: Filipino reading comprehension sa UPCAT.',
  },
}

const IDS = new Set(Object.keys(INFO))

function frame(skill: Skill, info: Info, fil: boolean, days: [Session, Session, Session], warm: string, objects: string, oral: string): Plan {
  return {
    area: fil ? 'Filipino' : 'English',
    competency: info.competency,
    objectives: [...info.can, `Score ${passOf(sizesFor(skill.stage).test)} of ${sizesFor(skill.stage).test} or better on the unit test.`],
    days: [...days.map(day), ...lastDays(skill, { warm, objects, stretch: info.stretch, oral })],
    integration: info.integration,
    extended: [
      info.home,
      'Learners with a phone at home: the weekly pack works with no signal once it is saved, and each round gives new questions.',
      'Send the worksheet home for learners who were absent. Each print has new questions and its own answer key.',
    ],
  }
}

/** A literature or critical reading unit. */
function passagePlan(skill: Skill, c: any, info: Info): Plan {
  const fil = skill.subject === 'fil'
  const ps = arr<any>(c?.passages)
  const t = (i: number) => (ps[i] ? `"${str(ps[i].title, 'a passage')}"` : 'a passage from the unit')
  const chars = arr<any>(c?.chars).map(ch => str(ch?.name)).filter(Boolean)
  const lit = chars.length > 0
  const timed = !!c?.timed
  const points = arr<string>(c?.guide?.points)
  return frame(skill, info, fil, [
    {
      title: lit ? (fil ? 'Kaligiran at mga tauhan (background)' : 'Background and characters') : (fil ? 'Unang pagbasa (first reading)' : 'First reading'),
      pre: `${lit ? `Ask what learners already know about the work. List the characters on the board: ${chars.slice(0, 6).join(', ')}.` : 'Write the unit title on the board and ask learners what they expect to read.'} ${quick}`,
      i: `read ${t(0)} aloud while learners follow. Think aloud at two points: what you notice, and what you predict. ${points[0] ? `Share the first reading tip: "${points[0]}"` : ''}`,
      we: `the class answers three questions about ${t(0)} together. For each answer, a learner reads aloud the sentence or paragraph that supports it.`,
      you: `pairs read ${t(1)} and write one main-idea sentence and one question they still have.`,
      close: fil ? '"Ano ang pinakamahalagang nangyari, at bakit?" Take three answers.' : '"What was the most important moment, and why?" Take three answers.',
      resources: [`MangoMeow lesson "${skill.title}": the Learn step has the reading tips${lit ? ' and the list of characters' : ''}`, 'Printed passages from the worksheet', 'Board and chalk'],
      check: 'Note who can point to the text to support an answer, and who answers from memory or opinion only.',
    },
    {
      title: fil ? 'Masusing pagbasa (close reading)' : 'Close reading',
      pre: `Make a chart of the question types in this unit: main idea, inference, ${lit ? 'character, theme, value' : 'tone, purpose, fact or opinion'}, word in context. Learners say what each one asks for.`,
      i: `model one inference question on ${t(2)}: underline the clues, then show how you rule out choices that are true in life but not supported by the text.`,
      we: `groups of four each take one question type and write a question of that type about ${t(2)}, with four choices. Groups trade and answer.`,
      you: `practice in the app, ${sizesFor(skill.stage).practice} questions with hints, or the worksheet. Learners mark the paragraph that gives each answer.`,
      close: fil ? '"Paano mo nalaman na tama ang sagot mo?" Learners name the clue.' : '"How did you know your answer was right?" Learners name the clue.',
      resources: [`MangoMeow practice for "${skill.title}"`, 'The question-type chart', 'Printed worksheet'],
      check: 'Collect the group questions. A good question has one answer the text clearly supports and three wrong choices that are not silly.',
    },
    {
      title: timed ? (fil ? 'Pagbasa nang may oras (timed reading)' : 'Timed reading') : (fil ? 'Basahin at isulat (read and write)' : 'Read and write'),
      pre: timed
        ? 'Explain reading stamina: on entrance tests, many readers run out of time. Today learners read at a steady pace and track their time.'
        : 'Reread the question-type chart. Each learner picks the type they find hardest.',
      i: timed
        ? `show how to skim ${t(3)} first (title, first sentences, last paragraph), then read it fully. Use the reading timer in the app's Learn step to show words per minute.`
        : `read ${t(3)} and show how you plan a short written answer: claim, quote, explanation.`,
      we: timed
        ? 'the class reads one passage with a timer on the board, then answers the questions together. Discuss which questions took longest and why.'
        : 'the class plans the writing task together on the board: one main point, one quoted line, one explanation.',
      you: `${info.task}.`,
      close: fil ? 'Two learners read their work aloud. The class names one strength in each.' : 'Two learners read their work aloud. The class names one strength in each.',
      resources: [`MangoMeow lesson "${skill.title}"${timed ? ' (reading timer in the Learn step)' : ''}`, 'Paper for writing', 'Printed passages'],
      check: 'Read the written work: does it make a clear point and support it with the text? Note learners who retell instead of explaining.',
    },
  ],
  'Read one short passage from the unit together and answer two questions aloud.',
  'a printed passage, the question-type chart and the paragraph that holds each answer',
  'While the class works, call learners one at a time to read a paragraph aloud and explain one answer in their own words.')
}

/** A unit taught as rules with many short examples. */
function rulesPlan(skill: Skill, c: any, info: Info): Plan {
  const fil = skill.subject === 'fil'
  const sets = arr<any>(c?.sets)
  const labels = sets.map(s => str(s?.label)).filter(Boolean)
  const half = Math.max(1, Math.ceil(labels.length / 2))
  const first = labels.slice(0, half)
  const second = labels.slice(half)
  const ex = (i: number) => str(sets[i]?.ex)
  return frame(skill, info, fil, [
    {
      title: fil ? 'Pansinin ang tuntunin (notice the rule)' : 'Notice the rule',
      pre: `Write two sentences on the board, one right and one wrong, and ask which is better and why. ${quick}`,
      i: `teach ${first.join(' and ') || 'the first topic'}. ${ex(0) ? `Use the example: ${ex(0)}` : ''}`,
      we: 'the class sorts eight sentence strips into "follows the rule" and "breaks the rule", explaining each choice.',
      you: 'pairs write two examples of their own for each rule and swap them with another pair to check.',
      close: fil ? '"Ipaliwanag ang tuntunin sa sarili mong salita." Take three answers.' : '"Explain the rule in your own words." Take three answers.',
      resources: [`MangoMeow lesson "${skill.title}": the Learn step shows each rule with an example`, 'Sentence strips (paper)', 'Board and chalk'],
      check: 'Note who can explain why a sentence is right, not just that it sounds right.',
    },
    {
      title: fil ? 'Sanayin (practice)' : 'Practice the rules',
      pre: 'Quick review: show three items from yesterday and have learners vote on the answer with fingers (1, 2, 3, 4).',
      i: second.length ? `teach ${second.join(' and ')}. ${ex(half) ? `Use the example: ${ex(half)}` : ''}` : 'reteach the hardest rule from yesterday with two new examples.',
      we: 'the class answers five items together. For each wrong choice, a learner explains what makes it wrong.',
      you: `practice in the app, ${sizesFor(skill.stage).practice} questions with hints, or the worksheet. Each round mixes all ${labels.length || 'the'} topics.`,
      close: fil ? '"Aling paksa ang pinakamahirap? Bakit?"' : '"Which topic is hardest? Why?"',
      resources: [`MangoMeow practice for "${skill.title}"`, 'Printed worksheet', 'Answer cards 1 to 4'],
      check: `Look at which topic each learner misses most (${labels.join(', ')}). Group learners by it for Day 5.`,
    },
    {
      title: fil ? 'Gamitin sa pagsulat (use it in writing)' : 'Use it in writing',
      pre: 'Show a short paragraph with three errors or weak spots. Learners find them in two minutes.',
      i: 'model the writing task on the board, saying aloud which rule you are using at each step.',
      we: 'the class writes the first two sentences of the task together.',
      you: `${info.task}.`,
      close: 'Partners trade papers and mark one place where a rule from this unit is used well.',
      resources: ['Paper for writing', 'The rules from the Learn step, copied on the board', `MangoMeow lesson "${skill.title}"`],
      check: 'Read the writing: are the rules used correctly in learners\' own sentences, not only in the app?',
    },
  ],
  'Do five mixed items from the unit together on the board.',
  'the rule cards and sentence strips',
  'While the class works, call learners one at a time to explain one rule and give an example of their own.')
}

const PASSAGE_UNITS = new Set(['g7-eng-lit', 'g7-fil-adarna', 'g8-eng-argument', 'g8-fil-florante', 'g9-eng-critical', 'g9-fil-noli', 'g9-fil-mapanuri', 'g10-eng-critical', 'g10-fil-elfili', 'g10-fil-mahaba'])

/** 5-day plan for this band's skills; null for any other skill. */
export function g710ReadPlan(skill: Skill, content: any): Plan | null {
  if (!skill || !IDS.has(skill.id)) return null
  const info = INFO[skill.id]
  const c = content && typeof content === 'object' ? content : {}
  try {
    return PASSAGE_UNITS.has(skill.id) ? passagePlan(skill, c, info) : rulesPlan(skill, c, info)
  } catch {
    // Content that does not match: still give the teacher a plan built from the unit's own description.
    return PASSAGE_UNITS.has(skill.id) ? passagePlan(skill, {}, info) : rulesPlan(skill, {}, info)
  }
}
