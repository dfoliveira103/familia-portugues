import { useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { getLesson, getUnit, isUnlocked } from '../../content/loader'
import { buildLessonSession, buildReviewSession } from '../../engine/lesson/session'
import { dueItems } from '../../engine/progress/review'
import { createRenderer } from '../../engine/template'
import { useAppState } from '../../state/AppState'
import { useUi } from '../../i18n'
import { Button } from '../../components/ui'
import { Illustration } from '../../illustrations/Illustration'
import { Lia } from '../../illustrations/Lia'
import { LessonPlayer } from './LessonPlayer'

const newSeed = () => Math.floor(Math.random() * 1_000_000)

export function LessonPage() {
  const { lessonId = '' } = useParams()
  const ui = useUi()
  const { state } = useAppState()
  const profile = state.profile!
  const lesson = getLesson(lessonId)
  const [seed, setSeed] = useState(newSeed)
  const [started, setStarted] = useState(false)
  const session = useMemo(() => (lesson ? buildLessonSession(lesson, profile, seed) : null), [lesson, profile, seed])

  if (!lesson || !session || !isUnlocked(lesson.id, state.progress.lessons)) return <Navigate to="/" replace />

  if (started) {
    return (
      <LessonPlayer
        key={seed}
        session={session}
        onRestart={() => {
          setSeed(newSeed())
        }}
      />
    )
  }

  const unit = getUnit(lesson.unitId)
  const r = createRenderer(profile, { cast: lesson.cast, seed })
  const graded = lesson.exercises.length

  return (
    <div className="mx-auto flex min-h-full max-w-xl flex-col px-4">
      <header className="py-4">
        <Link to="/" className="text-2xl font-black text-stone-400" aria-label={ui.back}>
          ←
        </Link>
      </header>
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <Illustration src={unit?.image ?? 'illo:wave'} size={150} backdrop={`${unit?.color ?? '#16a34a'}22`} className="animate-pop" />
        <p className="text-sm font-extrabold uppercase tracking-wide" style={{ color: unit?.color }}>
          {unit && r.tr(unit.title)}
        </p>
        <h1 className="text-4xl font-black">{r.pt(lesson.title.pt)}</h1>
        <p className="text-lg text-stone-500">{r.tr(lesson.title)}</p>
        <div className="flex items-end gap-2">
          <Lia size={64} />
          <p className="max-w-sm rounded-2xl rounded-bl-sm border-2 border-stone-200 bg-white px-4 py-3 text-left font-semibold">{r.tr(lesson.goal)}</p>
        </div>
        <p className="text-sm font-bold text-stone-500">
          {ui.lesson.minutes(lesson.minutes)} · {ui.lesson.exercises(graded)}
        </p>
      </div>
      <div className="pb-8">
        <Button className="w-full" onClick={() => setStarted(true)}>
          {ui.start}
        </Button>
      </div>
    </div>
  )
}

export function ReviewPage() {
  const ui = useUi()
  const { state } = useAppState()
  const [seed, setSeed] = useState(newSeed)
  const session = useMemo(() => buildReviewSession(dueItems(state.progress.review), state.profile!, seed), [seed]) // eslint-disable-line react-hooks/exhaustive-deps

  if (session.items.length === 0) {
    return (
      <div className="mx-auto flex min-h-full max-w-xl flex-col items-center justify-center gap-4 px-4 text-center">
        <Lia mood="happy" size={140} />
        <p className="text-xl font-black">{ui.path.reviewNone}</p>
        <Link to="/">
          <Button>{ui.lesson.backToPath}</Button>
        </Link>
      </div>
    )
  }
  return <LessonPlayer key={seed} session={session} onRestart={() => setSeed(newSeed())} />
}
