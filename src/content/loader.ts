import type { Achievement, Exercise, Lesson, Unit } from './types'
import achievementsJson from '../../content/achievements.json'

/**
 * Lesson content lives in /content as JSON, separate from code. Vite bundles
 * every unit.json and lesson file it finds, so adding a lesson means adding a
 * file and listing its id in the unit's "lessons" array.
 */
const unitFiles = import.meta.glob<Unit>('../../content/units/*/unit.json', { eager: true, import: 'default' })
const lessonFiles = import.meta.glob<Lesson>('../../content/units/*/lessons/*.json', { eager: true, import: 'default' })

export const UNITS: Unit[] = Object.values(unitFiles).sort((a, b) => a.order - b.order)

export const LESSONS: Record<string, Lesson> = Object.fromEntries(
  Object.values(lessonFiles).map((l) => [l.id, l]),
)

export const ACHIEVEMENTS: Achievement[] = achievementsJson as Achievement[]

export function getLesson(id: string): Lesson | undefined {
  return LESSONS[id]
}

export function getUnit(id: string): Unit | undefined {
  return UNITS.find((u) => u.id === id)
}

/** "lessonId/exerciseId" -> the exercise and its lesson. */
export function getExercise(key: string): { lesson: Lesson; exercise: Exercise } | undefined {
  const [lessonId, exerciseId] = key.split('/')
  const lesson = LESSONS[lessonId]
  const exercise = lesson?.exercises.find((e) => e.id === exerciseId)
  return lesson && exercise ? { lesson, exercise } : undefined
}

/** All lessons in path order. */
export function lessonOrder(): string[] {
  return UNITS.flatMap((u) => u.lessons)
}

/**
 * A lesson is unlocked when every lesson before it in the path is done.
 * (The first lesson is always unlocked.)
 */
export function isUnlocked(lessonId: string, completed: Record<string, unknown>): boolean {
  const order = lessonOrder()
  const i = order.indexOf(lessonId)
  return i >= 0 && order.slice(0, i).every((id) => completed[id])
}
