import { useMemo, useState } from 'react'
import type { Choice as ChoiceT } from '../../../content/types'
import type { Renderer } from '../../../engine/template'
import { rng, shuffle } from '../../../engine/lesson/random'
import { Button, Choice } from '../../../components/ui'
import { Speaker } from '../../../components/Speaker'
import { useUi } from '../../../i18n'

export interface Result {
  right: boolean
  /** The right answer, shown when the learner got it wrong. */
  solution?: string
  /** Feedback attached to the chosen wrong option. */
  feedback?: string
}

export interface ExerciseProps<E> {
  exercise: E
  r: Renderer
  seed: number
  locked: boolean
  onResult(res: Result): void
}

export function choiceLabel(c: ChoiceT, r: Renderer): string {
  return c.pt !== undefined ? r.pt(c.pt) : r.tr(c.tr)
}

export function CheckBar({ disabled, onCheck, hidden }: { disabled: boolean; onCheck: () => void; hidden: boolean }) {
  const ui = useUi()
  if (hidden) return null
  return (
    <div className="sticky bottom-0 -mx-4 mt-6 border-t-2 border-stone-100 bg-creme/95 px-4 py-4 backdrop-blur">
      <Button className="w-full" disabled={disabled} onClick={onCheck}>
        {ui.check}
      </Button>
    </div>
  )
}

/** Shuffled single-answer options with a Check button. Used by several exercise types. */
export function ChoiceList({
  choices,
  r,
  seed,
  locked,
  onResult,
  speakable = true,
}: {
  choices: ChoiceT[]
  r: Renderer
  seed: number
  locked: boolean
  onResult(res: Result): void
  speakable?: boolean
}) {
  const order = useMemo(() => shuffle(choices, rng(seed)), [choices, seed])
  const [picked, setPicked] = useState<number | null>(null)

  const check = () => {
    if (picked === null) return
    const c = order[picked]
    const right = order.find((x) => x.correct)!
    onResult({ right: !!c.correct, solution: choiceLabel(right, r), feedback: c.correct ? undefined : r.tr(c.feedback) })
  }

  return (
    <>
      <div className="space-y-3">
        {order.map((c, i) => {
          const label = choiceLabel(c, r)
          const state =
            locked && c.correct ? 'border-green-500 bg-green-50 text-green-800' : locked && picked === i ? 'border-red-400 bg-red-50 text-red-700' : ''
          return (
            <div key={i} className="flex items-center gap-2">
              <Choice selected={picked === i && !locked} disabled={locked} onClick={() => setPicked(i)} className={state}>
                <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-lg border-2 border-current text-xs opacity-60">
                  {i + 1}
                </span>
                {label}
              </Choice>
              {speakable && c.pt !== undefined && <Speaker text={label} size="sm" />}
            </div>
          )
        })}
      </div>
      <CheckBar disabled={picked === null} onCheck={check} hidden={locked} />
    </>
  )
}
