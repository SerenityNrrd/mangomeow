import { PRACTICE_ITEMS, QUICK_CHECK, TEST_ITEMS, passOf } from './mastery'
import type { Plan, PlanDay } from './plans'
import { filSkills } from './skill-copy'
import type { Skill } from './skills'

const warmups: Record<string, string> = {
  'Three warm-up questions answered aloud as a class.': 'Pasagutan nang sabay-sabay at malakas ang tatlong panimulang tanong.',
  'Three warm-up questions answered aloud as a class, with reasons.': 'Pasagutan nang malakas ang tatlong panimulang tanong. Ipapaliwanag sa klase ang mga sagot.',
  'Three warm-up questions answered on slates and held up together.': 'Ipasulat sa mga pisara ang sagot sa tatlong panimulang tanong. Ipaangat nang sabay-sabay ang mga pisara.',
  'Three warm-up questions on the board, answered on slates or paper with no calculator.': 'Isulat sa pisara ang tatlong panimulang tanong. Ipasagot sa papel o maliit na pisara nang walang kalkulador.',
}

const stretch: Record<string, string> = {
  add10: 'Sumulat ng mga kuwento para sa klase na may nawawalang bahagi. Halimbawa, “May ilan ako. Nadagdagan ng 3. May 8 na ako ngayon.”',
  sub10: 'Suriin ang sagot sa pagbabawas sa pamamagitan ng pagdaragdag. Halimbawa, 5 + 3 = 8 kaya 8 − 3 = 5. Sumulat ng tatlong ganitong pares.',
  bond10: 'Hanapin ang lahat ng pares na may kabuuang 10. Magsanay ng mabilisang sagutan sa kapareha. “Sasabihin ko ang 7, sasabihin mo ang 3.”',
  add20: 'Magdagdag ng tatlong bilang. Hanapin muna ang pares na may kabuuang 10, gaya ng 6 at 4 sa 6 + 7 + 4.',
}

// Use the same test sizes, thresholds and lesson-specific activities as the English plan.
export function filLastDays(skill: Skill, o: { warm: string; objects: string; stretch: string; oral?: string },
  n: number, pass: number, master: number, typed: boolean, week: boolean, next?: Skill): [PlanDay, PlanDay] {
  const objects = o.objects === 'counters and drawings' ? 'mga pambilang at guhit' : o.objects
  const start = next && filSkills[next.id]?.[0]
  const materials = /^g[1-3]$|^prek|^k$/.test(skill.stage) ? 'mga tunay na bagay' : 'mga halimbawang may solusyon'
  return [
    {
      title: 'Ipakita ang natutuhan',
      pre: `${warmups[o.warm] ?? o.warm} Ipaalala na ang pagsusulit ay gabay sa susunod na pagsasanay at hindi kasama sa marka.`,
      flow: [
        `Mag-isa ang bawat mag-aaral sa pagsagot sa ${n} bagong tanong na walang pahiwatig. Gumamit ng telepono o ng nakalimbag na pagsusulit at sagutang papel mula sa pahina ng mga pagsasanay.${typed ? ' Sa telepono, walang pagpipilian kapag bilang ang sagot. Ipasulat sa papel ang solusyon bago i-type ang sagot.' : ''}`,
        ...(o.oral ? [o.oral] : []),
        'Ipagawa sa mga maagang natapos ang isang tanong na sasagutin ng kapareha.',
        'Bago magtapos, ipasabi sa kapareha ang isang bagay na naging madali at isang naging mahirap.',
      ],
      resources: ['Pagsusulit sa MangoMeow na magagamit kahit walang signal kapag na-save na ang mga aralin sa linggong ito', 'Nakalimbag na pagsusulit at sagutang papel para sa bawat walang telepono. Ihanda ang susi sa pagwawasto na kapareho ng numero ng set.', 'Mga lapis'],
      check: `Pumapasa at makasusunod sa bagong aralin ang may ${pass} tamang sagot sa ${n}. Ang ${master} sa ${n} ay tanda ng kahusayan. Itala ang mga nakakuha ng mas mababa sa ${pass} at ang mga tanong na hindi nila nasagot nang tama. Makikita ito sa pahina ng klase para sa mga gumamit ng app.`,
    },
    {
      title: 'Balikan at palawakin',
      pre: 'Ibalik nang isa-isa ang mga resulta. Purihin ang pagsisikap ng bawat mag-aaral at tukuyin kung ano na ang kaya niyang gawin.',
      flow: [
        `Para sa nakakuha ng mas mababa sa ${pass}, balikan ang ${objects}. Gamitin ang mga tanong na hindi nila nasagot nang tama sa muling pagtuturo.`,
        'Pagsanayin ang pangkat na ito nang magkapares. Ipasagot muli ang pagsusulit.',
        `Para sa mga pumasa, ibigay ang gawaing ito. ${stretch[skill.id] ?? o.stretch}${start ? ` Maaaring simulan ng nakakuha ng ${master} o higit pa ang “${start}”.` : ''}`,
        ...(week ? [`Kapag naipasa na ang lahat ng aralin sa linggong ito, bubukas sa app ang lingguhang pagsusulit na may ${n} tanong mula sa kasalukuyan at mga naunang aralin. Maaari ring gumawa ng pagsusulit sa papel mula sa mga pagsasanay ngayong linggo at noong nakaraang linggo.`] : []),
        'Bago magtapos, ipasabi sa bawat isa ang isang kaya na niyang gawin ngayon na hindi niya kaya noong unang araw.',
      ],
      resources: ['Mga tanong na hindi nasagot nang tama sa ikaapat na araw', objects, 'Bagong pagsasanay o pagsusulit mula sa “Mga bagong tanong”'],
      check: `Muling suriin ang pangkat na nagbalik-aral. Itala kung sino na ang pumasa.${week ? ` Para sa nakakuha ng mas mababa sa ${pass} sa ${n} sa lingguhang pagsusulit, isama sa panimulang gawain sa susunod na linggo ang araling pinakamahirap sa kanila ayon sa app.` : ''} Ang hindi pa nakaabot sa ${pass} ay patuloy na magsasanay gamit ang ${materials} sa susunod na linggo bago lumipat ng aralin.`,
    },
  ]
}

interface MathLesson {
  competency: string
  objectives: string[]
  picture: string
  story: string
  pairs: string
  watch: string
  draw: string
  check: string
  sentence: string
  home: string
}

function mathLesson(id: string, { a, b, whole }: { a: number; b: number; whole: number }): MathLesson | undefined {
  switch (id) {
    case 'add10': return {
      competency: 'Nakapagdaragdag ng dalawang bilang na may kabuuang hanggang 10 gamit ang mga bagay, guhit at pangungusap na pamilang.',
      objectives: ['Pagsamahin ang dalawang pangkat ng bagay at sabihin ang kabuuang bilang.', 'Gumuhit ng modelong bar na may dalawang bahagi at isang kabuuan ayon sa kuwento.', 'Isulat at sagutan ang mga pangungusap na pamilang na may kabuuang hanggang 10.'],
      picture: 'modelong bar',
      story: `“May ${a} mangga si Ana. Binigyan siya ni Lola ng ${b} pa. Ilan lahat?” Maglatag ng ${a} pambilang at magdagdag ng ${b}. Pagsamahin at bilangin ang lahat. May ${a + b}.`,
      pairs: 'Bumanggit ng dalawang maliit na bilang. Ipagawa sa mga pares ang dalawang pangkat at ipagsama ang mga ito. Ipasabi ang “Ang ___ at ___ ay ___ lahat.” Gawin nang apat na beses.',
      watch: 'Pansinin ang paraan ng pagbibilang. Maaari pang magsimula sa 1 ngayon. Itala kung sino ang nakapagpapatuloy mula sa mas malaking pangkat at kung sino ang nalilito paglagpas ng 5.',
      draw: `Magtabi ng kahon para sa ${a} at kahon para sa ${b}. Gumuhit ng mahabang panaklaw sa itaas ng dalawa at lagyan ng “?” para sa kabuuan.`,
      check: 'Ipaguhit ang modelong bar para sa 4 at 2. Maituturo ba ng mag-aaral ang bawat bahagi at ang kabuuan?',
      sentence: `${a} + ${b} = ${a + b}. Ang “+” ay pagsasama at ang “=” ay pagkakapantay.`,
      home: 'Pagsamahin sa bahay ang dalawang pangkat ng kutsara, tsinelas o mangga. Sabihin sa nakatatanda ang “Ang ___ at ___ ay ___ lahat.”',
    }
    case 'sub10': return {
      competency: 'Nakapagbabawas sa loob ng 10 gamit ang mga bagay, guhit at pangungusap na pamilang.',
      objectives: ['Mag-alis ng mga bagay sa isang pangkat at sabihin kung ilan ang natira.', 'Ipakita sa modelong bar ang kabuuan, ang inalis at ang natira.', 'Isulat at sagutan ang mga pangungusap na pamilang sa pagbabawas hanggang 10.'],
      picture: 'modelong bar',
      story: `“May ${a} mangga. Kumain si Kuya ng ${b}. Ilan ang natira?” Maglatag ng ${a} pambilang. Alisin ang ${b} at bilangin ang ${a - b} na natira.`,
      pairs: 'Bumanggit ng bilang hanggang 10 at ng mas maliit na bilang na ibabawas. Ipakita ito nang magkapares at sabihin ang “Sa ___ na binawasan ng ___, may ___ na natira.” Ulitin nang apat na beses.',
      watch: 'Pansinin kung sino ang nagbibigay ng bilang ng inalis bilang sagot o laging nagsisimula sa 1. Kailangan pa nilang magsanay gamit ang mga pambilang.',
      draw: `Iguhit ang mahabang bar para sa ${a}. Markahan ang bahaging ${b} na inalis. Lagyan ng “?” ang natirang bahagi.`,
      check: 'Ipaguhit ang 7 na binawasan ng 2. Naipakita ba muna ang kabuuan bago ang inalis?',
      sentence: `${a} − ${b} = ${a - b}. Ang “−” ay pagbabawas. Isulat muna ang mas malaking bilang.`,
      home: 'Sa oras ng pagkain, bilangin ang mga piraso sa plato. Kumain ng ilan at sabihin sa nakatatanda kung ilan ang natira.',
    }
    case 'bond10': return {
      competency: 'Nahahati sa dalawang bahagi ang mga bilang hanggang 10 sa iba’t ibang paraan at natutukoy ang nawawalang bahagi.',
      objectives: ['Hatiin sa dalawa ang pangkat ng hanggang 10 bagay sa iba’t ibang paraan.', 'Iguhit ang ugnayan ng kabuuan at dalawang bahagi nito.', 'Hanapin ang nawawalang bahagi kapag alam ang kabuuan at isang bahagi.'],
      picture: 'larawan ng kabuuan at mga bahagi',
      story: `“May ${whole} mangga si Lola. Inilagay niya ang mga ito sa dalawang basket. Ilan sa bawat basket?” Gumamit ng ${whole} pambilang at dalawang basket o bilog sa pisara. Ilipat ang mga pambilang nang paisa-isa. Sabihin ang bawat pares, “${whole - 1} at 1”, “${whole - 2} at 2”.`,
      pairs: 'Bigyan ang bawat pares ng bilang mula 5 hanggang 10. Ipahanap at ipasabi nang malakas ang lahat ng paraan ng paghahati nito sa dalawang basket.',
      watch: 'Tanungin ang humihinto pagkahanap ng isang pares, “May iba pa bang paraan?” Pansinin kung sino ang nakakakita na nadaragdagan ang isa habang nababawasan ang kabila.',
      draw: `Ilagay ang ${whole} sa bilog sa itaas. Gumuhit ng dalawang linya pababa sa dalawang bahagi. Isulat ang isang pares, burahin ang isa at itanong kung ano ang nawawala.`,
      check: 'Ipaguhit ang 6 na ang isang bahagi ay 4. Makukuha ba ang isa pa nang hindi nagsisimula sa 1?',
      sentence: `${whole - 3} + ? = ${whole}. Ang nawawalang bahagi ay 3. Sabihin ang “${whole - 3} at 3 ay ${whole}” at “Ang ${whole} ay ${whole - 3} at 3.”`,
      home: 'Magtago sa isang kamay ng ilan sa 10 maliliit na bagay. Ipakita ang natira at ipahula sa nakatatanda o kapatid kung ilan ang nakatago. Magpalitan.',
    }
    case 'add20': return {
      competency: 'Nakapagdaragdag ng dalawang bilang na may tig-isang tambilang sa pamamagitan ng pagbuo muna ng 10 para sa mga kabuuang 11 hanggang 20.',
      objectives: ['Punuin ang sampung kahon at sabihin kung ilan pa ang kailangan upang maging 10.', 'Ipakita ang pagdaragdag sa dalawang pangkat ng sampung kahon sa pamamagitan ng paglilipat ng pambilang.', 'Buuin muna ang 10 at idagdag ang natitira para makuha ang kabuuang hanggang 20.'],
      picture: 'dalawang pangkat ng sampung kahon',
      story: `“May ${a} mangga si Ana. Binigyan siya ni Kuya ng ${b} pa. Ilan lahat?” Ilagay ang ${a} pambilang sa sampung kahon at ang ${b} sa tabi. Ilipat ang ${10 - a} upang mabuo ang 10. May 10 at ${a + b - 10}, kaya ${a + b} lahat.`,
      pairs: 'Ibigay ang 9 + 4, 8 + 6, 7 + 5 at 9 + 7. Punuin muna ng bawat pares ang sampung kahon at sabihin ang “Ang 10 at ___ ay ___ lahat.”',
      watch: 'Pansinin kung sino ang hindi pa nakaaalam ng mga pares na bumubuo ng 10. Balikan muna ang aralin sa mga bahagi ng bilang.',
      draw: `Sa bawat pangkat ay may dalawang hanay ng tiglimang kahon. Gumuhit ng ${a} tuldok sa una at ${b} sa ikalawa. Ipakita sa pamamagitan ng palaso ang paglipat ng ${10 - a} tuldok para mapuno ang una.`,
      check: 'Ipaguhit ang 9 + 5. Binubuo ba muna ang 10 o binibilang pa ang bawat tuldok mula sa 1?',
      sentence: `${a} + ${b} = 10 + ${a + b - 10} = ${a + b}. Itanong, “Ilan pa ang kailangan ng ${a} para maging 10?”`,
      home: 'Gumamit ng lalagyan ng itlog o gumuhit ng dalawang hanay ng tiglimang kahon. Pagsamahin ang dalawang dakot ng maliliit na bagay sa pamamagitan ng pagpuno muna sa sampung kahon.',
    }
  }
}

export function filPlan(skill: Skill, content: any, original: Plan): Plan {
  const days = original.days.map(day => day.fil ?? day)
  const m = skill.stage === 'g1' && skill.subject === 'math' && content.story ? mathLesson(skill.id, content.story) : undefined
  if (!m) return { ...original, days }
  const title = filSkills[skill.id][0]
  return {
    area: 'Matematika',
    competency: m.competency,
    objectives: [...m.objectives, `Makakuha ng hindi bababa sa ${passOf(TEST_ITEMS)} tamang sagot sa ${TEST_ITEMS} tanong sa pagsusulit.`],
    days: [
      {
        title: 'Mga tunay na bagay',
        pre: `Magbilang nang malakas bilang isang klase. Magbigay ng ${QUICK_CHECK} tanong sa telepono o pasalita. Maaaring dumiretso sa karagdagang gawain ang nakasagot nang tama sa lahat ng ${QUICK_CHECK} tanong.`,
        flow: [
          `Ipakita ang kuwento gamit ang mga bagay. ${m.story}`, m.pairs,
          'Ipabuo sa bawat pares ang sariling kuwento gamit ang mga pambilang at ipasalaysay ito sa ibang pares.',
          'Itanong, “Kailan natin ito ginagawa sa bahay o sa palengke?” Tumanggap ng dalawa o tatlong sagot.',
        ],
        resources: ['10 hanggang 20 pambilang bawat pares, gaya ng tansan, bato, patpat o buto', `Unang hakbang sa araling “${title}” ng MangoMeow`, 'Kung walang telepono, sapat na ang mga pambilang ngayon.'],
        check: m.watch,
      },
      {
        title: 'Iguhit ito',
        pre: 'Isadula gamit ang mga pambilang ang isang kuwento kahapon. Itanong, “Paano natin maipakikita ito sa papel nang walang pambilang?”',
        flow: [
          `Iguhit sa pisara ang ${m.picture} para sa kuwento. ${m.draw}`,
          `Magkuwento ng dalawa pang halimbawa. Ipaguhit ang ${m.picture} para sa bawat isa sa papel o maliit na pisara at ipakita sa klase.`,
          'Magpalitan ng kuwento ang magkapareha at iguhit ang kuwento ng isa’t isa.',
          'Ituro ang isang bahagi ng guhit at itanong, “Ano ang ipinapakita ng bahaging ito?”',
        ],
        resources: ['Pisara at tisa', 'Papel o maliliit na pisara at dalawang kulay ng krayola', `Makikita rin ang ${m.picture} sa araling “${title}” ng MangoMeow.`],
        check: m.check,
      },
      {
        title: 'Isulat ito',
        pre: `Ipakita ang ${m.picture} nang walang kuwento. Magpagawa ng kuwentong babagay rito.`,
        flow: [
          `Isulat sa ilalim ng guhit ang pangungusap na pamilang. ${m.sentence}`,
          'Itugma ang apat na guhit sa pisara sa mga pangungusap na pamilang. Ipasabi kung bakit magkatugma ang bawat pares.',
          `Ipasagot ang ${PRACTICE_ITEMS} tanong na may pahiwatig sa telepono o ang pagsasanay sa papel. Magpalitan ng sagot ang magkapareha para sa pagwawasto at ipaliwanag ang isang sagot.`,
          'Itanong, “Kailan mas mabilis ang pagsulat? Kailan ka pa rin guguhit?”',
        ],
        resources: [`Pagsasanay sa “${title}” ng MangoMeow`, 'Nakalimbag na pagsasanay na may bagong mga tanong sa bawat pagbukas', 'Mga pambilang sa mesa para sa sinumang may kailangan'],
        check: 'Pakinggan ang paliwanag sa maling sagot. Malapit na sa tamang sagot ang makapagwawasto gamit ang pambilang o guhit. Balikan ang unang araw kasama ng nanghuhula pa.',
      },
      ...days.slice(3),
    ],
    integration: 'Sa wika at pagbasa, magkuwento at makinig sa mga kuwentong may bilang gamit ang buong pangungusap sa Filipino at Ingles. Sa Makabansa, gamitin ang palengke, tindahan at salu-salo ng pamilya sa mga kuwento.',
    extended: [m.home, 'Kung may telepono sa bahay, magagamit ang aralin at pagbabalik-aral kahit walang internet kapag na-save na ang mga aralin sa linggong ito.', 'Ipadala ang pagsasanay sa bahay ng mga lumiban sa klase.'],
  }
}
