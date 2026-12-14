import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { lerOfx } from './ofx'

const sgml = `OFXHEADER:100
DATA:OFXSGML
<OFX><BANKMSGSRSV1><STMTTRNRS><STMTRS>
<FI><ORG>Banco Teste</FI>
<BANKTRANLIST>
<STMTTRN>
<TRNTYPE>DEBIT
<DTPOSTED>20261103120000[-3:BRT]
<TRNAMT>-45.90
<FITID>A1
<MEMO>IFOOD *PIZZARIA
</STMTTRN>
<STMTTRN>
<TRNTYPE>CREDIT
<DTPOSTED>20261105
<TRNAMT>1500,00
<FITID>A2
<NAME>PIX RECEBIDO
<MEMO>Maria
</STMTTRN>
</BANKTRANLIST>
</STMTRS></STMTTRNRS></BANKMSGSRSV1></OFX>`

describe('lerOfx', () => {
  it('lê OFX 1.x (SGML, tags sem fechamento)', () => {
    const e = lerOfx(sgml)
    expect(e.formato).toBe('OFX')
    expect(e.banco).toBe('Banco Teste')
    expect(e.lancamentos).toHaveLength(2)
    expect(e.lancamentos[0]).toMatchObject({ id: 'A1', data: '2026-11-03', valor: -4590, descricao: 'IFOOD *PIZZARIA' })
  })

  it('aceita valor com vírgula e junta MEMO e NAME', () => {
    const l = lerOfx(sgml).lancamentos[1]
    expect(l.valor).toBe(150000)
    expect(l.descricao).toBe('Maria · PIX RECEBIDO')
  })

  it('lê OFX 2.x (XML)', () => {
    const xml = `<?xml version="1.0"?><?OFX OFXHEADER="200"?><OFX><BANKTRANLIST>
      <STMTTRN><TRNTYPE>DEBIT</TRNTYPE><DTPOSTED>20261110</DTPOSTED><TRNAMT>-10.00</TRNAMT>
      <FITID>X</FITID><MEMO>UBER *TRIP</MEMO></STMTTRN></BANKTRANLIST></OFX>`
    expect(lerOfx(xml).lancamentos[0]).toMatchObject({ data: '2026-11-10', valor: -1000, descricao: 'UBER *TRIP' })
  })

  it('lê o extrato de exemplo do projeto', () => {
    const texto = readFileSync(new URL('../exemplo/extrato-exemplo.ofx', import.meta.url), 'utf-8')
    const e = lerOfx(texto)
    expect(e.lancamentos).toHaveLength(49)
    expect(e.banco).toBe('Banco Exemplo')
  })

  it('explica quando o arquivo não é OFX', () => {
    expect(() => lerOfx('data;valor')).toThrow('não parece ser um OFX')
  })

  it('explica quando não há lançamentos', () => {
    expect(() => lerOfx('<OFX><BANKTRANLIST></BANKTRANLIST></OFX>')).toThrow('nenhum lançamento')
  })
})
