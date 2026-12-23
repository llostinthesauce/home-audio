# Apple Music Toolkit

Python scripts for looking after a large lossless (ALAC) Apple Music library on a Mac. They find tracks whose audio doesn't match their tags, check that albums are complete, repair tags and artwork, compare the library with iCloud, and prepare music for a classic iPod.

Each script does one job and runs on its own. Several control the Music app through AppleScript.

## Before you run anything

**Not every script has a preview.** Back up your library first, and check this list.

| Behavior | Scripts |
|---|---|
| **Changes things immediately, with no preview** | `acoustic_cloud_sync.py`, `folder_cloud_sync.py`, `apply_sync_fixes.py` (move files) · `compress_art.py`, `lyrics.py`, `polish.py --unify`, `polish.py --clean-empty` (change files or folders) · `force_album_artist.py`, `enrich_metadata.py`, `refresh_album.py`, `refresh_library.py` (change the Music library) |
| **Previews with `--dry-run`, and asks before changing anything** | `fix.py`, `purge_junk.py`, `strip_prefixes.py`, `strip_meta_prefixes.py` |
| **Previews with `--dry-run`, but doesn't ask without it** | `align.py`, `art.py`, `art_fix.py`, `history.py`, `import_to_music.py`, `ingest.py`, `playlists.py`, `spotify.py`, `tag.py`, `build_ipod_tree.py`, `build_sync_library.py`, `rebuild_itunesdb.py` |

`transcode.py` has no preview either. It writes new files and keeps the originals unless you pass `--delete`. The other iPod conversion script isn't covered by this list, so read the notes at the top of the file before running it.

## Quick start

You need:

- macOS with the Music app
- Python 3.10 or newer
- `ffmpeg` and Chromaprint: `brew install ffmpeg chromaprint`
- optional: a free [AcoustID API key](https://acoustid.org/new-application) for looking up fingerprints
- optional: [Spotify app credentials](https://developer.spotify.com/dashboard) for `spotify.py`

```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
cp .env.example .env        # then set your library and export paths
set -a; source .env; set +a # load them into this shell
```

Start with a check, preview the repairs, then apply them:

```bash
.venv/bin/python main/validate.py         # writes a report to output/
.venv/bin/python main/fix.py --dry-run    # shows what it would change
.venv/bin/python main/fix.py              # shows it again, then asks
```

`fix.py` handles duplicates, missing artwork and wrong formats. Duplicates and wrong formats aren't deleted. They move to `_DUPES` and `_WRONG_AUDIO`, which are created next to your `MUSIC_ROOT` folder, not inside it. Other problems are only listed.

Many scripts read an XML export of your library. In Music, choose File > Library > Export Library.

## Usage

Most scripts explain their options with `--help`. The ones that take no options start working as soon as you run them, so check the table above first.

### Find problems

| Script | What it does |
|---|---|
| `validate.py` | Checks for duplicates, missing tags or artwork, wrong formats and stray files |
| `track_swap_detector.py` | Fingerprints the audio and looks it up on AcoustID to find mislabeled tracks |
| `duration_check.py` | A quicker check for wrong audio: flags tracks more than 8 seconds off their MusicBrainz length |
| `check_wholeness.py` | Compares each album with MusicBrainz to find missing and duplicate tracks |
| `audit.py` | Looks for unreadable files, missing tags, naming problems and gaps in track numbers |
| `scan_library.py` | Lists size, bitrate and artwork dimensions for every `.m4a` file |
| `dedupe.py`, `loudness_scan.py` | Report duplicates and average loudness |
| `acoustic_audit.py` | Builds the fingerprint cache that the cloud tools use |

`duration_check.py` and `compress_art.py` need the scan results saved first:

```bash
mkdir -p output
.venv/bin/python main/scan_library.py > output/scan_results.json
```

### Repair tags, artwork and folders

| Script | What it does |
|---|---|
| `align.py` | Matches file names and track numbers to the library XML |
| `polish.py` | Makes the album artist consistent within each album, lists missing artwork, removes empty folders |
| `tag.py` | Writes artist, album and title tags from the folder structure |
| `force_album_artist.py`, `enrich_metadata.py` | Fill in blank album artists, and genre and year from the XML |
| `strip_prefixes.py`, `strip_meta_prefixes.py` | Remove track numbers such as "01 " from file names and title tags |
| `art.py`, `art_fix.py` | Fetch missing covers from Cover Art Archive or iTunes, then embed matching art across an album |
| `compress_art.py` | Shrinks embedded covers of 1,000 pixels or more to 600 |
| `lyrics.py` | Fetches lyrics from LRCLIB and embeds them |
| `find_album_merges.py` | Lists albums split across several names, such as a deluxe edition |
| `ingest.py`, `import_to_music.py` | Move new albums into the library without copying them, then add them to Music |
| `purge_junk.py` | Moves files in the review folders, plus known junk in the library, to `_TRASH/` |
| `refresh_album.py`, `refresh_library.py` | Make Music pick up changed files. `refresh_album.py` removes the album's entries from Music and adds them again |

### Compare with iCloud

| Script | What it does |
|---|---|
| `cloud_diff.py`, `sync_quick_check.py` | Compare local files with an XML export of the cloud library |
| `reconcile_libraries.py` | Compares two XML exports |
| `deep_reconcile.py` | Compares the cloud XML with the fingerprint cache |
| `folder_cloud_sync.py`, `acoustic_cloud_sync.py`, `apply_sync_fixes.py` | Move local files to match the cloud library. The last two need the fingerprint cache |

### Playlists and history

| Script | What it does |
|---|---|
| `build_playlists.py` | Matches playlists from an XML export to local files and writes `.m3u8` files |
| `playlists.py` | Rebuilds playlists inside Music from an XML export |
| `export.py` | Exports playlists from Music as `.m3u` files |
| `history.py` | Restores play counts and ratings from an older export |
| `spotify.py` | Copies playlists or the whole library to Spotify |

### Classic iPods

| Script | What it does |
|---|---|
| `build_ipod_tree.py` | Builds a separate library for the iPod Video. Tracks under 40 MiB are hard links, so they take no extra space. Larger ones become 256k AAC copies, because the iPod's 64 MB buffer makes it skip them otherwise |
| `build_sync_library.py` | Builds a similar library, but splits long tracks at quiet points |
| `compress_large_tracks.py`, `transcode.py` | Convert oversized or lossless files |
| `rebuild_itunesdb.py` | Rewrites the iPod's `iTunesDB` from the files on the device, after backing up the old one |

`build_sync_library.py` needs its settings and a scan inside `main/`:

```bash
cp sync_config.example.json main/sync_config.json
.venv/bin/python main/scan_library.py > main/scan_results.json
```

### The menu

`./amt.sh` loads `.env` and offers 16 common jobs. Only six run from the menu as it stands: 6 (build playlists), 7 (export), 10 (art fix), 14 (validate), 15 (fix) and 16 (loudness). Entry 10 changes artwork without a preview. The other ten call scripts that need a `--root`, `--xml` or `--source` path, which the menu doesn't pass, so they stop with a usage message. Run those scripts directly.

## Configuration

`amt.sh` reads `.env` for you, and so does `spotify.py`. Other scripts read the shell environment, which is why the quick start loads the file first.

| Variable | Default | Meaning |
|---|---|---|
| `MUSIC_ROOT` | `~/Music` | Library folder, laid out as `Artist/Album/Track`. Set it, because two scripts assume a deeper path |
| `XML_DEFAULT` | `~/Desktop/Library.xml` | Library XML export |
| `CLOUD_XML` | `~/Desktop/CloudLibrary.xml` | XML export of the iCloud library |
| `IPOD_MOUNT` | `/Volumes/IPOD` | Where the iPod is mounted |
| `IPOD_SYNC_ROOT` | `~/Music/SyncLibraries/iPodVideo/Music` | Library built by `build_ipod_tree.py` |
| `ACOUSTID_API_KEY` | none | Key for fingerprint lookups |
| `SCAN_RESULTS` | `output/scan_results.json` | Scan used by `duration_check.py` and `compress_art.py` |
| `PLAYLISTS_OUT` | `output/playlists` | Where `build_playlists.py` writes |
| `LOUDNESS_REPORT` | `output/loudness_report.csv` | Loudness report file |
| `OUTPUT_DIR` | `output/` | Used only by `duration_check.py` |

`.env.example` also lists the Spotify settings.

## Limits

- **Two scripts don't work yet.** `auto_merge_albums.py` and `fix_compilations.py` send Music a script it can't read, ignore the error and report success. They change nothing.
- `refresh_library.py` is meant to remove entries whose files are missing, but that step fails for a similar reason. It still adds the library folder to Music again.
- Matching against MusicBrainz, AcoustID and iCloud goes by names or fingerprints, so expect some wrong matches. Read a report before acting on it.
- There are no automated tests of what the scripts do. CI only checks that they compile and use no undefined names.

## License

[MIT](LICENSE)
