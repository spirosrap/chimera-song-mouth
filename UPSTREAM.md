# Keeping this edition current

Original repository: https://github.com/jamesondh/chimera-vocal-synth, branch `main`.
`PROVENANCE.json` records the last imported upstream revision and check date.
This edition began as an independent export, so its Git history has no common
ancestor with upstream. Import reviewed changes with `git cherry-pick -x`; do
not merge unrelated histories or replace this tree with an upstream checkout.

## Latest synchronization

Checked on 2026-12-03, through `bd269c5d13e9dd04c099eec5fff769ccc5f52c43`
(one first-parent commit after `9ce7771`, a merge commit: `bd269c5` (upstream PR #187, five
commits by an outside contributor), imported with `git cherry-pick -x -m 1`; nothing left out).

What came in:

- **English possessives that are not in the dictionary are read from their stem** (PR #187;
  `crates/chimera/src/phonetics/english.rs`, one new test in `tests/english.rs`). Until now a
  word like "chimera's" or "browser's" fell through to the letter-by-letter rules and came
  out garbled. Now the stem is looked up and `'s` / `s'` is added as /s/, /z/ or /ɪz/, by the
  stem's last sound. Nothing else about English changes: of the 35,851 distinct words in this
  repo's stored texts, sources and docs, 328 are read differently, every one a possessive or
  an `'s` contraction. It reaches Speak, typed Sing lyrics, the song player, the CLI and the
  plugin.

Conflicts: none. Both files the commit touches are byte-identical to upstream's at `bd269c5`.
No golden fixture changed, nothing under `public/` came with it and no workflow file.

What was adapted, in the commit after the pick: **one prepared song's score, on the owner's
word.** The unattended run of this morning stopped here, because curing the one failing test
meant changing a song another session had made; the owner then said to bring everything in
even where it changes songs already in the library (2026-12-03).

- `tests/lose-yourself.test.ts` checks that the lead melody of
  `public/band/lose-yourself/arrangement.json` has one note per syllable of its lyrics. The
  old engine read "Failure's" (at 4:03.65) by letter rules as three syllables, Fai-lu-re's;
  the new one reads it from its stem as two, Fai-lure's. That left 1008 notes over 1007
  syllables, the 160 notes from 243.97 s to the end pointing one syllable late.
- The score follows the engine: the word's third note (number 848, at 243.97 s) is now a held
  note of "-lure's" (`"lyricIndex":847,"hold":true`, the same way the House of the Rising Sun
  score writes a held syllable), and the 159 later notes point one syllable lower. Times,
  pitches, lyrics, phones, the lyric video's words and everything else in the file are
  unchanged, and so are the recording and its mouth track. `MEDIA-MANIFEST.json` carries the
  file's new size and hash.
- The test states the new count (1008 notes, 1007 syllables, one hold at note 848, and that
  syllables 846 and 847 spell "Failure's"). It still fails if any other note and syllable
  drift apart.

What a visitor notices of the score change: nothing, as far as the code shows. The Lose
Yourself page shows its words from the lyric video's own timed word list, plays the recorded
voice, and its Render button rebuilds the voice from the stored phones, not from the note
numbers (`planPart` takes the `performance` path). The note numbers are read by the band
head's mouth words, the performance roll and the plain melody planner, none of which that
page uses.

What else it does to this edition's own material. All 762 stored lyrics (386 melodies) were
read with the engine from before and the new one:

- 32 are read differently, in Lose Yourself and 15 scenes.
- The syllable count changes in three: Lose Yourself (1008 → 1007, cured above),
  `britney-toxic` (329 → 327, "tongue's" 3 → 1) and `gecs-doritos-fritos` (334 → 337,
  "reality's" 3 → 4). The two scenes' melodies have 54 and 48 notes covering only the opening
  syllables, well before the changed word (syllables 75 and 281), so nothing shifts there and
  their tests pass unchanged.
- **The recordings still sing these possessives the old way.** No prepared song or scene was
  re-rendered. Of the 21 changed lyric words, 20 are stored in the recordings' phone lists in
  the old letter-rule reading (one, "been's" in `ok-go-love`, could not be told apart):

  | Recording | Word | Sung as | Now read as |
  |---|---|---|---|
  | `land-confusion` | danger's | dæŋgɚs | deɪndʒɚz |
  | `britney-toxic` | tongue's | tɑŋgʌɛs | tʌŋz |
  | `gecs-doritos-fritos` | reality's | ɹilaɪtaɪs | ɹiælətiz |
  | `lose-yourself` | failure's | feɪlɚɛs | feɪljɚz |
  | `lose-yourself` | monotony's | moʊnoʊtoʊnaɪs | mənɑtəniz |
  | `lose-yourself` | soul's | saʊls | soʊlz |
  | `total-eclipse` | forever's | fɔɹɛvɚs | fɚɛvɚz |
  | `rina-xs` | laughter's | lɔtɚs | læftɚz |
  | `ren-animal-flow` | shoulder's | ʃaʊldɚs | ʃoʊldɚz |
  | `sia-chandelier` | Lionel's | lɪoʊnɛls | laɪənəlz |
  | `houdini` | Shady's, RuPaul's | ʃeɪdaɪs, ɹupɔls | ʃeɪdiz, ɹupɑlz |

  The rest are smaller (a final s that should be z: "trailer's", "floor's", "intruder's",
  "momma's", "trashy's", "him's", "bag's", "bad's"). "Santiago's" in the A Few Good Men
  dialogue text is also read differently now; how that recording says it was not checked.
  A re-render of any of these with its own tools would sing the word the new way; that is
  the owner's to ask for.

`src/wasm/chimera.wasm` is rebuilt (Arch `rust` and `rust-wasm` 1.99.1; sha256 in
`PROVENANCE.json`): 1,305,829 bytes, 1,511 more than before.

The sound, measured against an engine built from `origin/main` before the import (it
reproduced the stored judge result byte for byte):

- Word-clarity judge (`tools/asr/speech_wer.py`, Whisper small.en): **no clear change**,
  training 18.54 → 18.54 %, held-out 29.33 → 29.33 %. All 80 renders are byte-identical. The
  judge's sentences contain no affected word.
- The seven demo songs rendered by `chimera render song` (female) are byte-identical. A
  sentence with possessives renders differently, as intended.
- The speed bench was not run: no sample is computed differently.

Validation: 432 native tests passed (three ignored, the same three as before; one is new
with this import); 880 Bun tests across 205 files with `--timeout 60000`; typecheck; content
verification (1802 public files).

Browser checks ran in the system Chromium with software rendering against a local server,
with the laptop in **performance** mode:

- `tools/e2e.ts` on the single-mouth player (`?solo=1`), desktop and phone sizes: no errors,
  48 kHz. Upstream's tongue-grab check was again skipped.
- Typed into Speak: "The chimera's voice is in the browser's tab. Failure's not an option."
  is shown as `/ðə tʃɪmˈɛɹəz vˈɔɪs ɪz ɪn ðə bɹˈaʊzɚz tˈæb | fˈeɪɫjɚz nɑɾ ən ˈɑpʃən/`, sounds
  (0.11 RMS) and falls silent. No console or request errors.
- The Lose Yourself page (`?song=lose-yourself`) with the changed score, at 1440 x 900 and
  375 x 812: it loads, shows its title, starts playing (the button turns to Pause) and gives
  no console or request errors; 1783 and 1913 px high.
- The band page, another song (`?song=megalovania`), two scene pages (`hello`,
  `wizard-of-oz`) and the single-mouth player were opened at the same two sizes: no console
  or request errors, and the page heights recorded on 2026-12-02 (2275 / 4314, 2185 / 4883,
  1730 / 1623, 1834 / 1747, 1227 / 2513 px).
- `tools/layout-lint.ts` was not run: no page, style or script changed in this import (the
  engine binary and one score file did).

Not tested: anything by ear; the layout lint and the side-by-side run of the previously
published build; the speed bench; a real phone or tablet; the plugin beyond compiling it and
its own tests; Safari.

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
