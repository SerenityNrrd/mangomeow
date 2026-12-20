import { useLayoutEffect, useState } from 'preact/hooks'
import { useCopy } from './Language'
import { Icon } from './Sketch'
import { onAudioHelp, retryAudio, type AudioHelp } from './lib/speak'

export function AudioPrompt() {
  const { lang, tr } = useCopy()
  const [help, setHelp] = useState<AudioHelp>(null)
  useLayoutEffect(() => onAudioHelp(setHelp), [])
  return (
    <div class="audio-prompt noprint" role="status" lang={lang}>
      {help && <button type="button" class="primary" onClick={retryAudio}>
        <Icon n="speaker" />
        {help === 'tap' ? tr('Tap to hear the lesson', 'Pindutin para marinig ang aralin')
          : tr('Audio didn’t load. Try again', 'Hindi nag-play ang audio. Subukan muli')}
      </button>}
    </div>
  )
}
