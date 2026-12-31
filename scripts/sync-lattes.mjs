// Downloads the public Lattes CV and saves the fields used by /cv/ and /research/
// to src/data/lattes.json.
//
//   npm run sync:lattes
//
// Also runs in GitHub Actions before every build (see .github/workflows/deploy.yml).
// Only the fields listed below are saved: the JSON goes into a public repository, so
// addresses, phone numbers and birth date are never requested.
//
// The API is the one behind busca-cv-lattes.cnpq.br. It is not officially documented,
// so it may change. On any error this script writes nothing and exits with code 1,
// leaving the last saved copy in place.

import { writeFile } from 'node:fs/promises';

const LATTES_ID = '6703205246809109';
const BASE = `https://busca-cv-lattes-api.cnpq.br/busca-textual-api/v1/busca-curriculo/cv/${LATTES_ID}`;
const OUTPUT = new URL('../src/data/lattes.json', import.meta.url);

async function request(path, body) {
  const options = body && {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  };
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(`${BASE}/${path}`, {
        ...options,
        signal: AbortSignal.timeout(30_000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (error) {
      if (attempt === 3) throw new Error(`${path}: ${error.message}`);
      await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
    }
  }
}

const ENTITIES = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>' };

function decodeOnce(text) {
  return text.replace(/&(#x?[0-9a-f]+|\w+);/gi, (match, code) => {
    if (code[0] !== '#') return ENTITIES[code] ?? match;
    const hex = code[1] === 'x' || code[1] === 'X';
    return String.fromCodePoint(parseInt(code.slice(hex ? 2 : 1), hex ? 16 : 10));
  });
}

// Some Lattes fields are escaped twice.
const clean = (text = '') => decodeOnce(decodeOnce(String(text ?? ''))).replace(/\s+/g, ' ').trim();

/** Attributes of every <TAG ...> in the XML. Lattes keeps all its data in attributes. */
function elements(xml, tag) {
  const pattern = new RegExp(`<${tag}((?:\\s+[\\w-]+="[^"]*")*)\\s*/?>`, 'g');
  return [...xml.matchAll(pattern)].map(([, attributes]) =>
    Object.fromEntries(
      [...attributes.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, key, value]) => [key, clean(value)])
    )
  );
}

function parsePositions(xml) {
  return xml
    .split(/(?=<ATUACAO-PROFISSIONAL\s)/)
    .slice(1)
    .flatMap((block) => {
      const [{ 'NOME-INSTITUICAO': institution }] = elements(block, 'ATUACAO-PROFISSIONAL');
      return elements(block, 'VINCULOS').map((v) => ({
        institution,
        role: v['OUTRO-ENQUADRAMENTO-FUNCIONAL-INFORMADO'] || '',
        kind: v['OUTRO-VINCULO-INFORMADO'] || '',
        start: v['ANO-INICIO'],
        end: v['ANO-FIM'] || '',
      }));
    });
}

function parseEducation(xml) {
  return ['GRADUACAO', 'ESPECIALIZACAO', 'MESTRADO', 'DOUTORADO'].flatMap((level) =>
    elements(xml, level).map((e) => ({
      level,
      course: e['NOME-CURSO'] || '',
      institution: e['NOME-INSTITUICAO'] || '',
      start: e['ANO-DE-INICIO'],
      end: e['ANO-DE-CONCLUSAO'] || '',
      thesis: e['TITULO-DA-DISSERTACAO-TESE'] || '',
      advisor: e['NOME-COMPLETO-DO-ORIENTADOR'] || '',
    }))
  );
}

function parseAwards(xml) {
  return elements(xml, 'PREMIO-TITULO').map((a) => ({
    year: a['ANO-DA-PREMIACAO'],
    name: a['NOME-DO-PREMIO-OU-TITULO-INGLES'] || a['NOME-DO-PREMIO-OU-TITULO'],
    entity: a['NOME-DA-ENTIDADE-PROMOTORA'] || '',
  }));
}

// Journal articles only: Lattes also lists abstracts and talks among the "productions".
// Author lists are not saved because Lattes often has them incomplete.
async function fetchArticles() {
  const { seqs } = JSON.parse(await request('producao/sequencias'));
  const items = JSON.parse(await request('producao/por-sequencias?idiomaAplicacao=1', seqs));

  return items
    .filter((p) => p.subTipoproducao?.startsWith('Artigos') && p.producaoNomeTipo === 'Completo')
    .map((p) => ({
      year: clean(p.anoProducao),
      title: clean(p.tituloProducao).replace(/<[^>]+>/g, ''),
      journal: clean(p.nmePeriodico || p.tituloPeriodicoPublic),
      doi: clean(p.urlProducao).match(/10\.\d{4,9}\/\S+/)?.[0] ?? '',
    }));
}

async function main() {
  const [structure, positions, education, awards, supervision, software, events, articles] =
    await Promise.all([
    request('estrutura'),
    request('secao.xml?secao=atuacoes'),
    request('secao.xml?secao=formacao'),
    request('secao.xml?secao=premios-titulos'),
    request('orientacoes?idiomaAplicacao=1'),
    request('patentes?idiomaAplicacao=1'),
    request('eventos?idiomaAplicacao=1'),
    fetchArticles(),
  ]);

  // "DDMMYYYY" -> "YYYY-MM-DD"
  const updated = JSON.parse(JSON.parse(structure).cvdoc)['DATA-ATUALIZACAO'] ?? '';

  const data = {
    lattesUpdatedAt: updated.replace(/^(\d\d)(\d\d)(\d{4})$/, '$3-$2-$1'),
    articles,
    positions: parsePositions(positions),
    education: parseEducation(education),
    awards: parseAwards(awards),
    supervision: JSON.parse(supervision).map((s) => ({
      year: clean(s.anoProducao),
      student: clean(s.nomeOrientado),
      level: clean(s.tipoProducao),
      ongoing: s.tipoOrientacao === 'Em andamento',
      coAdvisor: s.tpoOrientacao === 'CO_ORIENTADOR',
      title: clean(s.tituloProducao),
      institution: clean(s.nomeInstituicaoTese),
    })),
    software: JSON.parse(software)
      .filter((s) => s.tpoProducao === 'Programa de computador')
      .map((s) => ({
        year: clean(s.anoProducao),
        name: clean(s.tituloProducao),
        registration: clean(s.numeroRegistro),
      })),
    events: JSON.parse(events)
      .filter((e) => e.tipoEvento === 'Organização')
      .map((e) => ({ year: clean(e.anoProducao), name: clean(e.tituloProducao) })),
  };

  // An unexpected response format would show up as an empty section.
  const empty = Object.entries(data).filter(([, value]) => value.length === 0);
  if (empty.length) throw new Error(`empty sections: ${empty.map(([key]) => key).join(', ')}`);

  await writeFile(OUTPUT, JSON.stringify(data, null, 2) + '\n');
  console.log(`Lattes synced (last updated there on ${data.lattesUpdatedAt}).`);
}

main().catch((error) => {
  // "::warning::" makes the message show up on the GitHub Actions run summary.
  console.log(`::warning::Lattes sync failed, keeping the saved copy. ${error.message}`);
  process.exitCode = 1;
});
