import { useEffect, useState } from 'react'
import { REGIOES, TIPOS, type Epoca } from '../dados'

export interface Filtro {
  busca: string
  regiao: string
  tipo: string
  lista: string
}

interface Props {
  filtro: Filtro
  epocas: Epoca[]
  onChange: (filtro: Filtro) => void
  onSortear: () => void
}

// época que está passando logo abaixo da barra fixa
function useEpocaAtual(epocas: Epoca[]) {
  const [atual, setAtual] = useState('')
  useEffect(() => {
    let quadro = 0
    const medir = () => {
      quadro = 0
      const passou = epocas.filter((e) => {
        const el = document.getElementById(e.id)
        return el && el.getBoundingClientRect().top < 140
      })
      setAtual(passou.at(-1)?.id ?? '')
    }
    const agendar = () => {
      quadro ||= requestAnimationFrame(medir)
    }
    medir()
    addEventListener('scroll', agendar, { passive: true })
    return () => {
      removeEventListener('scroll', agendar)
      cancelAnimationFrame(quadro)
    }
  }, [epocas])
  return atual
}

export function Filtros({ filtro, epocas, onChange, onSortear }: Props) {
  const [aberto, setAberto] = useState(false)
  const atual = useEpocaAtual(epocas)
  const ativos = Object.values(filtro).filter((v) => v.trim()).length

  const campo = (nome: keyof Filtro) => ({
    value: filtro[nome],
    onChange: (e: { target: { value: string } }) => onChange({ ...filtro, [nome]: e.target.value }),
  })

  return (
    <div className="filtros">
      {/* só no celular: a barra fixa cabe em uma linha e o resto abre sob demanda */}
      <div className="largura barra">
        <select
          aria-label="Ir para a época"
          value={atual}
          onChange={(e) => document.getElementById(e.target.value || 'rolo')?.scrollIntoView()}
        >
          <option value="">Ir para a época</option>
          {epocas.map((e) => <option key={e.id} value={e.id}>{e.nome}</option>)}
        </select>
        <button aria-expanded={aberto} aria-controls="painel" onClick={() => setAberto(!aberto)}>
          {aberto ? 'Fechar' : ativos ? `Filtros (${ativos})` : 'Filtros'}
        </button>
      </div>
      <form
        id="painel"
        className={aberto ? 'largura painel aberto' : 'largura painel'}
        onSubmit={(e) => {
          e.preventDefault()
          if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
          setAberto(false)
          document.getElementById('resultados')?.scrollIntoView()
        }}
      >
        <input
          type="search"
          enterKeyHint="search"
          placeholder="Buscar filme, diretor, lugar"
          aria-label="Buscar"
          {...campo('busca')}
        />
        <select aria-label="Região" {...campo('regiao')}>
          <option value="">Todas as regiões</option>
          {Object.entries(REGIOES).map(([k, nome]) => <option key={k} value={k}>{nome}</option>)}
        </select>
        <select aria-label="Tipo de história" {...campo('tipo')}>
          <option value="">Todo tipo de história</option>
          {Object.entries(TIPOS).map(([k, nome]) => <option key={k} value={k}>{nome}</option>)}
        </select>
        <select aria-label="Minha lista" {...campo('lista')}>
          <option value="">Vistos e não vistos</option>
          <option value="quero">Quero ver</option>
          <option value="visto">Já vi</option>
          <option value="nao-visto">Ainda não vi</option>
        </select>
        <button
          type="button"
          onClick={() => {
            setAberto(false)
            onSortear()
          }}
        >
          Sortear um filme
        </button>
      </form>
    </div>
  )
}
