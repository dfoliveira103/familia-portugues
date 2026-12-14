import { useMemo, useState } from 'react'
import type { WhatsAppExercise } from '../../../content/types'
import { rng, shuffle } from '../../../engine/lesson/random'
import { speak } from '../../../audio/tts'
import { PersonAvatar } from '../../../illustrations/Person'
import { useAppState } from '../../../state/AppState'
import { useUi } from '../../../i18n'
import { ChoiceList, choiceLabel, type ExerciseProps } from './shared'
import { ExampleBadge } from '../ExampleBadge'

/** A WhatsApp-style chat: read it and answer, or pick a reply. */
export function WhatsApp({ exercise: e, r, seed, locked, onResult }: ExerciseProps<WhatsAppExercise>) {
  const ui = useUi()
  const { state } = useAppState()
  const [reply, setReply] = useState<string | null>(null)
  const [wrongIdx, setWrongIdx] = useState<number | null>(null)
  const replyOptions = useMemo(() => (e.task.kind === 'reply' ? shuffle(e.task.choices, rng(seed)) : []), [e.task, seed])

  const chatName = r.pt(e.chat)
  const single = !e.group ? e.messages.find((m) => m.from !== 'me' && m.from !== 'parceiro') : undefined
  const headerWho = single ? r.who(single.from) : null

  return (
    <div>
      <div className="overflow-hidden rounded-3xl border-2 border-stone-200 shadow-sm">
        <div className="flex items-center gap-3 bg-[#075e54] px-4 py-3 text-white">
          {headerWho ? (
            <PersonAvatar name={headerWho.name} gender={headerWho.gender} role={single!.from} size={40} />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-xl">👨‍👩‍👧</div>
          )}
          <div>
            <p className="font-extrabold">
              {chatName} {headerWho?.example && <ExampleBadge role={headerWho.relTr} light />}
            </p>
            <p className="text-xs opacity-80">{ui.online}</p>
          </div>
        </div>
        <div className="space-y-2 bg-[#efeae2] p-3" style={{ backgroundImage: 'radial-gradient(#d9d2c5 1px, transparent 1px)', backgroundSize: '14px 14px' }}>
          {e.messages.map((m, i) => {
            const mine = m.from === 'me'
            const sender = m.from === 'parceiro' ? r.who('parceiro') : mine ? null : r.who(m.from)
            const text = r.pt(m.pt)
            return (
              <div key={i} className={`flex animate-bubble ${mine ? 'justify-end' : 'justify-start'}`} style={{ animationDelay: `${i * 150}ms` }}>
                <div className={`max-w-[85%] rounded-xl px-3 py-2 shadow-sm ${mine ? 'rounded-tr-none bg-[#d9fdd3]' : 'rounded-tl-none bg-white'}`}>
                  {e.group && sender && <p className="text-xs font-extrabold text-[#c2410c]">{sender.name}</p>}
                  {m.voice ? (
                    <button type="button" onClick={() => speak(text, state.settings.ttsRate)} className="flex items-center gap-2 py-1" aria-label={ui.voiceNote}>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#25d366] text-white">▶</span>
                      <span className="flex items-center gap-0.5">
                        {Array.from({ length: 18 }, (_, k) => (
                          <span key={k} className="w-0.5 rounded bg-stone-400" style={{ height: `${6 + ((k * 7) % 13)}px` }} />
                        ))}
                      </span>
                      {locked && <span className="ml-2 text-sm">{text}</span>}
                    </button>
                  ) : (
                    <p className="text-[17px] font-semibold">{text}</p>
                  )}
                  <p className="text-right text-[10px] text-stone-400">{m.time ?? ''}</p>
                </div>
              </div>
            )
          })}
          {reply && (
            <div className="flex animate-bubble justify-end">
              <div className="max-w-[85%] rounded-xl rounded-tr-none bg-[#d9fdd3] px-3 py-2 shadow-sm">
                <p className="text-[17px] font-semibold">{reply}</p>
                <p className="text-right text-[10px] text-sky-500">✓✓</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6">
        {e.task.kind === 'read' ? (
          <>
            <p className="mb-3 text-lg font-bold">{r.tr(e.task.question)}</p>
            <ChoiceList choices={e.task.choices} r={r} seed={seed} locked={locked} onResult={onResult} speakable={false} />
          </>
        ) : (
          !reply && (
            <>
              <p className="mb-3 text-sm font-extrabold uppercase tracking-wide text-stone-500">{ui.whatsappReply}</p>
              <div className="space-y-3">
                {replyOptions.map((c, i) => (
                  <button
                    key={i}
                    type="button"
                    disabled={locked}
                    onClick={() => {
                      const text = choiceLabel(c, r)
                      const right = replyOptions.find((x) => x.correct)!
                      if (c.correct) setReply(text)
                      else setWrongIdx(i)
                      onResult({ right: !!c.correct, solution: choiceLabel(right, r), feedback: c.correct ? undefined : r.tr(c.feedback) })
                    }}
                    className={`w-full rounded-2xl border-2 border-b-4 px-4 py-3 text-left font-bold ${
                      wrongIdx === i ? 'border-red-300 bg-red-50 text-red-700' : 'border-stone-200 bg-white hover:bg-stone-50'
                    }`}
                  >
                    {choiceLabel(c, r)}
                  </button>
                ))}
              </div>
            </>
          )
        )}
      </div>
    </div>
  )
}
