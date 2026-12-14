import type { Profile } from '../profile/types'

export interface LessonRecord {
  completedAt: string // ISO
  bestAccuracy: number // 0..1
  timesCompleted: number
}

/** Leitner box for spaced repetition, keyed by "lessonId/exerciseId". */
export interface ReviewItem {
  box: number // 0..5
  due: string // YYYY-MM-DD
}

export interface Settings {
  dailyGoalXp: number
  /** Calm mode: no hearts, mistakes never end a lesson. */
  calmMode: boolean
  ttsRate: number
  soundEffects: boolean
}

export interface Progress {
  xpTotal: number
  xpByDay: Record<string, number> // YYYY-MM-DD -> xp
  streak: { current: number; longest: number; lastDay: string | null }
  lessons: Record<string, LessonRecord>
  review: Record<string, ReviewItem>
  achievements: Record<string, string> // id -> ISO date earned
}

export interface AppState {
  version: 1
  profile: Profile | null
  settings: Settings
  progress: Progress
}

export const DEFAULT_SETTINGS: Settings = { dailyGoalXp: 20, calmMode: true, ttsRate: 0.9, soundEffects: true }

export function emptyState(): AppState {
  return {
    version: 1,
    profile: null,
    settings: { ...DEFAULT_SETTINGS },
    progress: {
      xpTotal: 0,
      xpByDay: {},
      streak: { current: 0, longest: 0, lastDay: null },
      lessons: {},
      review: {},
      achievements: {},
    },
  }
}

/**
 * Where the app state lives. The MVP uses localStorage; a backend (e.g.
 * Supabase) can implement the same interface later without touching the UI.
 */
export interface StorageAdapter {
  load(): Promise<AppState | null>
  save(state: AppState): Promise<void>
  clear(): Promise<void>
}
