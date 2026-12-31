// Publication list for /research/.
//
// Which articles: everything in Lattes (src/data/lattes.json, see scripts/sync-lattes.mjs)
// plus anything that is only on ORCID.
// How they read: title, authors and journal come from Crossref, because Lattes often has
// incomplete author lists. If Crossref does not answer, the Lattes data is shown instead.
import lattes from '../data/lattes.json';
import { terms } from '../data/cv-english';

export interface Publication {
  year: string;
  title: string;
  authors: string;
  venue: string;
  doi: string;
  firstAuthor: boolean;
}

const ORCID_ID = '0000-0002-2904-6411';
const CLIENT = { 'User-Agent': 'static-site-build' };

let cached: Promise<Publication[]> | null = null;

export function getPublications(): Promise<Publication[]> {
  cached ??= buildList();
  return cached;
}

async function fetchOrcidDois(): Promise<string[]> {
  const res = await fetch(`https://pub.orcid.org/v3.0/${ORCID_ID}/works`, {
    headers: { ...CLIENT, Accept: 'application/json' },
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`ORCID request failed: ${res.status}`);
  const data = await res.json();

  return (data.group ?? []).flatMap((group: any) => {
    if (group['work-summary']?.[0]?.type !== 'journal-article') return [];
    const doi = (group['external-ids']?.['external-id'] ?? []).find(
      (e: any) => e['external-id-type'] === 'doi'
    )?.['external-id-value'];
    return doi ? [doi] : [];
  });
}

async function buildList(): Promise<Publication[]> {
  const orcidDois = await fetchOrcidDois().catch((error) => {
    console.warn(`::warning::Publications: using Lattes only. ${error.message}`);
    return [] as string[];
  });

  // DOIs are case-insensitive, and the two sources do not agree on case.
  const fromLattes = new Map(lattes.articles.map((a) => [a.doi.toLowerCase() || a.title, a]));
  const keys = new Set([...fromLattes.keys(), ...orcidDois.map((doi) => doi.toLowerCase())]);

  const results = await mapWithConcurrency([...keys], 4, async (key) => {
    const article = fromLattes.get(key);
    const doi = article ? article.doi : key;
    const record = doi ? await fetchCrossrefRecord(doi).catch(() => null) : null;
    if (record || !article) return record;
    return {
      year: article.year,
      title: article.title,
      authors: '',
      venue: terms[article.journal] ?? article.journal,
      doi: article.doi,
      firstAuthor: false,
    };
  });

  return results
    .filter((p): p is Publication => p !== null)
    .sort((a, b) => {
      if (a.firstAuthor !== b.firstAuthor) return a.firstAuthor ? -1 : 1;
      return Number(b.year) - Number(a.year);
    });
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

async function fetchCrossrefRecord(doi: string, attempt = 0): Promise<Publication | null> {
  const res = await fetch(`https://api.crossref.org/works/${encodeURIComponent(doi)}`, {
    headers: CLIENT,
    signal: AbortSignal.timeout(30_000),
  });
  if (res.status === 429 && attempt < 3) {
    await sleep(500 * (attempt + 1));
    return fetchCrossrefRecord(doi, attempt + 1);
  }
  if (!res.ok) return null;
  const msg = (await res.json()).message;

  const authors: Author[] = msg.author ?? [];
  const year = msg.published?.['date-parts']?.[0]?.[0];
  const rawTitle = Array.isArray(msg.title) ? msg.title[0] : msg.title;
  const rawVenue = Array.isArray(msg['container-title'])
    ? msg['container-title'][0]
    : msg['container-title'];
  if (!authors.length || !year || !rawTitle || !rawVenue) return null;

  return {
    year: String(year),
    title: stripTags(rawTitle),
    authors: formatAuthors(authors),
    venue: stripTags(rawVenue),
    doi,
    firstAuthor: (authors[0].family ?? '').toLowerCase().includes('marchezi'),
  };
}

interface Author {
  family?: string;
  given?: string;
}

function formatAuthors(authors: Author[]): string {
  const name = (a: Author) => `${a.family ?? ''}, ${initials(a.given)}`.trim();
  if (authors.length <= 3) return authors.map(name).join(', ');
  return `${name(authors[0])} et al.`;
}

function initials(given?: string): string {
  if (!given) return '';
  return given
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => `${n[0]}.`)
    .join(' ');
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Crossref occasionally embeds JATS/HTML markup (<i>, <sub>, <sup>, …) — sometimes with
// surrounding newlines/indentation — in titles and container-titles, e.g. for subscripts
// like "B<sub>z</sub>" or "Es\n  <sub>a</sub>\n  ".
function stripTags(text: string): string {
  return text
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([),.;:])/g, '$1')
    .trim();
}
