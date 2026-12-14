import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppStateProvider, useAppState } from './state/AppState'
import { Onboarding } from './features/onboarding/Onboarding'
import { PathScreen } from './features/path/PathScreen'
import { LessonPage, ReviewPage } from './features/lesson/LessonPage'
import { SettingsScreen } from './features/settings/SettingsScreen'
import { AchievementsScreen } from './features/achievements/AchievementsScreen'
import { AppShell } from './components/AppShell'
import { Lia } from './illustrations/Lia'

function AppRoutes() {
  const { state, ready } = useAppState()
  if (!ready) {
    return (
      <div className="flex h-full items-center justify-center">
        <Lia size={96} className="animate-pulse" />
      </div>
    )
  }
  if (!state.profile) {
    return (
      <Routes>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="*" element={<Navigate to="/onboarding" replace />} />
      </Routes>
    )
  }
  return (
    <Routes>
      <Route path="/" element={<AppShell><PathScreen /></AppShell>} />
      <Route path="/achievements" element={<AppShell><AchievementsScreen /></AppShell>} />
      <Route path="/settings" element={<AppShell><SettingsScreen /></AppShell>} />
      <Route path="/lesson/:lessonId" element={<LessonPage />} />
      <Route path="/review" element={<ReviewPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AppStateProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AppStateProvider>
  )
}
