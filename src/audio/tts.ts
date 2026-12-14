/**
 * Brazilian Portuguese text-to-speech via the Web Speech API.
 * Picks a pt-BR voice when the browser has one; falls back to any "pt" voice.
 */

let cached: SpeechSynthesisVoice | null | undefined

function strip(text: string): string {
  // Emojis and "kkk" are not read nicely by TTS engines.
  return text.replace(/\p{Extended_Pictographic}/gu, '').replace(/\bk{3,}\b/gi, '')
}

function pickVoice(): SpeechSynthesisVoice | null {
  if (cached !== undefined && cached !== null) return cached
  const voices = window.speechSynthesis.getVoices()
  cached =
    voices.find((v) => v.lang === 'pt-BR' && /google|luciana|francisca|natural/i.test(v.name)) ??
    voices.find((v) => v.lang.replace('_', '-') === 'pt-BR') ??
    voices.find((v) => v.lang.startsWith('pt')) ??
    null
  return cached
}

export function ttsAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function speak(text: string, rate = 0.9): void {
  if (!ttsAvailable()) return
  const synth = window.speechSynthesis
  synth.cancel()
  const u = new SpeechSynthesisUtterance(strip(text))
  u.lang = 'pt-BR'
  u.rate = rate
  const voice = pickVoice()
  if (voice) u.voice = voice
  synth.speak(u)
}

if (ttsAvailable()) {
  // Chrome loads voices asynchronously.
  window.speechSynthesis.onvoiceschanged = () => {
    cached = undefined
  }
}
