import { createServer } from 'node:http';
import { openRooms } from './database.mjs';
import worker from '../dist/server/index.js';

const port = Number(process.env.PORT ?? 8362);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer from 1 to 65535.');
}
const base = 'http://localhost:' + port;
const DB = openRooms();
const server = createServer(async (req, res) => {
  try {
    const chunks = [];
    let bytes = 0;
    for await (const chunk of req) {
      bytes += chunk.length;
      if (bytes > 10000) {
        res.writeHead(413).end();
        return;
      }
      chunks.push(chunk);
    }
    const request = new Request(new URL(req.url, base), {
      method: req.method,
      headers: req.headers,
      body: req.method === 'POST' ? Buffer.concat(chunks) : undefined
    });
    const response = await worker.fetch(request, { DB });
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error(error.message);
    res.writeHead(500).end('Unable to serve this request.');
  }
});
server.on('close', () => DB.close());
server.listen(port, '127.0.0.1', () => console.log('Play Starhop at ' + base + '/'));
