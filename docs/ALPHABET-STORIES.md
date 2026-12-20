# Letter stories with Mango, Jack and friends

Open **Watch letter stories with Mango and Jack** below the home page mini lessons, or choose **Letter stories** in the Kindergarten letter sounds lesson. Both alphabets begin with A. The globe switches languages. Use the letter buttons to choose a story, or share its address.

Mango the orange cat leads A and M. Jack, his little yellow bird friend, stays silent. Each of the seven other cats leads the same letters in both languages. The website and classroom app use the original illustrations. YouTube uses the 3D cast and the same narration and stroke paths.

## For families and teachers

Listen for the sound twice and hear it in a word. Follow the star with a finger in the air, first for the big letter and then the little one. **Air trace** skips straight to this part. The last letter stays on screen. Children can replay, choose the next letter or practise on screen separately. Still frames show the completed strokes. No supplies, microphone or camera are needed.

The [DepEd alphabet guide](https://www.deped.gov.ph/wp-content/uploads/2009/10/DO_s2009_104.pdf#page=2) lists the Filipino letters and their names. Ng counts as one letter. Listen for ñ inside Niño and x at the end of fox. Each story models the sound in its example word. Other words can use a different sound for the same letter.

## Cast and words

| Letter | Host | English | Filipino |
|---|---|---|---|
| A | Mango | apple | araw |
| B | Teo | ball | bola |
| C | Haley | cat | Cebu |
| D | Yen | duck | dahon |
| E | Z | egg | eroplano |
| F | Myles | fish | Filipino |
| G | Pip | goat | gabi |
| H | Zora | hand | hangin |
| I | Haley | insect | isda |
| J | Teo | jump | jeep |
| K | Yen | kite | kamay |
| L | Zora | leaf | lapis |
| M | Mango | Mango | Mango |
| N | Pip | nose | niyog |
| Ñ | Haley | — | Niño |
| Ng | Z | — | ngiti |
| O | Myles | octopus | orasan |
| P | Z | paws | pusa |
| Q | Zora | quiet | Quezon |
| R | Yen | rain | rosas |
| S | Haley | sun | saging |
| T | Teo | tree | tala |
| U | Myles | umbrella | ulan |
| V | Pip | violin | Vigan |
| W | Z | wave | watawat |
| X | Myles | fox | X-ray |
| Y | Yen | yawn | yakap |
| Z | Zora | zigzag | Zamboanga |

## Updating a story

Edit [the script](../src/lib/mango.ts) and record the five cues through fal with Gemini Flash TTS. Use Sulafat for Mango and the [helper voice list](../src/lib/helperVoice.ts) for the other cats. Check the phonics sounds and letter names by ear. Export a continuous 24 kHz mono MP3 per lesson in [the story audio folder](../packs/media/stories/). Give a changed recording a new filename to keep offline playback in sync. Keep the filenames for Ñ, Ng and N distinct.

[Caption timings](../src/lib/storyTimes.ts) list the five cue starts in seconds followed by the end of the track. Allow children enough time to follow [each stroke](../src/lib/airWriting.ts) and see the finished letter. Run `npm run voices` to update the Kindergarten pack, `npm run packs:snapshot` to update download sizes and `npm test` to verify the catalog.
