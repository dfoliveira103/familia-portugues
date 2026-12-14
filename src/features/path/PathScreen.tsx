import { Link } from 'react-router-dom'
import { UNITS, LESSONS, isUnlocked, lessonOrder } from '../../content/loader'
import { createRenderer } from '../../engine/template'
import { lastWeek, xpToday } from '../../engine/progress/gamification'
import { dueItems } from '../../engine/progress/review'
import { useAppState } from '../../state/AppState'
import { useUi } from '../../i18n'
import { Illustration } from '../../illustrations/Illustration'
import { Lia } from '../../illustrations/Lia'
import { TopStats } from '../../components/AppShell'
import { ProgressBar } from '../../components/ui'

/** Zig-zag offsets for lesson nodes on the path. */
const OFFSETS = [0, 56, 80, 56, 0, -56, -80, -56]

export function PathScreen() {
  const ui = useUi()
  const { state } = useAppState()
  const profile = state.profile!
  const p = state.progress
  const r = createRenderer(profile)
  const goal = state.settings.dailyGoalXp
  const today = xpToday(p)
  const due = dueItems(p.review).length
  const tip = ui.path.liaTips[new Date().getDate() % ui.path.liaTips.length]
  const week = lastWeek(p)
  const weekMax = Math.max(goal, ...week.map((d) => d.xp))
  const nextId = lessonOrder().find((id) => !p.lessons[id])

  return (
    <div>
      <header className="sticky top-0 z-10 -mx-4 flex items-center justify-between border-b-2 border-stone-100 bg-creme/95 px-4 py-3 backdrop-blur">
        <p className="text-xl font-black text-verde-escuro">{ui.path.hello(profile.learnerName)}</p>
        <TopStats />
      </header>

      <section className="mt-4 grid grid-cols-[auto_1fr] items-center gap-3 rounded-3xl border-2 border-stone-200 bg-white p-4">
        <Lia size={72} mood={today >= goal ? 'cheer' : 'happy'} />
        <div>
          <div className="mb-1 flex justify-between text-sm font-extrabold">
            <span>{ui.path.dailyGoal}</span>
            <span className="text-stone-500">
              {Math.min(today, goal)}/{goal} XP
            </span>
          </div>
          <ProgressBar value={today / goal} color="#facc15" />
          <p className="mt-2 text-sm text-stone-600">{tip}</p>
          <div className="mt-2 flex h-10 items-end gap-1" aria-label="XP this week">
            {week.map((d) => (
              <div key={d.day} className="flex flex-1 flex-col items-center gap-0.5">
                <div className="w-full rounded-t bg-amber-300" style={{ height: `${Math.max(2, (d.xp / weekMax) * 28)}px` }} title={`${d.day}: ${d.xp} XP`} />
                <span className="text-[9px] font-bold text-stone-400">{new Date(`${d.day}T12:00:00`).toLocaleDateString('en', { weekday: 'narrow' })}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {profile.nextVisit && (
        <section className="mt-3 flex items-center gap-3 rounded-3xl bg-teal-600 p-4 text-white">
          <Illustration src="illo:plane" size={56} backdrop="#ffffff33" />
          <p className="font-extrabold">{ui.path.visitCountdown(r.pt('{dias_ate_visita}'), profile.familyCity)}</p>
        </section>
      )}

      <Link
        to="/review"
        className={`mt-3 flex items-center justify-between rounded-3xl border-2 border-b-4 p-4 font-extrabold ${
          due ? 'border-sky-300 bg-sky-50 text-sky-800' : 'border-stone-200 bg-white text-stone-400'
        }`}
      >
        <span>↻ {ui.path.review}</span>
        <span>{due ? ui.path.reviewDue(due) : ui.path.reviewNone}</span>
      </Link>

      {UNITS.map((unit) => {
        const doneCount = unit.lessons.filter((id) => p.lessons[id]).length
        const soon = unit.lessons.length === 0
        return (
          <section key={unit.id} className="mt-8">
            <div className="flex items-center gap-3 rounded-3xl p-4 text-white" style={{ background: soon ? '#a8a29e' : unit.color }}>
              <div className="flex-1">
                <p className="text-xs font-extrabold uppercase tracking-wide opacity-80">{ui.path.unit(unit.order)}</p>
                <h2 className="text-xl font-black leading-tight">{r.pt(unit.title.pt)}</h2>
                <p className="text-sm opacity-90">{soon ? ui.path.comingSoon : r.tr(unit.description)}</p>
              </div>
              <Illustration src={unit.image} size={64} backdrop="#ffffff40" className={soon ? 'grayscale' : ''} />
            </div>
            {!soon && (
              <>
                <ProgressBar value={doneCount / unit.lessons.length} color={unit.color} className="mt-2 h-2" />
                <ol className="mt-6 flex flex-col items-center gap-6">
                  {unit.lessons.map((id, i) => {
                    const lesson = LESSONS[id]
                    const done = !!p.lessons[id]
                    const unlocked = isUnlocked(id, p.lessons)
                    const isNext = id === nextId
                    return (
                      <li key={id} style={{ transform: `translateX(${OFFSETS[i % OFFSETS.length]}px)` }} className="flex flex-col items-center">
                        {isNext && <span className="mb-1 animate-bounce rounded-xl border-2 border-stone-200 bg-white px-3 py-1 text-xs font-black uppercase" style={{ color: unit.color }}>{ui.start}</span>}
                        {unlocked ? (
                          <Link
                            to={`/lesson/${id}`}
                            aria-label={r.pt(lesson.title.pt)}
                            className="flex h-20 w-20 items-center justify-center rounded-full border-b-8 text-3xl text-white transition active:translate-y-1 active:border-b-2"
                            style={{ background: done ? '#facc15' : unit.color, borderColor: done ? '#ca8a04' : '#00000033', boxShadow: isNext ? `0 0 0 6px ${unit.color}33` : undefined }}
                          >
                            {done ? '★' : '▶'}
                          </Link>
                        ) : (
                          <span title={ui.path.locked} className="flex h-20 w-20 items-center justify-center rounded-full border-b-8 border-stone-300 bg-stone-200 text-2xl text-stone-400">
                            🔒
                          </span>
                        )}
                        <span className={`mt-2 text-sm font-extrabold ${unlocked ? '' : 'text-stone-400'}`}>{r.pt(lesson.title.pt)}</span>
                      </li>
                    )
                  })}
                </ol>
              </>
            )}
          </section>
        )
      })}
      <div className="mt-10 flex justify-center">
        <Lia mood="think" size={80} />
      </div>
    </div>
  )
}
