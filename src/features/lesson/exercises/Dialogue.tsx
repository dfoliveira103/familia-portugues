import { useEffect, useMemo, useRef, useState } from 'react'
import type { DialogueExercise } from '../../../content/types'
import { rng, shuffle } from '../../../engine/lesson/random'
import { speak } from '../../../audio/tts'
import { PersonAvatar } from '../../../illustrations/Person'
import { Speaker } from '../../../components/Speaker'
import { useAppState } from '../../../state/AppState'
import { useUi } from '../../../i18n'
import { choiceLabel, type ExerciseProps } from './shared'
import { ExampleBadge } from '../ExampleBadge'

interface Bubble {
  from: 'them' | 'me'
  pt: string
  tr?: string
}

/** A short conversation; the learner picks each of their replies. */
export function Dialogue({ exercise: e, r, seed, locked, onResult }: ExerciseProps<DialogueExercise>) {
  const ui = useUi()
  const { state } = useAppState()
  const who = r.who(e.with)
  const [step, setStep] = useState(0)
  const [bubbles, setBubbles] = useState<Bubble[]>([])
  const [wrong, setWrong] = useState<{ idx: number; text: string } | null>(null)
  const [showTr, setShowTr] = useState<number | null>(null)
  const mistakes = useRef(0)
  const end = useRef<HTMLDivElement>(null)

  const line = e.lines[step]
  const options = useMemo(() => (line?.from === 'me' ? shuffle(line.choices, rng(seed + step)) : []), [line, seed, step])

  // Play "them" lines one after another.
  useEffect(() => {
    if (!line || line.from !== 'them') return
    const t = setTimeout(() => {
      const pt = r.pt(line.pt)
      setBubbles((b) => [...b, { from: 'them', pt, tr: line.tr ? r.tr(line.tr) : undefined }])
      speak(pt, state.settings.ttsRate)
      setStep((s) => s + 1)
    }, step === 0 ? 200 : 900)
    return () => clearTimeout(t)
  }, [line, step]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (step >= e.lines.length && !locked) {
      const t = setTimeout(() => onResult({ right: mistakes.current === 0 }), 600)
      return () => clearTimeout(t)
    }
  }, [step]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [bubbles, wrong, step])

  return (
    <div>
      {e.scene && <p className="mb-4 rounded-2xl bg-amber-100 px-4 py-2 text-sm font-bold text-amber-900">{r.tr(e.scene)}</p>}
      <div className="mb-3 flex items-center gap-3">
        <PersonAvatar name={who.name} gender={who.gender} role={e.with} size={48} />
        <div>
          <p className="font-extrabold">
            {who.name} {who.example && <ExampleBadge role={who.relTr} />}
          </p>
          <p className="text-sm text-stone-500">{who.relPt}</p>
        </div>
      </div>
      <div className="space-y-3">
        {bubbles.map((b, i) =>
          b.from === 'them' ? (
            <div key={i} className="flex animate-bubble items-end gap-2">
              <button
                type="button"
                onClick={() => setShowTr(showTr === i ? null : i)}
                className="max-w-[80%] rounded-2xl rounded-bl-sm border-2 border-stone-200 bg-white px-4 py-2 text-left"
              >
                <span className="text-lg font-bold">{b.pt}</span>
                {showTr === i && b.tr && <span className="mt-1 block text-sm text-stone-500">{b.tr}</span>}
              </button>
              <Speaker text={b.pt} size="sm" />
            </div>
          ) : (
            <div key={i} className="flex animate-bubble justify-end">
              <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-sky-500 px-4 py-2 text-lg font-bold text-white">{b.pt}</div>
            </div>
          ),
        )}
      </div>
      {line?.from === 'me' && (
        <div className="mt-6 space-y-3">
          {options.map((c, i) => (
            <button
              key={`${step}-${i}`}
              type="button"
              disabled={locked}
              onClick={() => {
                const text = choiceLabel(c, r)
                if (c.correct) {
                  setWrong(null)
                  setBubbles((b) => [...b, { from: 'me', pt: text }])
                  speak(text, state.settings.ttsRate)
                  setStep((s) => s + 1)
                } else {
                  if (wrong === null) mistakes.current++
                  setWrong({ idx: i, text: r.tr(c.feedback) || ui.wrong })
                }
              }}
              className={`w-full rounded-2xl border-2 border-b-4 px-4 py-3 text-left font-bold ${
                wrong?.idx === i ? 'animate-shake border-red-300 bg-red-50 text-red-700' : 'border-stone-200 bg-white hover:bg-stone-50'
              }`}
            >
              {choiceLabel(c, r)}
            </button>
          ))}
          {wrong && <p className="rounded-2xl bg-red-50 px-4 py-2 text-sm font-bold text-red-700">{wrong.text}</p>}
        </div>
      )}
      <div ref={end} />
    </div>
  )
}
