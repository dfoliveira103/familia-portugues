import { useMemo, useState } from 'react'
import type { MatchExercise } from '../../../content/types'
import { rng, shuffle } from '../../../engine/lesson/random'
import { speak } from '../../../audio/tts'
import { Illustration } from '../../../illustrations/Illustration'
import { useAppState } from '../../../state/AppState'
import type { ExerciseProps } from './shared'

/** Tap a word, then its picture (or the other way round). */
export function Match({ exercise: e, r, seed, locked, onResult }: ExerciseProps<MatchExercise>) {
  const { state } = useAppState()
  const words = useMemo(() => shuffle(e.pairs.map((_, i) => i), rng(seed)), [e.pairs, seed])
  const pics = useMemo(() => shuffle(e.pairs.map((_, i) => i), rng(seed + 7)), [e.pairs, seed])
  const [word, setWord] = useState<number | null>(null)
  const [pic, setPic] = useState<number | null>(null)
  const [done, setDone] = useState<Set<number>>(new Set())
  const [miss, setMiss] = useState<{ w: number; p: number } | null>(null)
  const [mistakes, setMistakes] = useState(0)

  /** Called when both a word and a picture are selected. */
  const tryPair = (w: number, pic: number) => {
    if (w === pic) {
      const next = new Set(done).add(w)
      setDone(next)
      setWord(null)
      setPic(null)
      if (next.size === e.pairs.length) {
        setTimeout(() => onResult({ right: mistakes === 0, solution: e.pairs.map((p) => r.pt(p.pt)).join(' · ') }), 300)
      }
    } else {
      setMistakes((m) => m + 1)
      setMiss({ w, p: pic })
      setTimeout(() => {
        setMiss(null)
        setWord(null)
        setPic(null)
      }, 500)
    }
  }

  const selectWord = (i: number) => {
    setWord(i)
    speak(r.pt(e.pairs[i].pt), state.settings.ttsRate)
    if (pic !== null) tryPair(i, pic)
  }
  const selectPic = (i: number) => {
    setPic(i)
    if (word !== null) tryPair(word, i)
  }

  const tile = (active: boolean, matched: boolean, wrong: boolean) =>
    `flex min-h-16 w-full items-center justify-center gap-2 rounded-2xl border-2 border-b-4 p-2 text-lg font-bold transition ${
      matched
        ? 'border-green-200 bg-green-50 text-green-600 opacity-60'
        : wrong
          ? 'animate-shake border-red-400 bg-red-50 text-red-600'
          : active
            ? 'border-sky-400 bg-sky-50 text-sky-800'
            : 'border-stone-200 bg-white hover:bg-stone-50'
    }`

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-3">
        {words.map((i) => (
          <button
            key={i}
            type="button"
            disabled={locked || done.has(i)}
            className={tile(word === i, done.has(i), miss?.w === i)}
            onClick={() => selectWord(i)}
          >
            {r.pt(e.pairs[i].pt)}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {pics.map((i) => (
          <button
            key={i}
            type="button"
            disabled={locked || done.has(i)}
            aria-label={r.tr(e.pairs[i].tr) || `picture ${i + 1}`}
            className={tile(pic === i, done.has(i), miss?.p === i)}
            onClick={() => selectPic(i)}
          >
            <Illustration src={e.pairs[i].image} size={52} backdrop={false} />
          </button>
        ))}
      </div>
    </div>
  )
}
