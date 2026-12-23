# home-audio

Two separate tools for listening at home: a one-page Sonos remote, and a set of scripts for looking after a large Apple Music library. They share a repo but no code, so you can use either one alone.

<img src="cronos/docs/screenshots/presets.png" width="260" alt="The Cronos page on a phone: preset buttons, a volume slider and the Advanced sound panel">

## The tools

| Tool | What it is | Runs on | Start here |
|---|---|---|---|
| **Cronos** | A web page that controls a Sonos home theater, with one-tap sound presets. Built for a family member who hates the Sonos app | Node.js 22 or newer, on any always-on machine on your network | [cronos/README.md](cronos/README.md) |
| **Apple Music Toolkit** | Python scripts that find mislabeled tracks and incomplete albums, repair tags and artwork, compare the library with iCloud, and prepare music for a classic iPod | macOS with the Music app, Python 3.10 or newer | [music-toolkit/README.md](music-toolkit/README.md) |

## Quick start

Cronos, from a machine on the same network as the speakers:

```bash
git clone https://github.com/llostinthesauce/home-audio.git
cd home-audio/cronos
npm ci
npm start          # then open http://<this machine>:5005/ on your phone
```

The toolkit changes music files, so read its [safety notes](music-toolkit/README.md#before-you-run-anything) first. A good first step is the library check, which only writes a report:

```bash
cd home-audio/music-toolkit
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/python main/validate.py --root ~/Music
```

## Project layout

```text
cronos/           Node.js server and web page, with its tests
music-toolkit/    one Python script per job in main/, plus a menu (amt.sh)
.github/          CI for both
```

## Development

CI runs the Cronos tests on Node 22. For the toolkit, it checks on Python 3.12 that every script compiles and uses no undefined names. The toolkit has no automated tests of what its scripts do.

## Credits

Cronos is built on [node-sonos-http-api](https://github.com/jishi/node-sonos-http-api) by Jimmy Shimizu. [Its README](cronos/README.md#credits) lists what was added.

## License

[MIT](LICENSE). Jimmy Shimizu holds the copyright on parts of Cronos.
