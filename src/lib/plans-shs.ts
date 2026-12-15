// Weekly teacher lesson plans for the Senior High units (Grades 11 and 12), in the same ILAW layout as plans.ts.
// Older learners work from worked examples instead of objects: Day 1 the ideas and a worked example, Day 2 guided
// practice, Day 3 applying it to a real task, Day 4 the unit test, Day 5 reteach and stretch.
// Competencies are in plain words; the teacher writes the official code from the curriculum guide beside them.
import { passOf, QUICK_CHECK, sizesFor } from './mastery'
import { lastDays, type Plan } from './plans'
import type { Skill } from './skills'

interface Parts {
  area: string
  competency: string
  can: [string, string, string]
  warm: string
  /** What the teacher goes back to on Day 5 with learners below the pass mark. */
  objects: string
  /** Day 1: I do, we do, you do. */
  learn: [string, string, string]
  learnCheck: string
  /** Day 2: I do and we do; the you do is the app practice. */
  guide: [string, string]
  guideCheck: string
  /** Day 3: a real task. */
  apply: [string, string, string]
  applyCheck: string
  resources: string[]
  home: string
  stretch: string
  integration: string
  oral?: string
}


function plan(skill: Skill, p: Parts): Plan {
  return {
    area: p.area,
    competency: p.competency,
    objectives: [...p.can, `Score ${passOf(sizesFor(skill.stage).test)} of ${sizesFor(skill.stage).test} or better on the unit test.`],
    days: [
      {
        title: 'Key ideas',
        pre: `${p.warm} Then the quick check: ${QUICK_CHECK} questions on phones, or on the board for learners with no device. A learner with all ${QUICK_CHECK} right can go straight to the stretch work.`,
        flow: [`I do: ${p.learn[0]}`, `We do: ${p.learn[1]}`, `You do: ${p.learn[2]}`, 'Close: each learner writes one sentence: "Today I learned that…" and one question they still have.'],
        resources: [`MangoMeow lesson "${skill.title}": the Learn step (key ideas, a worked example shown one step at a time, then one to try)`, ...p.resources],
        check: p.learnCheck,
      },
      {
        title: 'Guided practice',
        pre: 'Read three of yesterday\'s questions aloud and answer the most common one together.',
        flow: [
          `I do: ${p.guide[0]}`,
          `We do: ${p.guide[1]}`,
          `You do: practice, ${sizesFor(skill.stage).practice} questions with hints on phones, or the printed worksheet. After each wrong answer, learners read the worked solution before moving on.`,
          'Close: pairs compare one question they got wrong and explain the right reasoning to each other.',
        ],
        resources: [`MangoMeow practice for "${skill.title}"`, 'Printed worksheet (new questions each time it is opened) and its answer key', 'Board and chalk'],
        check: p.guideCheck,
      },
      {
        title: 'Apply it',
        pre: 'Ask: "Where would you meet this outside school, in work, in college or at home?" Take three answers.',
        flow: [`I do: ${p.apply[0]}`, `We do: ${p.apply[1]}`, `You do: ${p.apply[2]}`, 'Close: two or three learners share their work; the class names one strength of each.'],
        resources: [...p.resources, `MangoMeow practice for "${skill.title}" for anyone who finishes early`],
        check: p.applyCheck,
      },
      ...lastDays(skill, { warm: p.warm, objects: p.objects, stretch: p.stretch, oral: p.oral }),
    ],
    integration: p.integration,
    extended: [p.home, 'Learners with a phone at home: the lesson, practice and review work with no mobile data once the weekly pack is saved.', 'Send the worksheet home for learners who were absent.'],
  }
}

/** Titles of the passages in a reading pack, for the plan's resources. Never throws. */
function titles(content: any, n: number): string {
  const ps = Array.isArray(content?.passages) ? content.passages : []
  const t = ps.map((p: any) => (typeof p?.title === 'string' ? p.title : '')).filter(Boolean).slice(0, n)
  return t.length ? t.map((x: string) => `"${x}"`).join(', ') : 'the passages in this week\'s pack'
}

/** Names of the question groups in a bank pack. Never throws. */
function groups(content: any): string {
  const gs = Array.isArray(content?.groups) ? content.groups : []
  const t = gs.map((g: any) => (typeof g?.name === 'string' ? g.name.toLowerCase() : '')).filter(Boolean)
  return t.length ? t.join(', ') : 'the topics in this week\'s pack'
}

const genMath = 'General Mathematics (Grade 11 core)'
const college = 'College readiness (Grade 12)'
const ec = 'Effective Communication (Grade 11 core, English)'
const mk = 'Mabisang Komunikasyon (Grade 11 core, Filipino)'
const gs = 'General Science (Grade 11 core)'

/** The plan for one Senior High unit, or null for any other skill. */
export function shsPlan(skill: Skill, content: any): Plan | null {
  switch (skill.id) {
    case 'g11-functions':
      return plan(skill, {
        area: genMath,
        competency: 'Represents real situations with functions; evaluates, composes and finds inverses of functions; works with piecewise functions and rates of change.',
        can: ['Evaluate a function, including a shifted or composed one, for a given value.', 'Find the inverse of a one-to-one linear function and use it to undo a function.', 'Use a piecewise function to work out a real charge such as a fare or a bill.'],
        warm: 'Write f(x) = 2x + 3 on the board and ask three learners for f(0), f(1) and f(−2).',
        objects: 'the function machine drawing (input → rule → output) and the worked examples',
        learn: ['draw a "function machine": a number goes in, the rule acts, one number comes out. Evaluate f(x) = x² − 3x for x = 4 and x = −1, writing every substitution in brackets.', 'the class composes f(g(2)) step by step: first the inside function, then the outside one. Then swap the order and compare.', 'in pairs, find the inverse of f(x) = 3x − 5 by swapping x and y and solving, then check that f⁻¹(f(4)) = 4.'],
        learnCheck: 'Look at how learners substitute negative numbers. Forgetting the brackets around −1 is the usual slip; note who needs it reteaching.',
        guide: ['work one piecewise question: a tricycle fare of a fixed amount for the first kilometer plus a rate for each extra kilometer. Show which piece applies before computing.', 'learners vote on which piece of a piecewise rule applies to each of five inputs, then compute the outputs together.'],
        guideCheck: 'Collect the worksheets. Sort them: substitution errors, order of composition errors, and choosing the wrong piece. Reteach each group briefly tomorrow.',
        apply: ['show a barangay water bill with a fixed charge for the first 10 cubic meters and a rate per cubic meter after that.', 'the class writes the bill as a piecewise function and finds the charge for 8, 10 and 15 cubic meters.', 'each group writes a piecewise rule for a real charge they know (load promos, parking, a printing shop) and swaps it with another group to evaluate.'],
        applyCheck: 'Each group\'s rule should give one output for each input and match the real charge. Check that the pieces meet at the boundary.',
        resources: ['Board and chalk', 'A copy of a real water or electric bill (names covered)'],
        home: 'Find a charge at home that has a fixed part and a per-unit part (water, electricity, load). Write it as a function.',
        stretch: 'find the domain of a function with a square root or a fraction, and explain which inputs are not allowed and why.',
        integration: 'Araling Panlipunan and Entrepreneurship: utility rates and fares are set by rules that can be written as functions; reading them helps families check their bills.',
      })
    case 'g11-interest':
      return plan(skill, {
        area: genMath,
        competency: 'Solves problems on simple and compound interest, present and future value, loans and simple annuities, and explains basic financial terms.',
        can: ['Compute simple interest and maturity value with I = Prt.', 'Compute compound interest and present value with F = P(1 + r)ⁿ, using the right number of periods.', 'Explain terms such as principal, rate, term, annuity and amortization in their own words.'],
        warm: 'Ask: "You lend a friend ₱1,000 and ask for ₱1,100 after a month. What is the interest? What is the rate?"',
        objects: 'the two formulas on a chart (I = Prt and F = P(1 + r)ⁿ) and the worked examples',
        learn: ['work a simple interest problem (₱20,000 at 5% a year for 3 years), then the same money at 5% compounded yearly. Put the two answers side by side.', 'fill a table year by year for compound interest, so learners see interest earning interest.', 'pairs compute the maturity value of a cooperative savings deposit, first simple, then compounded quarterly, and explain the difference.'],
        learnCheck: 'Watch for rates left as whole numbers (5 instead of 0.05) and for years not changed to periods when interest is compounded more than once a year.',
        guide: ['solve for present value: how much to deposit now to have ₱50,000 for college in 4 years. Show that it is the compound interest formula run backwards.', 'the class solves a loan problem together, naming principal, rate, term and interest aloud before computing.'],
        guideCheck: 'Note learners who confuse future and present value. Ask them: "Is the money now or later?"',
        apply: ['bring two real offers (a bank savings rate and a lending app\'s rate, names covered) and compare what ₱10,000 becomes or costs in one year.', 'the class lists the questions to ask before borrowing: rate per month or per year, fees, total to repay.', 'groups prepare a one-page guide for their families: "Before you borrow", with one worked example.'],
        applyCheck: 'Check the worked example in each guide, and that the guide warns about monthly rates that look small.',
        resources: ['Board and chalk', 'Calculators, or phone calculators', 'Two real interest offers with names covered'],
        home: 'Ask a family member about a loan, a paluwagan or a savings account they know. Work out the interest together.',
        stretch: 'compute the future value of a simple annuity (equal deposits each period) and compare it with one lump-sum deposit.',
        integration: 'Entrepreneurship and Values Education: interest is the price of money. Knowing it protects families from loans with hidden costs.',
      })
    case 'g11-logic':
      return plan(skill, {
        area: genMath,
        competency: 'Identifies propositions, uses logical connectives and truth values, forms the converse, inverse and contrapositive, and tells valid arguments from fallacies.',
        can: ['Tell a proposition from a question, command or opinion.', 'Find the truth value of a compound proposition and of a conditional.', 'Decide whether an argument is valid, naming the form (modus ponens, modus tollens) or the fallacy.'],
        warm: 'Read four sentences aloud ("Manila is in Luzon." "Close the door." "Is it raining?" "7 is even.") and ask which can be true or false.',
        objects: 'the truth table chart for and, or, if–then and the worked examples',
        learn: ['define a proposition, then build the truth table for "p and q", "p or q" and "if p then q" with the class.', 'the class decides the truth value of five compound statements about numbers (for example "7 is prime and 9 is even").', 'pairs write the converse, inverse and contrapositive of "If it rains, the game is cancelled" and say which one means the same as the original.'],
        learnCheck: 'Many learners think "if p then q" is false whenever p is false. Note who does; reteach with the promise example (a promise is only broken when p is true and q is false).',
        guide: ['show modus ponens and modus tollens with everyday statements, then the two common fallacies (affirming the consequent, denying the antecedent).', 'the class judges six short arguments, holding up V for valid or F for fallacy, and explains each.'],
        guideCheck: 'Collect answers on the six arguments. A learner who misses the fallacies needs the "If it rains, the road is wet. The road is wet. So…?" example again.',
        apply: ['bring three claims from ads or social media posts written as "if… then…" (for example "If you use this soap, you will have clear skin").', 'the class rewrites each as p → q and asks: does the ad want us to affirm the consequent?', 'groups find or write one argument from daily life and test whether it is valid.'],
        applyCheck: 'Each group should name the form of its argument correctly and explain why it is valid or not.',
        resources: ['Board and chalk', 'Short printed ads or posts (no personal data)'],
        home: 'Listen for an "if… then" argument at home, on TV or online. Write it down and decide if it is valid.',
        stretch: 'show with a truth table that "if p then q" and "if not q then not p" always have the same truth value.',
        integration: 'Media literacy and Effective Communication: logic helps learners spot persuasive but invalid arguments in ads, posts and speeches.',
      })
    case 'g11-statistics':
      return plan(skill, {
        area: genMath,
        competency: 'Computes and interprets measures of center and spread, reads bar and line graphs, and draws simple conclusions from data.',
        can: ['Find the mean, median, mode and range of a small data set.', 'Compare the spread of two data sets and interpret a standard deviation or z-score.', 'Read a bar or line graph and answer questions about percent, change and trend.'],
        warm: 'Ask five learners how many minutes it takes them to get to school. Write the numbers on the board.',
        objects: 'the class data on the board and the worked examples',
        learn: ['use the warm-up data to find the mean, median, mode and range, saying what each one tells us.', 'the class adds one very large value (a learner who lives far away) and sees which measure changes most.', 'pairs make up two sets of five scores with the same mean but different spreads, and explain the difference.'],
        learnCheck: 'Check that learners sort the data before finding the median, and that they take the middle two values\' mean when the count is even.',
        guide: ['read a bar graph of a class survey: find a percent of the total, a difference, and the mode. Then a line graph of monthly sales: find the greatest increase.', 'the class computes a standard deviation for a five-value set in a table (value, difference from the mean, square), then a z-score.'],
        guideCheck: 'Note learners who read the wrong bar or the wrong month. Ask them to point to the value before computing.',
        apply: ['run a short class survey (for example, hours of sleep or minutes of travel).', 'the class makes a bar or line graph of the results and writes three true statements about it.', 'groups write a short report: center, spread, one graph, and one recommendation based on the data.'],
        applyCheck: 'Each report should use the right measure of center (median when there is an extreme value) and make no claim the data cannot support.',
        resources: ['Graphing paper or squared notebooks', 'Calculators', 'Board and chalk'],
        home: 'Track one number for a week at home (rice used, minutes of study, fare spent). Find its mean and range.',
        stretch: 'explain why the median is often used for incomes, using an example with one very high income.',
        integration: 'Science and Araling Panlipunan: reading graphs of rainfall, prices and population is a skill every citizen uses.',
      })
    case 'g11-ec-reading':
      return plan(skill, {
        area: ec,
        competency: 'Reads academic and functional texts critically: identifies purpose, claims and evidence, tells fact from opinion, makes inferences, and follows the structure of a text.',
        can: ['State the purpose of a text and who it is written for.', 'Find the writer\'s claim and the evidence that supports it, and tell fact from opinion.', 'Make an inference that the text supports, and use signal words to follow its structure.'],
        warm: 'Show three short texts (a notice, an ad, a recipe) and ask: "Why was each one written?"',
        objects: `two of this week's texts (${titles(content, 2)}) and the claim–evidence chart`,
        learn: [`read one text aloud (${titles(content, 1)}). Think aloud: "What kind of text is this? Who is it for? What does the writer want me to do or believe?"`, 'the class fills a two-column chart: claim on the left, evidence on the right. Cross out any sentence that is true but does not support the claim.', 'pairs sort ten sentences from the texts into fact and opinion and explain the words that gave the opinions away (should, best, a loss).'],
        learnCheck: 'Note learners who choose any true sentence as evidence. Ask them: "Does this sentence make the claim more believable?"',
        guide: ['model an inference question: underline the clues in the text and show why one answer needs fewer guesses than the others.', `the class reads ${titles(content, 3)} and answers the questions together, pointing to the paragraph for each answer.`],
        guideCheck: 'Ask each learner to show the paragraph that supports their answer. Answers with no paragraph behind them are guesses.',
        apply: ['bring a real functional text: a barangay notice, a job posting or a warranty card (names covered).', 'the class writes three questions about it: one on purpose, one on a detail, one inference.', 'groups swap texts and questions, answer them, and check each other\'s answers against the text.'],
        applyCheck: 'Check that each group\'s inference question has one answer the text clearly supports.',
        resources: ['Printed copies of this week\'s texts', 'Real notices, job posts or warranty cards with names covered'],
        home: 'Read one notice, label or post at home. Write its purpose in one sentence and one fact and one opinion from it.',
        stretch: 'compare two texts on the same topic (for example an editorial and a research summary) and explain which gives stronger evidence.',
        integration: 'Araling Panlipunan and Science: the same reading skills help learners judge news, notices and research summaries.',
      })
    case 'g11-ec-writing':
      return plan(skill, {
        area: ec,
        competency: 'Writes and revises paragraphs and short essays with a clear thesis, unity and coherence, correct sentences and the right register.',
        can: ['Write a specific, arguable thesis statement.', 'Use transitions to connect ideas, and remove sentences that break a paragraph\'s unity.', 'Revise sentences for agreement, parallel structure and wordiness, and choose a formal or informal register to fit the purpose.'],
        warm: 'Write "Technology has changed the world." on the board. Ask: "Could you write a two-page essay that proves this? Why is it hard?"',
        objects: `the thesis checklist (specific, arguable, one sentence) and this week's examples on ${groups(content)}`,
        learn: ['turn a topic into a thesis step by step: topic (school canteens) → question (what should change?) → claim with a reason.', 'the class rewrites three weak theses (a fact, a question, an announcement) into strong ones.', 'each learner writes a thesis for an essay on a school or barangay issue, and a partner checks it against the checklist.'],
        learnCheck: 'Collect the theses. Sort them: announcements ("This essay is about…"), plain facts, and real claims. Read two good ones aloud tomorrow.',
        guide: ['show a paragraph with one sentence that wanders off topic and no transitions. Fix it aloud: cut the sentence, add "as a result", "however", "for example".', 'the class revises five sentences on the board: a run-on, a non-parallel list, a subject–verb error, a dangling modifier and a wordy sentence.'],
        guideCheck: 'Note which revision type each learner misses on the practice. Group learners by error for tomorrow.',
        apply: ['show the same request written two ways: a text message to a friend and a formal letter to the principal.', 'the class lists what changes: greeting, contractions, slang, closing.', 'each learner writes a 150-word formal paragraph with their thesis from Day 1, then revises it with a partner using the checklist.'],
        applyCheck: 'Check each paragraph for a clear thesis, at least two transitions, no off-topic sentence and a formal register.',
        resources: ['Board and chalk', 'Paper for drafts', 'A printed revision checklist (thesis, unity, transitions, agreement, register)'],
        home: 'Write a formal email to a teacher or barangay official asking for information (do not send it). Bring it to class.',
        stretch: 'write a counterargument paragraph for your essay and answer it, as in a position paper.',
        integration: 'Mabisang Komunikasyon and Filipino: the same thesis, unity and register rules apply to akademikong pagsulat in Filipino.',
      })
    case 'g11-mk-teksto':
      return plan(skill, {
        area: mk,
        competency: 'Nakikilala ang uri at layunin ng teksto (impormatibo, deskriptibo, persuweysib, naratibo, argumentatibo, prosidyural) at nasasagot ang mga tanong tungkol sa detalye, hinuha at pangunahing ideya. (Identifies the type and purpose of a text and answers questions on detail, inference and main idea.)',
        can: ['Name the type of a text (impormatibo, deskriptibo, persuweysib, naratibo, argumentatibo, prosidyural) and give the clues.', 'State the layunin (purpose) of the text and its pangunahing ideya (main idea).', 'Answer detail and inference questions, pointing to the talata (paragraph) that supports the answer.'],
        warm: 'Read aloud the first lines of a recipe, an ad and a news report. Ask: "Ano ang layunin ng bawat isa?"',
        objects: `a chart of the six uri ng teksto with one clue each, and two of this week's texts (${titles(content, 2)})`,
        learn: ['present the six types with one short example each. Underline the clue: data (impormatibo), the senses (deskriptibo), a call to act (persuweysib), characters and events (naratibo), a position with reasons (argumentatibo), steps (prosidyural).', `the class reads ${titles(content, 2)} and names the type of each, giving the clue words.`, 'pairs sort six short texts by type and write one sentence explaining each choice in Filipino.'],
        learnCheck: 'Persuweysib and argumentatibo are often mixed up. Ask: "Umaapela ba sa damdamin, o nagbibigay ng ebidensiya at sinasagot ang kabila?"',
        guide: ['model answering a hinuha (inference) question: underline the clues and reject answers the text does not support.', `the class reads ${titles(content, 3)} and answers the questions together, pointing to the talata for each answer.`],
        guideCheck: 'Ask learners to point to the talata behind each answer. Note who guesses the type from the title alone.',
        apply: ['choose one topic (for example, the palengke or a typhoon) and show how it could be written as each type.', 'the class writes the first two sentences of the topic as a persuweysib and as an impormatibo text.', 'each group writes a short text of one type on a community topic, and another group names the type and its clues.'],
        applyCheck: 'Each group\'s text should show its type\'s main feature clearly. Check that the other group named it with the right clues.',
        resources: ['Printed copies of this week\'s texts', 'Short real texts: a recipe, an ad, a news item, a notice'],
        home: 'Maghanap ng isang teksto sa bahay (label, resibo, balita, patalastas). Isulat kung anong uri ito at bakit.',
        stretch: 'write a short argumentatibo text with a position, two reasons and an answer to the other side.',
        integration: 'Effective Communication (English): the same skills (purpose, claim and evidence, inference) apply to texts in English.',
      })
    case 'g11-mk-wastong':
      return plan(skill, {
        area: mk,
        competency: 'Nagagamit nang wasto ang ng at nang, din/rin at daw/raw, may at mayroon, at mga salitang madalas mapagkamalan, at nakasusulat ng pormal at obhetibong akademikong teksto. (Uses common Filipino forms correctly and writes formal academic text.)',
        can: ['Choose ng or nang correctly and explain the rule.', 'Choose din/rin, daw/raw and may/mayroon by looking at the word before or after.', 'Rewrite an informal sentence in a formal, objective academic register.'],
        warm: 'Write "Tumakbo ___ mabilis ang bata." and "Bumili ___ isda si Lola." Ask the class which word fills each blank, and why.',
        objects: `a rules chart for ng/nang, din/rin, may/mayroon and this week's examples on ${groups(content)}`,
        learn: ['teach ng and nang with one example for each use: ng before a noun or object; nang meaning noong or upang, before an adverb of manner, and between repeated verbs.', 'the class fills ten blanks with ng or nang aloud, giving the rule each time.', 'pairs write two sentences of their own for each use and swap them to check.'],
        learnCheck: 'Note learners who use nang everywhere "to be safe". Give them the noong/upang test: if you can put noong or upang there, it is nang.',
        guide: ['teach din/rin and daw/raw (look at the last sound of the word before) and may/mayroon (look at the word after). Then the word pairs: walisin/walisan, operahin/operahan, pinto/pintuan.', 'the class corrects ten sentences on the board, saying the rule for each.'],
        guideCheck: 'Check whether learners treat words ending in w or y like vowels (ikaw rin, matibay raw). This is the usual gap.',
        apply: ['show an informal paragraph full of balbal and feelings ("Grabe, feeling ko…") and rewrite it as an academic paragraph with a source.', 'the class lists what changed: walang balbal, may batayan, obhetibo, binanggit ang sanggunian.', 'each learner writes a short academic paragraph on a school issue, then checks a partner\'s paragraph for ng/nang, din/rin, may/mayroon and register.'],
        applyCheck: 'Check each paragraph for correct forms and a formal, objective tone. Mark only the forms taught this week.',
        resources: ['Board and chalk', 'A printed rules chart for each learner'],
        home: 'Basahin ang isang post o caption online. Hanapin ang maling gamit ng ng/nang o din/rin, at isulat ang wastong anyo.',
        stretch: 'write a 150-word academic paragraph in Filipino with a thesis and one cited source (author and year).',
        integration: 'Effective Communication (English): thesis, register and revision are taught the same week in English, so learners can compare.',
      })
    case 'g11-gs-earth-life':
      return plan(skill, {
        area: gs,
        competency: 'Explains how Earth\'s subsystems interact, how plate tectonics and weather create hazards in the Philippines, and the basics of cells, energy in living things, heredity and ecosystems.',
        can: ['Explain why the Philippines has many earthquakes, volcanoes and typhoons, and how to stay safe.', 'Name cell parts and their jobs, and relate photosynthesis and respiration.', 'Use a Punnett square and the 10% rule for energy in a food chain.'],
        warm: 'Ask: "What natural hazards has our town had in the last five years? What did people do?"',
        objects: `a world map showing the Ring of Fire, a cell diagram, and this week's examples on ${groups(content)}`,
        learn: ['show the Ring of Fire on a map and explain how plates meeting cause earthquakes and volcanoes. Then the four subsystems: geosphere, hydrosphere, atmosphere, biosphere.', 'the class traces one typhoon\'s effects through all four subsystems (rain, floods, landslides, crops).', 'pairs make a safety card: what to do before, during and after an earthquake, and the warning signs of a tsunami.'],
        learnCheck: 'Check that safety cards say duck, cover and hold (not run outside during shaking) and move to high ground when the sea pulls back.',
        guide: ['draw a plant cell and an animal cell; then show photosynthesis and respiration as two halves of one cycle.', 'the class works two Punnett squares (Tt × Tt and Tt × tt) and one food-chain energy question together.'],
        guideCheck: 'Note learners who forget that each Punnett box is 25%, or who subtract 10% instead of keeping 10% in the energy questions.',
        apply: ['bring the barangay or school hazard map (or draw one from memory of local floods).', 'the class marks safe and unsafe areas and the evacuation route.', 'groups write a one-page preparedness guide for their own street, using what they learned about typhoons, floods and earthquakes.'],
        applyCheck: 'Each guide should name a real local hazard, a safe place and the right actions. Check the science behind each step.',
        resources: ['A world map or a drawn map of the Ring of Fire', 'Cell diagrams', 'The barangay hazard map if available'],
        home: 'Check your family\'s go-bag or make a list of what it needs. Talk about where you would meet after an earthquake.',
        stretch: 'explain why the eye of a typhoon is calm and why it is dangerous to go out when it passes.',
        integration: 'Araling Panlipunan and Disaster Readiness: the science of hazards is the base of the community\'s preparedness plans.',
      })
    case 'g11-gs-sts':
      return plan(skill, {
        area: gs,
        competency: 'Evaluates scientific claims using evidence, designs fair tests, tells correlation from causation, judges sources, and discusses Philippine science and technology and its ethical questions.',
        can: ['Tell a testable claim from an opinion, and judge the strength of evidence.', 'Name the independent, dependent and controlled variables in a fair test, and explain the control group.', 'Explain why correlation does not prove causation, and choose reliable sources.'],
        warm: 'Read a made-up post: "This herbal drink cures all diseases! Share now!" Ask: "What would you need to see before you believe it?"',
        objects: `a fair-test planning sheet and this week's examples on ${groups(content)}`,
        learn: ['explain testable claims and evidence: an observation, a hypothesis, a fair test, and why results must be repeatable.', 'the class plans a fair test of "salt water slows mung bean sprouting": the variable changed, the one measured, the ones kept the same, and the control.', 'pairs plan their own fair test of a simple claim, using the planning sheet.'],
        learnCheck: 'Check each plan changes only one variable and has a control group. Note pairs who change two things at once.',
        guide: ['show the ice cream and drowning example: two things rise together because hot weather causes both. Then show how to check sources: author, date, evidence, who gains.', 'the class judges five claims and five sources, giving a reason for each.'],
        guideCheck: 'Note learners who accept popularity (many likes, many shares) as evidence. Revisit the reliable sources checklist with them.',
        apply: ['present Philippine examples: IRRI rice varieties, geothermal power, mangrove replanting, flood hazard maps.', 'the class discusses one technology\'s benefits and risks, and who should decide.', 'groups research (from the textbook or library) one Philippine science project and present the problem it solves, the evidence it works, and one ethical question.'],
        applyCheck: 'Each presentation should name its sources and separate evidence from opinion.',
        resources: ['Fair-test planning sheets', 'The science textbook or library books', 'Mung beans, cups and salt (optional, for a real test)'],
        home: 'Find one health or science claim online or on TV. Write what evidence would test it.',
        stretch: 'run the mung bean fair test for a week, record the data in a table and graph, and write a conclusion that does not claim more than the data show.',
        integration: 'Statistics in General Mathematics and Media and Information Literacy: evidence, graphs and sources are judged the same way across subjects.',
      })
    case 'g12-numerical':
      return plan(skill, {
        area: college,
        competency: 'Solves number series, quick computation and word problems of the kind found in college entrance tests, accurately and within time.',
        can: ['Find the rule of a number series (differences, ratios, alternating, squares) and the next or missing term.', 'Do quick percent, fraction, ratio and average computations without a calculator.', 'Solve common word problems (work, age, speed, mixtures of coins, discounts) by setting up an equation.'],
        warm: 'Write 3, 7, 15, 31, __ on the board. Give one minute to find the next term and explain the rule.',
        objects: 'the series strategies chart (differences, ratios, alternating, squares) and the worked examples',
        learn: ['show the order of checks for a series: differences, then ratios, then two interleaved series, then squares, cubes and primes.', 'the class solves six series together, saying which check found the rule.', 'pairs make up a series for each other with a hidden rule and swap.'],
        learnCheck: 'Note learners who stop after checking differences only. Remind them of the order of checks.',
        guide: ['model three word problems (work together, ages, average speed) by naming the unknown, writing one equation and checking the answer in the story.', 'the class solves quick computations (15% of 240, ¾ of 64, ratio splits) mentally, explaining shortcuts aloud.'],
        guideCheck: 'Check average speed answers: learners who average the two speeds instead of using total distance over total time need it reteaching.',
        apply: ['set a timed round: 10 questions in 12 minutes, as in an entrance test.', 'the class reviews the round, choosing the fastest method for each question.', 'each learner keeps an error log: the question type, the mistake and the fix.'],
        applyCheck: 'Look at the error logs. A learner whose errors are mostly careless needs a checking habit; one whose errors are mostly method needs reteaching.',
        resources: ['Scratch paper', 'A timer or phone clock', 'Error log sheets'],
        home: 'Do a 10-minute timed practice on the app or worksheet three times this week. Note the time and score each day.',
        stretch: 'write a word problem of your own for each of five types and solve it in two ways.',
        integration: 'General Mathematics and Science: the same reasoning is used in rates, proportions and data in every subject.',
      })
    case 'g12-abstract':
      return plan(skill, {
        area: college,
        competency: 'Finds the rule in a series or matrix of figures (rotation, counting, reflection, position) and chooses the figure that completes it.',
        can: ['Describe how a figure changes from one step to the next (turns, adds or removes parts, moves, flips).', 'Complete a 3 × 3 matrix by checking rows and columns.', 'Rule out wrong options quickly by checking one feature at a time.'],
        warm: 'Draw an arrow pointing up, then right, then down. Ask: "What comes next? How do you know?"',
        objects: 'paper cut-outs of shapes with a dot and an arrow, and the worked examples',
        learn: ['show the common rules one at a time: rotation by 90°, adding one side or dot, a mirror flip, a dot moving around the corners.', 'the class names the rule for five series on the board, and checks each option against it.', 'pairs turn and flip paper cut-outs to see the difference between a rotation and a reflection.'],
        learnCheck: 'Note learners who confuse a quarter turn with a flip. Give them the paper cut-out to test.',
        guide: ['solve a 3 × 3 matrix by reading across rows, then down columns; show that each row may contain each shape once.', 'the class eliminates options for three questions, saying the feature that rules each one out.'],
        guideCheck: 'Ask learners to say the rule in words before choosing. Choosing by "it looks right" is the main cause of errors.',
        apply: ['set a timed round of ten figure questions.', 'the class reviews which rules came up most and which were missed.', 'each pair designs one figure series with a clear rule and four options, and another pair solves it.'],
        applyCheck: 'Check that each pair\'s series has one rule and only one correct option.',
        resources: ['Paper cut-outs of shapes', 'Grid paper', 'A timer'],
        home: 'Practice ten figure questions on the app or worksheet each day this week.',
        stretch: 'make a matrix question that uses two rules at once (for example, a rotation and a count).',
        integration: 'Mathematics (geometry) and Arts: transformations such as rotations and reflections appear in patterns, tiles and weaving.',
      })
    case 'g12-precalc':
      return plan(skill, {
        area: 'Pre-Calculus (Grade 12, for STEM-bound learners)',
        competency: 'Finds exact trigonometric values and converts angles, solves logarithmic and exponential equations, works with arithmetic and geometric sequences, and finds the center, radius or vertex of conic sections.',
        can: ['Give the exact sine, cosine and tangent of special angles, in degrees and radians.', 'Solve simple exponential and logarithmic equations using the laws of exponents and logs.', 'Find the nth term and sum of arithmetic and geometric sequences, and the center and radius of a circle.'],
        warm: 'Ask: "2 to what power is 32? 10 to what power is 1,000?" Then write log₂ 32 and log 1,000.',
        objects: 'the unit circle chart, the special triangles, and the worked examples',
        learn: ['draw the 30°–60°–90° and 45°–45°–90° triangles and build the exact values from them. Convert between degrees and radians with π = 180°.', 'the class fills the unit circle for the first quadrant, then uses signs (All Students Take Calculus) for the others.', 'pairs quiz each other on ten exact values and five conversions.'],
        learnCheck: 'Check signs in quadrants II to IV; that is where most errors are.',
        guide: ['show that a log is an exponent: log_b x = y means bʸ = x. Solve 2^(x+1) = 16 and log₃ x = 4.', 'the class finds the 10th term and sum of an arithmetic and a geometric sequence, and completes the square for one circle.'],
        guideCheck: 'Note learners who use the arithmetic formula for a geometric sequence. Ask them: "Do we add or multiply each time?"',
        apply: ['present real uses: savings that grow by a percent each year (geometric), seats in rows of a stadium (arithmetic), the loudness scale (logarithmic).', 'the class models one of these with a formula.', 'groups write and solve one real problem for each topic.'],
        applyCheck: 'Each group\'s problem should use the right model and a correct solution.',
        resources: ['Unit circle chart', 'Graphing paper', 'Calculators for checking only'],
        home: 'Make a one-page formula sheet for the week, in your own words, with one example each.',
        stretch: 'derive the sum formula for a geometric series and use it to find the total of a savings plan.',
        integration: 'Physics and General Mathematics: angles, exponential growth and sequences are used in motion, sound and finance.',
      })
    case 'g12-verbal':
      return plan(skill, {
        area: college,
        competency: 'Solves verbal reasoning items of the kind found in college entrance tests: word analogies, sentence completion and error identification.',
        can: ['State the relationship in a word pair and find the pair with the same relationship.', 'Use signal words and context clues to complete a sentence.', 'Find the grammatical or usage error in a sentence, or decide there is none.'],
        warm: 'Write "PUPPY : DOG" on the board. Ask: "Say how they are related in one sentence."',
        objects: `the relationship chart for analogies (part–whole, tool–user, cause–effect, degree, opposites) and this week's examples on ${groups(content)}`,
        learn: ['model analogies: make a bridge sentence ("A puppy is a young dog") and test each option with the same sentence.', 'the class sorts ten analogies by relationship type.', 'pairs write two analogies of each type for each other.'],
        learnCheck: 'Note learners who choose pairs that are only about the same topic. Ask them to say the bridge sentence aloud.',
        guide: ['model sentence completion: find the signal word (but, although, because, despite, a colon) and the clue, predict the blank, then check the options.', 'the class finds the error in eight sentences, naming the rule (agreement, tense, pronoun, fewer/less, its/it\'s, parallel form).'],
        guideCheck: 'Check which error types learners miss most. Prepare a two-minute mini-lesson on the top one for Day 3.',
        apply: ['set a timed mixed round of fifteen items.', 'the class reviews the hardest items together, explaining the reasoning.', 'each learner adds five new words from the round to a personal vocabulary list, with a sentence for each.'],
        applyCheck: 'Look at the vocabulary lists: sentences should show the word\'s meaning, not just use it.',
        resources: ['Board and chalk', 'A timer', 'A dictionary or the library'],
        home: 'Read one English editorial or article a day. List three words you did not know and look them up.',
        stretch: 'write a sentence-completion item with a signal word and three tempting wrong options.',
        integration: 'Effective Communication: the grammar rules in error spotting are the same ones used to revise essays.',
      })
    case 'g12-rc-english':
    case 'g12-rc-filipino': {
      const fil = skill.id === 'g12-rc-filipino'
      return plan(skill, {
        area: college + (fil ? ', Filipino' : ', English'),
        competency: fil
          ? 'Nauunawaan ang mga tekstong pang-akademiko at pampanitikan sa itinakdang oras: pangunahing ideya, detalye, hinuha, tono at layunin. (Reads Filipino passages under time limits for main idea, detail, inference, tone and purpose.)'
          : 'Reads academic and literary passages under time limits and answers questions on main idea, detail, inference, tone, purpose and vocabulary in context.',
        can: ['Find the main idea of a passage and the paragraph that answers a detail question.', 'Make inferences and identify tone and purpose from word choice.', 'Keep a steady pace of about 90 seconds a question without losing accuracy.'],
        warm: fil ? 'Basahin nang malakas ang isang maikling talata. Tanungin: "Ano ang pangunahing ideya? Ano ang damdamin ng may-akda?"' : 'Read a short paragraph aloud. Ask: "What is the main idea? How does the writer feel about it?"',
        objects: `two of this week's passages (${titles(content, 2)}) and the question-type chart`,
        learn: ['show the question types (main idea, detail, inference, tone, purpose, vocabulary) and the strategy for each. Model reading the questions first, then the passage.', `the class reads ${titles(content, 1)} and answers its questions together, pointing to the paragraph each time.`, 'pairs label the question type of each question in a second passage before answering it.'],
        learnCheck: 'Note learners who answer main idea questions with a detail. Ask: "Does this cover the whole passage?"',
        guide: ['model eliminating options: too narrow, too broad, not in the passage, or the opposite of what it says.', 'the class does one passage with the app timer on, then discusses where time was lost.'],
        guideCheck: 'Compare speed and accuracy. Learners who are fast but inaccurate need to go back to the text; learners who are slow need to read the questions first.',
        apply: [`set a timed set: three passages (${titles(content, 3)}) with the target pace.`, 'the class reviews the set, sharing which strategy worked for each type.', 'each learner keeps a reading log: passage, time, score and the question type missed most.'],
        applyCheck: 'Look at the logs. Plan next week\'s practice on each learner\'s weakest question type.',
        resources: ['Printed copies of this week\'s passages', 'A timer', 'Reading log sheets'],
        home: fil ? 'Magbasa ng isang sanaysay, editoryal o kuwento sa Filipino araw-araw. Isulat ang pangunahing ideya sa isang pangungusap.' : 'Read one editorial or feature article a day. Write its main idea in one sentence.',
        stretch: 'write two inference questions for a passage, each with one answer the text clearly supports and three tempting wrong options.',
        integration: fil ? 'Filipino at Araling Panlipunan: ang mga teksto ay tungkol sa kultura, kasaysayan at agham ng bansa.' : 'Science and Araling Panlipunan: the passages cover Philippine history, culture and science.',
      })
    }
    default:
      return null
  }
}
