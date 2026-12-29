import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const routes = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/src/style.css', ['src/style.css', 'text/css; charset=utf-8']],
  ['/src/main.js', ['src/main.js', 'text/javascript; charset=utf-8']],
  ['/vendor/three.module.js', ['node_modules/three/build/three.module.js', 'text/javascript']],
  ['/vendor/three.core.js', ['node_modules/three/build/three.core.js', 'text/javascript']],
]);

createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  const route = routes.get(path);
  if (!route) {
    response.writeHead(404).end('Not found');
    return;
  }
  try {
    const content = await readFile(new URL(route[0], import.meta.url));
    response.writeHead(200, { 'Content-Type': route[1] }).end(content);
  } catch {
    response.writeHead(500).end('Run npm install before starting the game.');
  }
}).listen(3000, '127.0.0.1', () => {
  console.log('Campus Ride is running at http://localhost:3000');
});
