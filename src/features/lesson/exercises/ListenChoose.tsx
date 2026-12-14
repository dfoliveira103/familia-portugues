import { useEffect } from 'react'
import type { ListenChooseExercise } from '../../../content/types'
import { speak } from '../../../audio/tts'
import { Speaker } from '../../../components/Speaker'
import { useAppState } from '../../../state/AppState'
import { useUi } from '../../../i18n'
import { ChoiceList, type ExerciseProps } from './shared'

export function ListenChoose({ exercise: e, r, seed, locked, onResult }: ExerciseProps<ListenChooseExercise>) {
  const ui = useUi()
  const { state } = useAppState()
  const text = r.pt(e.audio)

  useEffect(() => {
    const t = setTimeout(() => speak(text, state.settings.ttsRate), 350)
    return () => clearTimeout(t)
  }, [text, state.settings.ttsRate])

  return (
    <div>
      <div className="mb-8 flex flex-col items-center gap-3">
        <div className="flex items-end gap-4">
          <Speaker text={text} size="lg" label={ui.listen} />
          <Speaker text={text} size="md" slow label={ui.listenSlow} />
        </div>
        <p className={`min-h-7 text-center text-lg font-bold ${locked ? 'text-tinta' : 'text-transparent select-none'}`}>{locked ? text : '·'}</p>
      </div>
      <ChoiceList choices={e.choices} r={r} seed={seed} locked={locked} onResult={onResult} speakable={false} />
    </div>
  )
}
