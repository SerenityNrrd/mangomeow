/** Reads text aloud with the phone's own voice: no audio files to download. */
export function speak(text: string) {
  try {
    const u = new SpeechSynthesisUtterance(text)
    u.rate = 0.8
    u.lang = 'en-US'
    speechSynthesis.cancel()
    speechSynthesis.speak(u)
  } catch { /* no voice on this device: the text on screen still works */ }
}
export const canSpeak = () => typeof speechSynthesis !== 'undefined'
