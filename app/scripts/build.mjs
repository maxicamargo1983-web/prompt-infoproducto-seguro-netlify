import { rm, mkdir, cp, readFile } from 'node:fs/promises';
import { build } from 'esbuild';
await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await cp('public', 'dist', { recursive: true });
// auth.js importa @netlify/identity: se empaqueta para que el navegador lo resuelva.
await build({ entryPoints: ['public/auth.js'], bundle: true, format: 'esm', platform: 'browser', outfile: 'dist/auth.js', minify: true });
const r = await readFile('dist/_redirects', 'utf8');
if (!/^\/portal-assets\/\*.*Role=buyer/m.test(r)) throw new Error('_redirects sin regla Role=buyer');
console.log('build ok');
