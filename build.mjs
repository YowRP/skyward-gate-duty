import { build } from 'esbuild'
import { readFileSync as read, writeFileSync as write, mkdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
const artifact = 'dist/Skyward.html'
mkdirSync('dist', { recursive: true })
const blob = (file, zip = false) =>
  (zip ? gzipSync(read(file), { level: 8 }) : read(file)).toString('base64')
const script = (
  await build({
    entryPoints: ['src/main.js'],
    minify: true,
    write: false,
    bundle: true,
    target: 'es2022',
    format: 'iife',
    legalComments: 'inline',
  })
).outputFiles[0].text
const fonts = [
  ['DM', '-variable/dm-sans', 'wght', '100 1000'],
  ['Fraunces', '-variable/fraunces', 'wght', '100 900'],
  ['Plex', '/ibm-plex-mono', '500', '500'],
]
let css = [
    'style',
    'roster',
    'living',
    'teaching',
    'cases',
    'office',
    'album',
    'retail',
    'groups',
    'international',
    'rush',
    'pressure',
    'baggage',
    'surge',
    'arcade',
    'updates',
    'passengerCare',
    'network',
    'earlyRequest',
    'terminalDay',
    'staffArrival',
    'promotions',
    'firstDay',
  ]
    .map((name) => read('src/' + name + '.css', 'utf8'))
    .join('\n'),
  legal = read('art/THREE-LICENSE.txt', 'utf8')
for (const [name, path, weight, range] of fonts) {
  const dir = 'node_modules/@fontsource' + path,
    url = dir + '/files/' + path.split('/')[1] + '-latin-' + weight + '-normal.woff2'
  css +=
    '\n@font-face{font-family:' +
    name +
    ';src:url(data:font/woff2;base64,' +
    blob(url) +
    ');font-weight:' +
    range +
    ';font-display:swap}'
  legal += '\n' + name + '\n' + read(dir + '/LICENSE', 'utf8')
}
const bank = {}
for (const lang of ['en', 'zh'])
  for (const key of Object.keys(JSON.parse(read('src/lines.json', 'utf8')))) {
    const name = lang + '-' + key
    bank[name] = blob('art/voices/' + name + '.mp3')
  }
let page = read('src/index.html', 'utf8')
  .replace('/*CSS*/', () => css)
  .replace(
    '<!--licenses-->',
    () =>
      '<script type="application/json" id="voices">' +
      JSON.stringify(bank) +
      '</script><!--licenses-->',
  )
for (const name of ['Mina', 'Theo'])
  page = page.replace('##' + name + '##', blob('art/Skyward-' + name + '.glb', true))
page = page
  .replace('##landscape##', blob('art/valley.png'))
  .replace('/*APP*/', () => script.replace(/<\/script/gi, '<\\/script'))
  .replace(
    '<!--licenses-->',
    () => '<script type="text/plain" id="licenses">' + legal + '</script>',
  )
for (const key of ['gate', 'cafe', 'hall'])
  page = page.replace('##photo_' + key + '##', blob('art/' + key + '.jpg'))
write(artifact, page)
console.log(artifact, (Buffer.byteLength(page) / 1048576).toFixed(2), 'MB')
