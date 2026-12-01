# Keeping this edition current

Original repository: https://github.com/jamesondh/chimera-vocal-synth, branch `main`.
`PROVENANCE.json` records the last imported upstream revision and check date.
This edition began as an independent export, so its Git history has no common
ancestor with upstream. Import reviewed changes with `git cherry-pick -x`; do
not merge unrelated histories or replace this tree with an upstream checkout.

## Latest synchronization

Checked on 2026-12-01, through `3bcba2f0276c6c182e4f14b33b661cbb425c56a1`
(one first-parent commit after `1061b98`, a merge commit: `3bcba2f` (upstream PR #195), imported
with `git cherry-pick -x -m 1`; nothing left out).

What came in:

- **Lyrics: a hold mark standing alone right before punctuation now holds its note** (PR #195;
  `crates/chimera/src/phonetics/syllables.rs`, a new test in `crates/chimera/tests/syllables.rs`,
  one sentence in `docs/language-front-ends.md`). In sung lyrics a `~` or `-` by itself means
  "keep the last syllable for one more note". It counted only with a space (or the text's edge)
  on both sides, so a hold written just before a comma or full stop was dropped without a word:
  "star ~, how" was read as star, how, one syllable short, and every word after it moved one
  note early. A lone mark may now be followed by punctuation (`. , ; : ! ?`, a line end was
  already allowed, and the full-width forms `，。！？；：、`), and the phrase ends after the
  held note. A mark stuck to a word ("star~,", "~f") still holds nothing, as before.
  Measured with the engine before and after: "star ~, how", "star -, how" and "star ~。how"
  read star, how before and star, ~, how now; "star ~ , how" and "star~, how" read the same in
  both.

  It reaches lyrics typed into Sing, `chimera render notes`, `chimera syllables` and the plugin.
  Speech does not go through this code. Greek lyrics do not either: this edition's own reader
  (`src/phonetics/greek.ts`) takes every `~` or `-` outside a word as a hold and already kept
  one before a comma.

Conflicts and what was adapted: none. The pick applied clean, nothing in this edition needed
changing, no golden fixture changed (upstream changed none either), nothing under `public/`
changed and no workflow file came with it. The three files the commit touches are
byte-identical to upstream's at `3bcba2f`.

What it does to this edition's own material: nothing. No lyric text stored in this repository
has a lone mark before punctuation (searched: every string in every JSON file under `public/`,
and the source, tools, tests and docs as text; the only places are upstream's new test, its
comment and its doc sentence). As a second check, all 11,007 lyric, caption and line texts in
the 468 JSON files under `public/`, and the seven demo songs' words, were read by the engine
from before the import and by the new one, as English and as Turkish: the two outputs are
byte-identical. The prepared songs and scenes are recordings in any case: none was
re-rendered.

`src/wasm/chimera.wasm` is rebuilt (Arch `rust` and `rust-wasm` 1.99.1; sha256 in
`PROVENANCE.json`): 1,253,026 bytes, 1,065 more than before.

The sound, measured against the engine from before the import (built from `e9c7c30` in a
separate folder; its judge result file is the stored baseline, byte for byte):

- Word-clarity judge (`tools/asr/speech_wer.py`, Whisper small.en): **no clear change**,
  training 18.54 → 18.54 %, held-out 29.33 → 29.33 %. All 80 renders are byte-identical and so
  is the result file.
- The seven demo songs rendered by `chimera render song` (female) are byte-identical.
- The speed bench was not run: the change is in how lyric text is split into syllables, not in
  how a sample is computed.

Validation: 418 native tests passed (three ignored, the same three as before; one is new with
this import); 875 Bun tests across 204 files with `--timeout 60000`; typecheck; content
verification (1802 public files).

Browser checks ran in the system Chromium with software rendering against a local server, on
the single-mouth player (`?solo=1`), with the laptop in **performance** mode (load average 3
when they began, 17 to 19 while they ran, other work on the desktop):

- `tools/e2e.ts`, desktop and phone sizes: no errors. The voice ran at 48 kHz at both sizes
  (engine load 67 and 72 %), Speak said its line and fell silent, Sing sang and stopped, the
  four animal voices sounded and stopped, the video-recorder and slow-device steps passed.
  Upstream's tongue-grab check was again skipped.
- `tools/layout-lint.ts`, 270 views at 9 sizes: 104 errors and 2 warnings, the same figures as
  the quiet-machine run recorded on 2026-11-27.
  - `shift`, 95 errors: all half a pixel, the test browser's text metrics (95 on upstream's own
    tree on 2026-11-24).
  - `page-scroll` at 1728 x 808, 5 errors: Sing with the song player, 402 / 402 / 419 / 402 px
    and 414 px with a tune playing.
  - `overlap`, 4 errors: the known Speak one at 375 x 812 (two "k" labels in the gestural
    score), and the caliper label over the sung word "OF" at 768 x 1024, 1280 x 720 and
    1920 x 1080 (upstream's, comes and goes with timing; recorded since 2026-11-22).
  - The warnings: the two known duet-title ones. No `order` errors, no text under 11 px.
- The band page, a song (`?song=megalovania`), two scene pages (`hello`, `wizard-of-oz`) and
  the single-mouth player were opened on this build and on the previous one at 1440 x 900 and
  375 x 812: no console or request errors on either, and the same page heights as before
  (2275 / 4314, 2185 / 4883, 1730 / 1623, 1834 / 1747, 1227 / 2513 px).

Not tested: anything by ear; a hold before a comma typed into Sing in a browser (the new
reading was checked through the rebuilt engine outside the browser, and by upstream's test);
`chimera render notes` on such a line; the speed bench; a real phone or tablet; the plugin
beyond compiling it and its own tests; playback on the band, song and scene pages; Safari.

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
