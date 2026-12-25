# Keeping this edition current

Original repository: https://github.com/jamesondh/chimera-vocal-synth, branch `main`.
`PROVENANCE.json` records the last imported upstream revision and check date.
This edition began as an independent export, so its Git history has no common
ancestor with upstream. Import reviewed changes with `git cherry-pick -x`; do
not merge unrelated histories or replace this tree with an upstream checkout.

## Latest synchronization

Checked on 2026-12-25 (unattended daily run), through
`0a48947c9e4828b7a81ddde78854955e19a26e35`: one first-parent commit after `b2e681c`, the merge of upstream PR #149, imported with
`git cherry-pick -x -m 1`.

What came in: **the plugin runs on Windows** (CLAP and VST3, plugin and workspace version 0.2.4): an
installer (`crates/chimera-plugin/windows/install.ps1`), editor fixes (page zoom after a reload,
the window's right edge, a crash when a DAW unloads and reloads the plugin), the Windows archive in
the release scripts with `tests/plugin-release.test.ts`, and the plugin page's Windows download and
folders. Nothing under `crates/chimera`, `crates/chimera-wasm` or `src/` changed except the rebuilt
engine.

Conflicts: `README.md` keeps the edition's text; `public/plugin/index.html` takes upstream's new
description and keeps the edition's relative icon links; `.github/workflows/plugin.yml` left out
(standing decision of 2026-11-21), its staged copy `crates/chimera-plugin/plugin.yml` taken. Every
other touched file is byte-identical to upstream's. Nothing else was adapted. The content manifest
changed only for `public/install.sh` and `public/plugin/index.html`.

Engine: 1,399,849 bytes, 241 more, from the version string alone: the previous source rebuilt with
the same toolchain gives the previous binary, and with only `version = "0.2.4"` changed it gives this
one, byte for byte. So the sound is unchanged and the word-clarity judge was not run (18.54 % /
29.33 % stands). In the built site every script and stylesheet is the same as before once the hashes
in file names are ignored.

Results: 522 native tests passed (3 ignored, as before); 910 Bun tests, of which one
(`tests/the-subway.test.ts`, "the visible singer stays in frame…") hit its own 15 s limit beside the
native tests and passed when rerun alone; typecheck; content check (1802 files). The new
`windows_reload.rs` test only runs on Windows.

Browser checks, system Chromium against a local preview, laptop in power-saver:

- The plugin page at 1280 and 375 px: no sideways scroll, its links resolve under the subfolder and
  the Windows download answers. Its two fonts are asked for at `/fonts/…`, outside the subfolder,
  and are missing (404), so the page shows the system font. It was so before this import; left as is.
- `tools/e2e.ts` on `?solo=1`, desktop and phone (tongue-grab step skipped as always): four errors,
  the slow-device warning, the 32 kHz fallback, and Record video twice offering no clip in 20 s. A
  recorder-only check gave no clip in 60 s on this build and on the previous one (2 of 2 each), so
  it is this machine. Speak, Sing, the tunes and the animal voices sounded and stopped.
- Layout lint, nine sizes: 127 errors, the kinds on record (half-pixel `shift`, a readout moved by
  the slow-device notice, `page-scroll` at 1728x808). 2560x1440 stopped on a click timeout twice and
  completed on the third run (6 errors; previous build 7).

Not run: `tools/plugin-e2e.ts` (fails on this edition with or without an import), the speed bench,
anything on Windows, recording a video, a real phone, Safari.

## Next update

1. Read `AGENTS.md` and `HANDOFF.md`, check the working tree and fetch the latest
   `origin/main`. Preserve other agents' changes.
2. Add `upstream` with `git remote add upstream
   https://github.com/jamesondh/chimera-vocal-synth.git` if it is not already
   configured, then run `git fetch --no-tags upstream main`.
3. Read `upstreamRevision` from `PROVENANCE.json`. Inspect the commits and diff
   from that revision to `upstream/main`. If the saved revision is no longer
   its ancestor, investigate the history change instead of guessing a range.
4. Apply reviewed commits in chronological order with `git cherry-pick -x`.
   Resolve conflicts in favor of retaining this edition's functionality while
   incorporating the actual fix. Record any deliberately skipped changes.
   Preserve all prepared media, subfolder paths, the tracked WASM binary,
   portable build settings, retained MEGALOVANIA heads and solo audio fixes.
   `.github/workflows/` is not imported until the owner says so (decided on 2026-11-21, when
   the plugin workflow arrived): when a pick changes `.github/workflows/plugin.yml`, resolve the
   modify/delete conflict with `git rm` and keep upstream's change to
   `crates/chimera-plugin/plugin.yml`; a commit that only adds a workflow file (`checks.yml`,
   2026-11-23) is left out and recorded.
5. Run `bun run test`, `bun run typecheck`, `bun run verify:content` and
   `bun run build:static --base=/chimera-song-mouth/`. Follow the additional
   engine/ABI checks in `AGENTS.md` when those files change. Never bless golden
   tests merely to hide an unexplained failure. Compare media hashes with the
   pre-update manifest. Prepared songs do not automatically acquire a new
   engine's sound: re-rendering is separate work and must retain approved scores.
6. Advance `upstreamRevision` only after the range is accounted for and checks
   pass. Update this record, commit and push. Follow `DEPLOYMENT.md` to publish
   changed media/bundles before the entry page, then verify the uploaded bytes.
   If the generated site is identical, verify it is already synchronized;
   tooling-only changes do not require new song renders or changed web assets.

Since 2026-11-18 the owner's ThinkBook checks upstream once a day (a systemd user timer,
`chimera-upstream-check`, outside this repository). When upstream is ahead of
`upstreamRevision`, it starts an unattended agent that follows this procedure: import, test,
push and publish, or stop and leave a report when a test fails, a conflict needs judgment or
the word-clarity judge reads worse. Nothing in this repository runs on a schedule, and no run
re-renders recordings.
Browser checks run in the system Chromium against a local server only (Playwright's
own browser is not installed, so `tools/e2e.ts` and `tools/layout-lint.ts` need
`executablePath: "/usr/bin/chromium"` in a temporary copy); never point a headless
browser at the live site. The native tests,
content verification and static build remain available.
