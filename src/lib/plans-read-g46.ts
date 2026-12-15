// Weekly teacher lesson plans for the Grade 4 to 6 English and Filipino reading units, in the same ILAW layout as plans.ts.
// Days 1 to 3 follow the unit loop in the app: the rule or strategy modelled by the teacher, shared work, then practice;
// Days 4 and 5 (show mastery, reteach and stretch) are shared with every unit (lastDays in plans.ts).
// Examples are taken from the unit's pack, so the plan matches what learners see in the app. Any content works,
// even none: every lookup has a fallback, so the plan never throws.
import { passOf, QUICK_CHECK, sizesFor } from './mastery'
import { lastDays, type Plan, type PlanDay } from './plans'
import type { Skill } from './skills'

const quick = `Then the quick check: ${QUICK_CHECK} questions, on phones or answered on paper. A learner with all ${QUICK_CHECK} right already knows this unit and can go to the stretch work.`
const practice = (extra = '') => `practice, ${sizesFor('g4').practice} questions with hints on phones, or the worksheet.${extra ? ' ' + extra : ''}`

interface Session { title: string; pre: string; i: string; we: string; you: string; close: string; resources: string[]; check: string }
const day = (s: Session): PlanDay => ({ title: s.title, pre: s.pre, flow: [`I do: ${s.i}`, `We do: ${s.we}`, `You do: ${s.you}`, `Close: ${s.close}`], resources: s.resources, check: s.check })

interface Parts {
  competency: string
  can: [string, string, string]
  goal?: string
  days: [Session, Session, Session]
  warm: string
  objects: string
  stretch: string
  home: string
  integration: string
}

const englishArea = 'English (Reading and Writing)'
const filipinoArea = 'Filipino (Pagbasa at Pagsulat)'

function plan(skill: Skill, p: Parts, fil: boolean): Plan {
  return {
    area: fil ? filipinoArea : englishArea,
    competency: p.competency,
    objectives: [...p.can, `Score ${passOf(sizesFor(skill.stage).test)} of ${sizesFor(skill.stage).test} or better on the unit test.`, ...(p.goal ? [p.goal] : [])],
    days: [...p.days.map(day), ...lastDays(skill, { warm: p.warm, objects: p.objects, stretch: p.stretch })],
    integration: p.integration,
    extended: [
      p.home,
      'Learners with a phone at home: the lesson, passages and review work with no mobile data once the weekly pack is saved.',
      'Send the worksheet home for learners who were absent. Each print has new questions.',
    ],
  }
}

// Safe lookups: content may be missing or not the shape expected.
const arr = (x: any): any[] => (Array.isArray(x) ? x : [])
const str = (x: any, fallback: string): string => (typeof x === 'string' && x.trim() ? x : fallback)
const quote = (s: string) => `"${s}"`
const lesson = (skill: Skill) => `MangoMeow lesson "${skill.title}"`

interface PassageInfo { title: string; first: string; sentences: number; q: string; a: string }
function passageInfo(c: any, i: number, fil: boolean): PassageInfo {
  const p = arr(c?.passages)[i] ?? {}
  const ss = arr(p.paras).flatMap((x: any) => arr(x)).filter((s: any) => typeof s === 'string')
  const q = arr(p.qs).find((x: any) => typeof x?.q === 'string' && typeof x?.a === 'string')
  return {
    title: str(p.title, fil ? 'ang unang teksto' : 'the first passage'),
    first: str(ss[0], fil ? 'ang unang pangungusap' : 'its first sentence'),
    sentences: ss.length,
    q: str(q?.q, fil ? 'Tungkol saan ang teksto?' : 'What is the passage mostly about?'),
    a: str(q?.a, fil ? 'ang sagot na may patunay sa teksto' : 'the answer that the text proves'),
  }
}
const teachPoints = (c: any): string[] => arr(c?.teach?.points).map((x: any) => (Array.isArray(x) && typeof x[0] === 'string' ? x[0] : '')).filter(Boolean)

/** Passage units: main idea, text structure, folk tales, inference. */
interface PassageParts {
  competency: string
  can: [string, string, string]
  strategy: string
  model: string
  look: string
  write: string
  stretch: string
  home: string
  integration: string
}
function passagePlan(skill: Skill, c: any, o: PassageParts): Plan {
  const fil = c?.lang === 'fil' || skill.subject === 'fil'
  const n = arr(c?.passages).length || 8
  const [a, b, d] = [passageInfo(c, 0, fil), passageInfo(c, 1, fil), passageInfo(c, 2, fil)]
  const pts = teachPoints(c)
  return plan(skill, {
    competency: o.competency,
    can: o.can,
    goal: `Point to the sentence in the passage that proves each answer.`,
    days: [
      {
        title: 'Model the strategy',
        pre: `${fil ? 'Ask: "Ano ang huling kuwento o tekstong binasa ninyo sa bahay?" Take three answers.' : 'Ask: "What did you last read at home, and what was it about?" Take three answers.'} ${quick}`,
        i: `${o.strategy} Read "${a.title}" aloud while learners follow on the board or in the app. Think aloud: ${o.model}`,
        we: `read "${b.title}" together, one sentence per learner. Ask ${quote(b.q)} Learners answer with a partner, then show the sentence that proves it (answer: ${b.a}).`,
        you: `each learner reads "${d.title}" silently and writes one answer to ${quote(d.q)} with the proving sentence copied underneath.`,
        close: `${pts.length ? `Learners name the ideas on today's card: ${pts.slice(0, 4).join(', ')}.` : 'Learners say the strategy in their own words.'} One learner explains it to the class.`,
        resources: ['Board and chalk, or the passage written on manila paper', `${lesson(skill)}: the Learn step (the strategy card and one passage with the proof marked)`],
        check: `Listen for the reason, not only the answer. A learner who picks the right choice but cannot show the sentence that proves it needs Day 2 in a small group.`,
      },
      {
        title: 'Read and prove it together',
        pre: `Review: one learner retells "${a.title}" in two sentences.`,
        i: `show how wrong choices are wrong. ${o.look}`,
        we: `in groups of four, each group gets one passage from the unit (${n} in all). They answer the questions in the app or on cards, and mark the proof in the text with a pencil line.`,
        you: practice('After a wrong answer the app shows a hint and the sentence to read again; learners read it before trying again.'),
        close: 'Each group reads aloud one question it found hard and the sentence that settled it.',
        resources: ['One printed passage per group (from the worksheet)', `${lesson(skill)}: practice`, 'Pencils'],
        check: 'Walk around during practice. Note learners who guess quickly without reading; ask them to point to the proof before they tap.',
      },
      {
        title: fil ? 'Basahin at isulat' : 'Read on your own, then write',
        pre: `Two quick questions on yesterday's passages, answered on paper.`,
        i: `read a short new text you choose (a notice, a news item, a story from the reader). Ask the class one question of each kind from the unit.`,
        we: `learners read a passage in pairs: one asks, the other answers and proves, then they switch.`,
        you: `${practice()} Then, in the notebook: ${o.write}`,
        close: `Two learners read their writing. The class asks one question about it.`,
        resources: ['A short text from the school reader or a notice board', `${lesson(skill)}: practice`, 'Notebooks'],
        check: `Read the notebooks. The writing shows whether each learner can use the strategy, not only recognise it. Note who needs the reteach on Day 5.`,
      },
    ],
    warm: fil ? 'Basahin nang malakas ang isang maikling teksto at sagutin ang isang tanong bilang klase.' : 'Read one short passage aloud and answer one question together.',
    objects: 'the passages from this week and the proof sentences',
    stretch: o.stretch,
    home: o.home,
    integration: o.integration,
  }, fil)
}

/** Label units: context clues, fact and opinion, figures of speech, tayutay. */
interface LabelParts {
  competency: string
  can: [string, string, string]
  what: string
  sort: string
  write: string
  stretch: string
  home: string
  integration: string
}
function labelPlan(skill: Skill, c: any, o: LabelParts): Plan {
  const fil = c?.lang === 'fil' || skill.subject === 'fil'
  const kinds = arr(c?.kinds).filter((k: any) => typeof k?.name === 'string')
  const items = arr(c?.items).filter((x: any) => typeof x?.s === 'string')
  const names = kinds.length ? kinds.map((k: any) => k.name).join(', ') : o.what
  const example = (k: any): string => str(items.find((x: any) => x.l === k?.id)?.s, '')
  const shown = kinds.map((k: any) => (example(k) ? `${k.name}: "${example(k)}"` : '')).filter(Boolean)
  const mixed = items.slice(0, 40).filter((_: any, i: number) => i % 5 === 0).map((x: any) => x.s).slice(0, 6)
  return plan(skill, {
    competency: o.competency,
    can: o.can,
    days: [
      {
        title: fil ? 'Kilalanin ang bawat uri' : 'Meet each kind',
        pre: `${fil ? 'Isulat sa pisara ang isang pangungusap mula sa linggong ito at itanong kung ano ang napansin nila.' : 'Write one sentence from this unit on the board and ask what learners notice.'} ${quick}`,
        i: `teach the kinds one at a time: ${names}. For each, write one example and underline the clue words.${shown.length ? ' Examples from the unit: ' + shown.join('; ') + '.' : ''}`,
        we: `read new sentences aloud. Learners show 1, 2, 3 or 4 fingers for the kind, then one learner points to the clue word that proves it.`,
        you: `copy the four examples into the notebook with each kind's name and its clue words.`,
        close: `"How can you tell ${kinds[0]?.name ?? 'the first kind'} from ${kinds[1]?.name ?? 'the second'}?" Take two answers.`,
        resources: ['Board and chalk', `${lesson(skill)}: the Learn step (each kind with an example, then three tries)`, 'Notebooks'],
        check: 'Note learners who name the kind but cannot point to the clue. They are guessing; seat them near you on Day 2.',
      },
      {
        title: fil ? 'Pag-uuri' : 'Sort the sentences',
        pre: 'Review: learners say each kind and one clue word for it.',
        i: `${o.sort}`,
        we: `groups get strips with sentences${mixed.length ? ` (for example: ${mixed.slice(0, 3).map(quote).join(' ')})` : ''} and sort them into columns, one for each kind. Then they say what each sentence really means.`,
        you: practice('After a wrong answer the app shows the clue; learners read it before trying again.'),
        close: 'Each group reads one sentence it argued about, and how it decided.',
        resources: ['Sentence strips, about 12 per group, copied from the worksheet', `${lesson(skill)}: practice`],
        check: 'Collect one sorted set per group. Look for a kind every group confuses, and reteach it tomorrow at the start.',
      },
      {
        title: fil ? 'Gamitin sa pagsulat' : 'Use it in writing',
        pre: 'Two sentences on the board; learners name the kind on paper.',
        i: `find the same kinds in a real text: a song, a poem, a news item or a page of the reader. Read one aloud and name what you find.`,
        we: 'the class writes one new sentence of each kind together, about the school or the barangay.',
        you: `${practice()} Then, in the notebook: ${o.write}`,
        close: 'Learners trade notebooks; the partner names the kind of each sentence.',
        resources: ['A song, poem or short text the class knows', `${lesson(skill)}: practice`, 'Notebooks'],
        check: 'A learner who can write a correct sentence of each kind understands the unit. Note who could only sort.',
      },
    ],
    warm: fil ? 'Tatlong pangungusap sa pisara; sabihin ng klase ang uri ng bawat isa.' : 'Three sentences on the board; the class names the kind of each.',
    objects: 'the sentence strips and clue words',
    stretch: o.stretch,
    home: o.home,
    integration: o.integration,
  }, fil)
}

function agreementPlan(skill: Skill, c: any): Plan {
  const verbs = arr(c?.verbs).filter((v: any) => typeof v?.base === 'string')
  const v = verbs[0] ?? { base: 'play', s: 'plays', ed: 'played', ing: 'playing' }
  const w = verbs[1] ?? { base: 'cook', s: 'cooks', ed: 'cooked', ing: 'cooking' }
  const one = str(arr(c?.one)[0], 'My sister')
  const many = str(arr(c?.many)[0], 'The children')
  const lc = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)
  return plan(skill, {
    competency: 'Use verbs that agree with their subjects, and the simple past, present and future tenses (with is, are, was, were and has, have), in sentences.',
    can: [
      `Choose the verb that agrees with a one-person subject and a many-person subject (${v.s} or ${v.base}).`,
      'Choose the past, present or future form from a time word such as yesterday, every day or tomorrow.',
      'Find and fix a sentence where the verb does not agree or is in the wrong tense.',
    ],
    days: [
      {
        title: 'One or many?',
        pre: `Learners stand up if a sentence is about one person, and stay seated if it is about many: "${one} sings." "${many} sing." ${quick}`,
        i: `write two columns, ONE and MANY. Under ONE: He ${v.s}. She ${v.s}. ${one} ${v.s}. Under MANY: They ${v.base}. We ${v.base}. ${many} ${v.base}. Circle the -s. Say the rule: with he, she, it or one person, the present verb takes -s. I and you take no -s.`,
        we: `call out subjects (Ana, Ana and Ben, the dog, the dogs, I, you). The class answers with the right form of "${w.base}".`,
        you: 'write four sentences about classmates, two about one person and two about many.',
        close: 'Learners say the rule in their own words to a partner.',
        resources: ['Board and chalk', `${lesson(skill)}: the Learn step (the rule tables, then four tries)`, 'Notebooks'],
        check: 'Check the four sentences. The common slip is "They plays" or "She play"; note who makes it.',
      },
      {
        title: 'Yesterday, today, tomorrow',
        pre: `Quick review: "${one} ___ (${v.base}) every day."`,
        i: `draw a time line: YESTERDAY, EVERY DAY, TOMORROW. Write ${v.ed}, ${v.base}/${v.s}, will ${v.base} under each. Show that the time word tells the tense: "Yesterday, ${lc(one)} ${v.ed}." "Tomorrow, ${lc(many)} will ${v.base}." Then is/are for now and was/were for the past.`,
        we: 'read sentences with a blank. Learners point to the part of the time line, then say the verb.',
        you: practice('Typing the answer is allowed for one-word answers; check spelling of -ed and -ing.'),
        close: 'One learner tells about yesterday, another about tomorrow, using the same verb.',
        resources: ['A time line drawn on manila paper', `${lesson(skill)}: practice`],
        check: 'Note learners who use the -s form after "yesterday" or forget "will". Give them the time line card for Day 3.',
      },
      {
        title: 'Find and fix',
        pre: 'Three sentences on the board, each with one mistake. Learners find them on paper.',
        i: 'show how to check a sentence: find the subject (one or many?), find the time word (past, now or later?), then check the verb.',
        we: 'groups get a short paragraph about a family day with five verb mistakes. They fix them and read the paragraph aloud.',
        you: `${practice()} Then write five sentences about the weekend: two in the past, one now, two in the future.`,
        close: 'Partners check each other\'s five sentences with the three questions.',
        resources: ['The paragraph with mistakes, one copy per group', `${lesson(skill)}: practice`, 'Notebooks'],
        check: 'Read the five sentences. A learner who writes them all correctly is ready for the test.',
      },
    ],
    warm: 'Five sentences read aloud; the class says the right verb for each.',
    objects: 'the ONE and MANY table and the time line',
    stretch: 'Write a short diary entry: what you did yesterday, what you do every day, and what you will do tomorrow, at least eight sentences.',
    home: 'At home, learners tell a family member three things they did yesterday and three things they will do tomorrow, and write them down.',
    integration: 'Filipino: compare with the aspects of the Filipino verb (naglaro, naglalaro, maglalaro). Araling Panlipunan: write about yesterday\'s and tomorrow\'s community events.',
  }, false)
}

function bahagiPlan(skill: Skill, c: any): Plan {
  const ss = arr(c?.sentences).filter((x: any) => typeof x?.s === 'string')
  const s0 = ss[0] ?? { s: 'Masayang naglaro ang mga bata sa malawak na plasa.' }
  const words = (k: string) => arr(s0[k]).filter((w: any) => typeof w === 'string').join(', ')
  const tags = [['Pangngalan', words('png')], ['Panghalip', words('ph')], ['Pandiwa', words('pd')], ['Pang-uri', words('pu')]].filter(t => t[1])
  const more = ss.slice(1, 4).map((x: any) => quote(x.s))
  return plan(skill, {
    competency: 'Natutukoy at nagagamit nang wasto ang pangngalan, panghalip, pandiwa at pang-uri sa pangungusap.',
    can: [
      'Name the part of speech of an underlined word: pangngalan, panghalip, pandiwa or pang-uri.',
      'Find the pangngalan, panghalip, pandiwa or pang-uri in a sentence.',
      'Write sentences that use all four parts of speech.',
    ],
    days: [
      {
        title: 'Pangngalan at panghalip',
        pre: `Ask: "Ano ang pangalan ng mga bagay na nasa mesa mo?" Write the answers. ${quick}`,
        i: 'teach pangngalan (ngalan ng tao, bagay, hayop, lugar, pangyayari) and panghalip (pamalit sa pangngalan: ako, ikaw, siya, kami, tayo, sila, ito, iyan, iyon). Show how "si Ana" becomes "siya".',
        we: `read sentences aloud. Learners clap once for a pangngalan and twice for a panghalip.${more.length ? ' Use: ' + more.slice(0, 2).join(' ') : ''}`,
        you: 'write five sentences about the family, then replace one pangngalan in each with a panghalip.',
        close: 'Learners say three pangngalan they see in the room, and the panghalip for each.',
        resources: ['Board and chalk', 'Word cards: pangngalan in one color, panghalip in another', `${lesson(skill)}: the Learn step`],
        check: 'Watch for learners who mark "ang" or "mga" as pangngalan. Remind them these are not ngalan.',
      },
      {
        title: 'Pandiwa at pang-uri',
        pre: 'Learners act out an action; the class says the pandiwa.',
        i: `teach pandiwa (salitang kilos: tumakbo, nagluto, kumakain) and pang-uri (naglalarawan: malaki, masipag, pula). Tag one sentence fully: "${s0.s}"${tags.length ? ' ' + tags.map(t => `${t[0]}: ${t[1]}`).join('; ') + '.' : ''}`,
        we: 'groups get sentence strips and color each word: blue for pangngalan, green for panghalip, red for pandiwa, yellow for pang-uri. Words that are none of these stay uncolored.',
        you: practice('After a wrong answer, the app explains the part of speech; learners read it before trying again.'),
        close: 'Each group shows one colored strip and explains one word.',
        resources: ['Sentence strips and crayons (four colors)', `${lesson(skill)}: practice`],
        check: 'Collect the strips. Pang-uri and pandiwa are the most often mixed; note who confuses them.',
      },
      {
        title: 'Bumuo ng pangungusap',
        pre: 'One sentence on the board; learners name the part of speech of each word on paper.',
        i: 'show how to build a sentence from four cards: one pangngalan, one panghalip, one pandiwa and one pang-uri.',
        we: 'the class builds three sentences about the school with word cards, then reads them aloud.',
        you: `${practice()} Then write five sentences about the barangay that use all four parts of speech, and underline them in four colors.`,
        close: 'Partners trade notebooks and check the colors.',
        resources: ['Word cards from Day 1 and 2', `${lesson(skill)}: practice`, 'Notebooks and colored pencils'],
        check: 'A learner whose five sentences are correctly colored understands the unit.',
      },
    ],
    warm: 'Tatlong pangungusap sa pisara; tukuyin ng klase ang bawat salitang may kulay.',
    objects: 'the four-color word cards and sentence strips',
    stretch: 'Write a short paragraph describing a favorite place, with at least five pang-uri, and tag every word.',
    home: 'At home, learners list ten things in the kitchen (pangngalan) and a pang-uri for each.',
    integration: 'English: compare with nouns, pronouns, verbs and adjectives. Araling Panlipunan: describe places in the barangay.',
  }, true)
}

function paraPlan(skill: Skill, c: any): Plan {
  const fil = c?.lang === 'fil' || skill.subject === 'fil'
  const ps = arr(c?.paras).filter((x: any) => typeof x?.topic === 'string')
  const p = ps.find((x: any) => x.ordered) ?? ps[0] ?? {}
  const q = ps.find((x: any) => !x.ordered && x !== p) ?? ps[1] ?? {}
  const body = arr(p.body).filter((s: any) => typeof s === 'string')
  const topic = str(p.topic, fil ? 'Madali ang paghuhugas ng pinggan kung may tamang paraan.' : 'Washing the dishes is easy if you follow a few steps.')
  const off = str(q.off, fil ? 'isang pangungusap na hindi tungkol sa paksa' : 'a sentence that is not about the topic')
  const T = fil
    ? { topic: 'pangungusap na pantopiko', end: 'pangwakas na pangungusap', support: 'pansuportang detalye' }
    : { topic: 'topic sentence', end: 'closing sentence', support: 'supporting details' }
  return plan(skill, {
    competency: fil
      ? 'Nakabubuo ng talata na may pangungusap na pantopiko, mga pansuportang detalye na wasto ang pagkakasunod-sunod, at pangwakas na pangungusap.'
      : 'Write a paragraph with a topic sentence, supporting details in logical order, and a closing sentence.',
    can: [
      `Find the ${T.topic} and the ${T.end} of a paragraph.`,
      'Find the sentence that does not belong.',
      'Put the supporting sentences of a how-to or time-order paragraph in order, and write a paragraph of one\'s own.',
    ],
    days: [
      {
        title: fil ? 'Mga bahagi ng talata' : 'The parts of a paragraph',
        pre: `${fil ? 'Ipakita ang isang talata mula sa aklat. Itanong: "Saan nagsisimula at nagtatapos ang talata?"' : 'Show a paragraph from the reader. Ask: "How do you know where a paragraph begins and ends?"'} ${quick}`,
        i: `write a paragraph on the board and label each part: the ${T.topic} ("${topic}"), the ${T.support}${body.length ? ` (${body.slice(0, 2).map(quote).join(' ')} ...)` : ''}, and the ${T.end}. Compare it to a burger: bun, fillings, bun.`,
        we: 'read two more paragraphs from the unit together. Learners stand for the topic sentence and sit for the details.',
        you: `copy one paragraph into the notebook and label its three parts.`,
        close: `Learners say what the ${T.topic} does and what the ${T.end} does.`,
        resources: ['Board and chalk', 'A paragraph written on manila paper', `${lesson(skill)}: the Learn step (build a paragraph by tapping sentences)`],
        check: `Note learners who think the ${T.topic} is always the longest sentence. Show that it is the sentence the others are about.`,
      },
      {
        title: fil ? 'Ayusin ang talata' : 'Put it in order',
        pre: 'Review: three sentences on the board; learners say which one is the topic sentence.',
        i: `show a paragraph with one sentence that does not belong, such as "${off}" Think aloud: "Is this about the topic? No, so it goes out."`,
        we: 'groups get cut-up paragraphs (from the worksheet) and arrange the strips, putting aside the sentence that does not belong. Use signal words: first, next, then, finally / una, pagkatapos, saka, sa huli.',
        you: practice('After a wrong answer the app explains which part was needed.'),
        close: 'Each group reads its paragraph in order, and the sentence it put aside.',
        resources: ['Cut-up paragraphs, one envelope per group', `${lesson(skill)}: practice`],
        check: 'Look at the envelopes: any group that kept the extra sentence needs the "Is this about the topic?" question again.',
      },
      {
        title: fil ? 'Sumulat ng sariling talata' : 'Write your own paragraph',
        pre: 'List possible topics with the class: a chore, a favorite food, a place in the barangay.',
        i: 'plan a paragraph on the board: the topic sentence, three details (numbered), the closing sentence. Then write it.',
        we: 'the class plans one paragraph together and decides the order of the details.',
        you: `${practice()} Then write a paragraph of five to seven sentences on a topic of choice, and underline the topic sentence and the closing sentence.`,
        close: 'Two learners read their paragraphs; the class names the topic sentence.',
        resources: ['Paragraph planner (topic, 3 details, closing) drawn on the board', `${lesson(skill)}: practice`, 'Notebooks'],
        check: 'Read the paragraphs: is there one topic, are the details about it and in order, is there a closing sentence?',
      },
    ],
    warm: fil ? 'Basahin ang isang talata; sabihin ng klase ang pangungusap na pantopiko.' : 'Read one paragraph aloud; the class names its topic sentence.',
    objects: 'the cut-up paragraph strips and the paragraph planner',
    stretch: fil ? 'Sumulat ng dalawang talata tungkol sa iisang paksa, bawat isa ay may sariling pangungusap na pantopiko.' : 'Write two paragraphs about one topic, each with its own topic sentence.',
    home: fil ? 'Sa bahay, isulat ang mga hakbang sa isang gawaing-bahay bilang isang talata, at ipabasa sa kasama sa bahay.' : 'At home, write the steps of a household chore as a paragraph and read it to someone at home.',
    integration: fil ? 'English: the same parts of a paragraph in English. EPP/TLE: write how-to paragraphs for chores and recipes.' : 'Filipino: the same parts in a Filipino talata. EPP/TLE: write how-to paragraphs for chores and recipes.',
  }, fil)
}

function essayPlan(skill: Skill, c: any): Plan {
  const es = arr(c?.essays).filter((e: any) => typeof e?.title === 'string')
  const e = es[0] ?? {}
  const intro = arr(e.intro).filter((s: any) => typeof s === 'string')
  const thesis = str(intro[typeof e.thesis === 'number' ? e.thesis : intro.length - 1], 'Every child should learn to swim.')
  const hook = str(intro[0], 'a question or a surprising fact')
  const second = es[1] ?? {}
  const topics = arr(second.body).map((b: any) => arr(b)[0]).filter((s: any) => typeof s === 'string')
  return plan(skill, {
    competency: 'Identify the parts of an essay: the introduction with a hook and a thesis statement, body paragraphs with topic sentences and details, and the conclusion; plan a short essay.',
    can: [
      'Find the thesis statement of an essay, and the sentence in the conclusion that restates it.',
      'Tell whether a paragraph is the introduction, a body paragraph or the conclusion, and find each body paragraph\'s topic sentence.',
      'Plan and write a short three-part essay.',
    ],
    days: [
      {
        title: 'Introduction and thesis',
        pre: `Ask: "What is the difference between a paragraph and an essay?" ${quick}`,
        i: `read "${str(e.title, 'the first essay')}" aloud. Show the three parts on the board. In the introduction, find the hook ("${hook}") and the thesis ("${thesis}"). Explain: the thesis is the one main point the whole essay supports.`,
        we: 'read two more introductions from the unit. Learners find the hook and the thesis and say what kind of hook it is (question, fact, scene).',
        you: 'write a thesis statement for each of three topics the teacher gives (for example: school uniforms, vegetables, the barangay library).',
        close: 'Learners read one thesis statement aloud; the class says whether it is one clear point.',
        resources: ['Board and chalk, or the essay on manila paper', `${lesson(skill)}: the Learn step (tap each part of an essay)`, 'Notebooks'],
        check: 'Note learners whose thesis is a topic ("Vegetables") instead of a point ("We should eat vegetables every day").',
      },
      {
        title: 'Body paragraphs and conclusion',
        pre: 'Review: one learner says the thesis of yesterday\'s essay.',
        i: `show that each body paragraph starts with a topic sentence that supports the thesis${topics.length ? `, as in "${str(second.title, 'the next essay')}": ${topics.map(quote).join(' ')}` : ''}. Then show the conclusion: it restates the thesis in new words and ends with a final thought.`,
        we: 'groups get an essay cut into its paragraphs, put them in order, and label each: introduction, body or conclusion. Then they draw a line under every topic sentence.',
        you: practice('After a wrong answer the app shows what each part does.'),
        close: 'Each group reads its thesis and its restatement, and says how the words changed.',
        resources: ['Cut-up essays, one envelope per group', `${lesson(skill)}: practice`],
        check: 'Look for groups that put the restated thesis in the introduction. Show the difference: the restatement comes after the reasons.',
      },
      {
        title: 'Plan and write an essay',
        pre: 'Learners list three things they could write an essay about.',
        i: 'fill an essay planner on the board: hook, thesis, two or three topic sentences with two details each, restated thesis, final thought.',
        we: 'the class plans one essay together on a school topic.',
        you: `${practice()} Then plan an essay of one's own with the planner, and write the introduction and one body paragraph.`,
        close: 'Partners read each other\'s plan and check: does every topic sentence support the thesis?',
        resources: ['Essay planner drawn on the board', `${lesson(skill)}: practice`, 'Notebooks'],
        check: 'Read the plans. A learner whose topic sentences all support the thesis understands the structure.',
      },
    ],
    warm: 'Read one introduction aloud; the class names the hook and the thesis.',
    objects: 'the cut-up essays and the essay planner',
    stretch: 'Finish the essay from Day 3: all body paragraphs and a conclusion, then trade with a partner for feedback.',
    home: 'At home, learners interview a family member about a topic from the planner and add one detail they learned.',
    integration: 'Filipino: the parts of a sanaysay (panimula, katawan, wakas). Science and Araling Panlipunan: essays on health, the environment and the community.',
  }, false)
}

function build(skill: Skill, c: any): Plan | null {
  switch (skill.id) {
    case 'g4-main-details': return passagePlan(skill, c, {
      competency: 'Identify the main idea and supporting details of a text read.',
      can: ['Choose the sentence that tells what a passage is mostly about.', 'Find details in the passage, and the detail that supports the main idea.', 'Answer cause, sequence and word-meaning questions using the text.'],
      strategy: 'Teach the main idea as the umbrella: it covers every detail. A detail covers only one part.',
      model: '"Is this choice about the whole passage, or only one sentence? Only one sentence, so it is a detail."',
      look: 'For a main-idea question, test each choice: does it cover every sentence? A choice that is true but tells only one detail is not the main idea.',
      write: 'write the main idea of one passage in one sentence, then list three details that support it.',
      stretch: 'Write a passage of six sentences on a topic of choice, then swap with a partner, who writes its main idea.',
      home: 'At home, read a short text (a label, a notice, a news item) and tell a family member its main idea in one sentence.',
      integration: 'Science and Araling Panlipunan: find the main idea of a paragraph in the science or AP book. Filipino: the same skill as pangunahing ideya.',
    })
    case 'g4-fil-ideya': return passagePlan(skill, c, {
      competency: 'Natutukoy ang pangunahing ideya at mga pansuportang detalye ng tekstong binasa.',
      can: ['Choose the pangungusap that tells the pangunahing ideya of a text.', 'Find the pansuportang detalye that prove it.', 'Answer sanhi at bunga, pagkakasunod-sunod and kahulugan ng salita questions using the text.'],
      strategy: 'Explain pangunahing ideya as a payong: it covers every detalye. A detalye covers only one part.',
      model: '"Saklaw ba nito ang buong teksto, o isang pangungusap lang? Isa lang, kaya detalye ito."',
      look: 'For a pangunahing ideya question, test each choice: does it cover every sentence? A true choice about one sentence only is a detalye.',
      write: 'isulat ang pangunahing ideya ng isang teksto sa isang pangungusap, at tatlong detalyeng sumusuporta rito.',
      stretch: 'Sumulat ng tekstong may anim na pangungusap; ipabasa sa kapareha at ipasulat ang pangunahing ideya nito.',
      home: 'Sa bahay, magbasa ng maikling teksto (paalala, balita, etiketa) at sabihin sa kasama sa bahay ang pangunahing ideya nito.',
      integration: 'English: the same skill as main idea and details. Araling Panlipunan and Science: find the pangunahing ideya of a paragraph in the textbook.',
    })
    case 'g5-text-structure': return passagePlan(skill, c, {
      competency: 'Identify text types (narrative, informational) and text structures (sequence, cause and effect, compare and contrast, problem and solution, description), using signal words.',
      can: ['Tell whether a text is narrative or informational.', 'Name the structure of a passage or paragraph from its signal words.', 'Answer detail, sequence and cause questions using the structure.'],
      strategy: 'Draw a graphic organizer for each structure: a chain for sequence, arrows for cause and effect, a Venn diagram for compare and contrast, problem-arrow-solution, and a web for description.',
      model: '"I see first, next, then, finally: these are sequence words, so I use the chain."',
      look: 'Circle the signal words in a passage. Show that a passage can mention a reason in passing and still be organized as a sequence: name the pattern that organizes most of it.',
      write: 'fill a graphic organizer for one passage, then write three sentences on a topic of choice using the signal words of one structure.',
      stretch: 'Write two short paragraphs on the same topic (for example, rice) using two different structures.',
      home: 'At home, find a recipe, a news item or a product label and tell a family member which structure it uses.',
      integration: 'Science: cause and effect and compare-and-contrast in science texts. Araling Panlipunan: sequence in history.',
    })
    case 'g5-fil-kuwentong-bayan': return passagePlan(skill, c, {
      competency: 'Nakikilala ang alamat, pabula at kuwentong-bayan; natutukoy ang tauhan, tagpuan, mahahalagang pangyayari at aral ng kuwento.',
      can: ['Tell whether a story is an alamat, a pabula or a kuwentong-bayan.', 'Identify the tauhan, tagpuan, katangian ng tauhan and the order of events.', 'State the aral of a story and connect it to real life.'],
      strategy: 'Teach the three kinds: alamat (pinagmulan ng isang bagay o lugar), pabula (mga hayop na kumikilos at nagsasalita gaya ng tao, may aral), kuwentong-bayan (kuwento ng mga karaniwang tao sa isang pook, ipinapasa nang pasalita).',
      model: '"Nagsasalita ang mga hayop at may aral sa dulo: pabula ito."',
      look: 'For an aral question, the right choice fits what happened to the tauhan. A choice that sounds good but does not match the story is wrong.',
      write: 'isulat ang aral ng isang kuwento at isang pagkakataon sa sariling buhay na angkop ito.',
      stretch: 'Interbyuhin ang isang nakatatanda tungkol sa isang alamat o kuwentong-bayan ng inyong lugar at isalaysay ito sa klase.',
      home: 'Sa bahay, ikuwento ang isa sa mga binasa sa kasama sa bahay at itanong kung may alam silang katulad na kuwento.',
      integration: 'Araling Panlipunan: mga kuwento at kultura ng iba\'t ibang rehiyon. Edukasyon sa Pagpapakatao: ang aral ng bawat kuwento. English: folk tales and fables.',
    })
    case 'g6-inference': return passagePlan(skill, c, {
      competency: 'Make inferences and draw conclusions from a text, and identify the author\'s purpose (to inform, to persuade, to entertain).',
      can: ['Make an inference about feelings, reasons and what will happen next, from text clues and what one knows.', 'Draw a conclusion that every clue in the text supports.', 'Identify the author\'s purpose, and the words that show it.'],
      strategy: 'Write the formula on the board: text clue + what I know = inference. Then the three purposes: inform (facts), persuade (asks you to agree or act), entertain (a story or a joke).',
      model: '"She held her ticket so tightly it crumpled. I know people grip things when they are nervous. So she is nervous."',
      look: 'Show that a wrong inference is often possible in real life but has no clue in the text. Ask for the clue every time.',
      write: 'for one passage, fill a three-column chart: clue from the text, what I know, my inference. Then name the author\'s purpose with one reason.',
      stretch: 'Write a short scene that shows a feeling without naming it; a partner infers the feeling and names the clues.',
      home: 'At home, look at three advertisements or notices and tell a family member each one\'s purpose.',
      integration: 'Filipino: hinuha at layunin ng may-akda. Araling Panlipunan: purpose of news, notices and letters to officials. Science: drawing conclusions from observations.',
    })
    case 'g6-fil-hinuha': return passagePlan(skill, c, {
      competency: 'Nakabubuo ng hinuha at konklusyon mula sa tekstong binasa, at natutukoy ang layunin ng may-akda (magbigay ng impormasyon, manghikayat, manlibang).',
      can: ['Makabuo ng hinuha tungkol sa damdamin, dahilan at susunod na mangyayari mula sa mga palatandaan.', 'Makabuo ng konklusyong sinusuportahan ng lahat ng detalye.', 'Matukoy ang layunin ng may-akda at ang mga salitang nagpapakita nito.'],
      strategy: 'Isulat sa pisara: palatandaan sa teksto + alam ko na = hinuha. Then the three layunin: magbigay ng impormasyon, manghikayat, manlibang.',
      model: '"May karatulang Maligayang Pagbabalik, Tatay. Alam kong ganito ang sinusulat kapag may umuuwi mula sa malayo. Kaya darating ang kanyang tatay."',
      look: 'Ipakita na ang maling hinuha ay maaaring mangyari sa totoong buhay pero walang palatandaan sa teksto. Itanong palagi: nasaan ang palatandaan?',
      write: 'gumawa ng tsart: palatandaan sa teksto, alam ko na, aking hinuha. Isulat din ang layunin ng may-akda at isang dahilan.',
      stretch: 'Sumulat ng maikling eksena na nagpapakita ng damdamin nang hindi ito binabanggit; huhulaan ito ng kapareha.',
      home: 'Sa bahay, tumingin ng tatlong patalastas o paalala at sabihin sa kasama sa bahay ang layunin ng bawat isa.',
      integration: 'English: inference and author\'s purpose. Araling Panlipunan: mga balita at liham sa pamahalaan. Science: pagbuo ng konklusyon mula sa obserbasyon.',
    })
    case 'g5-context-clues': return labelPlan(skill, c, {
      competency: 'Infer the meaning of unfamiliar words using context clues: synonym, antonym, definition and example.',
      can: ['Name the kind of context clue in a sentence.', 'Find the clue words that point to the meaning.', 'Choose the meaning of an unfamiliar word from its context.'],
      what: 'synonym, antonym, definition and example clues',
      sort: 'model with a word nobody knows yet: cover it, read the sentence without it, and guess what kind of word fits. Then find the clue words (or, but, such as, which means) that confirm the meaning.',
      write: 'write four sentences, each with a hard word and one kind of clue, and underline the clue.',
      stretch: 'Find five unfamiliar words in a science or AP lesson, write the clue that helped, and check the meaning in a dictionary.',
      home: 'At home, find one unfamiliar word in a text and explain to a family member how the sentence helped you understand it.',
      integration: 'Filipino: the same skill as palatandaang kontekstuwal. Science and Araling Panlipunan: new words in content texts.',
    })
    case 'g5-fil-konteksto': return labelPlan(skill, c, {
      competency: 'Nabibigyang-kahulugan ang mga salitang hindi pamilyar gamit ang mga palatandaang kontekstuwal: kasingkahulugan, kasalungat, depinisyon at halimbawa.',
      can: ['Matukoy ang uri ng palatandaang kontekstuwal sa pangungusap.', 'Mahanap ang mga salitang palatandaan.', 'Mapili ang kahulugan ng salita batay sa konteksto.'],
      what: 'kasingkahulugan, kasalungat, depinisyon at halimbawa',
      sort: 'magmodelo gamit ang isang salitang hindi pa alam ng klase: takpan ito, basahin ang pangungusap nang wala ito, at hulaan ang angkop na salita. Pagkatapos, hanapin ang mga palatandaan (o, ngunit, tulad ng, ay) na nagpapatunay sa kahulugan.',
      write: 'sumulat ng apat na pangungusap, bawat isa ay may mahirap na salita at isang uri ng palatandaan; salungguhitan ang palatandaan.',
      stretch: 'Humanap ng limang bagong salita sa aralin sa Araling Panlipunan o Agham, isulat ang palatandaang nakatulong, at tingnan sa diksiyonaryo.',
      home: 'Sa bahay, humanap ng isang di-pamilyar na salita sa isang teksto at ipaliwanag sa kasama sa bahay kung paano nakatulong ang pangungusap.',
      integration: 'English: context clues. Araling Panlipunan at Agham: mga bagong salita sa aralin.',
    })
    case 'g5-fact-opinion': return labelPlan(skill, c, {
      competency: 'Distinguish fact from opinion in sentences and short texts.',
      can: ['Tell whether a sentence is a fact or an opinion.', 'Name the words that signal an opinion (best, should, I think, beautiful).', 'Say how a fact could be checked.'],
      what: 'fact and opinion',
      sort: 'model the test for a fact: "How could I prove this? By counting, measuring, or checking a record." If there is no way to prove it and people could disagree, it is an opinion. Circle opinion words.',
      write: 'write three facts and three opinions about the school, and next to each fact, how it could be checked.',
      stretch: 'Read a short advertisement or editorial and list its facts and its opinions in two columns.',
      home: 'At home, listen to a radio or TV advertisement and tell a family member one fact and one opinion in it.',
      integration: 'Araling Panlipunan: facts and opinions in news. Science: facts are what we can observe and measure. Filipino: katotohanan at opinyon.',
    })
    case 'g6-figures': return labelPlan(skill, c, {
      competency: 'Identify and explain figures of speech: simile, metaphor, personification and hyperbole.',
      can: ['Name the figure of speech in a sentence.', 'Find the words that make the comparison or the exaggeration.', 'Say what the sentence really means in plain words.'],
      what: 'simile, metaphor, personification and hyperbole',
      sort: 'model with two sentences side by side: "Her hands were as soft as cotton." and "Her hands were cotton." Show that both compare, but only the simile uses like or as. Then show that personification gives a human action to a thing, and that hyperbole is an exaggeration nobody takes literally.',
      write: 'write one sentence of each figure about the weather or the school, and its plain meaning underneath.',
      stretch: 'Find figures of speech in a song or a poem the class knows (name it, do not copy it out), and explain what each means.',
      home: 'At home, listen for figures of speech in conversations or on the radio, and write down two.',
      integration: 'Filipino: tayutay (pagtutulad, pagwawangis, pagsasatao, pagmamalabis). MAPEH: figures of speech in songs. Science: personification of nature in poems about weather.',
    })
    case 'g6-fil-tayutay': return labelPlan(skill, c, {
      competency: 'Natutukoy at naipaliliwanag ang mga tayutay: pagtutulad, pagwawangis, pagsasatao at pagmamalabis.',
      can: ['Matukoy ang uri ng tayutay sa pangungusap.', 'Mahanap ang mga salitang naghahambing o nagpapalabis.', 'Maipaliwanag ang tunay na kahulugan ng pangungusap.'],
      what: 'pagtutulad, pagwawangis, pagsasatao at pagmamalabis',
      sort: 'ipakita nang magkatabi: "Parang yelo sa lamig ang kamay ni Lola." at "Yelo ang kamay ni Lola." Parehong naghahambing, pero ang pagtutulad lamang ang gumagamit ng parang o tulad ng. Ipakita rin na ang pagsasatao ay nagbibigay ng kilos ng tao sa bagay, at ang pagmamalabis ay pinalabis na pahayag.',
      write: 'sumulat ng tig-isang pangungusap ng bawat tayutay tungkol sa panahon o sa paaralan, at ang tunay na kahulugan nito sa ilalim.',
      stretch: 'Humanap ng mga tayutay sa isang awit o tula na kilala ng klase (banggitin lamang, huwag kopyahin) at ipaliwanag ang kahulugan.',
      home: 'Sa bahay, makinig ng mga tayutay sa usapan o sa radyo at isulat ang dalawa.',
      integration: 'English: figures of speech. MAPEH: mga tayutay sa awit. Araling Panlipunan: mga tayutay sa mga talumpati ng ating mga bayani.',
    })
    case 'g4-agreement': return agreementPlan(skill, c)
    case 'g4-fil-bahagi': return bahagiPlan(skill, c)
    case 'g4-paragraph':
    case 'g4-fil-talata': return paraPlan(skill, c)
    case 'g6-essay': return essayPlan(skill, c)
    default: return null
  }
}

/** 5-day plan for this band's skills; null for any other skill. Never throws. */
export function g46ReadPlan(skill: Skill, content: any): Plan | null {
  try {
    return build(skill, content)
  } catch {
    try { return build(skill, {}) } catch { return null }
  }
}
