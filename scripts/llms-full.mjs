// Post-build: writes dist/llms-full.txt — the readable text of every public English page,
// so AI assistants can read the whole site in one request. No dependencies; runs after `astro build`.
import { readFile, writeFile } from 'node:fs/promises';

const SITE = 'https://qdn.vn';
const PAGES = [
  ['/', 'Home'], ['/services', 'Services'], ['/shopify', 'Shopify'], ['/products', 'Products'],
  ['/work', 'Work'], ['/about', 'About'], ['/journal', 'Journal'],
  ['/journal/built-it-with-ai', 'Article: Built it with AI? The last 20% nobody shows you'], ['/contact', 'Contact'],
];

const decode = (s) => s
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n));

// Remove whole elements that are decorative or illustrations (aria-hidden / role="img"), matching nested tags of the same name.
const VOID = new Set(['img', 'br', 'hr', 'input', 'meta', 'link', 'source', 'wbr', 'area', 'col', 'embed', 'track']);
function dropSubtrees(html, attr) {
  let out = '', i = 0;
  const open = new RegExp(`<([a-z0-9]+)\\b[^>]*${attr}[^>]*>`, 'gi');
  for (let m; (m = open.exec(html)); ) {
    const tag = m[1].toLowerCase(), start = m.index;
    out += html.slice(i, start);
    if (VOID.has(tag) || m[0].endsWith('/>')) { i = open.lastIndex; continue; }
    const re = new RegExp(`<(/?)${tag}\\b[^>]*?(/?)>`, 'gi'); re.lastIndex = start;
    let depth = 0, end = html.length;
    for (let t; (t = re.exec(html)); ) {
      if (t[2] === '/') { if (depth === 0) { end = re.lastIndex; break; } continue; }
      depth += t[1] ? -1 : 1;
      if (depth === 0) { end = re.lastIndex; break; }
    }
    i = end; open.lastIndex = end;
  }
  return out + html.slice(i);
}

function toText(html) {
  let m = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  let s = m ? m[1] : html;
  s = dropSubtrees(dropSubtrees(s, 'aria-hidden="true"'), 'role="img"');
  s = s.replace(/<(script|style|svg|form|noscript)[\s\S]*?<\/\1>/gi, ' ');
  s = s.replace(/<h1[^>]*>/gi, '\n\n# ').replace(/<h2[^>]*>/gi, '\n\n## ').replace(/<h3[^>]*>/gi, '\n\n### ')
    .replace(/<li[^>]*>/gi, '\n- ').replace(/<(p|div|section|article|header|tr|br)[^>]*>/gi, '\n')
    .replace(/<a [^>]*href="(https?:[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, '$2 ($1)')
    .replace(/<[^>]+>/g, ' ');
  return decode(s).split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean)
    .filter((l, i, a) => l !== a[i - 1]).join('\n').replace(/\n(#+ )/g, '\n\n$1');
}

const head = (await readFile('public/llms.txt', 'utf8')).trim();
let out = `${head}\n\n---\n\n# Full site text (English)\nVietnamese versions of every page are at ${SITE}/vi/...\n`;
for (const [path, name] of PAGES) {
  const file = path === '/' ? 'dist/index.html' : `dist${path}/index.html`;
  const html = await readFile(file, 'utf8');
  out += `\n\n---\n\n<page url="${SITE}${path === '/' ? '/' : path}" title="${name}">\n${toText(html)}\n</page>\n`;
}
await writeFile('dist/llms-full.txt', out);
console.log(`llms-full.txt: ${PAGES.length} pages, ${Math.round(out.length / 1024)} KB`);
