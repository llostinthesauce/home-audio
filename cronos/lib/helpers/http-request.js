'use strict';
// Small stand-in for the request-promise calls Cronos makes, built on Node's fetch.
// request-promise pulled in the deprecated `request` package (SSRF advisory, old qs,
// tough-cookie and uuid), so it was replaced on 2026-11-29.
//
// Supported options: url (or uri), method, headers, json, form, body, timeout (ms).
// Like request-promise: resolves with the body (parsed when json is true) and rejects
// with err.statusCode set when the response is not 2xx.

async function httpRequest(options) {
  const opts = typeof options === 'string' ? { url: options } : Object.assign({}, options);
  const url = opts.url || opts.uri;
  if (!url) throw new TypeError('httpRequest: url is required');

  const headers = new Headers(opts.headers || {});
  let body;
  if (opts.form) {
    body = new URLSearchParams(opts.form).toString();
    if (!headers.has('content-type')) headers.set('content-type', 'application/x-www-form-urlencoded');
  } else if (opts.body !== undefined) {
    if (opts.json && typeof opts.body === 'object') {
      body = JSON.stringify(opts.body);
      if (!headers.has('content-type')) headers.set('content-type', 'application/json');
    } else {
      body = opts.body;
    }
  }
  if (opts.json && !headers.has('accept')) headers.set('accept', 'application/json');

  const res = await fetch(url, {
    method: opts.method || (body !== undefined ? 'POST' : 'GET'),
    headers,
    body,
    redirect: 'follow',
    signal: AbortSignal.timeout(opts.timeout || 30000),
  });
  const text = await res.text();
  let parsed = text;
  if (opts.json && text) {
    try { parsed = JSON.parse(text); } catch (e) { parsed = text; }
  }
  if (!res.ok) {
    const err = new Error(`${res.status} - ${text.slice(0, 200)}`);
    err.name = 'StatusCodeError';
    err.statusCode = res.status;
    err.error = parsed;
    throw err;
  }
  return parsed;
}

module.exports = httpRequest;
