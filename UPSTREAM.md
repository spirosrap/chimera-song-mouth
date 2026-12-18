# Keeping this edition current

Original repository: https://github.com/jamesondh/chimera-vocal-synth, branch `main`.
`PROVENANCE.json` records the last imported upstream revision and check date.
This edition began as an independent export, so its Git history has no common
ancestor with upstream. Import reviewed changes with `git cherry-pick -x`; do
not merge unrelated histories or replace this tree with an upstream checkout.

## Latest synchronization

Checked on 2026-12-18, through `ee2eb0281ac72d1f1dda711ede810908f28b05dc`
(twelve first-parent commits after `ea1e935`: five plain commits, `ec67948`, `101e8cc`, `5510800`, `13292ea` and `7580c2d`, and seven merge commits,
`83c104e` (upstream PR #231), `f462be2` (#205), `3956a30` (#237), `78184b4` (#218), `5a08b94`
(#245), `aa7f2d0` (#81) and `ee2eb02` (#166)). Eleven are imported in order with
`git cherry-pick -x`, `-m 1` for the merges. **One is left out: `7580c2d`**, which only changes
`.github/workflows/checks.yml` (workflow files are not imported until the owner says so).

**Pushed, but not published.** On 2026-12-18 the live site was not the build of `origin/main`: it
was `origin/main` plus one change to `src/ui/components/BandPage.tsx` (the band page opens from the
score alone and fetches the recordings when Play or Download is pressed), built and published on
2026-12-13 from a checkout on the owner's Mac mini (`~/Projects/chimera-song-mouth`) where the change
and its check, `tools/band-loading.mjs`, are uncommitted. Publishing a build of this repository
would have taken that change off the site, so nothing was uploaded. With file-name hashes set
aside, `BandPage` is the only bundle in which the live site differs from the build of `85bf472`. The
change applies to this tree without conflicts, and the two together build and typecheck; that
combination was not run in a browser. Before the next publish, commit that change or decide to drop it.

What came in:

- **Spanish in Speak and Sing** (PR #81): a fourth chip, ES, beside EN, TR and FI, and, while it is
  chosen, an Accent menu with Neutro, Rioplatense and Castellano. Spelling rules, no dictionary
  (`crates/chimera/src/phonetics/spanish.rs`), Spanish syllables in `syllables.rs`, seven falling
  diphthongs (`ai au ei eu oi ou ui`) in the planner, `chimera render spanish`, `"lang": "es"` in
  `render notes`. An /l/ before a stop lets its sides close (`lateral_release`, Spanish only), and
  Spanish's unaspirated stops don't lengthen the vowel after them.
- **Speak's Stop, and leaving the tab or changing the body, now also stop a line that is still
  waiting** for the audio or the dictionary (PR #237; `src/ui/speech.ts`, `store.ts`).
- **English words given with a curly apostrophe or opening quote** directly to the word reader are
  read like the straight ones ("silicon’s" was spelled out by rule; PR #205). Speak and Sing already
  normalised the apostrophe.
- **One very long word no longer freezes the page** (PR #245; its durations were worked out in
  quadratic time; the answer is the same).
- **The spectrum's F1, F2 and F3 labels no longer write over each other** (PR #166, `SpectrumView.tsx`).
- **`tools/musicxml-to-notes.ts`** stops or warns on segno, coda and jump marks, caps a runaway
  repeat count and cleans control characters out of what it prints (PR #218).
- **The plugin** (not built or shipped by this edition): a Bend Range parameter (0 to 24 semitones),
  bends at 30 ms whatever Glide says, the page's letter keys left to the host on macOS, version 0.2.3
  (four commits and PR #231). It brings one engine line the website runs too: the glottis's phase
  moves at most half a cycle a sample (`sources/glottis.rs`), which no pitch the website can ask for
  reaches.

Conflicts, three, all in PR #81: `README.md` keeps the edition's text; `.gitignore` keeps the
edition's file (upstream's three lines name scratch notes under `out/`, which it already ignores);
`src/wasm/engine.ts` keeps this edition's Greek reader first and takes the new `lang` and `dialect`
arguments, which are passed on for the Latin-script words inside a Greek line. Every other file of
the range is byte-identical to upstream's or differs only by this edition's earlier lines. No golden
fixture changed and nothing under `public/` came with it.

What was adapted: three native tests that came with PR #81, in their own commit; no engine code.

- `tests/aspiration.rs` and `tests/spanish.rs`: the 20 ms a stressed vowel gets back after a
  voiceless stop is 28 ms here (clear-speech lengths, stressed x 1.4; exact to 1e-9).
- `tests/affricates.rs`, the closure of /tʃ/: the edition's longer vowel moves the sound to another
  place in the 10 ms frames it is measured in. Moved 1 ms at a time over a whole frame, upstream's
  own untouched engine fails its limits too (male "ˈatʃa" reads a closure of 0 or 10 ms at four of
  ten places, "ˈantʃo" a frication of 40 ms at two to four). Each word now starts where its sound
  falls at the place upstream's does; the limits are upstream's. This edition's engine gives the
  same figures before and after the import.

For the owner to decide, as with Finnish: **Spanish is spoken with this edition's clear-speech vowel
lengths, which upstream did not tune it for.** Measured on "El país luchaba por mantener un caldo
caliente." and "Cada sonido es aire que pasa por una garganta.": 4.36 and 4.31 s here against 3.31
and 3.17 s upstream; in the first, stressed and unstressed vowels both average 175 ms (upstream 125
and 103), so the stress is carried by pitch and loudness more than by length.

`src/wasm/chimera.wasm` is rebuilt (Arch `rust` and `rust-wasm` 1.99.1; sha256 in
`PROVENANCE.json`): 1,345,369 bytes, 38,845 more than before.

The sound, measured against an engine built from `origin/main` before the import (it reproduced the
stored judge result):

- Word-clarity judge (`tools/asr/speech_wer.py`, Whisper small.en): **no clear change**, training
  18.54 → 18.54 %, held-out 29.33 → 29.33 %. All 80 renders are byte-identical.
- The seven demo songs (female) and a Turkish, a Finnish and an IPA render are byte-identical.
- Every text stored in the JSON files under `public/` (18,131) is read the same by both engines, in
  Sing and in Speak, and all 436 sung parts give the same gestures. No stored phone is one of the new
  diphthongs.
- Speed bench, four runs each, alternated: 34.8 to 34.9 % of a core before, 34.8 to 36.7 % after.

Validation: 488 native tests passed (three ignored, the same three as before); 900 Bun tests across
208 files with `--timeout 60000`, run in three parallel groups: 898 passed there, and two that hit
their own 15 s limit on the loaded machine ("prepared drum attacks…", "Apricots has one short
aligned clap…") passed when run alone; typecheck; content verification (1802 public files).

Browser checks ran in the system Chromium with software rendering against a local server, with the
laptop in **power-saver** mode (the slow case):

- `tools/e2e.ts` on the single-mouth player (`?solo=1`), desktop and phone sizes: four errors, all
  known ones for power-saver (the 32 kHz fallback at both sizes, the two video-recorder steps giving
  no clip). Upstream's tongue-grab check was skipped again.
- A scratch check (deleted afterwards) of Spanish at 1280x800 and 375x812: the chips and the Accent
  menu fit and nothing scrolls sideways; "llave" is written ʝˈaβe, ʃˈaβe and ʝˈaβe in the three
  accents; Sing splits "El país luchaba, la llave" into el-pa-ís-lu-cha-ba-la-lla-ve and a held key
  sounds; language, accent and words are kept after a reload; going back to EN takes the menu away.
  Leaving Speak while its dictionary was held back: nothing was said. No console or request errors.
  Five of the six spoken words were heard; the sixth was silent, see the next point.
- A line spoken just as the slow laptop's audio rebuilds itself at 32 kHz is lost. It is not new: with
  presses timed to the rebuild the previous build lost two of four first lines (this build one, and
  most of another), and once the audio had settled both said every line (12 of 12 each).
- `tools/layout-lint.ts`, nine sizes: 126 errors in 270 views, against 123 on record. 107 half-pixel
  `shift` errors (48 creature views, 4 Sing, 55 Play) and 13 `page-scroll` at 1728x808, both exactly
  the figures on record; 6 larger `shift` errors (three on record) are the can't-keep-up notice
  appearing mid-check, a readout 7.5, 24 or 42 px lower, as recorded on 2026-11-29 and 2026-12-09.

Not tested: anything by ear (nobody has listened to the Spanish); the plugin's browser e2e and a
plugin host; a real phone or tablet; Safari.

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
