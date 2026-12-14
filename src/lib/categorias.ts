import type { Lancamento } from './tipos'
import { normalizar } from './texto'

export interface Categoria {
  nome: string
  cor: string
  /** Trechos procurados na descrição já normalizada (sem acento, minúscula) */
  palavras: string[]
  /** A regra vale só para entradas, só para saídas ou para as duas */
  sentido?: 'entrada' | 'saida'
  /** Trechos que impedem a categoria, mesmo que uma palavra case */
  exceto?: string[]
}

/** A ordem importa: a primeira categoria que casar vence. */
export const CATEGORIAS: Categoria[] = [
  { nome: 'Salário e renda', cor: '#2b44ff', sentido: 'entrada',
    palavras: ['salario', 'folha', 'proventos', 'pro labore', 'pagamento de salario', 'rendimento', 'decimo terceiro', 'ferias'] },
  { nome: 'Investimentos', cor: '#5b6cff',
    palavras: ['aplicacao', 'resgate', 'cdb', 'tesouro', 'poupanca', 'lci', 'lca', 'fundo de invest', 'corretora', 'invest'] },
  { nome: 'Mercado', cor: '#ff5b45', sentido: 'saida', exceto: ['mercado livre', 'mercadolivre', 'mercado pago'],
    palavras: ['supermerc', 'mercado ', 'mercadinho', 'carrefour', 'assai', 'atacadao', 'pao de acucar', 'extra hiper', 'hortifruti', 'sams club', 'makro', 'oba hortifruti', 'st marche', 'sonda'] },
  { nome: 'Alimentação', cor: '#ff8a3d', sentido: 'saida',
    palavras: ['ifood', 'restaurante', 'padaria', 'lanchonete', 'burger', 'mcdonald', 'mc donald', 'subway', 'pizzaria', 'bar ', 'cafe', 'starbucks', 'rappi', 'ze delivery', 'acai', 'sushi', 'habibs', 'outback'] },
  { nome: 'Transporte', cor: '#ffd23f', sentido: 'saida',
    palavras: ['uber', '99 ', '99app', '99pop', 'posto', 'combustivel', 'shell', 'ipiranga', 'petrobras', 'br distrib', 'metro', 'sptrans', 'bilhete unico', 'cptm', 'estacionamento', 'sem parar', 'conectcar', 'veloe', 'pedagio', 'onibus', 'buser', 'latam', 'gol linhas', 'azul linhas'] },
  { nome: 'Moradia e contas', cor: '#b9a6ff', sentido: 'saida',
    palavras: ['aluguel', 'condominio', 'enel', 'eletropaulo', 'light ', 'cemig', 'copel', 'sabesp', 'cedae', 'comgas', 'energia', 'agua e esgoto', 'internet', 'vivo', 'claro', 'tim ', 'oi fibra', 'net servicos', 'iptu', 'gas '] },
  { nome: 'Saúde', cor: '#7fe0ff', sentido: 'saida',
    palavras: ['farmacia', 'drogaria', 'drogasil', 'droga raia', 'raia ', 'pague menos', 'panvel', 'unimed', 'hapvida', 'amil', 'sulamerica', 'bradesco saude', 'notredame', 'consulta', 'laboratorio', 'clinica', 'hospital', 'dentista', 'odonto', 'smart fit', 'academia', 'gympass', 'wellhub'] },
  { nome: 'Assinaturas', cor: '#ffb3c7', sentido: 'saida',
    palavras: ['netflix', 'spotify', 'amazon prime', 'prime video', 'disney', 'youtube', 'hbo', 'max ', 'globoplay', 'deezer', 'icloud', 'apple.com', 'google one', 'google storage', 'microsoft', 'xbox', 'playstation', 'chatgpt', 'openai', 'claude', 'anthropic', 'paramount', 'crunchyroll'] },
  { nome: 'Educação', cor: '#9be7c4', sentido: 'saida',
    palavras: ['alura', 'udemy', 'coursera', 'dio ', 'faculdade', 'universidade', 'escola', 'curso', 'mensalidade', 'livraria', 'saraiva'] },
  { nome: 'Compras', cor: '#ff7aa8', sentido: 'saida',
    palavras: ['amazon', 'mercado livre', 'mercadolivre', 'magalu', 'magazine luiza', 'shopee', 'americanas', 'aliexpress', 'shein', 'casas bahia', 'kabum', 'renner', 'riachuelo', 'c&a', 'cea ', 'zara', 'centauro', 'netshoes', 'leroy merlin', 'decathlon'] },
  { nome: 'Lazer', cor: '#c9b8ff', sentido: 'saida',
    palavras: ['cinema', 'cinemark', 'ingresso', 'sympla', 'eventim', 'teatro', 'show', 'steam', 'viagem', 'hotel', 'airbnb', 'booking'] },
  { nome: 'Tarifas e juros', cor: '#8a8fb5', sentido: 'saida',
    palavras: ['tarifa', 'iof', 'juros', 'anuidade', 'encargo', 'multa', 'cesta de servicos', 'pacote de servicos', 'mora'] },
  { nome: 'Cartão de crédito', cor: '#ffa48f', sentido: 'saida',
    palavras: ['fatura', 'pagamento cartao', 'pgto cartao', 'pagto cartao', 'cartao de credito'] },
  { nome: 'Pix e transferências', cor: '#d6dbff',
    palavras: ['pix', 'ted', 'doc ', 'transf', 'transferencia'] },
]

export const OUTROS_ENTRADA = 'Outras entradas'
export const OUTROS_SAIDA = 'Outros gastos'

export const CORES: Record<string, string> = {
  ...Object.fromEntries(CATEGORIAS.map((c) => [c.nome, c.cor])),
  [OUTROS_ENTRADA]: '#4b5bd6',
  [OUTROS_SAIDA]: '#bfc3dc',
}

export const NOMES = [...CATEGORIAS.map((c) => c.nome), OUTROS_ENTRADA, OUTROS_SAIDA]

/**
 * Chave usada para lembrar as correções do usuário: a descrição normalizada sem números,
 * assim "UBER *TRIP 1234" e "UBER *TRIP 9876" contam como a mesma coisa.
 */
export function chaveDe(descricao: string): string {
  return normalizar(descricao).replace(/[\d*#/.:-]+/g, ' ').replace(/\s+/g, ' ').trim()
}

/** Descobre a categoria de um lançamento. As correções do usuário têm prioridade sobre as regras. */
export function categorizar(l: Pick<Lancamento, 'descricao' | 'valor'>, correcoes: Record<string, string> = {}): string {
  const corrigida = correcoes[chaveDe(l.descricao)]
  if (corrigida) return corrigida
  const texto = ` ${normalizar(l.descricao)} `
  const sentido = l.valor >= 0 ? 'entrada' : 'saida'
  const achou = CATEGORIAS.find(
    (c) =>
      (!c.sentido || c.sentido === sentido) &&
      c.palavras.some((p) => texto.includes(p)) &&
      !c.exceto?.some((p) => texto.includes(p)),
  )
  if (achou) return achou.nome
  return sentido === 'entrada' ? OUTROS_ENTRADA : OUTROS_SAIDA
}

export function categorizarTodos(ls: Lancamento[], correcoes: Record<string, string> = {}): Lancamento[] {
  return ls.map((l) => ({ ...l, categoria: categorizar(l, correcoes) }))
}
