import {mkdir, writeFile} from 'node:fs/promises';
import {page} from './page.js';

await mkdir('dist', {recursive: true});
await Promise.all([
  writeFile('dist/index.html',page(false)),
  writeFile('dist/admin.html',page(true))
]);
