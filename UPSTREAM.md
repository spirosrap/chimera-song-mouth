# Keeping this edition current

Original repository: https://github.com/jamesondh/chimera-vocal-synth, branch `main`.
`PROVENANCE.json` records the last imported upstream revision and check date.
This edition began as an independent export, so its Git history has no common
ancestor with upstream. Import reviewed changes with `git cherry-pick -x`; do
not merge unrelated histories or replace this tree with an upstream checkout.

## Latest synchronization

Checked on 2026-12-21, through `56866e80f8f6cf66b80aadcace96309f6d2f9792` (two first-parent
commits after `8f034ed`: the merges of upstream PR #239 and PR #258). Both are imported with
`git cherry-pick -x -m 1`. Nothing was left out. One file conflicted, `src/worklet/processor.ts`
(below); nothing else was adapted.

**Pushed, but not published, like the imports of 2026-12-18 and 2026-12-19.** The live site is still
not a build of this repository: it is `85bf472` plus one change to `src/ui/components/BandPage.tsx`
(the band page opens from the score alone and fetches the recordings when Play or Download is
pressed), built and published on 2026-12-13 from a checkout on the owner's Mac mini
(`~/Projects/chimera-song-mouth`), where the change and its check, `tools/band-loading.mjs`, are
uncommitted. Checked early in this run: the live entry page and the mini's uncommitted diff were
the same bytes as on 2026-12-18. The laptop rebooted partway through the run, and the resumed run
was told not to touch the live site or the Mac, so neither was checked again after that. Before the
next publish, commit that change or decide to drop it.

What came in:

- **Long Speak and Sing plans are no longer cut at 4,000 gestures** (PR #239). Upstream's worklet
  wrote at most 4,000 gesture records a schedule message and dropped the rest without counting it, so
  long text went silent partway (80 sentences of IPA stopped after about 148 s of 233 s). Now the
  message schedules the first 4,000 and the worklet schedules the rest a piece (at most 4,000) a
  render quantum, each on the first piece's offset (`schedulePiece` in `src/wasm/wire.ts`). A stop, a
  replacing plan, a body change or a stopped beat drops what is still to come, and a Vibrato change
  reaches it. In Rust, `Engine::schedule` takes at most 4,000 gestures a call and no more than the
  score has room for (`GestureScore::room`, 16,384), and counts the rest as dropped; two new wasm
  exports, `engine_score_room` and `engine_refuse`. The record layout is unchanged. Upstream's own
  tests: `crates/chimera/tests/engine.rs`, a unit test in `engine.rs`, `tests/live-control.test.ts`,
  `tests/wasm-engine.test.ts`.
- **The /f/ click test judges /f/ only, with a spike measure beside the ratio** (PR #258,
  `crates/chimera/tests/consonant_artifacts.rs`, and an entry in `docs/hill-climb/log.md`, added
  after this edition's own entries). No engine change. The test passes here with this edition's
  clear-speech vowel lengths, with no change.

**The conflict: this edition already had its own fix for the same cut.** Since the export
(`b4814b3`), `processor.ts` scheduled a whole plan inside the message, looping over it 4,000
records at a time on one clock ("a whole imported song can need more"). Upstream's scheduling
replaces that loop. The edition's `rendering` message (the song player pauses the live solver
while prepared audio plays) is kept, so the file differs from upstream's only by those lines.
Checked with the edition's `tests/song-worklet.test.ts`, which sends 4,000 padding gestures plus a
sung note through the real processor and wasm. It passes, and it fails (peak 0 where the note
should sound) when the pieces after the first are not fed, so it covers the resolution. For the
website, the only difference is when the rest of a long plan reaches the score: over the next
render quanta instead of all at once in the message handler. The score's limit of 16,384 gestures
is the same as before. The band page's offline renderer (`src/band/render.ts`) calls
`engine_schedule` 4,000 gestures at a time on an empty score, so the new limits do not change what
it renders. Past the score's room the old engine dropped those gestures too.

**Sound unchanged.** `bun run wasm` grew the engine by 153 bytes (1,345,369 → 1,345,522; sha256 in
`PROVENANCE.json`), and a clean recompile gives the same bytes. Engine source changed, so the
word-clarity judge ran: **no clear change**, 18.54 % training and 29.33 % held-out, the same as
before. All 80 judge renders and the seven demo songs (`chimera render song`) are byte-identical to
the pre-import engine's. The judge and render comparison ran before the reboot; their scratch files
were lost with `/tmp`, and they were not run again, because the engine bytes are unchanged.

Validation, rerun after the reboot: 500 native tests passed (three new, all upstream's; three
ignored, the same three as before); 901 Bun tests across 208 files with `--timeout 60000` (900
before), in three parallel groups; typecheck; content verification (1802 public files).

Browser checks ran in the system Chromium (159) with software rendering against a local server,
with the laptop in **power-saver** mode (the slow case):

- `tools/e2e.ts` on the single-mouth player (`?solo=1`), desktop and phone sizes: two errors, the
  known 32 kHz fallback at both sizes. The three others in the last record (the two video-recorder
  steps and the can't-keep-up warning on the simulated slow device) passed this time; they come and
  go. Upstream's tongue-grab check was skipped again. The run that started before the reboot was cut
  off; this is the repeat.
- `tools/layout-lint.ts`, nine sizes: 127 errors in 270 views, against 123 and 126 in the last
  two records, all of kinds already on record: 107 half-pixel `shift` errors (105 and 107 on record),
  the 13 `page-scroll` figures on record at 1728x808, and 7 larger `shift` errors, a readout 7 to 7.5
  or 42 px lower, which is the can't-keep-up notice appearing mid-check. Sizes ran two at a time;
  1024x768 lost its browser that way and completed when run again alone.

Not tested: a Speak or Sing plan over 4,000 gestures (about 2.5 minutes of speech) in a real browser;
upstream checked it by hand, and here only the Bun tests that drive the real processor cover it. Also
not tested: the speed bench (scheduling is not on the render path), any plugin host, a real phone or
tablet, Safari.

Still open from the synchronization of 2026-12-19 (`8f034ed`): `tools/plugin-e2e.ts` does not pass on
this edition and did not before (the plugin opens `/`, the band page; at `/?solo=1` it stops at the
first key press). It matters only if someone builds the plugin from this repository.

Still open from the synchronization of 2026-12-18 (`ee2eb02`; its full record is
`git show 8a26a78:UPSTREAM.md`): **Spanish is spoken with this edition's clear-speech vowel lengths,
which upstream did not tune it for**, as Finnish is (a test sentence takes 4.36 s here against 3.31 s
upstream, and stressed and unstressed vowels come out equally long); nobody has listened to it.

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
