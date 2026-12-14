import { ACHIEVEMENTS } from '../../content/loader'
import { createRenderer } from '../../engine/template'
import { useAppState } from '../../state/AppState'
import { useUi } from '../../i18n'
import { Illustration } from '../../illustrations/Illustration'
import { TopStats } from '../../components/AppShell'

export function AchievementsScreen() {
  const ui = useUi()
  const { state } = useAppState()
  const r = createRenderer(state.profile!)
  return (
    <div>
      <header className="flex items-center justify-between py-4">
        <h1 className="text-2xl font-black">{ui.achievements.title}</h1>
        <TopStats />
      </header>
      <ul className="grid grid-cols-2 gap-3">
        {ACHIEVEMENTS.map((a) => {
          const got = state.progress.achievements[a.id]
          return (
            <li key={a.id} className={`flex flex-col items-center rounded-3xl border-2 p-4 text-center ${got ? 'border-amber-300 bg-amber-50' : 'border-stone-200 bg-white'}`}>
              <Illustration src={a.image} size={72} className={got ? '' : 'opacity-30 grayscale'} />
              <p className="mt-2 font-black leading-tight">{r.tr(a.title)}</p>
              <p className="text-xs text-stone-500">{got ? r.tr(a.description) : `${ui.achievements.locked} · ${r.tr(a.description)}`}</p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
