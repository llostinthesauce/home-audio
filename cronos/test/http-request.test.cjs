'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const httpRequest = require('../lib/helpers/http-request');

function withServer(handler, fn) {
  return new Promise((resolve, reject) => {
    const server = http.createServer(handler).listen(0, '127.0.0.1', async () => {
      try { await fn(`http://127.0.0.1:${server.address().port}`); resolve(); } catch (e) { reject(e); } finally { server.close(); }
    });
  });
}

test('GET resolves with the raw body when json is false', () => withServer((req, res) => res.end('<accounts/>'), async (base) => {
  assert.equal(await httpRequest({ url: `${base}/status/accounts`, json: false }), '<accounts/>');
}));

test('json: true parses the body and sends an Accept header', () => withServer((req, res) => {
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify({ country: 'US', accept: req.headers.accept }));
}, async (base) => {
  assert.deepEqual(await httpRequest({ url: base, json: true }), { country: 'US', accept: 'application/json' });
}));

test('form posts urlencoded fields with the given headers', () => withServer((req, res) => {
  let body = '';
  req.on('data', (c) => { body += c; }).on('end', () => res.end(JSON.stringify({ method: req.method, type: req.headers['content-type'], auth: req.headers.authorization, body })));
}, async (base) => {
  const got = await httpRequest({ url: base, method: 'POST', json: true, headers: { Authorization: 'Basic abc' }, form: { grant_type: 'client_credentials' } });
  assert.deepEqual(got, { method: 'POST', type: 'application/x-www-form-urlencoded', auth: 'Basic abc', body: 'grant_type=client_credentials' });
}));

test('non-2xx rejects with statusCode, like request-promise', () => withServer((req, res) => { res.statusCode = 500; res.end('nope'); }, async (base) => {
  await assert.rejects(httpRequest({ url: base }), (e) => e.statusCode === 500 && e.name === 'StatusCodeError');
}));
