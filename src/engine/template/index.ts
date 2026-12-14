import type { CastEntry, LangCode, Tr } from '../../content/types'
import type { Profile } from '../../profile/types'
import { buildContext, linkContexts, resolveCast, type TemplateContext } from './context'
import { render, renderTemplate } from './render'

export { buildContext, resolveCast } from './context'
export type { Subject, TemplateContext } from './context'
export { render, renderTemplate } from './render'

/**
 * Renders a lesson's Portuguese templates and its translations with one shared
 * cast, so "{sogra}" is the same person in both languages for the whole session.
 */
export interface Renderer {
  pt(template: string): string
  tr(text: Tr | undefined): string
  /** Name + example flag for a cast alias (avatars, chat headers). */
  who(alias: string): { name: string; gender: 'm' | 'f'; example: boolean; relPt: string; relTr: string }
  /** Extra cast for one exercise; returns a renderer that shares the lesson's cast. */
  withCast(cast: Record<string, CastEntry> | undefined): Renderer
  lang: LangCode
}

export function createRenderer(
  profile: Profile,
  opts: { cast?: Record<string, CastEntry>; seed?: number; today?: Date } = {},
): Renderer {
  const lang = profile.uiLanguage
  const ptCtx = buildContext(profile, 'pt', opts)
  const trCtx = buildContext(profile, lang, opts)
  linkContexts(ptCtx, trCtx)
  return fromContexts(ptCtx, trCtx, lang)
}

function fromContexts(ptCtx: TemplateContext, trCtx: TemplateContext, lang: LangCode): Renderer {
  const r: Renderer = {
    lang,
    pt: (t) => render(t, ptCtx),
    tr: (t) => (t ? render(t[lang] ?? t.en, trCtx) : ''),
    who: (alias) => {
      if (alias === 'parceiro') {
        const s = ptCtx.entries.parceiro
        const name = s.kind === 'subject' ? s.name : ''
        const gender = s.kind === 'subject' && s.slot === 'f' ? 'f' : 'm'
        return { name, gender, example: false, relPt: render('{parceiro_relacao}', ptCtx), relTr: render('{parceiro_relacao}', trCtx) }
      }
      const s = resolveCast(ptCtx, alias)
      if (!s) return { name: alias, gender: 'f', example: false, relPt: '', relTr: '' }
      return {
        name: s.name,
        gender: s.slot === 'm' || s.slot === 'mp' ? 'm' : 'f',
        example: !!s.example,
        relPt: s.rel?.pt ?? '',
        relTr: s.rel?.en ?? '',
      }
    },
    withCast: (cast) => {
      if (!cast) return r
      const p = { ...ptCtx, cast: { ...ptCtx.cast, ...cast } }
      const t = { ...trCtx, cast: p.cast, resolved: p.resolved }
      return fromContexts(p, t, lang)
    },
  }
  return r
}

/** Unresolved placeholders in a template, for content validation. */
export function missingKeys(template: string, ctx: TemplateContext): string[] {
  return renderTemplate(template, ctx).missing
}
