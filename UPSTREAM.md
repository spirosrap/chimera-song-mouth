# Keeping this edition current

Original repository: https://github.com/jamesondh/chimera-vocal-synth, branch `main`.
`PROVENANCE.json` records the last imported upstream revision and check date.
This edition began as an independent export, so its Git history has no common
ancestor with upstream. Import reviewed changes with `git cherry-pick -x`; do
not merge unrelated histories or replace this tree with an upstream checkout.

## Latest synchronization

Checked on 2026-12-07, through `30f0e9377bfe58ef5c90a3efe5e08bbfd3eb04ef`
(one first-parent commit after `bd269c5`, a merge commit: `30f0e93` (upstream PR #194, two
commits by an outside contributor), imported with `git cherry-pick -x -m 1`; nothing left out).

What came in:

- **Sing's Vibrato dial now reaches the note being held** (PR #194, upstream issue #168). Sing
  writes the vibrato depth into each note's own vibrato gesture, so turning the dial only took
  effect from the next note on. Now a new depth replaces the target of every vibrato gesture
  already scheduled, the sounding one included: `GestureScore::set_vibrato`
  (`crates/chimera/src/control/score.rs`), `Engine::set_sung_vibrato` (`engine.rs`), a new
  wasm export `engine_set_sung_vibrato` (`crates/chimera-wasm/src/lib.rs`), a `sungVibrato`
  worklet message (`src/worklet/protocol.ts`, `processor.ts`), `AudioEngine.setSungVibrato`
  and one line in `src/ui/singing.ts`'s `setVibrato`. The plugin does the same for its vibrato
  parameter in Sing mode (`crates/chimera-plugin/src/core.rs`). Two new tests:
  `crates/chimera/tests/live_vibrato.rs` and a case in `crates/chimera-plugin/tests/core.rs`.
- Nothing is computed differently until the dial is turned: no plan, rendered file or golden
  fixture changes.

Conflicts: none. The six Rust files are byte-identical to upstream's at `30f0e93`; the four
TypeScript files differ from upstream's only by this edition's earlier code. No golden
fixture changed, nothing under `public/` came with it and no workflow file.

What was adapted: nothing. This edition's song player is not affected: it renders a song in a
worker and plays the finished samples while the live solver is paused, so the dial does not
reach a song that is already playing, as before. A built-in tune sung live (the Tune menu's
Sing button) is scheduled as gestures and does now take a new depth mid-tune, as upstream's
does.

`src/wasm/chimera.wasm` is rebuilt (Arch `rust` and `rust-wasm` 1.99.1; sha256 in
`PROVENANCE.json`): 1,306,062 bytes, 233 more than before.

The sound, measured against an engine built from `origin/main` before the import (it
reproduced the stored judge result byte for byte):

- Word-clarity judge (`tools/asr/speech_wer.py`, Whisper small.en): **no clear change**,
  training 18.54 → 18.54 %, held-out 29.33 → 29.33 %. All 80 renders are byte-identical.
- The seven demo songs rendered by `chimera render song` (female) are byte-identical.
- The speed bench was not run: no sample is computed differently.

Validation: 434 native tests passed (three ignored, the same three as before; two are new
with this import); 880 Bun tests across 205 files with `--timeout 60000`; typecheck; content
verification (1802 public files).

Browser checks ran in the system Chromium with software rendering against a local server,
with the laptop in **performance** mode:

- `tools/e2e.ts` on the single-mouth player (`?solo=1`), desktop and phone sizes: no errors,
  48 kHz. Upstream's tongue-grab check was again skipped.
- A scratch check of the change itself (deleted afterwards): in Sing, a held note with the
  Vibrato dial at 0, then the dial set to 80 while the note still sounds, the pitch read from
  the engine's telemetry over 1.5 s each. The new build: 14.4 cents of spread, then 160.4
  cents. The previously published build, same check: 13.8, then 10.3 cents (the dial reached
  only the next note). No console or request errors, 48 kHz.
- `tools/layout-lint.ts`, nine sizes (a UI script changed): 104 errors in 270 views, the same
  set recorded for this laptop and browser on 2026-11-27 and 2026-12-01: 95 `shift` (half-pixel
  readout moves, which upstream's own tree also shows in the system Chromium), 5 Sing
  `page-scroll` at 1728x808 (402, 402, 419, 402 and 414 px, the song player's height), the
  Speak "k" overlap at 375x812, and the caliper label over the sung word "OF" in "sing
  (running), a tune" (here at 1280x720, 1366x768 and 1440x900; it comes and goes with timing).
  Nothing new.

Not tested: anything by ear; the plugin's own browser e2e (`tools/plugin-e2e.ts`) and a
plugin host (the plugin is not built or shipped by this edition; its native tests pass); the
speed bench; a real phone or tablet; Safari.

Still open from the previous synchronization (2026-12-03, `bd269c5`, English possessives read
from their stem): 20 possessives in Lose Yourself and 15 scenes are still sung the old way in
their recordings, and a re-render is the owner's to ask for. The list is in this file as of
commit `715ecb2` (`git show 715ecb2:UPSTREAM.md`).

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
