import { useEffect, useState } from 'react'
import type { Marca } from './dados'

// chave com o nome antigo do projeto: trocar apagaria as marcas de quem já usa o site
const CHAVE = 'historia-em-filmes:marcas'
type Marcas = Record<string, Marca>

const ler = (): Marcas => {
  try {
    return JSON.parse(localStorage.getItem(CHAVE) ?? '{}') ?? {}
  } catch {
    return {}
  }
}

export function useMarcas() {
  const [marcas, setMarcas] = useState<Marcas>(ler)

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(marcas))
    } catch {
      // navegador sem armazenamento: as marcas valem só nesta visita
    }
  }, [marcas])

  const alternar = (id: string, marca: Marca) =>
    setMarcas((atual) => {
      const { [id]: anterior, ...resto } = atual
      return anterior === marca ? resto : { ...resto, [id]: marca }
    })

  return { marcas, alternar }
}
