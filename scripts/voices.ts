// Records every word, syllable, letter sound, number and instruction the lessons say, with Microsoft Edge's neural voices
// (Philippine English and Filipino), and lists each pack's clips in its `assets` so they download with that week.
//
//   npm run voices
//
// Needs `uvx` (from uv) or EDGE_TTS set to an edge-tts command, plus ffmpeg. Only missing clips are made,
// so re-running after adding words is quick. Clips are trimmed of silence and kept small (mono MP3, 32 kbps).
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { promisify } from 'node:util'
import { alphabet, storyFor } from '../src/lib/mango.js'
import { SKILLS } from '../src/lib/skills.js'
import { clipUrl, packPhrases, packPics, VOICES, type Lang } from '../src/lib/voice.js'
import { letters, tracePrompt } from '../src/lib/demo.js'

const run = promisify(execFile)
const PACKS = 'packs'
const EDGE = (process.env.EDGE_TTS ?? 'uvx --from edge-tts edge-tts').split(' ')
/** A little slower than normal speech, for young learners. */
const RATE = '-15%'
const skills = Object.fromEntries(SKILLS.map(s => [s.id, { lesson: s.lesson, stage: s.stage }]))
const tmp = mkdtempSync(join(tmpdir(), 'mm-voices-'))

async function record(text: string, lang: Lang, file: string) {
  const raw = join(tmp, `${lang}-${Math.random().toString(36).slice(2)}.mp3`)
  await run(EDGE[0], [...EDGE.slice(1), '--voice', VOICES[lang], `--rate=${RATE}`, '--text', text, '--write-media', raw])
  mkdirSync(dirname(file), { recursive: true })
  // Trim silence at both ends, then mono 22 kHz at 32 kbps: about 2 KB a word.
  const trim = 'silenceremove=start_periods=1:start_threshold=-45dB'
  await run('ffmpeg', ['-loglevel', 'error', '-y', '-i', raw, '-af', `${trim},areverse,${trim},areverse`, '-ac', '1', '-ar', '22050', '-b:a', '32k', file])
}

const jobs = new Map<string, () => Promise<void>>()
// Keep the demo at Edge's original 24 kHz quality. Copy the MP3 frames after the short lead-in.
for (const letter of letters) {
  const text = tracePrompt(letter, 'en')
  const file = clipUrl(text, 'en').slice(1)
  if (!existsSync(file)) jobs.set(file, async () => {
    const raw = join(tmp, `demo-${letter}.mp3`)
    await run(EDGE[0], [...EDGE.slice(1), '--voice', 'en-US-EmmaNeural', '--rate=-8%', '--text', text, '--write-media', raw])
    mkdirSync(dirname(file), { recursive: true })
    await run('ffmpeg', ['-loglevel', 'error', '-y', '-i', raw, '-ss', '0.12', '-c:a', 'copy', file])
  })
}
for (const f of readdirSync(PACKS).filter(f => f.endsWith('.json'))) {
  const path = join(PACKS, f)
  const pack = JSON.parse(readFileSync(path, 'utf8'))
  const phrases = packPhrases(pack.lessons, skills)
  const urls = new Set<string>()
  for (const lang of ['en', 'fil'] as const) {
    for (const text of phrases[lang]) {
      const url = clipUrl(text, lang)
      urls.add(url)
      const file = join(PACKS, url.replace(/^\/packs\//, ''))
      if (!existsSync(file) && !jobs.has(file)) jobs.set(file, () => record(text, lang, file).then(() => console.log(`  ${lang} ${text}`)))
    }
  }
  // The letter stories are continuous fal recordings with their own cue times.
  // Keep them in the optional voice download without synthesizing them again.
  if (pack.id === 'k-read-week1') {
    for (const lang of ['en', 'fil'] as const) {
      for (const letter of alphabet[lang]) urls.add(storyFor(lang, letter).url)
    }
  }
  // Pictures are drawn by hand (SVG in media/pics), not recorded: list them, and warn about any that are missing.
  for (const url of packPics(pack.lessons)) {
    urls.add(url)
    if (!existsSync(join(PACKS, url.replace(/^\/packs\//, '')))) console.warn(`  missing picture ${url}`)
  }
  pack.assets = [...urls].sort()
  writeFileSync(path, JSON.stringify(pack, null, 2) + '\n')
  console.log(`${pack.id}: ${urls.size} clips`)
}

// A few at a time, to be gentle with the voice service.
const todo = [...jobs.values()]
console.log(`Recording ${todo.length} new clips…`)
let failed = 0
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let job = todo.shift(); job; job = todo.shift()) await job().catch(e => { failed++; console.error(String(e.stderr || e)) })
}))
rmSync(tmp, { recursive: true, force: true })
if (failed) { console.error(`${failed} clips failed. Run again to retry them.`); process.exit(1) }
console.log('Done.')
