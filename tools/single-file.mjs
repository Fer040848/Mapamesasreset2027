// Une dist/ en un solo HTML que abre con doble clic: código, estilos, letras, modelo y renders van dentro.
// Uso: npm run build && node tools/single-file.mjs [salida.html]
import { build } from 'vite';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), out = resolve(root, process.argv[2] ?? 'entrega/mapa-mesas-5-estilos.html');
const mime = { '.webp': 'image/webp', '.glb': 'model/gltf-binary' };
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const pub = join(root, 'public');
const assets = Object.fromEntries(walk(pub).filter((f) => mime[extname(f)]).map((f) => [relative(pub, f).replaceAll('\\', '/'), `data:${mime[extname(f)]};base64,${readFileSync(f).toString('base64')}`]));

const result = await build({ root, logLevel: 'warn', publicDir: false, build: { write: false, assetsInlineLimit: 1e9, cssCodeSplit: false, modulePreload: false, rolldownOptions: { output: { codeSplitting: false } } } });
const files = (Array.isArray(result) ? result[0] : result).output;
const js = files.filter((f) => f.type === 'chunk'); if (js.length !== 1) throw new Error(`Se esperaba 1 archivo de código y hay ${js.length}`);
const css = files.filter((f) => f.fileName.endsWith('.css')).map((f) => f.source).join('\n');
let html = String(files.find((f) => f.fileName === 'index.html').source).replace(/<script[^>]*src=[^>]*><\/script>/g, '').replace(/<link[^>]*rel="stylesheet"[^>]*>/g, '');
const safe = (s) => s.replaceAll('</script', '<\\/script');
html = html.replace('</head>', () => `<style>${css}</style></head>`).replace('</body>', () => `<script>window.__ASSETS__=${safe(JSON.stringify(assets))}</script><script type="module">${safe(js[0].code)}</script></body>`);
mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, html);
console.log(out, `${(html.length / 1e6).toFixed(1)} MB, ${Object.keys(assets).length} recursos`);
