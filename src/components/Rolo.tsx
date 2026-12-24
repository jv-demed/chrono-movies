import { useRef } from 'react'
import { cena, type Epoca } from '../dados'

export function Rolo({ epocas, resumo }: { epocas: Epoca[]; resumo: string }) {
  const rolo = useRef<HTMLElement>(null)
  const andar = (direcao: 1 | -1) => {
    const el = rolo.current
    if (!el) return
    const parado = matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({ left: direcao * el.clientWidth * 0.7, behavior: parado ? 'auto' : 'smooth' })
  }

  return (
    <>
      <div className="largura controles">
        <span>{resumo}</span>
        <button onClick={() => andar(-1)} aria-label="Épocas anteriores">←</button>
        <button onClick={() => andar(1)} aria-label="Próximas épocas">→</button>
      </div>
      <nav className="rolo" id="rolo" aria-label="Épocas" ref={rolo}>
        {epocas.map((e) => (
          <a key={e.id} href={`#${e.id}`}>
            <img src={cena(e.id)} alt="" width={240} height={160} />
            <b>{e.nome}</b>
            <small>{e.periodo}</small>
          </a>
        ))}
      </nav>
    </>
  )
}
