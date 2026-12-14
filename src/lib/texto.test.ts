import { describe, expect, it } from 'vitest'
import { decodificar, normalizar, paraCentavos, paraData, reais } from './texto'

describe('paraCentavos', () => {
  it.each([
    ['1.234,56', 123456],
    ['-1.234,56', -123456],
    ['1234.56', 123456],
    ['-50.00', -5000],
    ['R$ 50,00', 5000],
    ['(12,30)', -1230],
    ['12,30-', -1230],
    ['+7', 700],
    ['0,1', 10],
  ])('"%s" vira %i centavos', (bruto, esperado) => {
    expect(paraCentavos(bruto)).toBe(esperado)
  })

  it('recusa texto que não é número', () => {
    expect(() => paraCentavos('abc')).toThrow('Valor inválido')
  })
})

describe('paraData', () => {
  it.each([
    ['05/11/2026', '2026-11-05'],
    ['05-11-2026', '2026-11-05'],
    ['2026-11-05', '2026-11-05'],
    ['20261105120000[-3:BRT]', '2026-11-05'],
  ])('"%s" vira %s', (bruto, esperado) => {
    expect(paraData(bruto)).toBe(esperado)
  })
})

describe('textos', () => {
  it('normaliza acentos, caixa e espaços', () => {
    expect(normalizar('  PÃO   de Açúcar ')).toBe('pao de acucar')
  })

  it('formata reais', () => {
    expect(reais(123456).replace(/\s/g, ' ')).toBe('R$ 1.234,56')
  })

  it('lê arquivos em Windows-1252 sem estragar os acentos', () => {
    // "CHARSET:1252\nPÃO" com Ã = 0xC3 em Windows-1252
    const bytes = new Uint8Array([...'CHARSET:1252\nP'].map((c) => c.charCodeAt(0)).concat([0xc3, 0x4f]))
    expect(decodificar(bytes.buffer)).toContain('PÃO')
  })

  it('lê UTF-8 normalmente', () => {
    expect(decodificar(new TextEncoder().encode('Açaí').buffer as ArrayBuffer)).toBe('Açaí')
  })
})
