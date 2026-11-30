# Changelog

## 1.0.3 (2026-11-29)
- Security: replaced request-promise with a small helper on Node's built-in `fetch` (`lib/helpers/http-request.js`), which removes the deprecated `request` package and its advisories (SSRF, qs, tough-cookie, uuid).
- Pandora (`anesidora`) and AWS Polly (`aws-sdk`, v2 is end-of-life) are now optional: install the package only if you configure that service.
- Updated json5 to 2.2.3; removed the eslint 4 dev tooling (tmp and ajv advisories).
- Added 4 HTTP helper tests (46 total).

## 1.0.2 (2026-11-25)
- Security: updated music-metadata to 11.16.1 (crafted-file denial-of-service fixes). It is ESM-only, so the duration helper loads it with a dynamic `import()`.
- Security: updated request-promise to 4.2.6 and pinned `request`'s form-data to 2.5.6 through an npm override.
- Updated follow-redirects to 1.16.2.

## 1.0.1 (2026-10-22)
- Security: API requests are refused when the Host is not one of the server's own names or addresses (DNS rebinding) or when a browser marks them cross-site. The web UI is still served to links from other pages. `allowedHosts` adds Host names; `allowCrossSite: true` restores the old open CORS behaviour.
- Security: the macOS `say` provider runs `say` without a shell and validates the voice name, closing a command injection when `macSay` is configured.
- The HTTPS server now binds `settings.ip`.
- Updated axios to 1.20.0 and follow-redirects to 1.16.1.
- Added 4 request-guard tests (42 total).

## 1.0.0 (2026-10-06)
- Added the MAX preset: hazard-marked, volume 100 applied last, blocked if any mix write fails.
- Retuned Normal (soundbar-led) and Music & Movies (heavy sub, full surrounds); presets leave volume alone.
- Added the Advanced sound panel, built from the controls each speaker reports, with fresh readback after every change.
- Added the `/{room}/mix` API; writes are validated and serialized.
- Room is selectable with `?room=`.
- Added 38 regression tests.

## 0.1.0 (2026-06-07)
- First version: one-page web UI on top of node-sonos-http-api.
