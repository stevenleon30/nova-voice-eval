const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { runTurn } = require('./pipeline.cjs');

const page = path.join(__dirname, '..', 'public', 'index.html');
http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'content-type': 'text/html' });
    return res.end(fs.readFileSync(page));
  }
  if (req.method === 'POST' && req.url === '/api/turn') {
    try {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const { heard, reply, replyAudio, ms } = await runTurn(Buffer.concat(chunks), req.headers['x-file-name'] || 'caller.webm');
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ heard, reply, ms, audio: replyAudio.toString('base64') }));
    } catch (e) {
      console.error(e.message);
      res.writeHead(500, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Turn failed' }));
    }
  }
  res.writeHead(404).end();
}).listen(3000, '127.0.0.1', () => console.log('Nova is at http://localhost:3000'));
