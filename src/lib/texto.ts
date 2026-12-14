/** Minúsculas, sem acentos e com espaços simples, para comparar descrições. */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Converte valores escritos à brasileira ou à americana para centavos:
 * "1.234,56", "-1234.56", "R$ 50,00", "(12,30)" (negativo entre parênteses).
 */
export function paraCentavos(bruto: string): number {
  let t = bruto.trim().replace(/R\$\s?/i, '').replace(/\s/g, '')
  let negativo = false
  if (/^\(.*\)$/.test(t)) {
    negativo = true
    t = t.slice(1, -1)
  }
  if (t.endsWith('-')) {
    negativo = true
    t = t.slice(0, -1)
  }
  if (t.startsWith('-')) {
    negativo = !negativo
    t = t.slice(1)
  } else if (t.startsWith('+')) {
    t = t.slice(1)
  }
  const virgula = t.lastIndexOf(',')
  const ponto = t.lastIndexOf('.')
  // O separador decimal é o que aparece por último
  if (virgula > ponto) t = t.replace(/\./g, '').replace(',', '.')
  else t = t.replace(/,/g, '')
  const n = Number(t)
  if (!Number.isFinite(n)) throw new Error(`Valor inválido: "${bruto}"`)
  const centavos = Math.round(n * 100)
  return negativo ? -centavos : centavos
}

/** Formata centavos como "R$ 1.234,56". */
export function reais(centavos: number): string {
  return (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

/** Aceita "dd/mm/aaaa", "dd-mm-aaaa", "aaaa-mm-dd" e "aaaammdd...". Devolve "aaaa-mm-dd". */
export function paraData(bruto: string): string {
  const t = bruto.trim()
  let m = t.match(/^(\d{2})[/.-](\d{2})[/.-](\d{4})/)
  if (m) return `${m[3]}-${m[2]}-${m[1]}`
  m = t.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (m) return `${m[1]}-${m[2]}-${m[3]}`
  m = t.match(/^(\d{4})(\d{2})(\d{2})/)
  if (m) return `${m[1]}-${m[2]}-${m[3]}`
  throw new Error(`Data inválida: "${bruto}"`)
}

/** Lê o arquivo respeitando a codificação: muitos bancos brasileiros usam Windows-1252. */
export function decodificar(bytes: ArrayBuffer): string {
  const utf8 = new TextDecoder('utf-8').decode(bytes)
  const cabecalho = utf8.slice(0, 600).toUpperCase()
  const declara1252 = /CHARSET:\s*(1252|ISO-8859-1|WINDOWS-1252)/.test(cabecalho) ||
    /ENCODING="(WINDOWS-1252|ISO-8859-1)"/.test(cabecalho)
  // Se o UTF-8 gerou caracteres de substituição, o arquivo não é UTF-8
  if (declara1252 || utf8.includes('�')) return new TextDecoder('windows-1252').decode(bytes)
  return utf8.replace(/^﻿/, '')
}
