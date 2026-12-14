import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { useAppState } from '../state/AppState'
import { useUi } from '../i18n'
import { currentStreak, practisedToday } from '../engine/progress/gamification'
import { dueItems } from '../engine/progress/review'
import { Flame, Gem } from './ui'

const icons = {
  path: 'M12 3l9 7-1.5 1.5L18 10v10h-4v-6h-4v6H6V10l-1.5 1.5L3 10z',
  review: 'M12 4a8 8 0 1 0 8 8h-2a6 6 0 1 1-1.8-4.2L14 10h6V4l-2.4 2.4A8 8 0 0 0 12 4z',
  achievements: 'M7 3h10v3a5 5 0 0 1-4 4.9V14h3v3H8v-3h3v-3.1A5 5 0 0 1 7 6zM4 4h2v3a3 3 0 0 1-2-3zm14 0h2a3 3 0 0 1-2 3zM6 19h12v2H6z',
  settings: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm9 3h-2.1a7 7 0 0 0-1-2.4l1.5-1.5-1.5-1.5-1.5 1.5a7 7 0 0 0-2.4-1V3h-2v2.1a7 7 0 0 0-2.4 1L8.1 4.6 6.6 6.1l1.5 1.5a7 7 0 0 0-1 2.4H5v2h2.1a7 7 0 0 0 1 2.4l-1.5 1.5 1.5 1.5 1.5-1.5a7 7 0 0 0 2.4 1V21h2v-2.1a7 7 0 0 0 2.4-1l1.5 1.5 1.5-1.5-1.5-1.5a7 7 0 0 0 1-2.4H21z',
}

export function TopStats() {
  const { state } = useAppState()
  const p = state.progress
  const streak = currentStreak(p)
  return (
    <div className="flex items-center gap-4 font-black">
      <span className="flex items-center gap-1 text-orange-500" title="Streak">
        <Flame active={practisedToday(p)} /> {streak}
      </span>
      <span className="flex items-center gap-1 text-amber-500" title="XP">
        <Gem /> {p.xpTotal}
      </span>
    </div>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const ui = useUi()
  const { state } = useAppState()
  const due = dueItems(state.progress.review).length
  const items: { to: string; label: string; icon: keyof typeof icons; badge?: number }[] = [
    { to: '/', label: ui.nav.path, icon: 'path' },
    { to: '/review', label: ui.nav.review, icon: 'review', badge: due },
    { to: '/achievements', label: ui.nav.achievements, icon: 'achievements' },
    { to: '/settings', label: ui.nav.settings, icon: 'settings' },
  ]
  return (
    <div className="mx-auto flex min-h-full max-w-xl flex-col">
      <div className="flex-1 px-4 pb-28">{children}</div>
      <nav className="fixed inset-x-0 bottom-0 z-10 border-t-2 border-stone-200 bg-white">
        <ul className="mx-auto flex max-w-xl justify-around">
          {items.map((it) => (
            <li key={it.to}>
              <NavLink
                to={it.to}
                end
                className={({ isActive }) =>
                  `relative flex flex-col items-center px-3 py-2 text-[11px] font-extrabold uppercase tracking-wide ${
                    isActive ? 'text-verde' : 'text-stone-400'
                  }`
                }
              >
                <svg viewBox="0 0 24 24" width={26} height={26} fill="currentColor" aria-hidden>
                  <path d={icons[it.icon]} />
                </svg>
                {it.label}
                {!!it.badge && (
                  <span className="absolute top-1 right-1 rounded-full bg-red-500 px-1.5 text-[10px] text-white">{it.badge}</span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
