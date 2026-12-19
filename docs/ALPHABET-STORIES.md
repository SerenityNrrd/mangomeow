# Letter stories with Shady and Mango

Open **Watch letter stories with Shady and Mango** below the home page mini lessons, or choose **Letter stories** in the Kindergarten letter sounds lesson. The first story is M. The globe switches languages. The alphabet below the player lets a child pick the next story.

## Task list

- [x] Remake M in English and Filipino with Shady and Mango the bird. Let the child hum, follow the star, then trace M in the air.
- [x] Write 26 English stories and 28 Filipino stories. Include Ñ and Ng as their own choices.
- [x] Animate both letter forms, model the capital using the writing lesson strokes, and finish with a different activity for each story.
- [x] Record narration through fal, match the captions to each recording and check both M endings.
- [x] Keep the last activity visible. Offer replay, optional on-screen tracing, an alternative to drawing and the next story.
- [x] Include all 54 recordings in the optional Kindergarten week one voice download.
- [x] Check playback and captions across both alphabets. Test controls, keyboard operation, still frames, phone layouts, zoom and offline playback.

## For families and teachers

Each activity works sitting down. A child can watch the star, imagine the movement or act it out at their own pace. No supplies, microphone, camera or score are involved. The **Your turn** button skips ahead to the activity.

The [DepEd alphabet guide](https://www.deped.gov.ph/wp-content/uploads/2009/10/DO_s2009_104.pdf#page=2) lists the Filipino letters and their names. In these stories, Ng counts as one letter. Look inside Niño for ñ and at the end of fox for x.

### English

| Letter | Word | Activity |
|---|---|---|
| A | apple | Can you draw a round apple in the air and add a little stem? |
| B | ball | Can you bounce an invisible ball twice with one hand? |
| C | cat | Can you curl your hand into a C like a sleeping cat? |
| D | duck | Can you open and close your hand like a duck’s bill? |
| E | egg | Can you make an egg with your hands and peek out like a chick? |
| F | fish | Can you wiggle your hand like a fish swimming by? |
| G | goat | Can you hold up two fingers like little goat horns? |
| H | hand | Can you wave with just your littlest finger? |
| I | insect | Can you walk two fingers up your arm like a tiny insect? |
| J | jump | Can you make one finger jump over your thumb? |
| K | kite | Can you steer a pretend kite high, then low? |
| L | leaf | Can you float your hand down like a falling leaf? |
| M | Mango | Can you trace the letter M in the air? |
| N | nose | Can you point to your nose, then point to mine? |
| O | owl | Can you make two round owl eyes with your fingers? |
| P | paws | Can you pat your knees softly like kitten paws? |
| Q | quiet | Can you listen for one quiet sound nearby? |
| R | rain | Can you tap your fingertips like gentle rain? |
| S | sun | Can you spread your fingers like rays of sunshine? |
| T | tree | Can you stretch your fingers like branches in the breeze? |
| U | umbrella | Can you curve your hands into a little umbrella? |
| V | violin | Can you play a pretend violin with one finger for a bow? |
| W | wave | Can you make a slow wave in the air with your hand? |
| X | fox | Can you cross two fingers to make an X? |
| Y | yawn | Can you pretend to yawn and cover it with your elbow? |
| Z | zigzag | Can you draw a tiny zigzag in the air, then a big one? |

### Filipino

| Titik | Salita | Gawain |
|---|---|---|
| A | araw | Kaya mo bang iguhit sa hangin ang araw at ang mga sinag nito? |
| B | bola | Kunwari may bola ka. Masasalo mo ba ito gamit ang dalawang kamay? |
| C | Cebu | Kaya mo bang pagdikitin ang mga palad at gawing bangkang umuugoy? |
| D | dahon | Maipapakita mo ba sa kamay mo ang paglipad ng dahon? |
| E | eroplano | Kaya mo bang paliparin na parang eroplano ang kamay mo? |
| F | Filipino | Kaya mo bang kumaway at sabihin ang “Kumusta” kay Mango? |
| G | gabi | Kaya mo bang igalaw ang mga daliri na parang kumikislap na bituin? |
| H | hangin | Kaya mo bang umindayog nang kaunti na parang puno sa hangin? |
| I | isda | Kaya mo bang igalaw ang palad na parang buntot ng isda? |
| J | jeep | Kaya mo bang paikutin ang kunwaring manibela ng jeep? |
| K | kamay | Kaya mo bang idikit sa hinlalaki ang bawat daliri ng isang kamay? |
| L | lapis | Kaya mo bang gumuhit ng malaking L sa hangin gamit ang daliri? |
| M | Mango | Kaya mo bang bakasin ang titik M sa hangin? |
| N | niyog | Kaya mo bang gumawa ng tatlong bilog na niyog sa hangin? |
| Ñ | Niño | Kaya mo bang gumuhit ng maliit na alon sa hangin sa ibabaw ng N? |
| Ng | ngiti | Kaya mo bang ngumiti nang maliit, pagkatapos ay ngumiti nang malaki? |
| O | orasan | Kaya mo bang paikutin ang daliri na parang kamay ng orasan? |
| P | pusa | Kaya mo bang gawing bigote ng pusa ang mga daliri mo? |
| Q | Quezon | Kaya mo bang gumawa ng bilog na may buntot sa hangin? |
| R | rosas | Kaya mo bang ibuka ang palad na parang rosas na namumukadkad? |
| S | saging | Kaya mo bang ikurba ang isang daliri na parang saging? |
| T | tala | Kaya mo bang ituro kung saan mo gustong maglagay ng tala sa langit? |
| U | ulan | Kaya mo bang patunugin sa palad mo ang mahinang patak ng ulan? |
| V | Vigan | Kaya mo bang gawing V ang dalawang daliri at palakarin na parang kabayo? |
| W | watawat | Kaya mo bang iwagayway ang kamay mo na parang watawat? |
| X | X-ray | Kaya mo bang pagkrusin ang dalawang daliri para makagawa ng X? |
| Y | yakap | Kaya mo bang yakapin nang marahan ang sarili mo? |
| Z | Zamboanga | Anong kulay sa paligid mo ang pipiliin mo para sa layag? |

## Updating a story

Edit the script in [mango.ts](../src/lib/mango.ts). The synchronized fal narration uses Gemini Flash TTS with the Sulafat voice, one track per lesson. Export mono MP3 at 24 kHz and 48 kbps in [the story audio folder](../packs/media/stories/). Keep the filenames for Ñ and Ng distinct from N. If you replace audio already released, use a new filename so saved copies stay in sync.

[storyTimes.ts](../src/lib/storyTimes.ts) lists the start of each caption in seconds and the end of the audio. For M, the long second stroke has three spoken movements. Check that the star and the recording match, then run the tests and refresh the classroom size report. The weekly voice script preserves the story tracks.
