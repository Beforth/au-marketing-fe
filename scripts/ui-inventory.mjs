// Proof that a restyle removed nothing: counts the words, handlers and permission checks in the UI.
// `node scripts/ui-inventory.mjs` writes the baseline; `--check` fails and lists what is now missing.
// Counts are totals across all files, so moving code is fine and losing it is not.
import fs from 'node:fs';
import ts from 'typescript';

const BASE = 'docs/superpowers/plans/ui-inventory.json';
const PROPS = new Set(['header', 'label', 'title', 'placeholder', 'aria-label', 'subtitle', 'description', 'emptyMessage']);
const HANDLERS = /^on(Click|Change|KeyDown|Submit|RowClick|ValueChange|Select)$/;
const found = {};
const add = (k) => { found[k] = (found[k] ?? 0) + 1; };

function walk(node) {
  const text = (n) => (n && (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) ? n.text.trim() : '');
  if (ts.isJsxText(node)) { const t = node.text.replace(/\s+/g, ' ').trim(); if (/[a-z0-9]/i.test(t)) add(`text: ${t}`); }
  if (ts.isJsxAttribute(node)) {
    const name = node.name.getText();
    const init = node.initializer && ts.isJsxExpression(node.initializer) ? node.initializer.expression : node.initializer;
    if (PROPS.has(name) && text(init)) add(`${name}: ${text(init)}`);
    if (HANDLERS.test(name)) add(`handler: ${name}`);
  }
  if (ts.isPropertyAssignment(node) && PROPS.has(node.name.getText().replace(/['"]/g, '')) && text(node.initializer)) add(`${node.name.getText().replace(/['"]/g, '')}: ${text(node.initializer)}`);
  if (ts.isStringLiteral(node) && /^(marketing|service)\./.test(node.text)) add(`permission: ${node.text}`);
  ts.forEachChild(node, walk);
}

for (const dir of ['pages', 'components', 'App.tsx']) {
  const files = dir.endsWith('.tsx') ? [dir] : fs.readdirSync(dir, { recursive: true }).filter((f) => /\.tsx?$/.test(f)).map((f) => `${dir}/${f}`);
  for (const f of files) walk(ts.createSourceFile(f, fs.readFileSync(f, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX));
}

if (process.argv.includes('--check')) {
  const base = JSON.parse(fs.readFileSync(BASE, 'utf8'));
  const missing = Object.entries(base).filter(([k, n]) => (found[k] ?? 0) < n);
  if (missing.length) {
    console.error(missing.map(([k, n]) => `MISSING ${k}  (${n} -> ${found[k] ?? 0})`).join('\n'));
    process.exit(1);
  }
  console.log('nothing removed');
} else {
  fs.writeFileSync(BASE, JSON.stringify(Object.fromEntries(Object.entries(found).sort()), null, 1) + '\n');
  console.log(`baseline: ${Object.keys(found).length} items`);
}
