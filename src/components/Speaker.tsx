import { speak } from '../audio/tts'
import { useAppState } from '../state/AppState'

/** Round button that reads Portuguese text aloud. */
export function Speaker({ text, size = 'md', slow = false, label }: { text: string; size?: 'sm' | 'md' | 'lg'; slow?: boolean; label?: string }) {
  const { state } = useAppState()
  const dims = { sm: 'h-8 w-8', md: 'h-11 w-11', lg: 'h-20 w-20' }[size]
  const icon = { sm: 16, md: 22, lg: 40 }[size]
  return (
    <button
      type="button"
      aria-label={label ?? 'Listen'}
      onClick={(e) => {
        e.stopPropagation()
        speak(text, slow ? state.settings.ttsRate * 0.65 : state.settings.ttsRate)
      }}
      className={`${dims} inline-flex shrink-0 items-center justify-center rounded-2xl border-b-4 border-sky-700 bg-sky-500 text-white active:translate-y-0.5 active:border-b-2`}
    >
      <svg viewBox="0 0 24 24" width={icon} height={icon} fill="currentColor" aria-hidden>
        {slow ? (
          <path d="M3 13c0-4 3-7 8-7 4 0 7 2 8 5h2v2h-2c-1 3-4 5-8 5H8l-2 3H4l1-3c-1-1-2-3-2-5zm9-3a1 1 0 1 0 0 2 1 1 0 0 0 0-2z" />
        ) : (
          <path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z" />
        )}
      </svg>
    </button>
  )
}
