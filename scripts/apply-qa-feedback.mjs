import fs from 'node:fs';
import { load } from 'cheerio';
import { applyQaFeedback } from './qa-feedback-policy.mjs';
import { tree, serialize, escape, inventory, hash, write } from './content-source.mjs';
const index = JSON.parse(fs.readFileSync('content/pages/index.json'));
const layouts = JSON.parse(fs.readFileSync('content/layout/pages.json'));
const voids = new Set(['img', 'input', 'br', 'hr', 'source', 'area', 'wbr']);
function rich(n, key) {
  if (n.type === 'text') return escape(n.value);
  const attrs = {
    ...n.attrs,
    'data-qa-key': key,
    class: n.source?.classes || '',
    'data-id': n.source?.elementorId || '',
    'data-widget_type': n.source?.widget || '',
  };
  return (
    '<' +
    n.tag +
    Object.entries(attrs)
      .map(([k, v]) => ' ' + k + '="' + escape(v) + '"')
      .join('') +
    '>' +
    (voids.has(n.tag)
      ? ''
      : n.children.map((c, i) => rich(c, key + '.' + i)).join('') + '</' + n.tag + '>')
  );
}
const changed = [];
for (const row of index) {
  const page = JSON.parse(fs.readFileSync(row.file));
  if (page.provenance.authority === 'owner-approved-new-content') continue;
  const roots = page.blocks.flatMap((b) => b.nodes || []);
  const $ = load(roots.map((n, i) => rich(n, String(i))).join(''));
  applyQaFeedback($, $('#main'), row.path);
  const nodes = [tree($, $('#main')[0])];
  if (nodes.map(serialize).join('') === roots.map(serialize).join('')) continue;
  const next = {};
  function remap(n, key) {
    const old = $(n).attr('data-qa-key');
    if (layouts[row.path]?.nodes[old]) next[key] = layouts[row.path].nodes[old];
    (n.children || [])
      .filter((c) => c.type === 'text' || c.name)
      .forEach((c, i) => remap(c, key + '.' + i));
  }
  remap($('#main')[0], '0');
  if (layouts[row.path]) layouts[row.path].nodes = next;
  page.blocks = [{ type: 'document', nodes }];
  const chars = (n) => (n.type === 'text' ? n.value : n.children.map(chars).join(''));
  page.provenance.textCharactersHash = hash(nodes.map(chars).join(''));
  const actual$ = load(nodes.map(serialize).join(''));
  actual$('iframe').empty();
  page.inventory = inventory(actual$, actual$('#main'));
  const dchars = (n) => (n.type === 'text' ? n.data : (n.children || []).map(dchars).join(''));
  page.provenance.visibleTextCharactersHash = hash(dchars(actual$('#main')[0]));
  write(row.file, page);
  row.sha256 = hash(JSON.stringify(page));
  changed.push(row.path);
}
write('content/pages/index.json', index);
write('content/layout/pages.json', layouts);
console.log({ changed });

// Keep FAQ structured data aligned with owner-approved visible corrections.
const seoFile = 'content/seo/pages.json';
const seo = JSON.parse(fs.readFileSync(seoFile));
for (const row of index) {
  if (!seo[row.path]?.questions.length) continue;
  const page = JSON.parse(fs.readFileSync(row.file));
  const $ = load(
    page.blocks
      .flatMap((b) => b.nodes || [])
      .map((n, i) => rich(n, String(i)))
      .join(''),
  );
  const normalized = (node) => $(node).text().replace(/\s+/g, ' ').trim();
  seo[row.path].questions = $('.elementor-accordion-item')
    .map((_, item) => ({
      question: normalized($(item).find('.elementor-tab-title')),
      answer: normalized($(item).find('.elementor-tab-content')),
    }))
    .get();
}
write(seoFile, seo);
