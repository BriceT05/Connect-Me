// Génère docs/architecture/TAD-connect-me.html à partir du Markdown.
// Usage : voir README.md de ce dossier.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';

const here = dirname(fileURLToPath(import.meta.url));
const src = resolve(here, '..', 'TAD-connect-me.md');
const out = resolve(here, '..', 'TAD-connect-me.html');

let md = readFileSync(src, 'utf8').replace(/\r\n/g, '\n');

const meta = md.match(/^\*\*Version\*\*\s*([^·\n]+)·\s*\*\*Date\*\*\s*([^·\n]+)·\s*\*\*Statut\*\*\s*(.+)$/m);
if (!meta) throw new Error('Ligne « **Version** … · **Date** … · **Statut** … » introuvable');
const [, version, date, status] = meta.map(s => s.trim());

// Le titre et la ligne de métadonnées sont rendus par l'en-tête du gabarit.
md = md.replace(/^# .*\n+\*\*Version\*\*.*\n+---\n/, '');

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const slug = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/^\d+\.\s*/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const nav = [];
const renderer = new marked.Renderer();
renderer.heading = function ({ tokens, depth, text }) {
  const inner = this.parser.parseInline(tokens);
  if (depth === 2) {
    const id = 's-' + slug(text);
    const short = text.replace(/^\d+\.\s*/, '').split(' — ')[0].split(' (')[0];
    nav.push(`<a href="#${id}">${esc(short)}</a>`);
    return `</section><section id="${id}"><h2>${inner}</h2>`;
  }
  return `<h${depth}>${inner}</h${depth}>`;
};
renderer.table = function (t) {
  const head = '<tr>' + t.header.map(c => `<th>${this.parser.parseInline(c.tokens)}</th>`).join('') + '</tr>';
  const body = t.rows.map(r => '<tr>' + r.map(c => `<td>${this.parser.parseInline(c.tokens)}</td>`).join('') + '</tr>').join('');
  return `<div class="tw"><table class="stack"><thead>${head}</thead><tbody>${body}</tbody></table></div>`;
};
renderer.code = ({ text }) => `<pre><code>${esc(text)}</code></pre>`;

const body = ('<section>' + marked.parse(md, { renderer }) + '</section>').replace('<section></section>', '');
const tpl = readFileSync(resolve(here, 'tad-template.html'), 'utf8');
writeFileSync(out, tpl
  .replaceAll('{{VERSION}}', esc(version))
  .replaceAll('{{DATE}}', esc(date))
  .replaceAll('{{STATUS}}', esc(status))
  .replace('<!--NAV-->', nav.join(''))
  .replace('<!--BODY-->', body));
console.log(`TAD ${version} → ${out} (${nav.length} sections)`);
