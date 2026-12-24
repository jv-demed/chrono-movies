import { useState } from 'react'
import { capas, cena, TIPOS, type Filme, type Marca } from '../dados'

interface Props {
  filme: Filme
  marca?: Marca
  sorteado: boolean
  onMarcar: (id: string, marca: Marca) => void
}

const BOTOES: [Marca, string][] = [['quero', 'Quero ver'], ['visto', 'Já vi']]

function Capa({ filme }: { filme: Filme }) {
  const [falhou, setFalhou] = useState(false)
  const capa = capas[filme.id]
  if (!capa?.poster || falhou) return <img className="capa" src={cena(filme.epoca)} alt="" loading="lazy" />

  const url = (tamanho: string) => `https://image.tmdb.org/t/p/${tamanho}${capa.poster}`
  return (
    <a href={`https://www.themoviedb.org/movie/${capa.tmdb}?language=pt-BR`} target="_blank" rel="noopener">
      <img
        className="capa"
        src={url('w185')}
        srcSet={`${url('w185')} 185w, ${url('w342')} 342w`}
        sizes="104px"
        alt={`Cartaz de ${filme.titulo}`}
        loading="lazy"
        onError={() => setFalhou(true)}
      />
    </a>
  )
}

export function ItemFilme({ filme, marca, sorteado, onMarcar }: Props) {
  return (
    <li id={`filme-${filme.id}`} className={sorteado ? 'sorteado' : undefined}>
      <Capa filme={filme} />
      <div>
        <p className="quando">{filme.quando}</p>
        <h3>{filme.titulo}</h3>
        <p className="meta">
          {filme.original !== filme.titulo && <><i>{filme.original}</i>, </>}
          {filme.ano}. Direção: {filme.direcao}
        </p>
        <p className="sinopse">{filme.sinopse}</p>
        <p className="meta"><b>{TIPOS[filme.tipo]}</b> · {filme.lugar}</p>
      </div>
      <div className="marcas">
        {BOTOES.map(([valor, texto]) => (
          <button
            key={valor}
            aria-pressed={marca === valor}
            aria-label={`${texto}: ${filme.titulo}`}
            onClick={() => onMarcar(filme.id, valor)}
          >
            {texto}
          </button>
        ))}
      </div>
    </li>
  )
}
