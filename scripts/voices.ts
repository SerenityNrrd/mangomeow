// Build the library and weekly manifests from the same phrases used in lessons.
// --plan emits missing scripts for fal MCP. This script never submits paid jobs.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { demoPhrases } from '../src/lib/demo.js'
import { helpers } from '../src/lib/helpers.js'
import { helperClip, helperLines, helperVoices } from '../src/lib/helperVoice.js'
import { alphabet, storyFor } from '../src/lib/mango.js'
import { SKILLS } from '../src/lib/skills.js'
import { clipUrl, packPhrases, packPics, SOUND, type Lang } from '../src/lib/voice.js'

const languages = ['en', 'fil'] as const
const skills = Object.fromEntries(SKILLS.map(s => [s.id, s]))
const recordings = { en: new Map<string, string>(), fil: new Map<string, string>() }
const files = new Map<string, string>()
const problems: string[] = []
const missing = []
const sounds = new Set(Object.values(SOUND).map(([, sound]) => sound))
const available = (url: string) => existsSync('.' + url) && statSync('.' + url).size > 0

function include(text: string, lang: Lang) {
  const url = clipUrl(text, lang)
  // Some prompts also occur mid-sentence, with different casing or punctuation.
  if (!recordings[lang].has(url)) recordings[lang].set(url, text)
  return url
}

function style(text: string, lang: Lang) {
  const language = lang === 'en' ? 'clear Philippine English' : 'native Filipino (Tagalog) with natural Manila pronunciation'
  const instruction = lang === 'en' && sounds.has(text)
    ? 'Demonstrate the phonics sound once, without saying the letter name.'
    : 'Read only the exact text once, even if it is a sentence fragment. Do not add numbers or finish the sentence.'
  return 'You are Mango, a friendly cat teaching a kindergarten child in ' + language +
    '. Warm, bright, expressive, conversational, never shout. Speak slowly, gently and clearly, with a warm smile, at a steady teaching pace. ' +
    instruction + ' No music or sound effects.'
}

for (const name of readdirSync('packs').filter(f => f.endsWith('.json')).sort()) {
  const path = 'packs/' + name
  const pack = JSON.parse(readFileSync(path, 'utf8'))
  const phrases = packPhrases(pack.lessons, skills)
  const assets = packPics(pack.lessons)
  for (const lang of languages) {
    if (pack.id === 'k-read-week1') {
      for (const letter of alphabet[lang]) assets.add(storyFor(lang, letter).url)
    }
  }
  for (const url of assets) if (!available(url)) problems.push('Missing picture or story ' + url)
  for (const lang of languages) for (const text of phrases[lang]) assets.add(include(text, lang))
  pack.assets = [...assets].sort()
  files.set(path, JSON.stringify(pack, null, 2) + '\n')
}

const library = { en: [] as string[], fil: [] as string[] }
for (const lang of languages) {
  for (const cat of helpers) for (const line of helperLines) {
    const { text, url } = helperClip(cat.id, lang, line)
    const file = 'public' + url
    if (!existsSync(file) || !statSync(file).size) missing.push({
      file, endpoint_id: 'google/gemini-3.8-flash-tts',
      input: {
        voice: helperVoices[cat.id].voice, prompt: text.replace(' Z!', ' Zee!').replace('Myles', 'Miles'),
        style_instructions: 'You are a friendly cartoon kitten learning buddy. Speak in ' +
          (lang === 'en' ? 'clear Philippine English' : 'native Filipino (Tagalog)') +
          ' with a natural, expressive young voice. Say exactly the script. No music or extra sounds.',
      },
    })
  }
  for (const text of demoPhrases(lang)) include(text, lang)
  for (const [url, text] of recordings[lang]) {
    library[lang].push(text)
    if (!available(url)) missing.push({
      file: url.slice(1), endpoint_id: 'google/gemini-3.8-flash-tts',
      input: { voice: 'Sulafat', prompt: text, style_instructions: style(text, lang) },
    })
  }
  const dir = '/packs/media/' + lang
  for (const name of readdirSync('.' + dir)) {
    const url = dir + '/' + name
    if (name.endsWith('.mp3') && !recordings[lang].has(url)) problems.push('Unused recording ' + url)
  }
}
files.set('src/lib/audio-library.json', JSON.stringify(library, null, 2) + '\n')

if (process.argv.includes('--plan')) {
  console.log(JSON.stringify({ missing, problems }, null, 2))
} else {
  for (const job of missing) problems.push('Missing recording ' + job.file + ' (run npm run voices -- --plan)')
  if (!problems.length) for (const [path, contents] of files) {
    if (existsSync(path) && readFileSync(path, 'utf8') === contents) continue
    if (process.argv.includes('--check')) problems.push('Run npm run voices to update ' + path)
    else writeFileSync(path, contents)
  }
  if (problems.length) throw Error(problems.join('\n'))
  console.log('Mango recordings checked in English and Filipino', library.en.length, library.fil.length)
}
