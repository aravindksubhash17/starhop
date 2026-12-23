import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const text = path => readFile(path, 'utf8');
const image = async path => 'data:image/png;base64,' + await readFile(path, 'base64');
const modules = ['art', 'sprites', 'play', 'profile', 'race', 'screen'];
const source = (await Promise.all(modules.map(name => text('src/' + name + '.js')))).join('\n');
new Script(source, { filename: 'starhop.js' });

const [template, sky, phone, notes, worker] = await Promise.all([
  text('src/base.html'), image('assets/sky.png'), image('assets/portrait.png'),
  text('assets/artwork.txt'), text('server/worker.js')
]);
const page = template
  .replace('/*code*/', () => source)
  .replace('SKY_ASSET', sky)
  .replace('PHONE_ASSET', phone)
  .replace('ART_CREDIT', () => notes);

await mkdir('dist/server', { recursive: true });
await Promise.all([
  writeFile('dist/index.html', page),
  writeFile('dist/server/index.js', worker + '\nconst PAGE=' + JSON.stringify(page) + ';\n'),
  cp('drizzle', 'dist/drizzle', { recursive: true })
]);
console.log('Built Starhop in dist/');
