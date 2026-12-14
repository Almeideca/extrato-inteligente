import { useCallback, useEffect, useMemo, useState } from 'react'
import exemploOfx from './exemplo/extrato-exemplo.ofx?raw'
import { categorizarTodos, chaveDe } from './lib/categorias'
import { importar } from './lib/importar'
import { lerOfx } from './lib/ofx'
import { meses as listarMeses, resumir } from './lib/resumo'
import { reais } from './lib/texto'
import type { Extrato } from './lib/tipos'
import Envio from './componentes/Envio'
import GraficoCategorias from './componentes/GraficoCategorias'
import GraficoDias from './componentes/GraficoDias'
import Tabela from './componentes/Tabela'

const CHAVE_CORRECOES = 'extrato-inteligente:correcoes'

function lerCorrecoes(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_CORRECOES) ?? '{}')
  } catch {
    return {}
  }
}

const NOME_MES = (m: string) =>
  new Date(`${m}-15T12:00:00`).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

export default function App() {
  const [extrato, setExtrato] = useState<Extrato>(() => lerOfx(exemploOfx))
  const [exemplo, setExemplo] = useState(true)
  const [erro, setErro] = useState('')
  const [correcoes, setCorrecoes] = useState(lerCorrecoes)
  const [mes, setMes] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE_CORRECOES, JSON.stringify(correcoes))
    } catch {
      /* navegador sem localStorage: as correções valem só nesta visita */
    }
  }, [correcoes])

  const todos = useMemo(() => categorizarTodos(extrato.lancamentos, correcoes), [extrato, correcoes])
  const meses = useMemo(() => listarMeses(todos), [todos])
  const mesAtual = meses.includes(mes) ? mes : meses[0] ?? ''
  const doMes = useMemo(() => todos.filter((l) => l.data.startsWith(mesAtual)), [todos, mesAtual])
  const r = useMemo(() => resumir(doMes), [doMes])

  const carregar = useCallback(async (arquivo: File) => {
    try {
      const novo = importar(arquivo.name, await arquivo.arrayBuffer())
      setExtrato(novo)
      setExemplo(false)
      setErro('')
      setMes('')
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível ler o arquivo.')
    }
  }, [])

  const usarExemplo = () => {
    setExtrato(lerOfx(exemploOfx))
    setExemplo(true)
    setErro('')
    setMes('')
  }

  const corrigir = (descricao: string, categoria: string) =>
    setCorrecoes((c) => ({ ...c, [chaveDe(descricao)]: categoria }))

  const maior = r.porCategoria[0]

  return (
    <>
      <nav className="portfolio" aria-label="Portfólio">
        <div className="wrap">
          <a className="marca" href="https://almeideca.github.io/">Gustavo.</a>
          <a className="home" href="https://almeideca.github.io/"><span aria-hidden="true">←</span> Início</a>
          <a href="https://almeideca.github.io/projetos.html">Projetos</a>
        </div>
      </nav>
      <header className="topo">
        <div className="wrap">
          <div>
            <h1>Extrato Inteligente</h1>
            <p>
              Envie o extrato do seu banco e veja para onde foi o seu dinheiro. Os gastos são categorizados
              sozinhos e tudo roda no seu navegador: <strong>o extrato não sai do seu computador</strong>.
            </p>
          </div>
          <Envio aoEscolher={carregar} aoUsarExemplo={usarExemplo} />
        </div>
      </header>

      <main className="wrap">
        {erro && <p className="aviso erro" role="alert">{erro}</p>}
        {exemplo && !erro && (
          <p className="aviso">Você está vendo um extrato de exemplo, com dados fictícios. Envie o seu arquivo OFX ou CSV para ver os seus números.</p>
        )}

        <section className="cabecalho">
          <h2>
            {r.saldo >= 0 ? 'Sobraram ' : 'Faltaram '}
            {reais(Math.abs(r.saldo))} em {NOME_MES(mesAtual)}
          </h2>
          {meses.length > 1 && (
            <label className="mes">
              Mês
              <select id="mes" value={mesAtual} onChange={(e) => setMes(e.target.value)}>
                {meses.map((m) => <option key={m} value={m}>{NOME_MES(m)}</option>)}
              </select>
            </label>
          )}
        </section>
        {maior && (
          <p className="destaque">
            O maior gasto foi com <strong>{maior.categoria}</strong>: {reais(maior.total)}, ou{' '}
            {Math.round(maior.parte * 100)}% de tudo o que saiu. Em média, você gastou {reais(r.mediaDiaria)} por dia.
          </p>
        )}

        <section className="kpis">
          <div><span>Entradas</span><b className="pos">{reais(r.entradas)}</b></div>
          <div><span>Saídas</span><b className="neg">{reais(r.saidas)}</b></div>
          <div><span>Saldo do mês</span><b className={r.saldo >= 0 ? 'pos' : 'neg'}>{reais(r.saldo)}</b></div>
          <div><span>Lançamentos</span><b>{doMes.length}</b></div>
        </section>

        <section className="graficos">
          <div className="painel">
            <h3>Para onde foi o dinheiro</h3>
            <GraficoCategorias dados={r.porCategoria} total={r.saidas} />
          </div>
          <div className="painel">
            <h3>Gastos por dia</h3>
            <GraficoDias dados={r.porDia} media={r.mediaDiaria} />
            <h3 className="sub">Maiores gastos</h3>
            <ol className="maiores">
              {r.maioresGastos.map((l) => (
                <li key={l.id}>
                  <span>{l.descricao}<small>{l.data.split('-').reverse().join('/')} · {l.categoria}</small></span>
                  <b>{reais(-l.valor)}</b>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <Tabela lancamentos={doMes} aoCorrigir={corrigir} />
      </main>

      <footer className="rodape">
        <div className="wrap">
          Feito por <a href="https://almeideca.github.io">Gustavo Lourenço</a> ·{' '}
          <a href="https://github.com/Almeideca/extrato-inteligente">código no GitHub</a>
        </div>
      </footer>
    </>
  )
}
