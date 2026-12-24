import { REGIOES, TIPOS } from '../dados'

export interface Filtro {
  busca: string
  regiao: string
  tipo: string
  lista: string
}

interface Props {
  filtro: Filtro
  onChange: (filtro: Filtro) => void
  onSortear: () => void
}

export function Filtros({ filtro, onChange, onSortear }: Props) {
  const campo = (nome: keyof Filtro) => ({
    value: filtro[nome],
    onChange: (e: { target: { value: string } }) => onChange({ ...filtro, [nome]: e.target.value }),
  })

  return (
    <div className="filtros">
      <div className="largura">
        <input type="search" placeholder="Buscar filme, diretor, lugar" aria-label="Buscar" {...campo('busca')} />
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
        <button onClick={onSortear}>Sortear um filme</button>
      </div>
    </div>
  )
}
