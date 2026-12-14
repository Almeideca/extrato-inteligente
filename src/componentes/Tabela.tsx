import { useMemo, useState } from 'react'
import { CORES, NOMES } from '../lib/categorias'
import { normalizar, reais } from '../lib/texto'
import type { Lancamento } from '../lib/tipos'

interface Props {
  lancamentos: Lancamento[]
  aoCorrigir: (descricao: string, categoria: string) => void
}

/** Lista de lançamentos com busca, filtro e troca de categoria. */
export default function Tabela({ lancamentos, aoCorrigir }: Props) {
  const [busca, setBusca] = useState('')
  const [filtro, setFiltro] = useState('')

  const visiveis = useMemo(() => {
    const b = normalizar(busca)
    return lancamentos
      .filter((l) => (!filtro || l.categoria === filtro) && (!b || normalizar(l.descricao).includes(b)))
      .sort((a, z) => z.data.localeCompare(a.data) || a.valor - z.valor)
  }, [lancamentos, busca, filtro])

  const baixarCsv = () => {
    const linhas = [['data', 'descricao', 'valor', 'categoria'], ...visiveis.map((l) => [
      l.data, l.descricao, (l.valor / 100).toFixed(2).replace('.', ','), l.categoria,
    ])]
    const csv = linhas.map((c) => c.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(';')).join('\r\n')
    const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: 'extrato-categorizado.csv' })
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="tabela painel">
      <div className="barra">
        <h3>Lançamentos</h3>
        <input id="busca" type="search" placeholder="Buscar descrição" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <select id="filtro" value={filtro} onChange={(e) => setFiltro(e.target.value)} aria-label="Filtrar por categoria">
          <option value="">Todas as categorias</option>
          {NOMES.map((n) => <option key={n}>{n}</option>)}
        </select>
        <button type="button" onClick={baixarCsv}>Baixar CSV</button>
      </div>
      <p className="dica">Categoria errada? Troque na lista: a correção vale para todos os lançamentos parecidos e fica salva neste navegador.</p>
      <div className="rolagem">
        <table>
          <thead>
            <tr><th>Data</th><th>Descrição</th><th>Categoria</th><th className="num">Valor</th></tr>
          </thead>
          <tbody>
            {visiveis.map((l) => (
              <tr key={l.id}>
                <td>{l.data.split('-').reverse().slice(0, 2).join('/')}</td>
                <td>{l.descricao}</td>
                <td>
                  <select
                    value={l.categoria}
                    aria-label={`Categoria de ${l.descricao}`}
                    style={{ borderColor: CORES[l.categoria] }}
                    onChange={(e) => aoCorrigir(l.descricao, e.target.value)}
                  >
                    {NOMES.map((n) => <option key={n}>{n}</option>)}
                  </select>
                </td>
                <td className={`num ${l.valor >= 0 ? 'pos' : 'neg'}`}>{reais(l.valor)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!visiveis.length && <p className="vazio">Nenhum lançamento encontrado.</p>}
      </div>
    </section>
  )
}
