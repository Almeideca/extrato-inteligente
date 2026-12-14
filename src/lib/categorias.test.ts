import { describe, expect, it } from 'vitest'
import { categorizar, chaveDe, OUTROS_ENTRADA, OUTROS_SAIDA } from './categorias'

const cat = (descricao: string, valor = -1000, correcoes = {}) => categorizar({ descricao, valor }, correcoes)

describe('categorizar', () => {
  it.each([
    ['IFOOD *PIZZARIA', 'Alimentação'],
    ['UBER *TRIP 1234', 'Transporte'],
    ['SUPERMERCADO DIA A DIA', 'Mercado'],
    ['Pão de Açúcar', 'Mercado'],
    ['MERCADO LIVRE', 'Compras'],
    ['NETFLIX.COM', 'Assinaturas'],
    ['AMAZON PRIME', 'Assinaturas'],
    ['AMAZON MARKETPLACE', 'Compras'],
    ['ENEL DISTRIBUICAO SP', 'Moradia e contas'],
    ['DROGASIL', 'Saúde'],
    ['TARIFA CESTA DE SERVICOS', 'Tarifas e juros'],
    ['PIX ENVIADO - JOAO', 'Pix e transferências'],
    ['APLICACAO CDB', 'Investimentos'],
  ])('"%s" é %s', (descricao, esperado) => {
    expect(cat(descricao)).toBe(esperado)
  })

  it('salário só conta como entrada', () => {
    expect(cat('PAGAMENTO DE SALARIO', 485000)).toBe('Salário e renda')
  })

  it('pix recebido é transferência, não gasto', () => {
    expect(cat('PIX RECEBIDO - MARIA', 15000)).toBe('Pix e transferências')
  })

  it('o que não casa vai para "outros", conforme o sentido', () => {
    expect(cat('LOJA DO BAIRRO')).toBe(OUTROS_SAIDA)
    expect(cat('DEPOSITO', 1000)).toBe(OUTROS_ENTRADA)
  })

  it('a correção do usuário vence a regra e vale para descrições parecidas', () => {
    const correcoes = { [chaveDe('UBER *TRIP 1234')]: 'Lazer' }
    expect(cat('UBER *TRIP 9876', -1000, correcoes)).toBe('Lazer')
  })
})
