# Keeping this edition current

Original repository: https://github.com/jamesondh/chimera-vocal-synth, branch `main`.
`PROVENANCE.json` records the last imported upstream revision and check date.
This edition began as an independent export, so its Git history has no common
ancestor with upstream. Import reviewed changes with `git cherry-pick -x`; do
not merge unrelated histories or replace this tree with an upstream checkout.

## Latest synchronization

Checked on 2026-12-26 (unattended daily run), through
`c485e8a41a0cd94e20a3e6eae13338d3630537df`: two first-parent commits after `0a48947`, the merges of upstream PRs #265 and
#266, imported with `git cherry-pick -x -m 1`.

What came in, both speed only:

- **The airway keeps what unchanged geometry gives the solver between steps** (`airway/network.rs`,
  `hold_geometry`): parts of the tube that stand still in a block are no longer worked out again on
  every step. `area`, `amin` and `dx` are now read through methods. New test `held_geometry.rs`.
- **One very long Turkish word is planned in linear time** (`phonetics/turkish.rs`), with tests in
  `long_word.rs`.

No conflicts, and nothing was adapted: all six files are byte-identical to upstream's. No golden
fixture and no public file changed. In the built site only the engine differs from the previous
publish once the hashes in file names are ignored.

Engine: 1,402,159 bytes, 2,310 more. The sound is unchanged, shown against the engine before the import:

- Byte-identical renders: the 80 judge sentences, seven demo songs, English, Turkish, Finnish,
  Spanish and Mandarin speech, and the four animals.
- 104,179 readings identical: 20,000 made-up Turkish words, spoken and sung, and every stored
  `lyrics` or `text` string in the 468 public JSON files (up to 20 MB each).
- Word-clarity judge: NO CLEAR CHANGE, 18.54 % training and 29.33 % held-out, as before.
- Speed bench, four alternating runs each in power-saver, median share of one core: 37.7 to 31.7 % at double
  rate, 15.9 to 14.5 % at single rate.

Results: 528 native tests passed (3 ignored, as before); 910 Bun tests passed; typecheck; content
check (1802 files).

Browser checks, system Chromium against a local preview, laptop in power-saver:

- `tools/e2e.ts` on `?solo=1`, desktop and phone (tongue-grab step skipped as always): six errors.
  Five are on record for this machine: the slow-device warning, the 32 kHz fallback on both sizes, and Record
  video offering no clip, twice. The sixth, "the song wasn't sounding when Record video was
  pressed", reads the level once, 2.5 s in, and got 0.0046 against its limit of 0.005. Read about
  every half second in four songs on each build, the song sounds on both and both dip to 0.005
  between words. Speak, Sing, the tunes and the animal voices sounded and stopped.
- Layout lint, nine sizes: 122 errors (127 last time), the kinds on record: 106 half-pixel `shift`,
  4 readouts moved further, 12 `page-scroll` at 1728x808.

Not run: `tools/plugin-e2e.ts` (fails on this edition with or without an import), recording a video,
a real phone, Safari.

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
