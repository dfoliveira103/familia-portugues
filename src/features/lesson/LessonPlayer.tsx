import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Exercise } from '../../content/types'
import { ACHIEVEMENTS } from '../../content/loader'
import { isGraded, type Session, type SessionItem } from '../../engine/lesson/session'
import { useAppState, type Reward } from '../../state/AppState'
import { useUi } from '../../i18n'
import { Button, Flame, HeartIcon, ProgressBar, Gem } from '../../components/ui'
import { Lia } from '../../illustrations/Lia'
import { Illustration } from '../../illustrations/Illustration'
import { Speaker } from '../../components/Speaker'
import type { Result } from './exercises/shared'
import { MultipleChoice } from './exercises/MultipleChoice'
import { FillBlank } from './exercises/FillBlank'
import { ListenChoose } from './exercises/ListenChoose'
import { Match } from './exercises/Match'
import { BuildSentence } from './exercises/BuildSentence'
import { Dialogue } from './exercises/Dialogue'
import { WhatsApp } from './exercises/WhatsApp'
import { CultureNote } from './exercises/CultureNote'

const MAX_HEARTS = 5

function ExerciseView({ item, seed, locked, onResult }: { item: SessionItem; seed: number; locked: boolean; onResult: (r: Result) => void }) {
  const props = { r: item.renderer, seed, locked, onResult }
  const e: Exercise = item.exercise
  switch (e.type) {
    case 'match':
      return <Match exercise={e} {...props} />
    case 'multiple_choice':
      return <MultipleChoice exercise={e} {...props} />
    case 'build_sentence':
      return <BuildSentence exercise={e} {...props} />
    case 'fill_blank':
      return <FillBlank exercise={e} {...props} />
    case 'listen_choose':
      return <ListenChoose exercise={e} {...props} />
    case 'dialogue':
      return <Dialogue exercise={e} {...props} />
    case 'whatsapp':
      return <WhatsApp exercise={e} {...props} />
    case 'culture_note':
      return <CultureNote exercise={e} {...props} />
  }
}

type Phase = 'playing' | 'done' | 'hearts'

/**
 * Runs a lesson or review session. Questions answered wrong come back once at
 * the end ("let's try that again"); only the first try counts for accuracy
 * and spaced repetition.
 */
export function LessonPlayer({ session, onRestart }: { session: Session; onRestart: () => void }) {
  const ui = useUi()
  const navigate = useNavigate()
  const { state, finishSession } = useAppState()
  const calm = state.settings.calmMode

  const [queue, setQueue] = useState<SessionItem[]>(session.items)
  const [pos, setPos] = useState(0)
  const [result, setResult] = useState<Result | null>(null)
  const [hearts, setHearts] = useState(MAX_HEARTS)
  const [phase, setPhase] = useState<Phase>('playing')
  const [confirmQuit, setConfirmQuit] = useState(false)
  const [reward, setReward] = useState<Reward | null>(null)
  /** First-try result per exercise key. */
  const [firstTry, setFirstTry] = useState<Record<string, boolean>>({})

  const item = queue[pos]
  const graded = item ? isGraded(item.exercise) : false
  const praise = ui.correct[(session.seed + pos) % ui.correct.length]
  const isRetry = pos >= session.items.length

  const onResult = (r: Result) => {
    if (!graded) {
      advance()
      return
    }
    const first = !(item.key in firstTry)
    if (first) setFirstTry((f) => ({ ...f, [item.key]: r.right }))
    if (!r.right) {
      // Wrong on the first try: it comes back once at the end.
      if (first) setQueue((q) => [...q, item])
      if (!calm) setHearts((h) => h - 1)
    }
    setResult(r)
  }

  const finish = () => {
    const answers = Object.entries(firstTry).map(([key, right]) => ({ key, right }))
    setReward(finishSession({ kind: session.kind, lessonId: session.lesson?.id, answers }))
    setPhase('done')
  }

  function advance() {
    setResult(null)
    if (!calm && hearts <= 0) {
      setPhase('hearts')
      return
    }
    if (pos + 1 >= queue.length) finish()
    else setPos(pos + 1)
  }

  if (phase === 'hearts') {
    return (
      <Screen>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <Lia mood="sad" size={140} />
          <h1 className="text-3xl font-black">{ui.lesson.outOfHearts}</h1>
          <p className="max-w-sm text-stone-600">{ui.lesson.outOfHeartsBody}</p>
        </div>
        <div className="space-y-3 pb-6">
          <Button className="w-full" onClick={onRestart}>
            {ui.lesson.retry}
          </Button>
          <Button variant="ghost" className="w-full" onClick={() => navigate('/')}>
            {ui.lesson.backToPath}
          </Button>
        </div>
      </Screen>
    )
  }

  if (phase === 'done' && reward) {
    const answers = Object.values(firstTry)
    const accuracy = answers.length ? answers.filter(Boolean).length / answers.length : 1
    return (
      <Screen>
        <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
          <Lia mood="cheer" size={150} className="animate-pop" />
          <h1 className="text-3xl font-black text-verde-escuro">{session.kind === 'review' ? ui.lesson.reviewComplete : ui.lesson.complete}</h1>
          <div className="grid w-full max-w-sm grid-cols-3 gap-3">
            <Stat label={ui.lesson.xpEarned} value={`+${reward.xp}`} color="#facc15" icon={<Gem />} />
            <Stat label={ui.lesson.accuracy} value={`${Math.round(accuracy * 100)}%`} color="#16a34a" />
            <Stat label={ui.lesson.streak} value={String(reward.streak)} color="#f97316" icon={<Flame />} />
          </div>
          {reward.newAchievements.map((id) => {
            const a = ACHIEVEMENTS.find((x) => x.id === id)!
            const r = session.items[0]?.renderer
            return (
              <div key={id} className="flex w-full max-w-sm animate-pop items-center gap-3 rounded-3xl border-2 border-amber-300 bg-amber-50 p-3 text-left">
                <Illustration src={a.image} size={56} backdrop="#fff" />
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wide text-amber-700">{ui.lesson.newAchievement}</p>
                  <p className="font-black">{r ? r.tr(a.title) : a.title.en}</p>
                  <p className="text-sm text-stone-600">{r ? r.tr(a.description) : a.description.en}</p>
                </div>
              </div>
            )
          })}
        </div>
        <div className="pb-6">
          <Button className="w-full" onClick={() => navigate('/')}>
            {ui.continue}
          </Button>
        </div>
      </Screen>
    )
  }

  if (!item) return null
  const done = pos / queue.length

  return (
    <Screen>
      <header className="flex items-center gap-3 py-4">
        <button type="button" aria-label={ui.close} onClick={() => setConfirmQuit(true)} className="text-2xl font-black text-stone-400 hover:text-stone-600">
          ✕
        </button>
        <ProgressBar value={done} />
        {!calm && (
          <span className="flex items-center gap-1 font-extrabold text-red-500">
            <HeartIcon /> {hearts}
          </span>
        )}
      </header>

      {isRetry && (
        <p className="mb-2 text-sm font-extrabold uppercase tracking-wide text-amber-600">↻ {ui.tryAgainLater}</p>
      )}
      <h2 className="mb-4 text-2xl font-black">{item.renderer.tr(item.exercise.prompt) || ui.prompts[item.exercise.type]}</h2>

      <main className="flex-1 pb-40">
        <ExerciseView key={`${pos}-${item.key}`} item={item} seed={session.seed + pos} locked={!!result} onResult={onResult} />
      </main>

      {result && (
        <div
          className={`fixed inset-x-0 bottom-0 z-20 animate-slide-up border-t-2 px-4 pt-4 pb-6 ${
            result.right ? 'border-green-200 bg-green-100' : 'border-red-200 bg-red-100'
          }`}
          role="status"
        >
          <div className="mx-auto max-w-xl">
            <div className="mb-3 flex items-start gap-3">
              <Lia mood={result.right ? 'happy' : 'think'} size={56} />
              <div className="flex-1">
                <p className={`text-xl font-black ${result.right ? 'text-green-700' : 'text-red-700'}`}>
                  {result.right ? praise : ui.wrong}
                </p>
                {!result.right && result.solution && (
                  <div className="mt-1 flex items-center gap-2">
                    <p className="font-bold text-red-800">
                      {ui.wrongSub} <span className="font-black">{result.solution}</span>
                    </p>
                  </div>
                )}
                {result.feedback && <p className="mt-1 text-sm font-semibold text-red-800">{result.feedback}</p>}
                {!result.right && <p className="mt-1 text-xs font-bold text-red-700/80">{ui.tryAgainLater}</p>}
              </div>
              {result.solution && item.exercise.type !== 'match' && <Speaker text={result.solution} size="sm" />}
            </div>
            <Button variant={result.right ? 'primary' : 'danger'} className="w-full" onClick={advance} autoFocus>
              {ui.continue}
            </Button>
          </div>
        </div>
      )}

      {confirmQuit && (
        <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/40 p-4 sm:items-center" role="dialog" aria-modal>
          <div className="w-full max-w-sm animate-pop rounded-3xl bg-white p-6 text-center">
            <Lia mood="sad" size={90} className="mx-auto" />
            <p className="mt-2 text-xl font-black">{ui.lesson.quit}</p>
            <p className="mb-4 text-stone-600">{ui.lesson.quitBody}</p>
            <Button className="mb-2 w-full" onClick={() => setConfirmQuit(false)}>
              {ui.lesson.keepGoing}
            </Button>
            <Button variant="ghost" className="w-full text-red-600" onClick={() => navigate('/')}>
              {ui.lesson.quitConfirm}
            </Button>
          </div>
        </div>
      )}
    </Screen>
  )
}

function Screen({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto flex min-h-full max-w-xl flex-col px-4">{children}</div>
}

function Stat({ label, value, color, icon }: { label: string; value: string; color: string; icon?: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border-2" style={{ borderColor: color }}>
      <p className="py-1 text-[11px] font-extrabold uppercase text-white" style={{ background: color }}>
        {label}
      </p>
      <p className="flex items-center justify-center gap-1 py-2 text-xl font-black">
        {icon}
        {value}
      </p>
    </div>
  )
}
