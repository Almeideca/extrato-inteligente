import { describe, expect, it } from 'vitest'
import { agrupar, DEMAIS, meses, resumir } from './resumo'
import type { Lancamento } from './tipos'

const l = (data: string, valor: number, categoria: string): Lancamento => ({ id: data + valor, data, descricao: categoria, valor, categoria })

const ls = [
  l('2026-11-01', 500000, 'Salário e renda'),
  l('2026-11-01', -10000, 'Mercado'),
  l('2026-11-02', -30000, 'Mercado'),
  l('2026-11-10', -60000, 'Moradia e contas'),
]

describe('resumir', () => {
  const r = resumir(ls)

  it('soma entradas, saídas e saldo', () => {
    expect(r.entradas).toBe(500000)
    expect(r.saidas).toBe(100000)
    expect(r.saldo).toBe(400000)
  })

  it('agrupa gastos por categoria com a participação de cada uma', () => {
    expect(r.porCategoria).toEqual([
      { categoria: 'Moradia e contas', total: 60000, quantidade: 1, parte: 0.6 },
      { categoria: 'Mercado', total: 40000, quantidade: 2, parte: 0.4 },
    ])
  })

  it('agrupa por dia e calcula a média diária do período', () => {
    expect(r.porDia).toHaveLength(3)
    expect(r.porDia[0]).toEqual({ data: '2026-11-01', entradas: 500000, saidas: 10000 })
    expect(r.dias).toBe(10)
    expect(r.mediaDiaria).toBe(10000)
  })

  it('lista os maiores gastos primeiro', () => {
    expect(r.maioresGastos.map((x) => x.valor)).toEqual([-60000, -30000, -10000])
  })

  it('funciona com extrato vazio', () => {
    expect(resumir([])).toMatchObject({ entradas: 0, saidas: 0, dias: 0, mediaDiaria: 0 })
  })
})

describe('meses', () => {
  it('lista os meses do mais recente para o mais antigo', () => {
    expect(meses([...ls, l('2026-10-05', -1, 'x')])).toEqual(['2026-11', '2026-10'])
  })
})

describe('agrupar', () => {
  const cat = (n: number) => ({ categoria: `C${n}`, total: 100 - n, parte: (100 - n) / 1000, quantidade: 1 })

  it('mantém até 8 categorias como estão', () => {
    const d = Array.from({ length: 8 }, (_, i) => cat(i))
    expect(agrupar(d)).toEqual(d)
  })

  it('junta da 8ª em diante em "Demais categorias", somando valores', () => {
    const d = Array.from({ length: 10 }, (_, i) => cat(i))
    const g = agrupar(d)
    expect(g).toHaveLength(8)
    expect(g[7]).toEqual({ categoria: DEMAIS, total: 93 + 92 + 91, parte: (93 + 92 + 91) / 1000, quantidade: 3 })
  })
})
