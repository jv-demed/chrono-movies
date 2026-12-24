# História da humanidade em filmes

Linha do tempo com 15 épocas e 142 filmes ambientados nelas, da Pré-História até hoje. React, TypeScript e Vite, com cartazes do [TMDB](https://www.themoviedb.org/).

## Rodar

Precisa de Node 22.9 ou mais novo.

```bash
npm install
npm run dev
```

Sem as capas, cada filme mostra a ilustração da sua época.

## Buscar as capas

1. Crie uma conta no TMDB e gere o acesso em <https://www.themoviedb.org/settings/api>.
2. Copie `.env.example` para `.env` e cole o **API Read Access Token** em `TMDB_TOKEN`.
3. Rode `npm run capas`.

O script grava `src/data/capas.json`, que pode ir para o repositório: ele só tem ids e caminhos de imagem. O token é usado apenas pelo script, nunca pelo navegador, e o `.env` está no `.gitignore`.

No fim, o script lista os filmes sem capa e os que podem ter vindo trocados. Para corrigir, ponha o id do TMDB (o número na URL do filme) em `src/data/correcoes.json` e rode de novo:

```json
{ "danton-o-processo-da-revolucao-1983": 1234 }
```

`npm run capas -- --todas` refaz a busca inteira.

## Editar a lista

Os filmes ficam em `src/data/filmes.json`, na ordem em que aparecem.

| Campo | Valores |
| --- | --- |
| `epoca` | um `id` de `src/data/epocas.json` |
| `regiao` | `B` Brasil, `A` outras Américas, `E` Europa, `S` Ásia, `F` África e Oriente Médio |
| `tipo` | `r` fatos reais, `f` ficção na época, `l` mito ou lenda |

## Publicar

`npm run build` gera `dist/`, um site estático que serve em qualquer hospedagem. Antes, ele busca no TMDB as capas que faltam, se houver `TMDB_TOKEN`.

Na Vercel: em **Settings > Environment Variables**, crie `TMDB_TOKEN` com o API Read Access Token e faça um novo deploy. Não use o prefixo `VITE_`, que exporia o token no navegador.

O TMDB pede crédito com o logo dele. O texto já está no rodapé; baixe um dos [logos aprovados](https://www.themoviedb.org/about/logos-attribution) e salve como `public/tmdb.svg` para ele aparecer. A API é gratuita para uso não comercial.
