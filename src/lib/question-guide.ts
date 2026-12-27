// Only translate text presented to learners. Never use answer keys or worksheet
// summaries here, since those may contain the answer to a listening question.
const fixed: Record<string,[string,string]> = {
  'Add.':['Idagdag.','Pagdugang.'],
  'Subtract.':['Magbawas.','Pagminus.'],
  'Multiply.':['Mag-multiply.','Pagpadaghan.'],
  'Divide.':['Hatiin.','Pagbahin.'],
  'Work it out.':['Kuwentahin.','Kuwentaha.'],
  'Work it out. Write the answer in lowest terms.':['Kuwentahin at isulat ang sagot sa pinakasimpleng anyo.','Kuwentaha ug isulat ang tubag sa labing yano nga porma.'],
  'Solve for x.':['Hanapin ang halaga ng x.','Pangitaa ang kantidad sa x.'],
  'Simplify.':['Pasimplehin.','Himoang mas yano.'],
  'Factor completely.':['Hanapin ang lahat ng salik.','Pangitaa ang tanang factor.'],
  'Which number is the greatest?':['Aling bilang ang pinakamalaki?','Unsang numero ang labing dako?'],
  'Which number is the least?':['Aling bilang ang pinakamaliit?','Unsang numero ang labing gamay?'],
  'What comes next?':['Ano ang susunod?','Unsa ang sunod?'],
  'What kind of sequence is this?':['Anong uri ng pagkakasunod-sunod ito?','Unsa kini nga matang sa han-ay?'],
  'Which formula gives the nth term?':['Aling pormula ang nagbibigay ng ika-n na termino?','Unsang pormula ang gamiton aron makuha ang ika-n nga termino?'],
  'Find the sum of this infinite geometric series.':['Hanapin ang kabuuan ng walang katapusang seryeng heometriko.','Pangitaa ang suma niining walay kataposang geometric series.'],
  'What is the independent variable?':['Ano ang baryabol na sadyang binago?','Unsang variable ang gituyong usbon?'],
  'What is the dependent variable?':['Ano ang baryabol na sinusukat bilang resulta?','Unsang variable ang gisukod isip resulta?'],
  'What is the dependent variable (the one that was measured)?':['Ano ang dependent variable (ang sinukat)?','Unsa ang dependent variable (ang gisukod)?'],
  'Which is a controlled variable (kept the same)?':['Alin ang baryabol na pinanatiling pareho?','Unsang variable ang gipabiling pareho?'],
  'Which conclusion fits these results?':['Aling konklusyon ang angkop sa mga resultang ito?','Unsang konklusyon ang mohaom niining mga resulta?'],
  'To make this a fair test, which should stay the same in every trial?':['Para maging patas ang pagsubok, alin ang dapat manatiling pareho sa bawat ulit?','Aron patas ang pagsulay, unsa ang angay magpabiling pareho sa matag pagsulay?'],
  'One result does not fit the pattern and should be checked again. Which trial is it?':['May isang resulta na hindi tugma sa padron at dapat suriing muli. Aling pagsubok ito?','Usa ka resulta ang dili mohaom sa sumbanan ug angay susihon pag-usab. Asa kini nga pagsulay?'],
  'What is speed?':['Ano ang bilis?','Unsa ang katulin?'],
  'What is lahar?':['Ano ang lahar?','Unsa ang lahar?'],
  'A fault is…':['Ang fault sa lupa ay…','Ang fault sa yuta mao ang…'],
  'A lahar is…':['Ang lahar ay…','Ang lahar mao ang…'],
  'What happened first?':['Ano ang unang nangyari?','Unsay unang nahitabo?'],
  'What happened next?':['Ano ang sumunod na nangyari?','Unsay sunod nga nahitabo?'],
  'What happened last?':['Ano ang huling nangyari?','Unsay kataposang nahitabo?'],
  'Who are the authors?':['Sino ang mga may-akda?','Kinsa ang mga tagsulat?'],
  'Which idea does the passage express?':['Anong ideya ang ipinahahayag ng teksto?','Unsang ideya ang gipahayag sa teksto?'],
  'What reasoning does the writer give?':['Anong pangangatwiran ang ibinigay ng manunulat?','Unsang pangatarongan ang gihatag sa magsusulat?'],
  'What is the main idea?':['Ano ang pangunahing ideya?','Unsa ang pangunang ideya?'],
  'What is the main idea of the passage?':['Ano ang pangunahing ideya ng teksto?','Unsa ang pangunang ideya sa teksto?'],
  'Which is the best title?':['Alin ang pinakaangkop na pamagat?','Unsang ulohan ang labing angay?'],
  'What did Mila share?':['Ano ang ibinahagi ni Mila?','Unsay gipaambit ni Mila?'],
  'What does Lolo grow?':['Ano ang itinatanim ni Lolo?','Unsay gitanom ni Lolo?'],
  'What did Rico catch?':['Ano ang nahuli ni Rico?','Unsay nadakpan ni Rico?'],
  'Which has more mass: 1 kilogram of rice or 1 kilogram of cotton?':['Alin ang may mas malaking masa: 1 kilogramo ng bigas o 1 kilogramo ng bulak?','Asa ang mas dako og masa: 1 ka kilo nga bugas o 1 ka kilo nga gapas?'],
  'A caterpillar and a butterfly look very different. What is true?':['Magkaiba ang hitsura ng higad at paruparo. Alin ang totoo?','Lahi kaayo ang hitsura sa ulod ug sa alibangbang. Unsa ang tinuod?'],
  'Carlo throws a ball up into the air. Why does it come back down?':['Inihagis ni Carlo ang bola pataas. Bakit ito bumabagsak pabalik?','Gilabay ni Carlo ang bola pataas. Nganong mahulog kini pagbalik?'],
}

export function questionGuide(q: string, pair: 'fil' | 'ceb') {
  const i = pair === 'fil' ? 0 : 1
  if (Object.hasOwn(fixed,q)) return fixed[q][i]
  const pct = /^What is ([\d.]+)% of ([\d,.]+)\?$/.exec(q)
  if (pct) return ['Magkano ang','Pila ang'][i]+' '+pct[1]+'% '+['ng','sa'][i]+' '+pct[2]+'?'
  const term = /^What is term number (\d+) of this (arithmetic|geometric) sequence\?$/.exec(q)
  if (term) return [`Ano ang ika-${term[1]} na termino ng ${term[2]} sequence na ito?`,`Unsa ang ika-${term[1]} nga termino niining ${term[2]} sequence?`][i]
  const sum = /^Find the sum of the first (\d+) terms of this (arithmetic|geometric) sequence\.$/.exec(q)
  if (sum) return [`Hanapin ang kabuuan ng unang ${sum[1]} termino ng ${sum[2]} sequence na ito.`,`Pangitaa ang suma sa unang ${sum[1]} ka termino niining ${sum[2]} sequence.`][i]
  return undefined
}
