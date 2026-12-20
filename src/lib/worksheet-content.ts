// Additional printable material only. Do not change recorded lessons, dated
// packets or the question order of existing four-digit sets.
import { rand, shuffle, type Item } from '../lessons/parts'
import type { Edition } from './worksheet-id'

const names = 'Ari Lito Lani Tino Nila Kira Dalisay Diego Berto Sela Mira Lina Leo Maya Pilar Ben Mila Rosa Kiko Nena Tala Luis Bea Carlo Pedro Nilo Dina'.split(' ')
const pick = <T,>(a: T[]) => a[rand(0, a.length - 1)]
const shortA = 'bad dad mad pad rag wag tag fan tan ran mat sat bat rat pat tap nap lap cap cab yam jam ram man can pan ham bag gas gap cat hat van map sad'
const shortI = 'bib rib lid hid kid dig fig pig big bin fin pin win tin lip sip tip dip hip zip sit hit fit kit bit pit rip wig dim rim him'
const words: Record<string, string> = {
  'cvc-a': shortA, 'cvc-i': shortI,
  'g1-spell': shortA + ' ' + shortI,
  'g1-fil-baybay': 'ama ina ate kuya lolo lola ulo mata labi kuko paa aso pusa baka daga usa isda manok palay dahon ilog bata bola buko sako sisiw baso mesa upo bato buto taba lasa sipa saya pula puti halo basag sapo tala gabi umaga araw lupa',
  'g2-spell': 'shell shed shut shin shop cash wish rush brush trash chest chop chat such much rich bench check chick thick bath moth math cloth teeth three clap clip plum plan glad glass frog drum crab dress brave swim slip sled snap skin skip step stamp best hand sand jump desk milk tent lamp',
  'g2-fil-baybay': 'plano plaka pluma plorera planeta planggana prutas presa presyo proyekto prinsipe premyo braso brotsa brilyante blusa bloke blangko klase klima krus krema grado gripo gramo grasa drama trak trapo tropeo trabaho tren tsinelas tsaa tsokolate tsuper kutsara nguso ngiti ngipin ngayon bangko tangke dingding langit saging singsing',
  'g3-spell': 'arm art barn bark cart yard march part hard scarf smart start sharp chart charm market garden party far jar scarf port north sport porch horse sort cord born torch thorn fort form morning corner order clerk term herd verb person perch serve nerve water teacher paper flower butter summer river farmer corner dinner number brother',
  'g3-fil-baybay': 'taon-taon buwan-buwan linggo-linggo sunod-sunod hati-hati iba-iba bigla-bigla unti-unti maliliit malalaki mababait tutulog iinom magsusulat gagawa maglalaro papasok lilipad aawit tatalon magluluto mag-aaral kikilos susunod titigil magbabasa computer cellphone laptop internet online email website robot camera basketball volleyball sandwich hamburger cake iceberg jeepney',
  sight1: 'he she me us on up go no am are at for by all was look come here this that said can like have do not so',
  'fil-pantig2': 'daga dila daliri dalawa salita ilog lapis pusa pula tuhod suka kama bato pako tasa pito sipa lola puso ilaw tala',
}
const objects = [
  ['stickers', 'sticker', 'sticker'], ['pencils', 'pencil', 'lapis'], ['marbles', 'marble', 'holen'],
  ['shells', 'shell', 'kabibe'], ['flowers', 'flower', 'bulaklak'], ['mangoes', 'mango', 'mangga'],
  ['bananas', 'banana', 'saging'], ['books', 'book', 'aklat'], ['oranges', 'orange', 'dalandan'],
]

export function printContent({ skill, difficulty }: Edition, original: any) {
  const c = { ...original }
  if (words[skill.id]) c.words = [...new Set([...original.words, ...words[skill.id].split(' ')])]
  if (skill.subject === 'math' && Array.isArray(c.names) && c.names.every((n: unknown) => typeof n === 'string')) {
    c.names = [...new Set([...c.names, ...names])]
  }
  if (skill.lesson === 'm23-bar') {
    c.things = [...c.things, ...objects.slice(3).filter(([en]) => !c.things.some((t: {en: string}) => t.en === en)).map(([en,,fil]) => ({ en, fil }))]
  }
  if (skill.lesson === 'm46-ratio') {
    c.goods = [...c.goods, ...[['pencil', 6], ['eraser', 4], ['folder', 8], ['ruler', 12], ['pen', 10], ['marker', 25]].map(([one, price]) =>
      ({ one, many: one + 's', unit: one, col: one + 's', price: [price, Number(price) * 2] }))]
  }
  if (skill.lesson === 'em-count') {
    const extra = ['aklat/book/books', 'lobo/balloon/balloons', 'karot/carrot/carrots', 'bituin/star/stars', 'biskwit/biscuit/biscuits', 'dahon/leaf/leaves', 'itlog/egg/eggs', 'kamatis/tomato/tomatoes']
    c.things = [...c.things]
    for (const row of extra) {
      const [word, alt, many] = row.split('/')
      const pic = 'math/' + word
      if (!c.things.some((t: {pic: string}) => t.pic === pic)) c.things.push({ pic, alt, many, ask: { en: `How many ${many}?`, fil: `Ilan ang ${word}?` } })
    }
  }
  if (skill.lesson === 'bar-add' || skill.lesson === 'bar-sub') {
    const add = skill.lesson === 'bar-add'
    const [child, friend] = shuffle(names)
    const [many, one, fil] = pick(objects)
    const total = rand(difficulty === 'challenge' ? 8 : 3, difficulty === 'easy' ? 6 : 10)
    const b = rand(1, total - 2), a = add ? total - b : total
    const second = b === 1 ? one : many
    c.story = {
      a, b,
      en: `${child} has ${a} ${many}. ` + (add ? `${friend} brings ${b} more. How many in all?` : `${child} gives ${b} ${second} to ${friend}. How many are left?`),
      fil: `May ${a} ${fil} si ${child}. ` + (add ? `Nagdala si ${friend} ng ${b} pa. Ilan lahat?` : `Nagbigay si ${child} ng ${b} ${fil} kay ${friend}. Ilan ang natira?`),
    }
  }
  return c
}

// Keep questions together with their source. Named literary works always use
// the original text and characters. New passages use the lesson's teaching language.
export function newPassage({ skill, difficulty }: Edition) {
  if (!skill.lesson?.includes('passage') || /-(adarna|florante|noli|elfili)$/.test(skill.id)) return
  const fil = skill.subject === 'fil'
  const t = (en: string, tl: string) => fil ? tl : en
  const grade = Number(skill.stage.slice(1))
  const [child, friend] = shuffle(names)
  const places = shuffle([t('library', 'aklatan'), t('school', 'paaralan'), t('market', 'palengke'), t('park', 'parke')])
  const days = shuffle([t('Monday', 'Lunes'), t('Tuesday', 'Martes'), t('Wednesday', 'Miyerkules'), t('Thursday', 'Huwebes'), t('Friday', 'Biyernes')])
  const [place] = places, [day] = days
  const qs: { t: string; q: string; a: string; o: string[] }[] = []
  const ask = (type: string, question: string, answer: string, ...others: string[]) => qs.push({ t: type, q: question, a: answer, o: others })
  let lines: string[], title: string
  if (grade >= 8 && Math.random() < .5) {
    const [proposal, group] = pick([
      [t('a longer lunch break', 'mas mahabang pahinga sa tanghali'), t('the canteen', 'kantina')],
      [t('later library hours', 'mas mahabang oras ng pagbubukas ng aklatan'), t('the library', 'aklatan')],
      [t('more sports equipment', 'dagdag na kagamitang pampalakasan'), t('the gym', 'gym')],
    ])
    const total = rand(30, 68), support = total - rand(2, 10)
    title = t('Whose voices count?', 'Kaninong tinig ang narinig?')
    lines = [
      t(`The student council is considering ${proposal}. On ${day}, ${child} stood outside ${group} during lunch and invited students leaving the building to vote.`,
        `Pinag-aaralan ng konseho ng mga mag-aaral ang mungkahing magkaroon ng ${proposal}. Noong ${day} sa oras ng tanghalian, hinikayat ni ${child} ang mga lumalabas sa ${group} na bumoto.`),
      t(`Of ${total} respondents, ${support} voted in favor. “Our whole school wants this,” ${friend} announced. The results went up on a bulletin board before the afternoon classes began.`,
        `Sa ${total} na tumugon, ${support} ang sumang-ayon. “Gusto ito ng buong paaralan,” sabi ni ${friend}. Ipinaskil ang resulta bago magsimula ang klase sa hapon.`),
      t(`A student who spends lunch in a classroom left a note beneath the poster. “Could you bring the ballot box to our room tomorrow? Some of us never go there.”`,
        `May naiwang sulat sa ibaba ng paskil mula sa isang mag-aaral na kumakain sa silid-aralan. “Puwede bang dalhin sa aming silid ang kahon ng balota bukas? May ilan sa aming hindi pumupunta diyan.”`),
    ]
    ask('detail', t('Which fact does the poster establish?', 'Ano ang napatunayan ng resulta?'), t(`${support} respondents favored the proposal.`, `${support} sa mga tumugon ang pabor sa mungkahi.`), t('All students voted.', 'Lahat ng mag-aaral ay bumoto.'), t('The council approved the change.', 'Inaprubahan na ito ng konseho.'), t('No one disagreed.', 'Walang tutol.'))
    ask('claim', t(`What is the problem with ${friend}’s conclusion?`, `Ano ang problema sa konklusyon ni ${friend}?`), t('The sample came from one place at one time.', 'Mula sa iisang lugar at oras ang mga tumugon.'), t('There were no votes in favor.', 'Walang bumotong pabor.'), t('The survey asked two questions.', 'Dalawa ang tanong sa sarbey.'), t('The vote was taken after classes.', 'Naganap ang botohan pagkaraan ng klase.'))
    ask('infer', t('What would make the next survey more representative?', 'Paano mas makakatawan ang susunod na sarbey sa buong paaralan?'), t('Randomly invite students from every grade.', 'Bumunot ng mga pangalan mula sa bawat baitang.'), t('Ask the same voters twice.', 'Tanungin nang dalawang beses ang parehong mga tao.'), t('Count only those who agree.', 'Bilangin lang ang sang-ayon.'), t('Print a bigger poster.', 'Lakihan ang paskil.'))
    ask('purpose', t('What does the final note add?', 'Ano ang idinagdag ng huling sulat?'), t('A perspective the survey missed', 'Pananaw na hindi naisama sa sarbey'), t('The final decision', 'Pinal na desisyon'), t('An official budget', 'Opisyal na badyet'), t('Proof of a counting error', 'Patunay ng maling bilang'))
  } else if (grade >= 8) {
    const project = pick([
      [t('the library', 'aklatan'), t('reading tables', 'mga mesa sa pagbabasa'), t('visitors', 'bisita')],
      [t('the park', 'parke'), t('new benches', 'mga bagong upuan'), t('visitors', 'bisita')],
      [t('the canteen', 'kantina'), t('extra serving counters', 'mga dagdag na puwesto sa paghahain'), t('customers', 'mamimili')],
    ])
    const [site, change, group] = project
    const before = rand(21, 94), after = before + rand(6, 32)
    const event = pick([t('a book fair', 'pista ng aklat'), t('a sports festival', 'palaro'), t('a school concert', 'konsiyerto ng paaralan')])
    title = t(`${child} checks the numbers`, `Sinuri ni ${child} ang mga bilang`)
    lines = [
      t(`On ${day}, ${child} counted ${before} ${group} at ${site}. By the following ${day}, staff had added ${change}. Over the same hours that day, ${child} counted ${after} ${group}.`,
        `Noong ${day}, nakabilang si ${child} ng ${before} ${group} sa ${site}. Pagsapit ng sumunod na ${day}, nagdagdag ang mga kawani ng ${change}. Sa parehong oras ng araw na iyon, nakabilang si ${child} ng ${after} ${group}.`),
      t(`“The ${change} brought in more people,” wrote ${friend} in a draft for the school paper. But ${child} remembered that ${event} took place next door on the second day only.`,
        `“Dumami ang tao dahil sa ${change},” isinulat ni ${friend} para sa pahayagan ng paaralan. Ngunit naalala ni ${child} ang ${event} sa katabing lugar noong ikalawang araw lamang.`),
      t(`Before publishing, the editors asked for several more counts on ordinary days. They kept the figures but put the headline on hold.`,
        `Bago ilathala ang ulat, humingi ang mga patnugot ng dagdag na tala mula sa mga karaniwang araw. Itinabi nila ang mga bilang at ipinagpaliban ang pagpapasya sa pamagat.`),
    ]
    ask('fact', t('Which statement is directly supported by the counts?', 'Alin ang tuwirang pinatutunayan ng tala?'), t(`There were ${after - before} more ${group} on the second day.`, `Nadagdagan ng ${after - before} ang mga ${group} sa ikalawang araw.`), t('The numbers fell.', 'Bumaba ang bilang.'), t('Attendance doubled every week.', 'Dumoble kada linggo ang bilang.'), t('Everyone liked the change.', 'Nagustuhan ng lahat ang pagbabago.'))
    ask('claim', t(`What weakens ${friend}’s claim?`, `Ano ang nagpapahina sa pahayag ni ${friend}?`), t(`The second count coincided with ${event}.`, `May kasabay na ${event} ang ikalawang bilang.`), t('No one counted on the first day.', 'Walang nagbilang noong unang araw.'), t('The place had closed.', 'Nagsara na ang lugar.'), t('The two counts were equal.', 'Pantay ang mga bilang.'))
    ask('infer', t('Why did the editors wait?', 'Bakit naghintay ang mga patnugot?'), t('To check another possible explanation.', 'Upang suriin ang ibang posibleng dahilan.'), t('To hide a decrease.', 'Upang itago ang pagbaba.'), t('To cancel an event.', 'Upang kanselahin ang pagtitipon.'), t('To change the visitors’ opinions.', 'Upang baguhin ang opinyon ng mga bisita.'))
    ask('purpose', t('What lesson does the report illustrate?', 'Ano ang ipinapakita ng ulat?'), t('A change in numbers alone cannot establish a cause.', 'Hindi sapat ang pagbabago sa bilang upang mapatunayan ang sanhi.'), t('Counts should always be secret.', 'Laging ilihim ang mga bilang.'), t('A headline must include a date.', 'Dapat may petsa ang pamagat.'), t('One observation proves a trend.', 'Sapat ang isang obserbasyon para matukoy ang takbo.'))
  } else if (skill.id === 'g5-fil-kuwentong-bayan') {
    const [a, b] = shuffle(['Pagong', 'Kuneho', 'Daga', 'Palaka', 'Pusa', 'Aso'])
    const fruit = pick(['mangga', 'bayabas', 'saging', 'papaya'])
    title = `Sina ${a} at ${b}`
    lines = [`May basket ng ${fruit} si ${a}. “Kaya ko itong dalhin mag-isa,” sabi niya kay ${b}.`, `Sa tapat ng ${place}, naputol ang hawakan. Tahimik na pinulot ni ${b} ang mga nahulog na ${fruit}.`, `“Tigkalahati tayo sa pagdadala at sa pagkain,” alok ni ${a}. Sabay silang umuwi.`]
    ask('detail', 'Sino ang pumulot ng prutas?', b, a, 'Ang tindero', 'Ang guro')
    ask('infer', 'Anong aral ang makukuha rito?', 'Magaan ang gawain kapag nagtutulungan.', 'Iwasan ang lahat ng kaibigan.', 'Itago ang pagkain.', 'Huwag maglakad pauwi.')
    ask('main', 'Bakit ito isang pabula?', 'Nagsasalita at kumikilos na parang tao ang mga hayop.', 'Tungkol ito sa pinagmulan ng lugar.', 'Naglalahad ito ng tunay na balita.', 'May sukat at tugma ito.')
  } else if (Math.random() < .5) {
    const [project, tools] = pick([
      [t('a reading corner', 'sulok para sa pagbabasa'), t('books', 'aklat')],
      [t('a little garden', 'munting hardin'), t('seedlings', 'punla')],
      [t('an art table', 'mesa para sa sining'), t('paintbrushes', 'pinsel')],
    ])
    const total = rand(5, 12)
    title = t(`A sign near the ${place}`, `Isang paskil malapit sa ${place}`)
    lines = [
      t(`On ${day}, ${friend} and ${child} set up ${project} near the ${place}.`, `Noong ${day}, naghanda sina ${friend} at ${child} ng ${project} malapit sa ${place}.`),
      t(`They had space for ten children but only two ${tools}.`, `May lugar para sa sampung bata ngunit dalawa lang ang kanilang ${tools}.`),
      t(`${child} put up a sign asking neighbors for spare ${tools}.`, `Naglagay si ${child} ng paskil upang humingi ng sobrang ${tools} sa mga kapitbahay.`),
      t(`By Saturday, the neighbors had brought ${total} more. The children took turns using them.`, `Pagsapit ng Sabado, nagdala ang mga kapitbahay ng ${total} pa. Nagsalitan ang mga bata sa paggamit ng mga ito.`),
    ]
    if (grade > 4) lines.push(t('The next week, a different sign appeared. It listed the names of everyone who had helped, including the children who had carried everything inside before the rain.', 'Nang sumunod na linggo, may bagong paskil. Nakalista rito ang mga tumulong, pati ang mga batang nagpasok ng mga gamit bago umulan.'))
    ask('who', t('Who put up the first sign?', 'Sino ang naglagay ng unang paskil?'), child, friend, t('A teacher', 'Isang guro'), t('A shopkeeper', 'Isang tindero'))
    ask('where', t('Near which place did the children set up?', 'Malapit saang lugar sila naghanda?'), place, ...places.slice(1))
    ask('main', t('Which detail shows that people responded?', 'Aling detalye ang nagpapakitang may tumugon?'), t(`Neighbors brought ${total} more ${tools}.`, `Nagdala ang mga kapitbahay ng ${total} pang ${tools}.`), t('There was space for ten.', 'May lugar para sa sampu.'), t('They started with two.', 'Dalawa ang gamit sa simula.'), t('The sign was outdoors.', 'Nasa labas ang paskil.'))
    ask('infer', t('Why did the children ask for help?', 'Bakit humingi ng tulong ang mga bata?'), t('They had too few supplies to share.', 'Kulang ang kanilang gamit.'), t('They had no place to meet.', 'Wala silang lugar.'), t('They wanted to sell the supplies.', 'Nais nilang magbenta.'), t('They lost the sign.', 'Nawala ang paskil.'))
    if (grade >= 5) ask('structure', t('What connects the shortage and the first sign?', 'Ano ang ugnayan ng kakulangan at unang paskil?'), t('Cause and effect', 'Sanhi at bunga'), t('Opposite opinions', 'Salungat na opinyon'), t('Two definitions', 'Dalawang kahulugan'), t('A comparison of places', 'Paghahambing ng lugar'))
  } else {
    const [object, mark] = pick([
      [t('a bag', 'bag'), t('a red star', 'pulang bituin')], [t('a notebook', 'kuwaderno'), t('a blue boat', 'asul na bangka')],
      [t('a lunch box', 'baunan'), t('a yellow sun', 'dilaw na araw')], [t('an umbrella', 'payong'), t('a green leaf', 'berdeng dahon')],
    ])
    title = t(`A question for ${friend}`, `Isang tanong para kay ${friend}`)
    lines = [
      t(`On ${day}, ${child} found ${object} near the ${place}.`, `Noong ${day}, may nakitang ${object} si ${child} malapit sa ${place}.`),
      t(`It had a picture of ${mark} on it.`, `May larawan ito ng ${mark}.`),
      t(`${friend} came looking for something. “What did you lose?” asked ${child}, keeping the find out of sight.`, `May hinahanap si ${friend}. “Ano ang nawala sa iyo?” tanong ni ${child} habang nakatago ang napulot.`),
      t(`${friend} described ${object} with ${mark}. Only then did ${child} hand it over.`, `Inilarawan ni ${friend} ang isang ${object} na may ${mark}. Saka lamang ito ibinigay ni ${child}.`),
    ]
    if (grade > 4) lines.push(t(`When the school paper asked for a photograph, ${child} sent a drawing of the mark instead. “Next time, ask about the little things,” the caption read.`, `Nang humingi ng litrato ang pahayagan ng paaralan, guhit ng palatandaan ang ipinadala ni ${child}. “Sa susunod, itanong ang maliliit na detalye,” ang nakasulat sa ibaba.`))
    ask('when', t('When was the item found?', 'Kailan natagpuan ang bagay?'), day, ...days.slice(1, 4))
    ask('where', t('Near which place was it found?', 'Malapit saang lugar ito nakita?'), place, ...places.slice(1))
    ask('main', t('What is the story mostly about?', 'Tungkol saan ang kuwento?'), t('Returning a lost item to its owner', 'Pagsasauli ng nawawalang gamit'), t('Buying a gift', 'Pagbili ng regalo'), t('Choosing a drawing', 'Pagpili ng guhit'), t('Building a school', 'Pagtatayo ng paaralan'))
    ask('infer', t(`Why did ${child} hide the item at first?`, `Bakit itinago muna ni ${child} ang bagay?`), t('To check who owned it', 'Upang matiyak kung sino ang may-ari'), t('To keep it forever', 'Upang angkinin ito'), t('To sell it', 'Upang ipagbili ito'), t('To fix it', 'Upang ayusin ito'))
    if (grade >= 5) ask('structure', t('How is the story organized?', 'Paano inayos ang kuwento?'), t('A problem and its solution', 'Suliranin at solusyon'), t('A list of materials', 'Talaan ng kagamitan'), t('A comparison of places', 'Paghahambing ng mga lugar'), t('A set of rules', 'Mga patakaran'))
  }
  const id = 'extra-' + lines.join(' ')
  const pool = grade >= 5 && qs.length > 4 ? qs.slice(2) : difficulty === 'challenge' && qs.length > 3 ? qs.slice(1) : qs
  return { id, title, lines, paras: grade <= 6 ? [lines] : lines, qs: pool }
}

// A short simulated observation on every science paper. Counts identify the
// outcome being measured. No claim of causation is inferred from the chart.
const studies: Record<string, [string, string, string, string]> = {
  'g3-sci-living': ['Seeds sprouted after watering', 'Butong tumubo matapos diligin', 'pot', 'paso'],
  'g3-sci-matter': ['Solid objects in a sorting tray', 'Solidong bagay sa lalagyan', 'tray', 'lalagyan'],
  'g3-sci-force': ['Blocks moved by a push', 'Blokeng gumalaw matapos itulak', 'trial', 'pagsubok'],
  'g3-sci-weather': ['Rainy days in a month', 'Araw na maulan sa isang buwan', 'town', 'bayan'],
  'g4-sci-matter': ['Drops absorbed by a cloth', 'Patak na nasipsip ng tela', 'cloth', 'tela'],
  'g4-sci-cycles': ['Caterpillars that became butterflies', 'Uod na naging paru-paro', 'garden', 'hardin'],
  'g4-sci-energy': ['Spins of a pinwheel in ten seconds', 'Ikot ng pinwheel sa sampung segundo', 'trial', 'pagsubok'],
  'g4-sci-earth': ['Pebbles left after sifting soil', 'Batong naiwan matapos salain ang lupa', 'sample', 'sample'],
  'g5-sci-body': ['Breaths counted in 15 seconds', 'Paghinga sa loob ng 15 segundo', 'trial', 'pagsubok'],
  'g5-sci-mixtures': ['Iron pieces removed from sand with a magnet', 'Piraso ng bakal na nakuha sa buhangin gamit ang magnet', 'sample', 'sample'],
  'g5-sci-energy': ['Length of a shadow in centimeters', 'Haba ng anino sa sentimetro', 'trial', 'pagsubok'],
  'g5-sci-weather': ['Days with strong wind in one month', 'Araw na mahangin sa isang buwan', 'town', 'bayan'],
  'g6-sci-ecosystems': ['Bird species seen in a mangrove forest', 'Uri ng ibon na nakita sa bakawan', 'site', 'lugar'],
  'g6-sci-electricity': ['Materials that completed a test circuit', 'Materyal na nagpadaloy ng kuryente sa circuit', 'kit', 'kit'],
  'g6-sci-solar': ['Moons visible in a model of a planet', 'Buwang nakikita sa modelo ng planeta', 'model', 'modelo'],
  'g6-sci-hazards': ['Small tremors recorded in a week', 'Mahinang pagyanig na naitala sa isang linggo', 'station', 'estasyon'],
  'g7-sci-method': ['Germinated seeds after seven days under different lights', 'Butong tumubo sa ikapitong araw sa iba’t ibang ilaw', 'light', 'ilaw'],
  'g7-sci-cells': ['Cells dividing in a microscope field', 'Selulang naghahati sa ilalim ng mikroskopyo', 'slide', 'slide'],
  'g7-sci-mixtures': ['Crystals formed as water evaporated', 'Kristal na nabuo sa pagsingaw ng tubig', 'dish', 'lalagyan'],
  'g7-sci-motion': ['Laps completed in equal time', 'Ikot sa parehong haba ng oras', 'runner', 'mananakbo'],
  'g7-sci-earth': ['Exposed rock layers at a road cut', 'Patong ng bato sa gilid ng daan', 'site', 'lugar'],
  'g8-sci-ecosystems': ['Pollinator visits in ten minutes', 'Pagdalaw ng mga tagapolinasyon sa sampung minuto', 'plot', 'taniman'],
  'g8-sci-atoms': ['Protons in an atomic model', 'Proton sa modelo ng atomo', 'atom', 'atomo'],
  'g8-sci-forces': ['Newtons needed to start moving the same box', 'Newton na kailangan upang simulan ang paggalaw ng kahon', 'surface', 'ibabaw'],
  'g8-sci-quakes': ['Aftershocks detected in one day', 'Aftershock sa loob ng isang araw', 'station', 'estasyon'],
  'g9-sci-body': ['Heartbeats in ten seconds after walking', 'Tibok ng puso sa sampung segundo matapos maglakad', 'trial', 'pagsubok'],
  'g9-sci-genetics': ['Purple flowers in a sample of 25 offspring', 'Lilang bulaklak sa 25 supling', 'cross', 'krus'],
  'g9-sci-bonding': ['Shared electron pairs across ten molecules', 'Pares ng pinagsasaluhang elektron sa sampung molekula', 'sample', 'sample'],
  'g9-sci-energy': ['Joules transferred in one second', 'Joule na nailipat sa isang segundo', 'motor', 'motor'],
  'g9-sci-volcano': ['Millimeters of ash in a collector', 'Milimetro ng abo na naipon', 'site', 'lugar'],
  'g10-sci-evolution': ['Camouflaged beetles surviving a simulated predator', 'Salagubang na nakaligtas sa ginayang mandaragit', 'habitat', 'tirahan'],
  'g10-sci-reactions': ['Gas bubbles released in ten seconds', 'Bula ng gas sa sampung segundo', 'trial', 'pagsubok'],
  'g10-sci-waves': ['Complete waves passing a point in one second', 'Buong alon na dumaan sa isang punto sa isang segundo', 'source', 'pinagmulan'],
  'g10-sci-plates': ['Millimeters of plate movement in a year', 'Milimetro ng paggalaw ng plate sa isang taon', 'site', 'lugar'],
  'g11-gs-earth-life': ['Distinct fossil types in a rock layer', 'Uri ng fossil sa patong ng bato', 'layer', 'patong'],
  'g11-gs-sts': ['Homes using solar panels per 25 surveyed', 'Bahay na gumagamit ng solar panel sa 25 sinuri', 'district', 'distrito'],
}

export function investigation({ skill, lang, difficulty }: Edition): Item | undefined {
  const study = studies[skill.id]
  if (!study) return
  const fil = lang === 'fil'
  const topic = study[fil ? 1 : 0], label = study[fil ? 3 : 2]
  const low = skill.id === 'g9-sci-body' || skill.id === 'g9-sci-bonding' ? 10 : 2
  const high = skill.id === 'g5-sci-body' ? 10 : 20
  const values = shuffle(Array.from({length: high - low + 1}, (_, i) => i + low)).slice(0, 3)
  const [a, b, c] = values.slice().sort((x, y) => x - y)
  const target = pick([a, c])
  const [from, to] = pick([[a, b], [a, c], [b, c]])
  const letter = (value: number) => 'ABC'[values.indexOf(value)]
  const question = difficulty === 'challenge'
    ? (fil ? `Alin ang may bilang na ${to - from} na mas marami kaysa sa ${label} ${letter(from)}?` : `Which ${label} has ${to - from} more than ${label} ${letter(from)}?`)
    : difficulty === 'easy' ? (fil ? `Alin ang may bilang na ${target}?` : `Which ${label} recorded ${target}?`)
    : fil ? `Alin ang may ${target === c ? 'pinakamataas' : 'pinakamababang'} bilang?` : `Which ${label} has the ${target === c ? 'highest' : 'lowest'} reading?`
  const options = ['A', 'B', 'C'].map(l => label + ' ' + l)
  const answer = options[values.indexOf(difficulty === 'challenge' ? to : target)]
  return { skill: skill.id, key: 'study-' + values.join('-') + answer, options, answer,
    data: { study: { topic, question, values, label, name: pick(names) } } }
}

// Apply the very same arithmetic fact to an everyday situation. Preserve the
// engine's numeric answer for the blank, separate answer page and teacher key.
export function mathSituation(it: Item, { skill, lang }: Edition) {
  const [many, one, fil] = pick(objects), child = pick(names)
  const { a, b, whole, part } = it.data
  const noun = (n: number) => n === 1 ? one : many
  const prompt = skill.lesson === 'bond'
    ? (lang === 'fil' ? `May ${whole} ${fil} si ${child}. Nasa bag ang ${part}. Ilan ang wala sa bag?`
      : `${child} has ${whole} ${many}. ${part} ${part === 1 ? 'is' : 'are'} in a bag. How many are outside?`)
    : skill.lesson === 'bar-sub'
    ? (lang === 'fil' ? `May ${a} ${fil} si ${child}. Namigay siya ng ${b}. Ilan ang natira?`
      : `${child} has ${a} ${many} and gives away ${b}. How many are left?`)
    : (lang === 'fil' ? `May ${a} ${fil} si ${child}. Nakakuha siya ng ${b} pa. Ilan lahat?`
      : `${child} has ${a} ${noun(a)} and gets ${b} more. How many in all?`)
  return { ...it, data: { ...it.data, promptOnPaper: prompt } }
}
