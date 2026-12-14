import { useUi } from '../../i18n'

/** Marks a name that is only an example because the learner hasn't added that person. */
export function ExampleBadge({ role, light = false }: { role: string; light?: boolean }) {
  const ui = useUi()
  return (
    <span
      title={ui.exampleHint(role)}
      className={`ml-1 inline-block rounded-full px-2 py-0.5 align-middle text-[10px] font-extrabold uppercase tracking-wide ${
        light ? 'bg-white/25 text-white' : 'bg-stone-200 text-stone-600'
      }`}
    >
      {ui.exampleBadge}
    </span>
  )
}
