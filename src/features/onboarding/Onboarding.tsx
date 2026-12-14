import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppState } from '../../state/AppState'
import { useUi } from '../../i18n'
import { Button, ProgressBar } from '../../components/ui'
import { Lia } from '../../illustrations/Lia'
import { Illustration } from '../../illustrations/Illustration'
import { COUNTRIES } from '../../profile/places'
import type { Profile } from '../../profile/types'
import { FamilyEditor, GoalsFields, HabitsFields, PartnerFields, PlacesFields, YouFields, type Draft } from './ProfileFields'

/** Guess the learner's country from the browser locale ("en-US" -> US). */
function guessCountry(): string {
  const region = navigator.language.split('-')[1]?.toUpperCase()
  return region && COUNTRIES[region] ? region : 'US'
}

const initialDraft = (): Draft => {
  const country = guessCountry()
  return {
    learnerName: '',
    nativeLanguage: COUNTRIES[country].language === 'pt' ? 'en' : COUNTRIES[country].language,
    learnerGender: 'f',
    partnerName: '',
    partnerRelation: 'marido',
    learnerCity: '',
    learnerCountry: country,
    familyCity: '',
    familyState: 'SP',
    family: [],
    level: 'iniciante',
    goals: ['sogra'],
  }
}

export function Onboarding() {
  const ui = useUi()
  const t = ui.onboarding
  const navigate = useNavigate()
  const { state, setProfile, updateSettings } = useAppState()
  const [step, setStep] = useState(-1)
  const [draft, setDraft] = useState<Draft>(initialDraft)
  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }))

  const steps = [
    { title: t.you.title, body: <YouFields draft={draft} set={set} />, valid: draft.learnerName.trim().length > 0, image: 'illo:wave' },
    { title: t.partner.title, body: <PartnerFields draft={draft} set={set} />, valid: draft.partnerName.trim().length > 0, image: 'illo:heart' },
    { title: t.places.title, body: <PlacesFields draft={draft} set={set} />, valid: !!draft.learnerCity.trim() && !!draft.familyCity.trim(), image: 'illo:globe' },
    { title: t.family.title, sub: t.family.body, body: <FamilyEditor draft={draft} set={set} />, valid: true, image: 'illo:family' },
    { title: t.goals.title, body: <GoalsFields draft={draft} set={set} />, valid: true, image: 'illo:suitcase' },
    { title: t.habits.title, body: <HabitsFields settings={state.settings} setSettings={updateSettings} />, valid: true, image: 'illo:sun' },
  ]

  if (step < 0) {
    return (
      <div className="mx-auto flex min-h-full max-w-xl flex-col px-6">
        <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
          <div className="relative">
            <Illustration src="illo:family" size={200} backdrop="#dcfce7" />
            <Lia size={110} mood="cheer" className="absolute -right-10 -bottom-4 animate-pop" />
          </div>
          <h1 className="text-4xl font-black text-verde-escuro">{t.welcomeTitle}</h1>
          <p className="max-w-md text-lg text-stone-600">{t.welcomeBody}</p>
        </div>
        <div className="pb-10">
          <Button className="w-full" onClick={() => setStep(0)}>
            {t.letsGo}
          </Button>
        </div>
      </div>
    )
  }

  const cur = steps[step]
  const last = step === steps.length - 1

  const finish = () => {
    const profile: Profile = { ...draft, uiLanguage: 'en', learnerName: draft.learnerName.trim(), partnerName: draft.partnerName.trim() }
    setProfile(profile)
    navigate('/', { replace: true })
  }

  return (
    <div className="mx-auto flex min-h-full max-w-xl flex-col px-4">
      <header className="flex items-center gap-3 py-4">
        <button type="button" onClick={() => setStep(step - 1)} className="text-2xl font-black text-stone-400" aria-label={ui.back}>
          ←
        </button>
        <ProgressBar value={(step + 1) / steps.length} />
      </header>
      <p className="text-xs font-extrabold uppercase tracking-wide text-stone-400">
        {step + 1}/{steps.length} · {t.steps[step]}
      </p>
      <div className="mt-2 mb-6 flex items-center gap-3">
        <Illustration src={cur.image} size={64} />
        <div>
          <h1 className="text-2xl font-black">{cur.title}</h1>
          {cur.sub && <p className="text-sm text-stone-500">{cur.sub}</p>}
        </div>
      </div>
      <main className="flex-1">{cur.body}</main>
      <div className="sticky bottom-0 -mx-4 mt-6 border-t-2 border-stone-100 bg-creme/95 px-4 py-4">
        <Button className="w-full" disabled={!cur.valid} onClick={() => (last ? finish() : setStep(step + 1))}>
          {last ? t.finish : ui.continue}
        </Button>
      </div>
    </div>
  )
}
