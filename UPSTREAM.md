# Keeping this edition current

Original repository: https://github.com/jamesondh/chimera-vocal-synth, branch `main`.
`PROVENANCE.json` records the last imported upstream revision and check date.
This edition began as an independent export, so its Git history has no common
ancestor with upstream. Import reviewed changes with `git cherry-pick -x`; do
not merge unrelated histories or replace this tree with an upstream checkout.

## Latest synchronization

Checked on 2026-12-30 (unattended daily run), through
`f277ac47d98cca339132dc56a615e78a8b7dd9c8`: three first-parent commits after `f58c5e2`, the merges of upstream PRs #283,
#284 and #285, imported with `git cherry-pick -x -m 1`. No conflicts.

What came in:

- **/l/ before closed lips, for every voice** (#283, `anatomy/human.rs`, `voice/human_voice.rs`): the air beside the tongue
  in an L stops when the lips close ("help", "apple"). Only California English had this before. The same change makes the
  engine move the mouth at least every 2 ms at device rates below 32 kHz; at 32 kHz and up that part changes nothing.
- **A page left open across a deploy** (#285, `ViewBoundary.tsx`, `App.tsx`, `AudioEngine.ts`): the single-mouth app fetches
  its 3D view and keeps a copy of the audio worklet 1.5 s after it opens, and a view that cannot load says so on its own
  screen instead of blanking the page. This site keeps old hashed files on the server, so it was less exposed than upstream's.
- **A test limit** (#284): the 16 s beat test may take 30 s.

Adapted: `tools/e2e.ts` only. Its new deploy steps open the app at `?solo=1` under the folder given, and start from the flat
view, because this edition opens in 3D and upstream does not. The band and scene pages are not wrapped in `ViewBoundary`.

Sound, old engine against new: 64 of the 80 judge renders are byte-identical. The other 16 keep their length, with the level
within 0.002 dB; six have one 50 ms window that moves more than 3 dB (up to 24 dB, at the lip closure). Of the demo songs
only Daisy Bell and Made of Air change (at most 2 dB in a window). The Turkish, Finnish, Spanish and Mandarin renders and the
animals are identical. Prepared recordings were not re-rendered and keep the old /l/.
Word-clarity judge: no clear change, training 18.54 → 18.54 %, held-out 29.33 → 29.67 % (one word).
`geometry.json` came with #283 and applied as it was, since this edition's copy equalled upstream's; nothing was blessed here.
The engine is 1,698,358 bytes (174 fewer).

Results: 732 native tests passed (3 ignored, as before); 925 Bun tests passed (one, in `country-roads-phrasing.test.ts`, hit
its own 15 s limit beside the native build and passed alone); typecheck; content check (1802 files).

Browser checks, system Chromium against a local preview, laptop in power-saver:

- `tools/e2e.ts` on `?solo=1`, run in parts, two at a time (tongue-grab step skipped as always). The new deploy steps pass.
  Six errors, all of kinds seen before: the 32 kHz fallback on both sizes, Record video offering no clip (twice), and two of
  timing. The can't-keep-up warning was not up yet at the test's 10 s look: it appears after 10.4 to 11.1 s on this build and
  on the previous one, four runs each. A tune still sounded after Stop on the phone size once: a separate check went silent
  four times of four on both builds, with clicks taking about 1.8 s.
- A scratch check: the song player sings with the kept worklet, and the band page and a scene page open without errors.
- Layout lint, nine sizes: 139 errors in 35 views a size (137 last time), the kinds on record: 110 half-pixel `shift`, 17
  readouts moved further (7 to 42 px, the slow-device notice line), 12 `page-scroll` at 1728x808.

Not run: the speed bench, `tools/plugin-e2e.ts` (fails on this edition with or without an import), recording a video, a real
phone, any Safari. Nobody has listened to the new /l/ here; upstream's owner kept it by ear, on speech only.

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
