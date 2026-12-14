/** Um lançamento do extrato. Valores em centavos para não ter erro de arredondamento. */
export interface Lancamento {
  id: string
  /** Data no formato AAAA-MM-DD */
  data: string
  descricao: string
  /** Positivo é entrada, negativo é saída. Em centavos. */
  valor: number
  categoria: string
}

export interface Extrato {
  lancamentos: Lancamento[]
  banco?: string
  /** Formato de origem do arquivo */
  formato: 'OFX' | 'CSV'
}
