import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { publishContent } from './content.js'
import { loadPacks } from './app.js'

function example(run: (bundle:string, dist:string, host:string) => void) {
  const tmp = mkdtempSync(join(tmpdir(), 'mm-publish-'))
  const bundle = join(tmp,'bundle')
  try {
    for (const [file,data] of Object.entries({
      'index.html':'demo', 'packs/g1.json':JSON.stringify({id:'g1',assets:['/packs/media/song.mp3']}),
      'packs/media/song.mp3':'audio', 'downloads/grades/lessons.json':'index',
      'downloads/MangoMeow-worksheets.pdf':'pdf', 'downloads/test.apk':'apk',
    })) {
      mkdirSync(dirname(join(bundle,file)), {recursive:true})
      writeFileSync(join(bundle,file),data)
    }
    run(bundle,join(tmp,'dist'),join(tmp,'host'))
  } finally { rmSync(tmp,{recursive:true,force:true}) }
}

test('content survives restarts, unchanged sections are shared and previous releases stay usable', () => {
  example((bundle,dist,host) => {
    publishContent(bundle,dist,host)
    const original = realpathSync(join(host,'lessons/current'))
    const first = realpathSync(join(host,'downloads/current'))
    for (const [group,path] of [
      ['lessons','packs/g1.json'], ['lessons','downloads/grades/lessons.json'],
      ['media','packs/media/song.mp3'], ['worksheets','downloads/MangoMeow-worksheets.pdf'],
      ['downloads','downloads/test.apk'],
    ]) assert.equal(realpathSync(join(dist,path)),realpathSync(join(host,group,'current',path)))
    assert.equal(loadPacks(join(dist,'packs'))[0].voiceBytes,5)
    writeFileSync(join(first,'downloads/private.txt'),'not published')
    publishContent(bundle,dist,host)
    assert(!existsSync(join(dist,'downloads/private.txt')))
    assert.equal(realpathSync(join(host,'downloads/current')),first)
    writeFileSync(join(bundle,'downloads/test.apk'),'updated')
    publishContent(bundle,dist+'-next',host)
    assert.equal(realpathSync(join(host,'lessons/current')),original)
    assert.notEqual(realpathSync(join(host,'downloads/current')),first)
    assert.equal(readFileSync(join(dist,'downloads/test.apk'),'utf8'),'apk')
    assert.equal(readFileSync(join(dist+'-next','downloads/test.apk'),'utf8'),'updated')
  })
})

test('unexpected links on the host cannot replace a bundled file at startup', () => {
  example((bundle,dist,host) => {
    publishContent(bundle,dist,host)
    const file=join(host,'downloads/current/downloads/test.apk')
    rmSync(file)
    symlinkSync(join(bundle,'index.html'),file)
    assert.throws(()=>publishContent(bundle,dist,host),/Invalid content file/)
  })
})
