# Cronos

A one-page Sonos remote for a home theater. I built it for a family member who hates the Sonos app: open a bookmark on your phone, tap a preset, done.

<img src="docs/screenshots/presets.png" width="300" alt="Cronos on a phone: Normal, Music & Movies and MAX presets, volume, mute, and the Advanced sound panel">

## What it does

- *Normal* and *Music & Movies* are one-tap presets. *Normal* favors the soundbar and clear dialogue. *Music & Movies* turns up the sub and surrounds. Each sets the whole mix and leaves the volume alone. You can save the current sound over either one; saved presets stay in that phone's browser.
- *MAX* turns every level up to its maximum, including volume 100. Volume goes last, and only if every other change succeeded.
- The Advanced sound panel has bass, treble, sub, surround and height levels, night sound, speech enhancement, TV dialogue sync and Trueplay. It shows only the controls your speakers report.
- The page controls the room named "Living Room". Add `?room=Kitchen` to the address for another one.

Opening the page never applies a preset.

## Requirements

- Node.js 22 or newer
- A computer that stays on, on the same network as the speakers, such as a Raspberry Pi or a Mac
- **For the presets: a Sonos Arc Ultra with a sub and surrounds.** Every preset sets speech strength, height, sub and surround levels. If the room lacks any of those controls, the preset stops before changing anything. Volume, mute and the Advanced panel work with fewer speakers.

## Quick start

From this folder:

```bash
npm ci
npm start
```

Open `http://<that computer's address>:5005/` on a phone and add it to the home screen. Speakers are found automatically.

## Mix API

The page uses two routes that you can also call from a script or a shortcut:

| Request | Result |
|---|---|
| `GET /{room}/mix` | Every setting the room supports, with its current value and allowed range |
| `GET /{room}/mix/{key}/{value}` | Changes one setting, then reads it back to confirm |

| Key | Values |
|---|---|
| `volume` | 0 to 100 |
| `bass`, `treble`, `heightLevel` | -10 to 10 |
| `subGain`, `surroundTvLevel`, `surroundMusicLevel` | -15 to 15 |
| `surroundMode` | 0 ambient, 1 full |
| `speechLevel` | 0 off to 3 high, or 4 max where supported |
| `audioDelay` | 0 to 5 |
| `mute`, `loudness`, `subEnabled`, `surroundEnabled`, `nightMode`, `speechEnabled`, `trueplay` | `on` or `off` |

Values are checked before anything reaches a speaker. Writes to a speaker run one at a time, so quick taps can't overlap. If the speaker reports a different value afterwards, the request fails.

The original routes, such as `/zones` and `/{room}/volume/20`, still work. They're documented in the [upstream README](https://github.com/jishi/node-sonos-http-api#readme).

## Configuration

Defaults work on most home networks. To change them, create `settings.json` in this folder:

| Setting | Default | Meaning |
|---|---|---|
| `port` | `5005` | HTTP port |
| `ip` | `0.0.0.0` | Address to listen on. The default accepts connections from the whole network |
| `auth` | off | `{"username": "...", "password": "..."}` turns on a login for API requests |
| `https` | off | Certificate files for HTTPS, served on `securePort` (`5006`) |
| `allowedHosts` | none | Extra host names the server should answer to, such as a custom DNS name |
| `allowCrossSite` | `false` | Lets pages on other sites call the API |

The [upstream README](https://github.com/jishi/node-sonos-http-api#settingsjson) covers the rest, including text-to-speech and music services. Pandora and AWS Polly need an extra package here: `npm install anesidora` or `npm install aws-sdk`.

## Limits

- There's no login by default, so anyone on your network can control the speakers. Don't expose the port to the internet.
- API requests are refused if they come from another website or use a host name the server doesn't recognize. If you get `unexpected Host header`, add the name to `allowedHosts`.
- With `auth` on, the page itself still loads without a login. Only the controls are protected.
- Trueplay can be switched on or off, but the room tuning itself has to be done in the Sonos app.

## Development

```bash
npm test
```

The tests use a simulated speaker, so they never touch a real one. They cover the mix API, request checks, preset behavior and the order MAX applies its changes. See [changelog.md](changelog.md) for release history.

## Credits

Cronos is a fork of [node-sonos-http-api](https://github.com/jishi/node-sonos-http-api) by Jimmy Shimizu, which provides the HTTP server and most of the API. Speaker discovery comes from his [node-sonos-discovery](https://github.com/jishi/node-sonos-discovery). These are the main additions:

| Path | What it does |
|---|---|
| `static/index.html` | The web page, replacing the original one |
| `lib/helpers/mix-control.js`, `lib/actions/mix.js` | The mix API |
| `lib/actions/surround.js` | Surround levels, which the discovery library doesn't support |
| `lib/helpers/request-guard.js` | Refuses requests from other sites and unknown host names |
| `lib/helpers/http-request.js` | Replaces the deprecated `request` package |
| `test/` | The tests |

There are also smaller changes to `server.js`, `lib/sonos-http-api.js` and a few of the music service and text-to-speech files.

## License

MIT, same as upstream. Copyright 2013 Jimmy Shimizu, and 2026 llostinthesauce for the Cronos page and mix controls. See [LICENSE.md](LICENSE.md).
