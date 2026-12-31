// Turns src/data/lattes.json (written by scripts/sync-lattes.mjs) into the /cv/ sections.
import lattes from '../data/lattes.json';
import { terms, positionDetails, hiddenPositions, softwareDetails } from '../data/cv-english';

export interface Entry {
  when: string;
  title: string;
  detail?: string;
}

const en = (text: string) => terms[text] ?? text;

const range = (start: string, end: string) =>
  start === end ? start : `${start} – ${end || 'present'}`;

const newestFirst = <T>(items: T[], year: (item: T) => string) =>
  [...items].sort((a, b) => Number(year(b)) - Number(year(a)));

const join = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' · ');

// Lattes records internships, degrees, teaching gigs and reviewing as "positions" too.
const NOT_A_POSITION = /^(mestrado|doutorado)$|inicia[çc][ãa]o|estagi|educador|tutor/i;
const REVIEWER = /revisor/i;
const EDITORIAL = /corpo editorial/i;

const positions: Entry[] = newestFirst(
  lattes.positions.filter(
    (p) =>
      !REVIEWER.test(p.kind) &&
      !EDITORIAL.test(p.kind) &&
      !NOT_A_POSITION.test(p.role) &&
      !hiddenPositions.has(`${p.institution}|${p.start}`)
  ),
  (p) => p.start
).map((p) => ({
  when: range(p.start, p.end),
  title: en(p.role || p.kind),
  detail: join(en(p.institution), positionDetails[`${p.institution}|${p.start}`]),
}));

const DEGREES: Record<string, string> = {
  GRADUACAO: 'BSc',
  ESPECIALIZACAO: 'Specialization',
  MESTRADO: 'MSc',
  DOUTORADO: 'PhD',
};

const education: Entry[] = newestFirst(lattes.education, (e) => e.start).map((e) => ({
  when: range(e.start, e.end),
  title: `${DEGREES[e.level]} in ${en(e.course)}`,
  detail: join(
    en(e.institution),
    e.thesis && en(e.thesis),
    e.advisor && `advisor: ${e.advisor}`
  ),
}));

const awards: Entry[] = newestFirst(lattes.awards, (a) => a.year).map((a) => ({
  when: a.year,
  title: en(a.name),
  detail: a.entity,
}));

function journals(pattern: RegExp) {
  const matches = lattes.positions.filter((p) => pattern.test(p.kind));
  return {
    // Ongoing ones only; Lattes sometimes lists the same journal twice.
    names: [...new Set(matches.filter((p) => !p.end).map((p) => en(p.institution)))],
    since: String(Math.min(...matches.filter((p) => !p.end).map((p) => Number(p.start)))),
  };
}

const editorial = journals(EDITORIAL);
const reviewer = journals(REVIEWER);

const service: Entry[] = [
  ...(editorial.names.length
    ? [
        {
          when: range(editorial.since, ''),
          title: 'Editorial board member',
          detail: editorial.names.join(' · '),
        },
      ]
    : []),
  ...(reviewer.names.length
    ? [
        {
          when: range(reviewer.since, ''),
          title: 'Peer reviewer',
          detail: reviewer.names.join(' · '),
        },
      ]
    : []),
  ...newestFirst(lattes.events, (e) => e.year).map((e) => ({
    when: e.year,
    title: `Organizer, ${en(e.name)}`,
  })),
];

const LEVELS: Record<string, string> = {
  'Tese de doutorado': 'PhD',
  'Dissertação de mestrado': 'MSc',
  'Iniciação Científica': 'Undergraduate research',
};

const supervision: Entry[] = newestFirst(lattes.supervision, (s) => s.year)
  .sort((a, b) => Number(b.ongoing) - Number(a.ongoing))
  .map((s) => ({
    when: s.ongoing ? `${s.year} – ongoing` : s.year,
    title: `${LEVELS[s.level] ?? s.level}${s.coAdvisor ? ' co-advisor' : ''} — ${s.student}`,
    detail: join(en(s.title), en(s.institution)),
  }));

const software: Entry[] = newestFirst(lattes.software, (s) => s.year).map((s) => ({
  when: s.year,
  title: en(s.name),
  detail: join(softwareDetails[en(s.name)], s.registration && `INPI ${s.registration}`),
}));

export const lattesUpdatedAt = lattes.lattesUpdatedAt;

export const sections = [
  { id: 'positions', label: 'Experience', title: 'Positions', entries: positions },
  { id: 'education', label: 'Training', title: 'Education', entries: education },
  { id: 'awards', label: 'Recognition', title: 'Awards', entries: awards },
  { id: 'service', label: 'Community', title: 'Service', entries: service },
  { id: 'supervision', label: 'Mentoring', title: 'Supervision', entries: supervision },
  { id: 'software', label: 'Code', title: 'Registered software', entries: software },
];
