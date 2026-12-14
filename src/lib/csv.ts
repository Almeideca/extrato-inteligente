import type { Extrato, Lancamento } from './tipos'
import { normalizar, paraCentavos, paraData } from './texto'

/**
 * Lê um extrato em CSV. Descobre sozinho o separador (; , ou tab) e as colunas pelo nome
 * do cabeçalho: data, descrição/histórico e valor, ou então débito e crédito separados.
 */
export function lerCsv(conteudo: string): Extrato {
  const linhas = conteudo.split(/\r?\n/).filter((l) => l.trim())
  if (linhas.length < 2) throw new Error('O CSV precisa de um cabeçalho e pelo menos um lançamento.')
  const sep = separador(linhas[0])
  const cab = dividir(linhas[0], sep).map(normalizar)

  const col = (...nomes: string[]) => cab.findIndex((c) => nomes.some((n) => c.includes(n)))
  const iData = col('data', 'date')
  const iDesc = col('descri', 'historico', 'lancamento', 'memo', 'estabelecimento', 'title')
  const iValor = col('valor', 'amount', 'quantia')
  const iDeb = col('debito', 'saida')
  const iCred = col('credito', 'entrada')

  if (iData < 0) throw new Error('Não encontrei a coluna de data no cabeçalho do CSV.')
  if (iValor < 0 && iDeb < 0 && iCred < 0) {
    throw new Error('Não encontrei a coluna de valor (ou de débito e crédito) no cabeçalho do CSV.')
  }

  const lancamentos: Lancamento[] = []
  linhas.slice(1).forEach((linha, i) => {
    const c = dividir(linha, sep)
    if (!c[iData]?.trim()) return
    let valor: number
    if (iValor >= 0 && c[iValor]?.trim()) {
      valor = paraCentavos(c[iValor])
    } else {
      const deb = c[iDeb]?.trim() ? Math.abs(paraCentavos(c[iDeb])) : 0
      const cred = c[iCred]?.trim() ? Math.abs(paraCentavos(c[iCred])) : 0
      valor = cred - deb
    }
    lancamentos.push({
      id: `csv-${i}`,
      data: paraData(c[iData]),
      descricao: (iDesc >= 0 ? c[iDesc] : '').trim() || '(sem descrição)',
      valor,
      categoria: '',
    })
  })
  if (!lancamentos.length) throw new Error('O CSV não tem nenhum lançamento.')
  return { lancamentos, formato: 'CSV' }
}

function separador(cabecalho: string): string {
  const conta = (s: string) => cabecalho.split(s).length
  return [';', '\t', ','].reduce((a, b) => (conta(b) > conta(a) ? b : a))
}

/** Divide uma linha respeitando campos entre aspas ("Loja, Centro"). */
function dividir(linha: string, sep: string): string[] {
  const out: string[] = []
  let atual = ''
  let aspas = false
  for (let i = 0; i < linha.length; i++) {
    const ch = linha[i]
    if (ch === '"') {
      if (aspas && linha[i + 1] === '"') {
        atual += '"'
        i++
      } else aspas = !aspas
    } else if (ch === sep && !aspas) {
      out.push(atual)
      atual = ''
    } else atual += ch
  }
  out.push(atual)
  return out
}
