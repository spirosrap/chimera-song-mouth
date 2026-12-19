# Keeping this edition current

Original repository: https://github.com/jamesondh/chimera-vocal-synth, branch `main`.
`PROVENANCE.json` records the last imported upstream revision and check date.
This edition began as an independent export, so its Git history has no common
ancestor with upstream. Import reviewed changes with `git cherry-pick -x`; do
not merge unrelated histories or replace this tree with an upstream checkout.

## Latest synchronization

Checked on 2026-12-19, through `8f034ed2de5784b20a523e48aa6bf4bfbab82e59` (one first-parent
commit after `ee2eb02`: the merge of upstream PR #217). It is imported with
`git cherry-pick -x -m 1`. Nothing was left out, nothing conflicted and nothing was adapted.

**Pushed, but not published, and the import of 2026-12-18 (Spanish in Speak and Sing) isn't
published either.** The live site is not a build of this repository: it is `85bf472` plus one change
to `src/ui/components/BandPage.tsx` (the band page opens from the score alone and fetches the
recordings when Play or Download is pressed), built and published on 2026-12-13 from a checkout on
the owner's Mac mini (`~/Projects/chimera-song-mouth`), where the change and its check,
`tools/band-loading.mjs`, are uncommitted. Publishing a build of this repository would take that
change off the site. Checked again on 2026-12-19: the live entry page and the uncommitted change are
the same bytes as the day before. Before the next publish, commit that change or decide to drop it.

What came in, all of it in the plugin, which this edition does not build or ship:

- **A controller or DAW can set the plugin's pitch bend range with RPN 0** (CC 101 and 100 at 0, CC 6
  semitones, CC 38 cents). Before, only the Bend Range parameter moved the wheel's range, and an MPE
  note channel was fixed at ±48 semitones. The wheel's range and the MPE note channels' range are kept
  apart, so switching MPE goes back to the one set in that mode; an NRPN, the null RPN or Reset All
  Controllers (CC 121) stops data entry changing it. `crates/chimera-plugin/src/core.rs`, `lib.rs`,
  their tests, and `docs/plugin.md`, which lists the limits (VST3 needs the controllers a block apart).

The plugin crate and `docs/plugin.md` are byte-identical to upstream's, but for this edition's lines in
`build.rs` that keep `band/` and `scenes/` out of the plugin.

**The website and the sound are unchanged.** `bun run wasm` gives the same bytes as before (1,345,369;
the sha256 in `PROVENANCE.json` stands), and the site built with the import is byte-identical to one
built from `8a26a78`, all 1,830 files. So the word-clarity judge was not run: nothing under
`crates/chimera/src` changed, and 18.54 % training and 29.33 % held-out stand.

Validation: 497 native tests passed (nine more than before, all the plugin's; three ignored, the same
three as before); 900 Bun tests across 208 files with `--timeout 60000`, in three parallel groups and
one file alone; typecheck; content verification (1802 public files).

Browser checks ran in the system Chromium with software rendering against a local server, with the
laptop in **power-saver** mode (the slow case):

- `tools/e2e.ts` on the single-mouth player (`?solo=1`), desktop and phone sizes: five errors, all
  known ones for power-saver: the 32 kHz fallback at both sizes, the two video-recorder steps giving
  no clip, and the can't-keep-up warning not showing on the simulated slow device, which comes and
  goes. Upstream's tongue-grab check was skipped again.
- `tools/layout-lint.ts`, nine sizes: 123 errors in 270 views, against 126 and 123 in the last two records.
  105 half-pixel `shift` errors (107 on record), 13 `page-scroll` at 1728x808 (the figures on record),
  and 5 larger `shift` errors, a readout 7.5 or 24 px lower, which are the can't-keep-up notice
  appearing mid-check. Sizes ran two at a time; 1728x808 died on a screenshot timeout that way and was
  run again alone.
- `tools/plugin-e2e.ts`, tried here for the first time: **it does not pass on this edition, and did
  not before the import.** The plugin opens the page at `/`, which is the band page here, so the
  player's top bar never appears (`src/ui/App.tsx` wants `?solo`). Pointed at `/?solo=1` it passes 16
  checks and stops when the first on-screen key is pressed, because the page has no telemetry at that
  moment; the cause was not traced. A harness built from the crates of `8a26a78` gives the same 16 and the
  same stop. It matters only if someone builds the plugin from this repository.

Not tested: a controller, a DAW or any plugin host sending RPN 0; a real phone or tablet; Safari.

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
