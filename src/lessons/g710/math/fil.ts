// Reuse the same equations and worked steps in both languages.
const math: Record<string, string> = {
  'Keep it balanced': 'Panatilihing balanse',
  'An equation is like a balance. Whatever you do to one side, do to the other side too.': 'Parang timbangan ang ekwasyon. Anuman ang gawin mo sa isang panig, gawin din sa kabila.',
  'Undo in reverse order: first undo adding or subtracting, then undo multiplying or dividing. Check by putting your answer back in.': 'Baligtarin ang pagkakasunod. Unahing baligtarin ang pagdaragdag o pagbabawas, saka ang pagpaparami o paghahati. Ipalit sa x ang sagot para masuri ito.',
  'x on both sides': 'May x sa magkabilang panig',
  'Move the x terms to one side and the numbers to the other. When a term crosses the equals sign, its sign changes (you are subtracting it from both sides).': 'Ilipat ang mga terminong may x sa isang panig at ang mga numero sa kabila. Nagbabago ang tanda ng terminong inilipat dahil ibinabawas ito sa magkabilang panig.',
  'Brackets and fractions': 'Panaklong at praksiyon',
  'Distribute first to remove brackets. To clear a fraction, multiply both sides by its denominator.': 'Ipamahagi muna ang pagpaparami para alisin ang panaklong. Para maalis ang praksiyon, imultiplika ang magkabilang panig sa denominador nito.',
  'Word problems': 'Mga suliranin',
  '1. Let x be the thing you are asked for. 2. Write the other amounts using x. 3. Write the equation from the facts. 4. Solve, then answer the question that was asked.': '1. Gamitin ang x para sa hinahanap. 2. Isulat ang iba pang dami gamit ang x. 3. Bumuo ng ekwasyon mula sa ibinigay. 4. Lutasin ito at sagutin ang tanong.',
  'The one you missed, step by step': 'Balikan ang bawat hakbang sa tanong na hindi mo nakuha',
  'Read each step. Say why it is allowed before you go on.': 'Basahin ang bawat hakbang. Ipaliwanag kung bakit ito tama bago magpatuloy.',
  'Solve for x.': 'Hanapin ang halaga ng x.',
  'Solve.': 'Lutasin.',
  'Add.': 'Magdagdag.',
  'Subtract.': 'Magbawas.',
  'Divide.': 'Hatiin.',
  'Multiply.': 'Magparami.',
  'Simplify.': 'Pasimplehin.',
  'Work it out.': 'Hanapin ang sagot.',
  'Write the equation.': 'Isulat ang ekwasyon.',
  'Combine the numbers.': 'Pagsamahin ang mga numero.',
  'Undo the adding or subtracting first, then undo the multiplying. Do the same to both sides.': 'Baligtarin muna ang pagdaragdag o pagbabawas, saka ang pagpaparami. Gawin ito sa magkabilang panig.',
  'Get the x terms on one side and the numbers on the other. Change the sign when a term moves across.': 'Pagsamahin sa isang panig ang may x at sa kabila ang mga numero. Baguhin ang tanda ng terminong inilipat.',
}

export function filMath(text: string) {
  if (Object.hasOwn(math, text)) return math[text]
  return text.replace(/^Check: /, 'Suriin ang ')
    .replace(/^Subtract (.+?) on both sides.*$/, 'Ibawas ang $1 sa magkabilang panig.')
    .replace(/^Add (.+?) on both sides.*$/, 'Idagdag ang $1 sa magkabilang panig.')
    .replace(/^Divide both sides by (.+)\.$/, 'Hatiin ang magkabilang panig sa $1.')
    .replace(/^Multiply both sides by (\S+?)(?: first, to clear the fraction)?\.$/, 'Imultiplika ang magkabilang panig sa $1.')
    .replace(/^Distribute (.+) to both terms\.$/, 'Imultiplika ang dalawang termino sa $1.')
    .replace(/^Multiply (.+) by both x and (.+) first\.$/, 'Imultiplika muna ang x at $2 sa $1.')
    .replace(/^Undo the (?:adding|subtracting) first, then multiply by (.+)\.$/, 'Baligtarin muna ang huling operasyon, saka imultiplika sa $1.')
}
