import { useEffect, useState, type ReactNode } from 'react'
import { useAppState } from '../../state/AppState'
import { useUi } from '../../i18n'
import { speak, ttsAvailable } from '../../audio/tts'
import { createRenderer } from '../../engine/template'
import { Button, Card } from '../../components/ui'
import { FamilyEditor, GoalsFields, HabitsFields, PartnerFields, PlacesFields, YouFields, type Draft } from '../onboarding/ProfileFields'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-stone-500">{title}</h2>
      <Card>{children}</Card>
    </section>
  )
}

/** Edit the profile and family at any time. Changes save automatically. */
export function SettingsScreen() {
  const ui = useUi()
  const t = ui.settings
  const { state, setProfile, updateSettings, resetProgress, resetAll } = useAppState()
  const [draft, setDraft] = useState<Draft>(state.profile!)
  const [confirm, setConfirm] = useState<'progress' | 'all' | null>(null)
  const [hasPtVoice, setHasPtVoice] = useState(true)

  const set = (patch: Partial<Draft>) => {
    const next = { ...draft, ...patch }
    setDraft(next)
    if (next.learnerName.trim() && next.partnerName.trim()) setProfile({ ...state.profile!, ...next })
  }

  useEffect(() => {
    if (!ttsAvailable()) return setHasPtVoice(false)
    const check = () => setHasPtVoice(window.speechSynthesis.getVoices().some((v) => v.lang.startsWith('pt')))
    check()
    window.speechSynthesis.addEventListener('voiceschanged', check)
    return () => window.speechSynthesis.removeEventListener('voiceschanged', check)
  }, [])

  const r = createRenderer(state.profile!)
  const sample = r.pt('Oi, eu sou {aluno_nome}, {aluno_relacao} {parceiro.do} {parceiro_nome}!')

  return (
    <div className="pb-8">
      <h1 className="py-4 text-2xl font-black">{t.title}</h1>
      <Section title={t.profile}>
        <div className="space-y-6">
          <YouFields draft={draft} set={set} />
          <hr className="border-stone-100" />
          <PartnerFields draft={draft} set={set} />
          <hr className="border-stone-100" />
          <PlacesFields draft={draft} set={set} />
        </div>
      </Section>
      <Section title={t.family}>
        <FamilyEditor draft={draft} set={set} />
      </Section>
      <Section title={t.learning}>
        <div className="space-y-6">
          <GoalsFields draft={draft} set={set} />
          <HabitsFields settings={state.settings} setSettings={updateSettings} />
          <div>
            <label className="mb-1 block text-sm font-bold text-stone-600" htmlFor="tts-rate">
              {t.ttsRate}: {state.settings.ttsRate.toFixed(2)}×
            </label>
            <input
              id="tts-rate"
              type="range"
              min={0.5}
              max={1.2}
              step={0.05}
              value={state.settings.ttsRate}
              onChange={(e) => updateSettings({ ttsRate: Number(e.target.value) })}
              className="w-full accent-green-600"
            />
            <Button variant="secondary" className="mt-2 w-full normal-case" onClick={() => speak(sample, state.settings.ttsRate)}>
              🔊 {t.testVoice}: “{sample}”
            </Button>
            {!hasPtVoice && <p className="mt-2 text-xs text-amber-700">{t.noVoice}</p>}
          </div>
        </div>
      </Section>
      <Section title={t.data}>
        <p className="mb-3 text-sm text-stone-500">{t.dataHelp}</p>
        {confirm ? (
          <div className="space-y-2">
            <p className="font-bold text-red-600">{t.confirmReset}</p>
            <Button variant="danger" className="w-full" onClick={() => (confirm === 'all' ? resetAll() : resetProgress(), setConfirm(null))}>
              {confirm === 'all' ? t.resetAll : t.resetProgress}
            </Button>
            <Button variant="ghost" className="w-full" onClick={() => setConfirm(null)}>
              {ui.cancel}
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            <Button variant="secondary" className="w-full" onClick={() => setConfirm('progress')}>
              {t.resetProgress}
            </Button>
            <Button variant="ghost" className="w-full text-red-600" onClick={() => setConfirm('all')}>
              {t.resetAll}
            </Button>
          </div>
        )}
      </Section>
    </div>
  )
}
