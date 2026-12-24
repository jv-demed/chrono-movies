import { useEffect, useMemo, useState } from 'react'
import { Filtros, type Filtro } from './components/Filtros'
import { ItemFilme } from './components/ItemFilme'
import { Rolo } from './components/Rolo'
import { cena, combina, epocas, filmes, type Filme } from './dados'
import { useMarcas } from './useMarcas'

const VAZIO: Filtro = { busca: '', regiao: '', tipo: '', lista: '' }

export default function App() {
  const [filtro, setFiltro] = useState(VAZIO)
  const [sorteado, setSorteado] = useState<Filme | null>(null)
  const { marcas, alternar } = useMarcas()

  const visiveis = useMemo(
    () =>
      filmes.filter((f) => {
        const marca = marcas[f.id]
        if (filtro.regiao && f.regiao !== filtro.regiao) return false
        if (filtro.tipo && f.tipo !== filtro.tipo) return false
        if (filtro.lista === 'nao-visto' && marca === 'visto') return false
        if ((filtro.lista === 'quero' || filtro.lista === 'visto') && marca !== filtro.lista) return false
        return combina(f, filtro.busca.trim())
      }),
    [filtro, marcas],
  )
  const secoes = useMemo(
    () =>
      epocas
        .map((epoca) => ({ epoca, lista: visiveis.filter((f) => f.epoca === epoca.id) }))
        .filter((s) => s.lista.length > 0),
    [visiveis],
  )
  const epocasVisiveis = useMemo(() => secoes.map((s) => s.epoca), [secoes])

  // a página é montada no cliente, então a âncora da URL precisa de uma ajuda na primeira carga
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [])

  useEffect(() => {
    if (sorteado) document.getElementById(`filme-${sorteado.id}`)?.scrollIntoView({ block: 'center' })
  }, [sorteado])

  const sortear = () => {
    const ineditos = visiveis.filter((f) => marcas[f.id] !== 'visto')
    const base = ineditos.length ? ineditos : visiveis
    const outros = base.filter((f) => f.id !== sorteado?.id)
    const opcoes = outros.length ? outros : base
    if (opcoes.length) setSorteado({ ...opcoes[Math.floor(Math.random() * opcoes.length)] })
  }

  const vistos = filmes.filter((f) => marcas[f.id] === 'visto').length
  const resumo =
    `${visiveis.length} ${visiveis.length === 1 ? 'filme' : 'filmes'}` +
    (vistos ? `, ${vistos} já ${vistos === 1 ? 'visto' : 'vistos'}` : '')

  return (
    <>
      <header>
        <div className="largura">
          <h1>História da humanidade em filmes</h1>
          <p>
            Filmes para cada época, na ordem em que a trama acontece. Vale ficção: o que conta é a história se passar
            naquele contexto.
          </p>
        </div>
        <Rolo epocas={epocasVisiveis} resumo={resumo} />
      </header>

      <Filtros filtro={filtro} epocas={epocasVisiveis} onChange={setFiltro} onSortear={sortear} />

      <div className="largura aviso" id="resultados" aria-live="polite">
        {visiveis.length === 0 ? (
          <p>
            Nenhum filme com esses filtros. <button onClick={() => setFiltro(VAZIO)}>Limpar filtros</button>
          </p>
        ) : (
          sorteado && <p>Sorteado: <b>{sorteado.titulo}</b> ({sorteado.ano})</p>
        )}
      </div>

      <main className="largura">
        {secoes.map(({ epoca, lista }) => (
          <section key={epoca.id} id={epoca.id} className="epoca">
            <div className="intro">
              <img src={cena(epoca.id)} alt="" width={240} height={160} />
              <div>
                <h2>{epoca.nome}</h2>
                <p className="periodo">{epoca.periodo}</p>
                <p>{epoca.contexto}</p>
              </div>
            </div>
            <ol>
              {lista.map((f) => (
                <ItemFilme
                  key={f.id}
                  filme={f}
                  marca={marcas[f.id]}
                  sorteado={sorteado?.id === f.id}
                  onMarcar={alternar}
                />
              ))}
            </ol>
          </section>
        ))}
      </main>

      <footer>
        <div className="largura">
          <p>
            As faixas das épocas se sobrepõem de propósito, e o rolo não está em escala: a Pré-História sozinha ocupa
            uns 98% dos cerca de 300 mil anos da nossa espécie.
          </p>
          <p>
            “Fatos reais” quer dizer que o filme parte de pessoas ou eventos reais, não que tudo nele aconteceu. Suas
            marcações ficam salvas só neste navegador.
          </p>
          <p>
            <img className="tmdb" src="./tmdb.svg" alt="TMDB" onError={(e) => (e.currentTarget.hidden = true)} />
            Cartazes: <a href="https://www.themoviedb.org/">TMDB</a>. This product uses the TMDB API but is not
            endorsed or certified by TMDB.
          </p>
          <a href="#rolo">Voltar ao rolo</a>
        </div>
      </footer>
    </>
  )
}
