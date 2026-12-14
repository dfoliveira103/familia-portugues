import type { ReviewItem } from '../../storage/types'
import { addDays, dayKey } from './dates'

/**
 * Leitner-style spaced repetition over exercises the learner got wrong.
 * Wrong  -> box 0, due tomorrow.
 * Right  -> next box; interval grows 1, 2, 4, 8, 16 days. Leaving box 5 retires the item.
 */
export const INTERVALS = [1, 2, 4, 8, 16, 32]

export type ReviewQueue = Record<string, ReviewItem>

export function reviewKey(lessonId: string, exerciseId: string): string {
  return `${lessonId}/${exerciseId}`
}

export function markWrong(q: ReviewQueue, key: string, today = dayKey()): ReviewQueue {
  return { ...q, [key]: { box: 0, due: addDays(today, INTERVALS[0]) } }
}

/** A right answer only matters for items already in the queue. */
export function markRight(q: ReviewQueue, key: string, today = dayKey()): ReviewQueue {
  const item = q[key]
  if (!item) return q
  const box = item.box + 1
  if (box >= INTERVALS.length) {
    const rest = { ...q }
    delete rest[key]
    return rest
  }
  return { ...q, [key]: { box, due: addDays(today, INTERVALS[box]) } }
}

export function dueItems(q: ReviewQueue, today = dayKey(), limit = 10): string[] {
  return Object.entries(q)
    .filter(([, it]) => it.due <= today)
    .sort((a, b) => a[1].due.localeCompare(b[1].due) || a[1].box - b[1].box)
    .slice(0, limit)
    .map(([k]) => k)
}
