import type { Progress } from '../../storage/types'
import { addDays, dayKey, daysBetween } from './dates'

export const XP = {
  lessonBase: 10,
  perfectBonus: 5,
  review: 5,
} as const

/** XP for a finished lesson: base (or the lesson's own value) + bonus if no mistakes. */
export function lessonXp(lessonXpValue: number | undefined, accuracy: number): number {
  return (lessonXpValue ?? XP.lessonBase) + (accuracy >= 1 ? XP.perfectBonus : 0)
}

/**
 * The streak counts consecutive days with at least one finished lesson or
 * review. Reading it shows 0 if the learner missed yesterday.
 */
export function currentStreak(p: Progress, today: string = dayKey()): number {
  const last = p.streak.lastDay
  if (!last) return 0
  return daysBetween(last, today) <= 1 ? p.streak.current : 0
}

export function practisedToday(p: Progress, today: string = dayKey()): boolean {
  return p.streak.lastDay === today
}

/** Adds XP for today and advances the streak. Returns a new Progress. */
export function awardXp(p: Progress, xp: number, today: string = dayKey()): Progress {
  const last = p.streak.lastDay
  let current: number
  if (last === today) current = p.streak.current
  else if (last && addDays(last, 1) === today) current = p.streak.current + 1
  else current = 1

  return {
    ...p,
    xpTotal: p.xpTotal + xp,
    xpByDay: { ...p.xpByDay, [today]: (p.xpByDay[today] ?? 0) + xp },
    streak: { current, longest: Math.max(p.streak.longest, current), lastDay: today },
  }
}

export function xpToday(p: Progress, today: string = dayKey()): number {
  return p.xpByDay[today] ?? 0
}

/** Last 7 days of XP, oldest first, for the weekly chart. */
export function lastWeek(p: Progress, today: string = dayKey()): { day: string; xp: number }[] {
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i - 6)
    return { day, xp: p.xpByDay[day] ?? 0 }
  })
}
