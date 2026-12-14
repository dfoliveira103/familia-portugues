import { useAppState } from '../state/AppState'
import { en, type UiStrings } from './en'

const DICTS: Record<string, UiStrings> = { en }

/** UI strings in the learner's language (English until more are added). */
export function useUi(): UiStrings {
  const { state } = useAppState()
  return DICTS[state.profile?.uiLanguage ?? 'en'] ?? en
}
