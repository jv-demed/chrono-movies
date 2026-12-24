import epocasJson from './data/epocas.json'
import filmesJson from './data/filmes.json'
import capasJson from './data/capas.json'

export type Marca = 'quero' | 'visto'
export type Tipo = 'r' | 'f' | 'l'
export type Regiao = 'B' | 'A' | 'E' | 'S' | 'F'

export interface Epoca {
  id: string
  nome: string
  periodo: string
  contexto: string
}

export interface Filme {
  id: string
  epoca: string
  quando: string
  titulo: string
  original: string
  ano: number
  direcao: string
  lugar: string
  regiao: Regiao
  tipo: Tipo
  sinopse: string
}

export interface Capa {
  tmdb: number
  poster: string | null
}

export const epocas = epocasJson as Epoca[]
export const filmes = filmesJson as Filme[]
export const capas = capasJson as Record<string, Capa>

export const TIPOS: Record<Tipo, string> = {
  r: 'Fatos reais',
  f: 'Ficção na época',
  l: 'Mito ou lenda',
}

export const REGIOES: Record<Regiao, string> = {
  B: 'Brasil',
  A: 'Outras Américas',
  E: 'Europa',
  S: 'Ásia',
  F: 'África e Oriente Médio',
}

const arquivos = import.meta.glob<string>('./assets/cenas/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
})
export const cena = (epoca: string) => arquivos[`./assets/cenas/${epoca}.svg`]

export const normalizar = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const nomeEpoca = new Map(epocas.map((e) => [e.id, e.nome]))
const indice = new Map(
  filmes.map((f) => [
    f.id,
    normalizar(
      [f.titulo, f.original, f.ano, f.direcao, f.lugar, f.sinopse, f.quando, nomeEpoca.get(f.epoca)].join(' '),
    ),
  ]),
)

export const combina = (filme: Filme, busca: string) =>
  normalizar(busca)
    .split(/\s+/)
    .every((palavra) => indice.get(filme.id)!.includes(palavra))
