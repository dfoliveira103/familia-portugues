import type { MultipleChoiceExercise } from '../../../content/types'
import { Illustration } from '../../../illustrations/Illustration'
import { Speaker } from '../../../components/Speaker'
import { ChoiceList, type ExerciseProps } from './shared'

export function MultipleChoice({ exercise: e, r, seed, locked, onResult }: ExerciseProps<MultipleChoiceExercise>) {
  const pt = e.pt ? r.pt(e.pt) : undefined
  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        {e.image && <Illustration src={e.image} size={96} className="shrink-0 animate-pop" />}
        <div className="space-y-2">
          {pt && (
            <div className="flex items-center gap-3">
              <Speaker text={pt} />
              <p className="text-2xl font-extrabold">{pt}</p>
            </div>
          )}
          {e.question && <p className="text-lg font-bold text-stone-600">{r.tr(e.question)}</p>}
        </div>
      </div>
      <ChoiceList choices={e.choices} r={r} seed={seed} locked={locked} onResult={onResult} />
    </div>
  )
}
