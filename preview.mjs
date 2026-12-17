import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
createServer((req, res) => {
  if (!['/', '/Skyward.html'].includes(req.url)) {
    res.writeHead(404).end()
    return
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' })
  createReadStream(new URL('./dist/Skyward.html', import.meta.url)).pipe(res)
}).listen(Number(process.env.PORT || 4175), '127.0.0.1', () =>
  console.log('Skyward listening on localhost'),
)
