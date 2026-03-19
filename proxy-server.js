/**
 * proxy-server.js
 *
 * A lightweight reverse proxy that forwards requests from the admin panel
 * to the Flask backend, adding CORS headers so the browser doesn't block
 * cross-origin requests during local development.
 *
 * Usage:
 *   node proxy-server.js
 *
 * Environment variables:
 *   API_URL    – backend base URL  (default: http://localhost:5000)
 *   PROXY_PORT – port to listen on (default: 8080)
 */

'use strict';

const http = require('http');

const TARGET_URL  = process.env.API_URL    || 'http://localhost:5000';
const PROXY_PORT  = parseInt(process.env.PROXY_PORT || '8080', 10);

const { hostname: TARGET_HOST, port: TARGET_PORT_STR, protocol: TARGET_PROTOCOL } =
  new URL(TARGET_URL);

const TARGET_PORT = TARGET_PORT_STR
  ? parseInt(TARGET_PORT_STR, 10)
  : TARGET_PROTOCOL === 'https:' ? 443 : 80;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin':  '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

const server = http.createServer((req, res) => {
  // Preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, CORS_HEADERS);
    res.end();
    return;
  }

  const proxyHeaders = Object.assign({}, req.headers, { host: TARGET_HOST });

  const options = {
    hostname: TARGET_HOST,
    port:     TARGET_PORT,
    path:     req.url,
    method:   req.method,
    headers:  proxyHeaders,
  };

  const proxyReq = http.request(options, (proxyRes) => {
    const responseHeaders = Object.assign({}, proxyRes.headers, CORS_HEADERS);
    res.writeHead(proxyRes.statusCode, responseHeaders);
    proxyRes.pipe(res, { end: true });
  });

  proxyReq.on('error', (err) => {
    console.error(`[proxy] upstream error: ${err.message}`);
    if (!res.headersSent) {
      res.writeHead(502, CORS_HEADERS);
    }
    res.end(JSON.stringify({ error: 'Bad Gateway', detail: err.message }));
  });

  req.pipe(proxyReq, { end: true });
});

server.listen(PROXY_PORT, () => {
  console.log(`Proxy listening on  http://localhost:${PROXY_PORT}`);
  console.log(`Forwarding to       ${TARGET_URL}`);
});
