import { readFileSync } from 'node:fs'
import type { Plugin } from 'vite'

// Only the versioned preview manifest is distributed. Local drafts stay out.
export function guideAudio(embed = false): Plugin {
  return {
    name: 'lesson-guide-audio',
    load(id) {
      if (!id.endsWith('/src/lib/guide-recordings.ts')) return
      const dir = process.env.MM_CEB_LISTENING_TEST === '1' ? 'review/languages/listening-build/' : 'media/ceb-preview/'
      const manifest: Record<string,string> = JSON.parse(readFileSync(dir+'index.json','utf8'))
      const files: Record<string,string> = {}
      let bytes = 0
      const emitted = new Set<string>()
      for (const [text, key] of Object.entries(manifest)) {
        const fileName = 'assets/ceb-'+key+'.mp3'
        const source = readFileSync(dir+key+'.mp3')
        if (!emitted.has(key)) bytes += source.length
        if (embed) files[text] = 'data:audio/mpeg;base64,'+source.toString('base64')
        else if (this.meta.watchMode) files[text] = '/'+dir+key+'.mp3'
        else {
          if (!emitted.has(key)) this.emitFile({type:'asset',fileName,source})
          emitted.add(key)
          files[text] = '/'+fileName
        }
      }
      return 'export const recordingMB = '+Math.ceil(bytes/1e6)+';export const recordings = '+JSON.stringify(files)
    },
  }
}
