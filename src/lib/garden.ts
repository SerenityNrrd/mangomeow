// Timings measured in milliseconds from the beginning of this audio edition.
export const gardenTrack = '/downloads/who-ate-my-umbrella.mp3?v=f1fd42fa8e8c'
export const duration = 71000
export const lines = [
  { who: 'Mango', start: 0, text: "Hey! Who ate my umbrella?", marks: [225, 1485, 1985, 2285, 2665] },
  { who: 'Haley', start: 3590, text: "Mango, that's a leaf!", marks: [3815, 5695, 6075, 6215] },
  { who: 'Mango', start: 7120, text: "It was a perfectly good umbrella until... drip!", marks: [7345, 7465, 7725, 7925, 8665, 8925, 9805, 10745] },
  { who: 'Haley', start: 11530, text: "Psst! Look above Mango's glasses. See those tiny feet?", marks: [11680, 12950, 13210, 13530, 13990, 15150, 15330, 15590, 16110] },
  { who: 'Mango', start: 16655, text: "A caterpillar! With a very big appetite.", marks: [16880, 17000, 18220, 18440, 18620, 19060, 19460] },
  { who: 'Haley', start: 20285, text: "Rewind! Our little leaf muncher hatched from this tiny egg.", marks: [20510, 21830, 22010, 22370, 22710, 23490, 23850, 24030, 24250, 24810] },
  { who: 'Haley', start: 25415, text: "Then it ate, and ate, and grew, and grew!", marks: [25640, 25860, 26120, 26980, 27320, 28120, 28320, 29300, 29460] },
  { who: 'Caterpillar', start: 30165, text: "So, what happens next? Does it fly away?", marks: [30390, 31310, 31510, 31890, 32750, 32950, 33050, 33350] },
  { who: 'Haley', start: 33835, text: "Or does it form a chrysalis? Make your pick!", marks: [34060, 34340, 34660, 34900, 35500, 35700, 37480, 37760, 37960] },
  { who: 'Haley', start: 38995, text: "A chrysalis! That's the butterfly's pupa stage.", marks: [39220, 39360, 40660, 41040, 41220, 42000, 42580] },
  { who: 'Mango', start: 43505, text: "Looks like a fancy sleeping bag.", marks: [43730, 44110, 44330, 44490, 45110, 45890] },
  { who: 'Haley', start: 46515, text: "Inside, its body is changing. Wings are growing! Now, skip ahead a few days.", marks: [46740, 47520, 47700, 48120, 48260, 48940, 49320, 49500, 50760, 51100, 51360, 51580, 51660, 51840] },
  { who: 'Mango', start: 52325, text: "Wait. It's opening!", marks: [52550, 53870, 54410] },
  { who: 'Haley', start: 55235, text: "Out comes an adult butterfly! Once its wings are ready...", marks: [55460, 55760, 56340, 56500, 57080, 58620, 58840, 59020, 59320, 59440] },
  { who: 'Mango', start: 60165, text: "It's flying! Hey! Where's it going?", marks: [60390, 60790, 61730, 62530, 62930, 63070] },
  { who: 'Haley', start: 63735, text: "Straight for your nose!", marks: [63960, 65000, 65280, 65640] },
  { who: 'Butterfly', start: 66505, text: "Well, hello there!", marks: [66730, 67170, 67630] },
]

// Pause in the silence after “Make your pick!” and before the next line reveals the answer.
export const revealTime = lines[9].start
export const pickTime = revealTime - 510
