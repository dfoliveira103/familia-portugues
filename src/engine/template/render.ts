import { AGREEING_WORDS, pickForm, wordFor } from './grammar'
import { lookup, type TemplateContext } from './context'

/**
 * Template syntax (see docs/CONTENT_GUIDE.md):
 *
 *   {aluno_nome}                 value
 *   {sogra}                      name of the cast member ("Dona Célia")
 *   {sogra.rel}                  role word that agrees: sogra / sogro / sogros
 *   {sogra.o} {sogra.do} ...     agreeing words: o/a, do/da, meu/minha ...
 *   {sogra.O}                    same, capitalised (sentence start)
 *   {pais_aluno.de}              value attribute: "dos Estados Unidos"
 *   {aluno:cansado|cansada}      agreement; neutral learner gets "cansado/a"
 *   {aluno:cansado|cansada|com sono}   third form = neutral rewrite
 *   {cunhados:ele|ela|eles|elas} groups: 3rd/4th forms are plurals
 */

const PLACEHOLDER = /\{([^{}]+)\}/g

export interface RenderResult {
  text: string
  /** Keys the template used that the context could not resolve. */
  missing: string[]
  /** Aliases that fell back to an example name. */
  examples: string[]
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

function renderOne(raw: string, ctx: TemplateContext, out: RenderResult): string {
  // {key:form1|form2...}
  const colon = raw.indexOf(':')
  if (colon > 0) {
    const key = raw.slice(0, colon).trim()
    const forms = raw.slice(colon + 1).split('|')
    const entry = lookup(ctx, key)
    if (!entry || entry.kind !== 'subject') {
      out.missing.push(key)
      return forms[0]
    }
    if (entry.example) out.examples.push(key)
    return pickForm(forms, entry.slot)
  }

  // {key} or {key.attr}
  const [key, attr] = raw.split('.', 2).map((s) => s.trim())
  const entry = lookup(ctx, key)
  if (!entry) {
    out.missing.push(key)
    return `{${raw}}`
  }

  if (entry.kind === 'value') {
    if (!attr) return entry.text
    const v = entry.attrs?.[attr.toLowerCase()]
    if (v === undefined) {
      out.missing.push(raw)
      return entry.text
    }
    return attr[0] === attr[0].toUpperCase() ? capitalize(v) : v
  }

  if (entry.example) out.examples.push(key)
  if (!attr || attr === 'nome') return entry.name

  const lower = attr.toLowerCase()
  let word: string | undefined
  if (lower === 'rel') word = entry.rel ? (ctx.lang === 'pt' ? entry.rel.pt : entry.rel.en) : undefined
  else if (AGREEING_WORDS[lower]) word = wordFor(AGREEING_WORDS[lower], entry.slot)

  if (word === undefined) {
    out.missing.push(raw)
    return entry.name
  }
  return attr[0] !== lower[0] ? capitalize(word) : word
}

export function renderTemplate(template: string, ctx: TemplateContext): RenderResult {
  const out: RenderResult = { text: '', missing: [], examples: [] }
  out.text = template.replace(PLACEHOLDER, (_, raw: string) => renderOne(raw, ctx, out))
  return out
}

/** Convenience: just the text. */
export function render(template: string, ctx: TemplateContext): string {
  return renderTemplate(template, ctx).text
}
