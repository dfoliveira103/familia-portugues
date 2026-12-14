import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ACHIEVEMENTS, LESSONS, UNITS } from '../content/loader'
import { awardXp, currentStreak, lessonXp, XP } from '../engine/progress/gamification'
import { markRight, markWrong } from '../engine/progress/review'
import { dayKey } from '../engine/progress/dates'
import type { Profile } from '../profile/types'
import { LocalStorageAdapter } from '../storage/localStorageAdapter'
import { emptyState, type AppState, type Progress, type Settings, type StorageAdapter } from '../storage/types'

export interface SessionResult {
  kind: 'lesson' | 'review'
  lessonId?: string
  /** Graded answers: right/wrong per exercise key (first try only). */
  answers: { key: string; right: boolean }[]
}

export interface Reward {
  xp: number
  streak: number
  streakGrew: boolean
  newAchievements: string[]
}

interface Ctx {
  state: AppState
  ready: boolean
  setProfile(p: Profile): void
  updateSettings(s: Partial<Settings>): void
  finishSession(r: SessionResult): Reward
  resetProgress(): void
  resetAll(): void
}

const AppStateContext = createContext<Ctx | null>(null)

/** Rules for achievements declared in content/achievements.json. */
function earned(rule: string, p: Progress, r: SessionResult, accuracy: number): boolean {
  const [kind, arg] = rule.split(':')
  switch (kind) {
    case 'first_lesson':
      return Object.keys(p.lessons).length > 0
    case 'perfect_lesson':
      return r.kind === 'lesson' && accuracy >= 1
    case 'first_review':
      return r.kind === 'review'
    case 'unit': {
      const unit = UNITS.find((u) => u.id === arg)
      return !!unit && unit.lessons.length > 0 && unit.lessons.every((id) => p.lessons[id])
    }
    case 'streak':
      return p.streak.current >= Number(arg)
    case 'xp':
      return p.xpTotal >= Number(arg)
    default:
      return false
  }
}

export function AppStateProvider({ children, storage }: { children: ReactNode; storage?: StorageAdapter }) {
  const adapter = useRef<StorageAdapter>(storage ?? new LocalStorageAdapter())
  const [state, setState] = useState<AppState>(emptyState)
  const [ready, setReady] = useState(false)
  // Mirror for synchronous reads inside actions; every update goes through commit().
  const latest = useRef(state)

  useEffect(() => {
    adapter.current.load().then((s) => {
      if (s) {
        latest.current = s
        setState(s)
      }
      setReady(true)
    })
  }, [])

  useEffect(() => {
    if (ready) void adapter.current.save(state)
  }, [state, ready])

  const commit = useCallback((next: AppState) => {
    latest.current = next
    setState(next)
  }, [])

  const setProfile = useCallback((profile: Profile) => commit({ ...latest.current, profile }), [commit])

  const updateSettings = useCallback(
    (s: Partial<Settings>) => commit({ ...latest.current, settings: { ...latest.current.settings, ...s } }),
    [commit],
  )

  const finishSession = useCallback(
    (r: SessionResult): Reward => {
      const today = dayKey()
      const before = latest.current
      let p = before.progress
      const graded = r.answers.length
      const right = r.answers.filter((a) => a.right).length
      const accuracy = graded ? right / graded : 1

      // Spaced repetition
      let review = p.review
      for (const a of r.answers) review = a.right ? markRight(review, a.key, today) : markWrong(review, a.key, today)
      p = { ...p, review }

      // Lesson record
      let xp: number = XP.review
      if (r.kind === 'lesson' && r.lessonId) {
        const prev = p.lessons[r.lessonId]
        xp = lessonXp(LESSONS[r.lessonId]?.xp, accuracy)
        p = {
          ...p,
          lessons: {
            ...p.lessons,
            [r.lessonId]: {
              completedAt: new Date().toISOString(),
              bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
              timesCompleted: (prev?.timesCompleted ?? 0) + 1,
            },
          },
        }
      }

      const streakBefore = currentStreak(before.progress, today)
      p = awardXp(p, xp, today)

      const newAchievements = ACHIEVEMENTS.filter((a) => !p.achievements[a.id] && earned(a.rule, p, r, accuracy)).map((a) => a.id)
      if (newAchievements.length) {
        const stamp = new Date().toISOString()
        p = { ...p, achievements: { ...p.achievements, ...Object.fromEntries(newAchievements.map((id) => [id, stamp])) } }
      }

      commit({ ...before, progress: p })
      return { xp, streak: p.streak.current, streakGrew: p.streak.current > streakBefore, newAchievements }
    },
    [commit],
  )

  const resetProgress = useCallback(() => commit({ ...latest.current, progress: emptyState().progress }), [commit])
  const resetAll = useCallback(() => {
    void adapter.current.clear()
    commit(emptyState())
  }, [commit])

  const value = useMemo(
    () => ({ state, ready, setProfile, updateSettings, finishSession, resetProgress, resetAll }),
    [state, ready, setProfile, updateSettings, finishSession, resetProgress, resetAll],
  )
  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState(): Ctx {
  const ctx = useContext(AppStateContext)
  if (!ctx) throw new Error('useAppState outside AppStateProvider')
  return ctx
}
