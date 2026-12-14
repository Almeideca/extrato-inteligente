import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { CORES } from '../lib/categorias'
import { agrupar, DEMAIS, VISIVEIS, type Resumo } from '../lib/resumo'
import { reais } from '../lib/texto'

interface Props {
  dados: Resumo['porCategoria']
  total: number
}

/** Rosca com os gastos por categoria e a lista com valor e porcentagem de cada uma. */
export default function GraficoCategorias({ dados: todos, total }: Props) {
  if (!todos.length) return <p className="vazio">Nenhum gasto neste mês.</p>
  const dados = agrupar(todos)
  const outras = todos.length - VISIVEIS
  return (
    <div className="categorias">
      <div className="rosca">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={dados} dataKey="total" nameKey="categoria" innerRadius="58%" outerRadius="95%" paddingAngle={1.5} stroke="none" isAnimationActive={false}>
              {dados.map((d) => <Cell key={d.categoria} fill={CORES[d.categoria] ?? '#bfc3dc'} />)}
            </Pie>
            <Tooltip formatter={(v) => reais(Number(v))} />
          </PieChart>
        </ResponsiveContainer>
        <div className="centro"><small>Total gasto</small><b>{reais(total)}</b></div>
      </div>
      <ul className="lista">
        {dados.map((d) => (
          <li key={d.categoria}>
            <i style={{ background: CORES[d.categoria] ?? '#bfc3dc' }} />
            <span>{d.categoria}<small>{d.categoria === DEMAIS ? `${outras} categorias · ` : ''}{d.quantidade} lançamento{d.quantidade > 1 ? 's' : ''}</small></span>
            <b>{reais(d.total)}<small>{Math.round(d.parte * 100)}%</small></b>
          </li>
        ))}
      </ul>
    </div>
  )
}
