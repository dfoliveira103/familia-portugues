/** Loose comparison: case, punctuation, emoji and extra spaces don't matter. Accents do. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[\p{P}\p{S}\p{Extended_Pictographic}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Split a template into word blocks, keeping {placeholders} whole so a name
 * like "Dona Célia" or "dos Estados Unidos" stays one block.
 */
export function splitTemplate(template: string): string[] {
  const out: string[] = []
  let cur = ''
  let depth = 0
  for (const ch of template) {
    if (ch === '{') depth++
    if (ch === '}') depth--
    if (/\s/.test(ch) && depth === 0) {
      if (cur) out.push(cur)
      cur = ''
    } else cur += ch
  }
  if (cur) out.push(cur)
  return out
}

/** Block label without trailing/leading punctuation: "Oi," -> "Oi". */
export function blockLabel(rendered: string): string {
  return rendered.replace(/^[\p{P}]+|[\p{P}]+$/gu, '')
}
