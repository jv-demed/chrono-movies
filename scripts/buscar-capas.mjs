// Busca no TMDB o cartaz de cada filme e grava src/data/capas.json.
//   npm run capas             só os que ainda não têm capa
//   npm run capas -- --todas  refaz tudo
// Também roda antes do build (--build); ali, sem token, segue com as capas que já existem.
// Resultado errado? Ponha o id certo do TMDB em src/data/correcoes.json: { "id-do-filme": 1234 }
import { readFile, writeFile } from 'node:fs/promises'

const token = process.env.TMDB_TOKEN
if (!token) {
  if (process.argv.includes('--build')) {
    console.warn('AVISO: sem TMDB_TOKEN, o build segue sem buscar capas novas.')
    process.exit(0)
  }
  console.error('Falta o TMDB_TOKEN. Copie .env.example para .env e cole o token de leitura da API.')
  process.exit(1)
}

const pasta = new URL('../src/data/', import.meta.url)
const ler = async (nome) => JSON.parse(await readFile(new URL(nome, pasta), 'utf8'))
const [filmes, correcoes, atuais] = await Promise.all(['filmes.json', 'correcoes.json', 'capas.json'].map(ler))
const capas = process.argv.includes('--todas') ? {} : atuais

async function tmdb(caminho, params = {}, tentativa = 1) {
  const url = `https://api.themoviedb.org/3/${caminho}?${new URLSearchParams({ language: 'pt-BR', ...params })}`
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } })
  if (res.status === 401) throw new Error('O TMDB recusou o token (401). Use o "API Read Access Token", não a chave curta.')
  if ((res.status === 429 || res.status >= 500) && tentativa < 5) {
    await new Promise((r) => setTimeout(r, tentativa * 1500))
    return tmdb(caminho, params, tentativa + 1)
  }
  if (!res.ok) throw new Error(`TMDB respondeu ${res.status} em ${caminho}`)
  return res.json()
}

const chave = (s) => (s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')

// título igual pesa mais; depois, a distância do ano de lançamento
function avaliar(filme, r) {
  const nomes = [chave(filme.titulo), chave(filme.original)]
  const tituloIgual = nomes.includes(chave(r.title)) || nomes.includes(chave(r.original_title))
  const ano = Number(r.release_date?.slice(0, 4)) || 0
  const distancia = ano ? Math.abs(ano - filme.ano) : 99
  return { r, ano, pontos: (tituloIgual ? 10 : 0) - Math.min(distancia, 20) * 3, certo: distancia <= 1 && tituloIgual }
}

async function procurar(filme) {
  const vistos = new Map()
  for (const query of new Set([filme.original, filme.titulo])) {
    // com o ano primeiro; sem ele, só se nada bater
    for (const extra of [{ primary_release_year: filme.ano }, {}]) {
      const { results } = await tmdb('search/movie', { query, include_adult: 'false', ...extra })
      for (const r of results) if (!vistos.has(r.id)) vistos.set(r.id, avaliar(filme, r))
      const melhor = [...vistos.values()].sort((a, b) => b.pontos - a.pontos)[0]
      if (melhor?.certo) return melhor
    }
  }
  return [...vistos.values()].sort((a, b) => b.pontos - a.pontos)[0]
}

const duvidosos = []
const semCapa = []
const salvar = () => writeFile(new URL('capas.json', pasta), JSON.stringify(capas, null, 2) + '\n')

try {
  for (const filme of filmes) {
    const manual = correcoes[filme.id]
    if (capas[filme.id]?.poster && (!manual || manual === capas[filme.id].tmdb)) continue

    if (manual) {
      const r = await tmdb(`movie/${manual}`)
      capas[filme.id] = { tmdb: r.id, poster: r.poster_path }
    } else {
      const achado = await procurar(filme)
      // longe demais do ano: melhor ficar sem capa do que com a capa errada
      if (!achado || achado.pontos < -6) {
        delete capas[filme.id]
        semCapa.push(filme)
        continue
      }
      capas[filme.id] = { tmdb: achado.r.id, poster: achado.r.poster_path }
      if (!achado.certo) duvidosos.push([filme, achado])
    }
    if (!capas[filme.id].poster) semCapa.push(filme)
    process.stdout.write('.')
  }
} finally {
  await salvar()
}

console.log(`\n${Object.values(capas).filter((c) => c.poster).length} de ${filmes.length} filmes com capa.`)
if (duvidosos.length) {
  console.log('\nConfira estes (título ou ano não bateu exatamente):')
  for (const [f, a] of duvidosos)
    console.log(`  ${f.id}: ${f.titulo} (${f.ano}) -> ${a.r.title} (${a.ano}) https://www.themoviedb.org/movie/${a.r.id}`)
}
if (semCapa.length) {
  console.log('\nSem capa:')
  for (const f of semCapa) console.log(`  ${f.id}: ${f.titulo} (${f.ano})`)
}
if (duvidosos.length || semCapa.length) console.log('\nPara corrigir, use src/data/correcoes.json e rode de novo.')
