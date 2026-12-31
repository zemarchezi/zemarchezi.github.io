# josemarchezi.com

Site pessoal — portfólio de pesquisa em clima espacial e repositório de aulas/materiais de curso.

Construído com [Astro](https://astro.build), publicado no GitHub Pages a partir deste repositório
(`zemarchezi.github.io`), com deploy automático via GitHub Actions a cada push em `main`. O domínio
`josemarchezi.com` está configurado via `public/CNAME` e aponta para o GitHub Pages.

## Desenvolvimento

```bash
npm install
npm run dev
```

## Disciplinas

Cada disciplina é um arquivo Markdown em `src/content/courses/`. Ver `src/content.config.ts` para o schema.

## CV e publicações (sincronizados do Lattes)

A lista de artigos em `/research/` junta o Lattes e o ORCID, com os autores buscados no Crossref.

A página `/cv/` é montada a partir de `src/data/lattes.json`, gerado por `scripts/sync-lattes.mjs`.
O GitHub Actions roda o script a cada deploy e no dia 1º de cada mês. Se o CNPq não responder, o
deploy usa a cópia salva no repositório e mostra um aviso no resumo da execução. Essa cópia só muda
quando alguém roda o comando abaixo e faz commit:

```bash
npm run sync:lattes
```

Os textos em inglês ficam em `src/data/cv-english.ts`. Um item novo do Lattes sem tradução aparece
no site como está escrito lá. O PDF (`public/cv.pdf`) é atualizado à mão.

## Contato

O formulário em `/contact/` usa [Web3Forms](https://web3forms.com). A chave `access_key` está em
`src/pages/contact/index.astro`.
