import { useState } from 'react'
import type { FillBlankExercise } from '../../../content/types'
import { rng, shuffle } from '../../../engine/lesson/random'
import { CheckBar, choiceLabel, type ExerciseProps } from './shared'
import { Speaker } from '../../../components/Speaker'

export function FillBlank({ exercise: e, r, seed, locked, onResult }: ExerciseProps<FillBlankExercise>) {
  const [order] = useState(() => shuffle(e.choices, rng(seed)))
  const [picked, setPicked] = useState<number | null>(null)
  const [before, after = ''] = r.pt(e.sentence).split('___')
  const right = e.choices.find((c) => c.correct)!
  const fill = picked !== null ? choiceLabel(order[picked], r) : ''
  const full = `${before}${choiceLabel(right, r)}${after}`

  return (
    <div>
      <div className="mb-2 flex items-start gap-3 rounded-3xl border-2 border-stone-200 bg-white p-5">
        {locked && <Speaker text={full} size="sm" />}
        <p className="text-2xl font-extrabold leading-relaxed">
          {before}
          <span
            className={`mx-1 inline-block min-w-20 border-b-4 px-2 text-center ${
              fill ? (locked ? (order[picked!].correct ? 'border-green-500 text-green-700' : 'border-red-400 text-red-600') : 'border-sky-400 text-sky-700') : 'border-stone-300'
            }`}
          >
            {fill || ' '}
          </span>
          {after}
        </p>
      </div>
      {e.translation && <p className="mb-6 text-stone-500">{r.tr(e.translation)}</p>}
      <div className="flex flex-wrap gap-3">
        {order.map((c, i) => (
          <button
            key={i}
            type="button"
            disabled={locked}
            onClick={() => setPicked(i)}
            className={`rounded-2xl border-2 border-b-4 px-4 py-3 text-lg font-bold transition active:translate-y-0.5 ${
              picked === i ? 'border-sky-400 bg-sky-50 text-sky-800' : 'border-stone-200 bg-white'
            }`}
          >
            {choiceLabel(c, r)}
          </button>
        ))}
      </div>
      <CheckBar
        hidden={locked}
        disabled={picked === null}
        onCheck={() => {
          const c = order[picked!]
          onResult({ right: !!c.correct, solution: full, feedback: c.correct ? undefined : r.tr(c.feedback) })
        }}
      />
    </div>
  )
}
