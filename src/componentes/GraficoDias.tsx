import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Resumo } from '../lib/resumo'
import { reais } from '../lib/texto'

interface Props {
  dados: Resumo['porDia']
  media: number
}

/** Quanto saiu em cada dia, com a média diária do mês como referência. */
export default function GraficoDias({ dados, media }: Props) {
  const linhas = dados.filter((d) => d.saidas > 0).map((d) => ({ dia: d.data.slice(8), Gastos: d.saidas / 100 }))
  if (!linhas.length) return <p className="vazio">Nenhum gasto neste mês.</p>
  return (
    <div className="barras">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={linhas} margin={{ top: 18, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="currentColor" strokeOpacity={0.12} />
          <XAxis dataKey="dia" tick={{ fontSize: 12, fill: 'currentColor' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
          <YAxis tick={{ fontSize: 12, fill: 'currentColor' }} tickLine={false} axisLine={false} width={60}
            tickFormatter={(v: number) => (v >= 1000 ? `${(v / 1000).toLocaleString('pt-BR')} mil` : String(v))} />
          <Tooltip formatter={(v) => reais(Math.round(Number(v) * 100))} labelFormatter={(d) => `Dia ${d}`} cursor={{ fillOpacity: 0.08 }} />
          <Bar dataKey="Gastos" fill="#ff5b45" radius={[4, 4, 0, 0]} isAnimationActive={false} />
          <ReferenceLine y={media / 100} stroke="#ffd23f" strokeWidth={2} strokeDasharray="6 4" />
        </BarChart>
      </ResponsiveContainer>
      <p className="legenda"><i /> Linha amarela: média de {reais(media)} por dia</p>
    </div>
  )
}
