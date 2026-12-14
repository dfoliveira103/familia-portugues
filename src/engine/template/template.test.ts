import { describe, expect, it } from 'vitest'
import { anna, mark, sam } from '../../test/fixtures'
import { buildContext } from './context'
import { createRenderer, renderTemplate } from './index'

const pt = (p = anna, t = '', seed = 0) => renderTemplate(t, buildContext(p, 'pt', { seed, today: new Date('2026-12-14T12:00:00') }))

describe('template engine', () => {
  it('renders profile variables', () => {
    expect(pt(anna, 'Oi, eu sou {aluno_nome}, {aluno_relacao} do {parceiro_nome}.').text).toBe(
      'Oi, eu sou Anna, esposa do Diego.',
    )
    expect(pt(mark, 'Eu sou {aluno_nome}, {aluno_relacao} {parceiro.do} {parceiro_nome}.').text).toBe(
      'Eu sou Mark, namorado da Ana.',
    )
  })

  it('contracts prepositions with country and state articles', () => {
    expect(pt(anna, 'Sou {pais_aluno.de} e moro {cidade_aluno.em}.').text).toBe('Sou dos Estados Unidos e moro em Chicago.')
    expect(pt(mark, 'Sou {pais_aluno.de}.').text).toBe('Sou da Alemanha.')
    expect(pt(sam, 'Sou {pais_aluno.de}.').text).toBe('Sou de Portugal.')
    expect(pt(anna, 'A família mora {estado_familia.em}.').text).toBe('A família mora em Minas Gerais.')
  })

  it('agrees with the learner gender, with neutral rewrites', () => {
    const t = 'Estou {aluno:cansado|cansada}. {aluno:Obrigado|Obrigada|Agradeço}!'
    expect(pt(anna, t).text).toBe('Estou cansada. Obrigada!')
    expect(pt(mark, t).text).toBe('Estou cansado. Obrigado!')
    expect(pt(sam, t).text).toBe('Estou cansado/a. Agradeço!')
  })

  it('casts family members by role word', () => {
    const r = pt(anna, 'A {sogra} vai fazer feijoada em {cidade_familia}. {sogra.Ele} é {sogra.meu} {sogra.rel}.')
    expect(r.text).toBe('A Dona Célia vai fazer feijoada em Belo Horizonte. Ela é minha sogra.')
    expect(r.examples).toEqual([])
  })

  it('falls back to an example name when nobody has the role', () => {
    const r = pt(mark, '{sogra} e {cunhado}')
    expect(r.text).toBe('Dona Maria e Rafa')
    expect(r.examples).toEqual(['sogra', 'cunhado'])
  })

  it('does not reuse a woman for a masculine alias', () => {
    expect(pt(anna, '{sogro}').text).toBe('Seu José')
  })

  it('rotates between members of the same role with the seed', () => {
    expect(pt(anna, '{sobrinho}', 0).text).toBe('Tom')
    // sobrinha is strictly feminine
    expect(pt(anna, '{sobrinha}', 1).text).toBe('Lulu')
    const cast = { kid: { role: 'sobrinho' as const } }
    const a = renderTemplate('{kid}', buildContext(anna, 'pt', { cast, seed: 0 })).text
    const b = renderTemplate('{kid}', buildContext(anna, 'pt', { cast, seed: 1 })).text
    expect(new Set([a, b])).toEqual(new Set(['Lulu', 'Tom']))
  })

  it('handles groups with plural agreement', () => {
    expect(pt(anna, '{sobrinhos} são {sobrinhos.meu} {sobrinhos.rel}. {sobrinhos:Ele|Ela|Eles|Elas} são {sobrinhos.lindo}.').text).toBe(
      'Lulu e Tom são meus sobrinhos. Eles são lindos.',
    )
  })

  it('reports missing keys', () => {
    expect(pt(anna, '{nada}').missing).toEqual(['nada'])
  })

  it('renders translations with the same cast', () => {
    const r = createRenderer(anna)
    expect(r.tr({ en: 'Your {sogra.rel} {sogra} lives in {pais_aluno}? No, in {cidade_familia}.' })).toBe(
      'Your mother-in-law Dona Célia lives in the United States? No, in Belo Horizonte.',
    )
    expect(r.who('sogra')).toMatchObject({ name: 'Dona Célia', gender: 'f', example: false })
  })

  it('formats the next visit', () => {
    expect(pt(anna, 'Faltam {dias_ate_visita} dias: {data_proxima_visita}.').text).toBe('Faltam 6 dias: 20 de dezembro.')
  })
})
