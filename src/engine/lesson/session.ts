import type { Exercise, Lesson } from '../../content/types'
import { getExercise } from '../../content/loader'
import type { Profile } from '../../profile/types'
import { createRenderer, type Renderer } from '../template'
import { reviewKey } from '../progress/review'

export interface SessionItem {
  key: string // lessonId/exerciseId
  exercise: Exercise
  renderer: Renderer
}

export interface Session {
  kind: 'lesson' | 'review'
  lesson?: Lesson
  items: SessionItem[]
  seed: number
}

/** Questions that can be got wrong (culture notes are just read). */
export function isGraded(e: Exercise): boolean {
  return e.type !== 'culture_note'
}

export function buildLessonSession(lesson: Lesson, profile: Profile, seed: number): Session {
  const renderer = createRenderer(profile, { cast: lesson.cast, seed })
  return {
    kind: 'lesson',
    lesson,
    seed,
    items: lesson.exercises.map((exercise) => ({
      key: reviewKey(lesson.id, exercise.id),
      exercise,
      renderer: renderer.withCast(exercise.cast),
    })),
  }
}

/** A review session replays exercises from their own lessons, each with that lesson's cast. */
export function buildReviewSession(keys: string[], profile: Profile, seed: number): Session {
  const renderers: Record<string, Renderer> = {}
  const items: SessionItem[] = []
  for (const key of keys) {
    const found = getExercise(key)
    if (!found || !isGraded(found.exercise)) continue
    const { lesson, exercise } = found
    renderers[lesson.id] ??= createRenderer(profile, { cast: lesson.cast, seed })
    items.push({ key, exercise, renderer: renderers[lesson.id].withCast(exercise.cast) })
  }
  return { kind: 'review', items, seed }
}
