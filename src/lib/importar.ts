import { lerCsv } from './csv'
import { lerOfx } from './ofx'
import { decodificar } from './texto'
import type { Extrato } from './tipos'

/** Descobre o formato pelo conteúdo (e não só pela extensão) e lê o extrato. */
export function importar(nome: string, bytes: ArrayBuffer): Extrato {
  const texto = decodificar(bytes)
  const pareceOfx = /OFXHEADER|<OFX>/i.test(texto.slice(0, 2000))
  if (pareceOfx || /\.(ofx|qfx)$/i.test(nome)) return lerOfx(texto)
  if (/\.(csv|txt)$/i.test(nome) || texto.includes(';') || texto.includes(',')) return lerCsv(texto)
  throw new Error('Formato não reconhecido. Envie um arquivo .ofx ou .csv exportado do seu banco.')
}
