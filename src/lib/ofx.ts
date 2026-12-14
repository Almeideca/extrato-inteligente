import type { Extrato, Lancamento } from './tipos'
import { paraCentavos, paraData } from './texto'

/**
 * Lê um arquivo OFX. Funciona com as duas versões:
 * OFX 1.x (SGML, em que muitas tags não fecham) e OFX 2.x (XML).
 */
export function lerOfx(conteudo: string): Extrato {
  if (!/<OFX>/i.test(conteudo)) {
    throw new Error('Este arquivo não parece ser um OFX: não encontrei a tag <OFX>.')
  }
  const blocos = conteudo.match(/<STMTTRN>[\s\S]*?(?=<\/STMTTRN>|<STMTTRN>|<\/BANKTRANLIST>)/gi) ?? []
  const lancamentos: Lancamento[] = blocos.map((bloco, i) => {
    const valor = campo(bloco, 'TRNAMT')
    const data = campo(bloco, 'DTPOSTED')
    if (!valor || !data) throw new Error(`O lançamento ${i + 1} do OFX não tem valor ou data.`)
    const descricao = [campo(bloco, 'MEMO'), campo(bloco, 'NAME')]
      .filter(Boolean)
      .filter((v, j, a) => a.indexOf(v) === j)
      .join(' · ')
    return {
      id: campo(bloco, 'FITID') || `ofx-${i}`,
      data: paraData(data),
      descricao: descricao || '(sem descrição)',
      valor: paraCentavos(valor),
      categoria: '',
    }
  })
  if (!lancamentos.length) throw new Error('O OFX não tem nenhum lançamento (<STMTTRN>).')
  const banco = campo(conteudo, 'ORG') || campo(conteudo, 'BANKID') || undefined
  return { lancamentos, banco, formato: 'OFX' }
}

/** Valor de uma tag, com ou sem a tag de fechamento. */
function campo(texto: string, tag: string): string {
  const m = texto.match(new RegExp(`<${tag}>([^<\\r\\n]*)`, 'i'))
  return m ? decodeEntidades(m[1].trim()) : ''
}

function decodeEntidades(t: string): string {
  return t.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
}
