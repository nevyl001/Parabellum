import {mkdir, writeFile} from 'node:fs/promises';
import {page, positionsPage} from './page.js';

await mkdir('dist', {recursive: true});
await Promise.all([
  writeFile('dist/index.html',page(false)),
  writeFile('dist/admin.html',page(true)),
  writeFile('dist/posiciones.html',positionsPage())
]);
