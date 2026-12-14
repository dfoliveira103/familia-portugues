import type { CultureNote as CultureNoteT } from '../../../content/types'
import { Illustration } from '../../../illustrations/Illustration'
import { Lia } from '../../../illustrations/Lia'
import { Speaker } from '../../../components/Speaker'
import { Button } from '../../../components/ui'
import { useUi } from '../../../i18n'
import type { ExerciseProps } from './shared'

export function CultureNote({ exercise: e, r, locked, onResult }: ExerciseProps<CultureNoteT>) {
  const ui = useUi()
  const pt = e.pt ? r.pt(e.pt) : undefined
  return (
    <div>
      <div className="relative overflow-hidden rounded-3xl border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-green-50 p-6">
        <div className="mb-3 flex items-center gap-3">
          {e.image ? <Illustration src={e.image} size={80} backdrop="#fff" /> : <Lia size={80} />}
          <h2 className="text-2xl font-black leading-tight">{r.tr(e.title)}</h2>
        </div>
        <p className="text-lg leading-relaxed">{r.tr(e.body)}</p>
        {pt && (
          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white p-3">
            <Speaker text={pt} size="sm" />
            <p className="text-lg font-extrabold text-verde-escuro">{pt}</p>
          </div>
        )}
        <Lia mood="happy" size={64} className="absolute -right-2 -bottom-2 opacity-90" />
      </div>
      {!locked && (
        <div className="sticky bottom-0 -mx-4 mt-6 border-t-2 border-stone-100 bg-creme/95 px-4 py-4">
          <Button className="w-full" onClick={() => onResult({ right: true })}>
            {ui.gotIt}
          </Button>
        </div>
      )}
    </div>
  )
}
