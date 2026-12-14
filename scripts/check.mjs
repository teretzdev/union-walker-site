// Guards the site without a build step: every file the page asks for must
// exist in the repo, and no path may start at the server root, because Pages
// serves this folder under /union-walker-site/.
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { dirname, join, resolve } from 'node:path';

const root = resolve('.');
const problems = [];
const seen = new Set();
const files = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === '.git' || name === 'node_modules') continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.js')) files.push(p);
  }
}

function need(from, spec, kind) {
  if (!spec || /^(https?:|data:|#|mailto:)/.test(spec)) return;
  if (spec.startsWith('/')) {
    problems.push(`${from}: ${kind} "${spec}" starts at the server root`);
    return;
  }
  if (!spec.startsWith('.') && kind === 'import') return; // bare: the import map
  const target = resolve(dirname(from), spec.split('?')[0]);
  if (!existsSync(target)) problems.push(`${from}: ${kind} "${spec}" is missing`);
}

// index.html: local src/href values, and the import map targets
const htmlPath = join(root, 'index.html');
const html = readFileSync(htmlPath, 'utf8');
for (const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) need(htmlPath, m[1], 'attr');
const map = html.match(/<script type="importmap">([\s\S]*?)<\/script>/);
if (map) for (const v of Object.values(JSON.parse(map[1]).imports ?? {})) need(htmlPath, v, 'importmap');

walk(join(root, 'src'));
walk(join(root, 'vendor'));
const mods = files.length;
for (const f of files) {
  const code = readFileSync(f, 'utf8');
  for (const m of code.matchAll(/(?:^|\n)\s*(?:import|export)[^'"]*from\s*['"]([^'"]+)['"]/g)) need(f, m[1], 'import');
}

let raw = 0;
let gz = 0;
const parts = [join(root, 'index.html'), ...files, join(root, 'vendor/three/three.core.js')];
for (const p of new Set(parts)) {
  if (!existsSync(p)) continue;
  const buf = readFileSync(p);
  raw += buf.length;
  gz += gzipSync(buf).length;
}

console.log(`${mods} modules, ${raw} bytes raw, ${gz} bytes gzipped`);
if (problems.length) {
  for (const p of problems) console.error(`FAIL ${p}`);
  process.exit(1);
}
console.log('all local files and imports resolve');
