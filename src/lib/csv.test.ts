import { describe, expect, it } from 'vitest'
import { lerCsv } from './csv'

describe('lerCsv', () => {
  it('lê CSV com ponto e vírgula e coluna de valor', () => {
    const e = lerCsv('Data;Histórico;Valor\n03/11/2026;IFOOD *PIZZARIA;-45,90\n05/11/2026;SALARIO;4.850,00')
    expect(e.lancamentos).toHaveLength(2)
    expect(e.lancamentos[0]).toMatchObject({ data: '2026-11-03', descricao: 'IFOOD *PIZZARIA', valor: -4590 })
    expect(e.lancamentos[1].valor).toBe(485000)
  })

  it('lê CSV com débito e crédito em colunas separadas', () => {
    const e = lerCsv('data,descricao,debito,credito\n2026-11-03,UBER,12.50,\n2026-11-04,PIX RECEBIDO,,100.00')
    expect(e.lancamentos.map((l) => l.valor)).toEqual([-1250, 10000])
  })

  it('respeita campos entre aspas com separador dentro', () => {
    const e = lerCsv('date,title,amount\n2026-11-03,"Loja, Centro",-10.00')
    expect(e.lancamentos[0].descricao).toBe('Loja, Centro')
  })

  it('explica quando falta a coluna de data', () => {
    expect(() => lerCsv('descricao;valor\nx;1')).toThrow('coluna de data')
  })

  it('explica quando falta a coluna de valor', () => {
    expect(() => lerCsv('data;descricao\n01/11/2026;x')).toThrow('coluna de valor')
  })
})
