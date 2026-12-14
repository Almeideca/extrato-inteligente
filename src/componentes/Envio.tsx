import { useRef, useState } from 'react'

interface Props {
  aoEscolher: (arquivo: File) => void
  aoUsarExemplo: () => void
}

/** Área para arrastar ou escolher o arquivo do extrato. */
export default function Envio({ aoEscolher, aoUsarExemplo }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [sobre, setSobre] = useState(false)

  return (
    <div
      className={`envio${sobre ? ' sobre' : ''}`}
      onDragOver={(e) => {
        e.preventDefault()
        setSobre(true)
      }}
      onDragLeave={() => setSobre(false)}
      onDrop={(e) => {
        e.preventDefault()
        setSobre(false)
        const f = e.dataTransfer.files[0]
        if (f) aoEscolher(f)
      }}
    >
      <svg viewBox="0 0 64 64" aria-hidden="true" className="icone">
        <rect x="12" y="6" width="40" height="52" rx="6" fill="#fff" stroke="#1b1b3a" strokeWidth="3" />
        <path d="M20 20h24M20 28h24M20 36h14" stroke="#1b1b3a" strokeWidth="3" strokeLinecap="round" />
        <circle cx="44" cy="46" r="12" fill="#ffd23f" stroke="#1b1b3a" strokeWidth="3" />
        <path d="M44 52V40m-5 5 5-5 5 5" stroke="#1b1b3a" strokeWidth="3" strokeLinecap="round" fill="none" />
      </svg>
      <p><strong>Arraste o arquivo do extrato aqui</strong><br />OFX ou CSV, exportado do app ou site do seu banco</p>
      <div className="botoes">
        <button type="button" className="principal" onClick={() => input.current?.click()}>Escolher arquivo</button>
        <button type="button" onClick={aoUsarExemplo}>Usar exemplo</button>
      </div>
      <input
        ref={input}
        id="arquivo"
        type="file"
        accept=".ofx,.qfx,.csv,.txt"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) aoEscolher(f)
          e.target.value = ''
        }}
      />
    </div>
  )
}
