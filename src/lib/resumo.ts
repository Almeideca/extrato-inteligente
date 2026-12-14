import type { Lancamento } from './tipos'

export interface Resumo {
  entradas: number
  saidas: number
  saldo: number
  /** Gastos (saídas) por categoria, do maior para o menor, em centavos positivos */
  porCategoria: { categoria: string; total: number; parte: number; quantidade: number }[]
  /** Entradas e saídas somadas por dia, em ordem de data */
  porDia: { data: string; entradas: number; saidas: number }[]
  maioresGastos: Lancamento[]
  /** Gasto médio por dia no período, em centavos */
  mediaDiaria: number
  dias: number
}

export function resumir(ls: Lancamento[]): Resumo {
  const entradas = soma(ls.filter((l) => l.valor > 0))
  const saidas = Math.abs(soma(ls.filter((l) => l.valor < 0)))

  const cats = new Map<string, { total: number; quantidade: number }>()
  for (const l of ls) {
    if (l.valor >= 0) continue
    const c = cats.get(l.categoria) ?? { total: 0, quantidade: 0 }
    c.total += -l.valor
    c.quantidade++
    cats.set(l.categoria, c)
  }
  const porCategoria = [...cats]
    .map(([categoria, c]) => ({ categoria, ...c, parte: saidas ? c.total / saidas : 0 }))
    .sort((a, b) => b.total - a.total)

  const dias = new Map<string, { entradas: number; saidas: number }>()
  for (const l of ls) {
    const d = dias.get(l.data) ?? { entradas: 0, saidas: 0 }
    if (l.valor >= 0) d.entradas += l.valor
    else d.saidas += -l.valor
    dias.set(l.data, d)
  }
  const porDia = [...dias].map(([data, d]) => ({ data, ...d })).sort((a, b) => a.data.localeCompare(b.data))

  const qtdDias = porDia.length
    ? diasEntre(porDia[0].data, porDia[porDia.length - 1].data) + 1
    : 0

  return {
    entradas,
    saidas,
    saldo: entradas - saidas,
    porCategoria,
    porDia,
    maioresGastos: ls.filter((l) => l.valor < 0).sort((a, b) => a.valor - b.valor).slice(0, 5),
    mediaDiaria: qtdDias ? Math.round(saidas / qtdDias) : 0,
    dias: qtdDias,
  }
}

export const VISIVEIS = 7
export const DEMAIS = 'Demais categorias'

/** Mantém as maiores categorias e junta o resto numa fatia só, para o gráfico continuar legível. */
export function agrupar(dados: Resumo['porCategoria']): Resumo['porCategoria'] {
  if (dados.length <= VISIVEIS + 1) return dados
  const resto = dados.slice(VISIVEIS)
  return [
    ...dados.slice(0, VISIVEIS),
    {
      categoria: DEMAIS,
      total: resto.reduce((s, d) => s + d.total, 0),
      parte: resto.reduce((s, d) => s + d.parte, 0),
      quantidade: resto.reduce((s, d) => s + d.quantidade, 0),
    },
  ]
}

/** Meses presentes no extrato, no formato AAAA-MM, do mais recente para o mais antigo. */
export function meses(ls: Lancamento[]): string[] {
  return [...new Set(ls.map((l) => l.data.slice(0, 7)))].sort().reverse()
}

function soma(ls: Lancamento[]): number {
  return ls.reduce((s, l) => s + l.valor, 0)
}

function diasEntre(a: string, b: string): number {
  return Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 86_400_000)
}
