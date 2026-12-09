# Keeping this edition current

Original repository: https://github.com/jamesondh/chimera-vocal-synth, branch `main`.
`PROVENANCE.json` records the last imported upstream revision and check date.
This edition began as an independent export, so its Git history has no common
ancestor with upstream. Import reviewed changes with `git cherry-pick -x`; do
not merge unrelated histories or replace this tree with an upstream checkout.

## Latest synchronization

Checked on 2026-12-09, through `ea1e935c3eda32424215d3104dd6d6cc9c187b93`
(twelve first-parent commits after `30f0e93`: ten plain commits, `2ef5c59` to `b9fa8c7`
(upstream's "Sing glide" work, its #222), and two merge commits, `068b9d3` (upstream PR #223)
and `ea1e935` (PR #225); imported in order with `git cherry-pick -x`, `-m 1` for the two
merges; nothing left out).

What came in. All three parts are work on upstream's instrument plugin, which this edition
carries as source but does not build or ship:

- **The plugin's Glide parameter now works in Sing** (ten commits). Until now a sung note's
  pitch always moved with a fixed 30 ms time constant. The engine's human voice gets two
  settings, `score_glide` (how fast pitch moves between scored notes, never under 30 ms) and
  `bend_glide` (how fast a pitch bend moves), and smooths the bend apart from the note's pitch
  (`bend_sm`): `crates/chimera/src/voice/human_voice.rs`, with `Engine::set_score_glide` and
  `Engine::set_bend_glide` in `engine.rs`. Only the plugin calls them
  (`crates/chimera-plugin/src/core.rs`: legato moves, melismas and key-release fallbacks follow
  Glide, detached notes and bends stay at 30 ms). The ten commits tried and removed several
  schemes on the way (`snap_f0`, a per-channel carried bend, a "settled" test); what is left is
  the above. There is no new wasm export and the website never sets a bend, so here the pitch is
  computed by the same arithmetic as before.
- **The plugin's Play mouth, tongue and throat positions are host parameters** (PR #223):
  fifteen new parameters, saved projects migrated to a second settings version, the 2D face
  read-only outside Play (`crates/chimera-plugin/`, `src/audio/pluginBridge.ts`,
  `src/ui/pluginState.ts`, `docs/plugin.md`, `tools/plugin-e2e.ts`). Three things reach the
  website's Play tab through shared components:
  - `src/ui/components/VoiceControls.tsx`: the Tongue page has a third dial, **Lateral**
    (0 to 100 %), and six dials reach further, to the engine's own limits: Lips open −0.4 to
    2.4 cm (was −0.3 to 2.2), Protrude −0.2 to 1.5 (−0.1 to 1.4), Jaw −0.1 to 2.6 (0 to 2.4),
    Root ±1.0 (±0.9), Soft palate up to 1.40 cm² (1.20), Larynx ±1.6 (±1.5).
  - `AnatomyView.tsx`, `Encoder.tsx` and `VowelMap.tsx`: a drag remembers the plugin's state
    revision and is dropped when a project is restored under it. On the website the revision
    never changes, so drags behave as before.
  - `src/ui/render/anatomy.ts`: the 2D face can be drawn without its handles (`showHandles`);
    only the plugin asks for that.
- **Version 0.2.2** (PR #225): `Cargo.toml` and `Cargo.lock`.

Conflicts: none. Twenty of the 21 files are byte-identical to upstream's at `ea1e935`;
`src/ui/store.ts` differs only by this edition's two earlier lines (the 3D face by default,
`start()` returning the engine's start). No golden fixture changed, nothing under `public/`
came with it and no workflow file.

What was adapted: nothing. The song player, the band page and the scenes do not use the Play
dials or the 2D face: they take only types from the changed components, and the 3D renderers
they draw through (`anatomy3d.ts`, `beams3d.ts`) did not change.

`src/wasm/chimera.wasm` is rebuilt (Arch `rust` and `rust-wasm` 1.99.1; sha256 in
`PROVENANCE.json`): 1,306,524 bytes, 462 more than before.

The sound, measured against an engine built from `origin/main` before the import (it
reproduced the stored judge result byte for byte):

- Word-clarity judge (`tools/asr/speech_wer.py`, Whisper small.en): **no clear change**,
  training 18.54 → 18.54 %, held-out 29.33 → 29.33 %. All 80 renders are byte-identical.
- The seven demo songs rendered by `chimera render song` (female) are byte-identical.
- The speed bench was not run: no sample is computed differently, and the pitch step gained one
  comparison and one multiplication.

Validation: 447 native tests passed (three ignored, the same three as before; the 13 new ones
are all in the plugin's `tests/core.rs`); 883 Bun tests across 206 files with
`--timeout 60000` (three new, `tests/plugin-bridge.test.ts`); typecheck; content verification
(1802 public files).

Browser checks ran in the system Chromium with software rendering against a local server,
with the laptop in **power-saver** mode (the slow case: the audio falls back to 32 kHz and the
video recorder does not finish):

- `tools/e2e.ts` on the single-mouth player (`?solo=1`), desktop and phone sizes: four errors,
  all of them the ones recorded for power-saver (the 32 kHz fallback on the desktop size, the
  can't-keep-up notice not showing in the slow-device step, and the two video-recorder steps
  giving no clip). The previously published build, run right after on a second port, gave the
  same four and the 32 kHz fallback on the phone size as well. Upstream's tongue-grab check was
  again skipped there (it needs the 2D face); the scratch check below does it on the 2D face.
- A scratch check of what changed in Play (deleted afterwards), on the new build and on the
  previously published one: with the 2D face chosen, the tongue handle grabbed before any audio
  starts the voice (48 kHz, rms 0.10 new, 0.12 previous), a drag to the top of the canvas leaves
  the tongue in the mouth and it rests at the same place on both builds; every dial on the
  Mouth, Tongue and Throat pages turned to its lowest and highest value and back: the readouts
  show the new limits above (the previous build its old ones), the Lateral dial is there on the
  new build only and reads 0 to 100 %, and the voice comes back at the same level after each
  (rms 0.106 to 0.113; silent, on both builds, only with the lips shut or the soft palate fully
  open); a drag across the vowel map moves jaw, lips and rounding by the same amounts on both
  (0.6 → 1.3 cm, 0.7 → 0.9 cm, 50 → 46 %). No console or request errors.
- A second scratch check (deleted afterwards) that the Lateral dial reaches the engine, on the
  new build: with the tongue tip pressed up against the ridge on the 2D face the mouth is shut
  (rms 0.0001); Lateral at 100 % opens the sides and the voice sounds (rms 0.075); back at 0 %
  it is silent again, at 100 % it sounds again (0.076). No console errors.
- `tools/layout-lint.ts`, nine sizes (UI components changed): 123 errors in 270 views, against
  104 on record for this laptop and browser. What they are:
  - 13 `page-scroll` at 1728x808, the thirteen figures recorded for power-saver on 2026-11-26
    (Sing 402 px; Sing running 426, 443, 426 and 438; Play 21 px six times; Speak 13 and 14): the
    can't-keep-up notice adds a line under the main button.
  - 3 large `shift` errors on Play's Vibrato dial (a readout 7.5 to 24 px lower): the same notice
    appearing mid-check, recorded on 2026-11-29. The previously published build, linted the same
    hour (`--mode play`), had six of them.
  - 107 half-pixel `shift` errors, 12 more than the 95 on record: 48 in the creature views, 4
    in Sing's and 55 in Play's, where the previously published build, linted the same hour, has
    43 (48 + 4 + 43 is the 95). The difference is the dials upstream changed: Jaw (3), Root (8)
    and the new Lateral dial (4) now show the half-pixel move at their new limits, and Protrude
    (3) no longer does. It is the test browser, as before: upstream's own untouched tree at
    `ea1e935`, built and linted in the same system Chromium (`--mode play`, 72 views), gives the
    same 55 half-pixel errors on the same dials (Breathy 3, Bright 4, False folds 3, Fry 3, Jaw
    3, Larynx 6, Lateral 4, Pitch 2, Pressed 4, Root 8, Rough 4, Rounding 4, Tip curl 3, Twang
    4), and the edition's Play views give exactly that list.
  - The Speak "k" overlap and the caliper label over a sung word, which come and go with timing,
    did not show this time.

Not tested: anything by ear; the plugin's own browser e2e (`tools/plugin-e2e.ts`) and a
plugin host (the plugin is not built or shipped by this edition; its native tests pass); the
speed bench; a real phone or tablet; Safari.

Still open from the synchronization of 2026-12-03 (`bd269c5`, English possessives read from
their stem): 20 possessives in Lose Yourself and 15 scenes are still sung the old way in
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
