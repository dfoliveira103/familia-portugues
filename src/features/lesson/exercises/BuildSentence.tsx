import { useMemo, useState } from 'react'
import type { BuildSentenceExercise } from '../../../content/types'
import { rng, shuffle } from '../../../engine/lesson/random'
import { blockLabel, normalize, splitTemplate } from '../../../engine/lesson/text'
import { speak } from '../../../audio/tts'
import { useAppState } from '../../../state/AppState'
import { Lia } from '../../../illustrations/Lia'
import { CheckBar, type ExerciseProps } from './shared'

export function BuildSentence({ exercise: e, r, seed, locked, onResult }: ExerciseProps<BuildSentenceExercise>) {
  const { state } = useAppState()
  const answer = r.pt(e.answer)
  const blocks = useMemo(() => {
    const words = splitTemplate(e.answer).map((w) => blockLabel(r.pt(w)))
    const extra = (e.distractors ?? []).map((d) => blockLabel(r.pt(d)))
    return shuffle([...words, ...extra], rng(seed)).map((text, id) => ({ id, text }))
  }, [e, r, seed])
  const [chosen, setChosen] = useState<number[]>([])

  const check = () => {
    const built = normalize(chosen.map((id) => blocks[id].text).join(' '))
    const ok = [e.answer, ...(e.accept ?? [])].some((a) => normalize(r.pt(a)) === built)
    onResult({ right: ok, solution: answer })
  }

  return (
    <div>
      <div className="mb-4 flex items-end gap-3">
        <Lia size={72} mood="think" />
        <div className="relative rounded-2xl border-2 border-stone-200 bg-white px-4 py-3 text-lg font-bold">
          {r.tr(e.translation)}
        </div>
      </div>
      <div className="mb-6 flex min-h-28 flex-wrap content-start gap-2 border-y-2 border-stone-200 py-3" aria-label="Your sentence">
        {chosen.map((id) => (
          <button
            key={id}
            type="button"
            disabled={locked}
            onClick={() => setChosen((c) => c.filter((x) => x !== id))}
            className="animate-pop rounded-xl border-2 border-b-4 border-stone-200 bg-white px-3 py-2 text-lg font-bold"
          >
            {blocks[id].text}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {blocks.map((b) => {
          const used = chosen.includes(b.id)
          return (
            <button
              key={b.id}
              type="button"
              disabled={locked || used}
              onClick={() => {
                setChosen((c) => [...c, b.id])
                speak(b.text, state.settings.ttsRate)
              }}
              className={`rounded-xl border-2 border-b-4 px-3 py-2 text-lg font-bold transition ${
                used ? 'border-stone-200 bg-stone-200 text-transparent' : 'border-stone-200 bg-white active:translate-y-0.5'
              }`}
            >
              {b.text}
            </button>
          )
        })}
      </div>
      <CheckBar hidden={locked} disabled={chosen.length === 0} onCheck={check} />
    </div>
  )
}
