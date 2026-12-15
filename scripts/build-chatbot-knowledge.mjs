import fs from 'node:fs';
import crypto from 'node:crypto';
import { load } from 'cheerio';
import { serialize } from './content-source.mjs';
const config = JSON.parse(fs.readFileSync('content/chatbot/config.json'));
const legacy = JSON.parse(fs.readFileSync('content/migration/legacy-ui-policy.json'));
const routes = JSON.parse(fs.readFileSync('content/routing/slug-map.json'));
const index = JSON.parse(fs.readFileSync('content/pages/index.json'));
const hash = (s) => crypto.createHash('sha256').update(s).digest('hex');
function clean(n) {
  if (n.type === 'text') return n;
  const classes = (n.source?.classes || '').split(/\s+/);
  if (
    legacy.classNames.some((c) => classes.includes(c)) ||
    legacy.idPrefixes.some((p) => (n.attrs.id || '').startsWith(p)) ||
    ['form', 'script', 'style', 'iframe', 'video', 'audio'].includes(n.tag)
  )
    return null;
  return { ...n, children: n.children.map(clean).filter(Boolean) };
}
function find(n, id) {
  if (n.type !== 'element') return;
  if (n.source?.elementorId === id) return n;
  for (const c of n.children) {
    const v = find(c, id);
    if (v) return v;
  }
}
const sources = [];
for (const row of index) {
  const route = routes.find((r) => r.path === row.path);
  if (route.section !== 'career-seekers' && route.id !== '/') continue;
  const page = JSON.parse(fs.readFileSync(row.file));
  const all = page.blocks.flatMap((b) => b.nodes || []);
  const nodes =
    route.id === '/'
      ? config.bots.careerSeekers.homepageSectionIds.flatMap((id) =>
          all.map((n) => find(n, id)).filter(Boolean),
        )
      : all;
  if (route.id === '/' && nodes.length !== config.bots.careerSeekers.homepageSectionIds.length)
    throw Error('Homepage source scope needs review: ' + row.path);
  const $ = load(nodes.map(clean).filter(Boolean).map(serialize).join(''));
  // Read all visible text nodes, including tables, disclosures and carousel copy.
  // Block separators preserve readability without repeating ancestor/child text.
  $('h1,h2,h3,h4,h5,h6,p,li,td,th,div,section,article,details,summary,br')
    .each((_, node) => $(node).append('\n'));
  const parts = $.root().text().split('\n').map(t => t.replace(/\s+/g,' ').trim()).filter(Boolean);
  let text = [...new Set(parts)].join('\n');
  const finderPaths = JSON.parse(fs.readFileSync('content/training/page-paths.json'));
  if (row.path === finderPaths[row.locale]) {
    const facilities = JSON.parse(fs.readFileSync('content/training/facilities.json')).facilities;
    const visibleFields = facilities.map(({name,address,city,state,zip,phone,phones,county,
      earnAndLearn,trainingTypes,aliases,website,clinicalCities,clinicalCounties,sourceNotes}) =>
      ({name,address,city,state,zip,phone,phones,county,earnAndLearn,trainingTypes,aliases,
        website,clinicalCities,clinicalCounties,sourceNotes}));
    text += '\n' + JSON.stringify({publicFinderListings:visibleFields});
  }
  if (/jobboard\.yourcnastory\.org|bolsa de trabajo|job[ -]board/i.test(text))
    throw Error('Retired reference in KB');
  sources.push({
    id: hash(row.path).slice(0, 16),
    path: row.path,
    locale: row.locale,
    title: route.heading || page.metadata.title,
    text,
    sha256: hash(text),
    scope: route.id === '/' ? 'homepage-career-sections' : 'career-seekers',
  });
}
const artifact = {
  schemaVersion: 1,
  version: hash(JSON.stringify(sources)),
  sources,
  coverage: {careerSeekerPages: index.filter(r => routes.find(t => t.path === r.path)?.section === 'career-seekers').map(r => r.path), publicFinderListingsPerLanguage: JSON.parse(fs.readFileSync('content/training/facilities.json')).facilities.length, externalFetches: 0},
  employers: [],
  pdfs: [],
  limitations: [
    'No directly linked PDF URLs found in current Career Seekers content. Preserved upload PDFs are not included merely because they exist.',
    'Homepage scope currently includes two unambiguously Career Seekers sections; mixed/shared sections require source review before live acceptance.',
    'No external websites are fetched or used as knowledge. Public directory fields come only from the same repo dataset rendered by the finder.',
    'Public page video/audio transcripts are not available in repo; no external transcripts are fetched.',
  ],
};
fs.mkdirSync('content/chatbot/generated', { recursive: true });
fs.writeFileSync(
  'content/chatbot/generated/knowledge.json',
  JSON.stringify(artifact, null, 2) + '\n',
);
console.log(
  JSON.stringify({
    knowledgeVersion: artifact.version,
    sources: sources.length,
    characters: sources.reduce((n, s) => n + s.text.length, 0),
    employerSources: 0,
  }),
);

await import('./build-employer-chatbot-knowledge.mjs');
