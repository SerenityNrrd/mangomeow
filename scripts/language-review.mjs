// Run after npm run build:server. This is an inventory, not a language quality check.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs'
import { SKILLS } from '../dist-server/src/lib/skills.js'
import { filSkills } from '../dist-server/src/lib/skill-copy.js'
import { lessonCue } from '../dist-server/src/lib/lesson-cues.js'
const json = path => JSON.parse(readFileSync(path,'utf8'))
const titles = json('src/lib/ceb-titles.json')
const prompts = json('src/lib/ceb-prompts.json')
const rows = [['Level or pack','Kind','Skill or engine','English','Filipino','Bisaya (Cebuano)','Review status','Reviewer correction']]
const seen = new Set()
for (const s of SKILLS) {
  rows.push([s.stage,'Topic',s.id,titles[s.id].en ?? s.title,filSkills[s.id][0],titles[s.id].ceb,'Draft',''])
  if (seen.has(s.lesson)) continue
  seen.add(s.lesson)
  const cue = lessonCue(s.lesson)
  rows.push([SKILLS.filter(t=>t.lesson===s.lesson).map(t=>t.stage).filter((v,i,a)=>a.indexOf(v)===i).join(', '),'Tip',s.lesson,cue.en,cue.fil,cue.ceb,'Draft',''])
}
// In the Grade 1 packs the fil field is a follow-up question.
// The corresponding Filipino stories are in the lesson components.
const stories = {
  'grade1-week1.json': 'May 5 mangga si Ana. Binigyan siya ni Lola ng 3 pa.',
  'grade1-week2.json': 'May 8 mangga. Kumain si Kuya ng 3.',
  'grade1-week3.json': 'May 7 mangga si Lola. Inilagay niya ang mga ito sa dalawang basket.',
  'grade1-week4.json': 'May 8 mangga si Ana. Binigyan siya ni Kuya ng 5 pa.'
}
function collect(x, file) {
  if (!x || typeof x !== 'object') return
  if (typeof x.en === 'string' && typeof x.fil === 'string') {
    const id = JSON.stringify([x.en,x.fil])
    if (!seen.has(id)) rows.push([file,'Pack phrase','',x.en,stories[file] ?? x.fil,prompts[x.en] ?? '',prompts[x.en]?'Draft':'Needs translation',''])
    seen.add(id)
  }
  for (const child of Object.values(x)) collect(child,file)
}
for (const file of readdirSync('packs').filter(x=>x.endsWith('.json')).sort()) collect(json('packs/'+file),file)
mkdirSync('review/languages',{recursive:true})
writeFileSync('review/languages/language-review.csv','\ufeff'+rows.map(r=>r.map(x=>'"'+x.replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n')
console.log(rows.length-1,rows.filter(r=>!r[5]).length)
