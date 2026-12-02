# Keeping this edition current

Original repository: https://github.com/jamesondh/chimera-vocal-synth, branch `main`.
`PROVENANCE.json` records the last imported upstream revision and check date.
This edition began as an independent export, so its Git history has no common
ancestor with upstream. Import reviewed changes with `git cherry-pick -x`; do
not merge unrelated histories or replace this tree with an upstream checkout.

## Latest synchronization

Checked on 2026-12-02, through `9ce7771455630d616f29a4aa5cf1e152643ddb75`
(one first-parent commit after `3bcba2f`, a merge commit: `9ce7771` (upstream PR #188, eleven
commits by an outside contributor), imported with `git cherry-pick -x -m 1`; nothing left out).

What came in:

- **Finnish in Speak and Sing** (PR #188; `crates/chimera/src/phonetics/finnish.rs`, 870 lines,
  and `docs/finnish.md`). A third language chip, **FI**, sits beside EN and TR: next to "Text is
  IPA" in Speak and on the Lyrics screen in Sing. It is the same one setting as before, kept on
  the device with Sing's words; English stays the default. Finnish is read by spelling rules,
  with no dictionary to download:
  - three vowels calibrated for Finnish and added beside the English ones, which are untouched:
    `æ̞` (ä), `u̝` (u), `ɑ̠` (a) (`vowel_data.rs`, 275 added lines in
    `vowelTargets.generated.json`, nothing removed);
  - a dental `t̪` and a clear `l̪` in the consonant inventory, and unaspirated p, t, k (a 12 ms
    voice onset with a tighter closing of the folds, a new opt-in mark `short_ramp` /
    `shortRamp` on a segment that only the Finnish reader sets);
  - seventeen diphthongs the planner now knows as one nucleus (`ie ʊɔ yœ ɑ̠i ɑ̠u̝ oi ou̝ æ̞i œi
    u̝i yi æ̞y œy eu̝ iu̝ ey iy`), and a new optional `offglide_share` / `offglideShare` on a
    sung syllable (how much of the note the second half of a diphthong gets; unset: 20 %, as
    before);
  - short and long vowels and consonants (tuli, tuuli, tulli), first-syllable stress with a
    secondary stress by syllable weight, numbers read out in Speak (`32` →
    kolmekymmentäkaksi), Finnish syllables in Sing (Hei, o-len il-mas-ta teh-ty ää-ni);
  - Speak has five Finnish example sentences, Sing a Finnish opening line, the CLI
    `chimera render finnish` and `chimera syllables "<lyrics>" fi`, and a melody file may say
    `"lang": "fi"`.

  Upstream's own notes list what it does not do yet: a compound written without a hyphen can
  split a diphthong wrongly (`lastenhuone`), and there is no Finnish listening test.

Conflicts: `README.md` only (upstream's feature list names Finnish; this edition's README has
no such list and keeps its own text). `durations.rs`, `src/ui/singing.ts` and
`src/wasm/engine.ts` merged by themselves, with this edition's clear-speech scale, song player
and Greek reader intact. Every other file the commit touches is byte-identical to upstream's
at `9ce7771`, including the one golden fixture upstream changed
(`crates/chimera/tests/golden/phonetics-data.json`, three vowels added to the list): it
applied clean and its test passes with no bless here. `planning.json` did not change upstream
or here. Nothing under `public/` changed and no workflow file came with it.

What was adapted, one commit after the pick (`crates/chimera/tests/finnish.rs` only, no engine
change): three of upstream's thirteen Finnish tests assert vowel lengths, and this edition
speaks a planned vowel 1.4 times longer when stressed and 1.7 times when unstressed
(`durations.rs`, the clear-speech lengths). Each failed by exactly that factor, measured on
this tree and on upstream's untouched tree:

| | upstream | here | factor |
|---|---|---|---|
| plain IPA `ˈœ` | 92.8 ms | 129.92 ms | 1.4 |
| "omenanamme", unstressed `ɑ̠` | 101.82212 ms | 173.097604 ms | 1.7 |
| "omenanamme", secondary-stressed `ɑ̠` | 85.00228 ms | 119.003192 ms | 1.4 |
| "32", the unstressed `æ̞` of -tä | 89.38024 ms | 151.946408 ms | 1.7 |

The tests now assert this edition's length (the first) or upstream's 115 ms limit times the
vowel's own factor (161 and 195.5 ms), with the numbers in a comment. The fault those limits
guard against would give 216 ms and about 265 ms here, so they still catch it. Upstream's
tree passes its thirteen unchanged.

**For the owner to decide: Finnish is spoken with this edition's longer vowels, which
upstream did not tune it for.** Three things follow, none of them heard by anyone yet:

- Every Finnish vowel the planner times is 1.4 or 1.7 times longer than upstream's (tuli
  113 ms against 81 ms, tuuli 288 ms against 206 ms). The short to long ratio, which carries
  meaning in Finnish, is the same (about 2.5).
- Upstream keeps a short stressed vowel and a short unstressed one about equal (85 and
  102 ms in "omenanamme"). Here the unstressed one is clearly the longer (119 and 173 ms),
  because the unstressed factor is the larger.
- The reader gives a short vowel at the end of a phrase a fixed 45 or 65 ms (so "kettu" does
  not sound like "kettuu"). A fixed length is not scaled, so here that last vowel is short
  beside its neighbours: in "kettu" 104 ms then 45 ms, upstream 74 ms then 45 ms.

  The same scale has applied to Turkish since 2026-11-20. Changing it for one language
  would be an engine change of this edition's own, so nothing was changed.

What it does to this edition's own material: nothing. The prepared songs and scenes are
recordings and none was re-rendered. English, Turkish and the other languages plan as before
(below). The Greek reader (`src/phonetics/greek.ts`) writes one vowel per syllable and none of
the new diphthong names, so Greek lyrics are read as before. The song player
(`src/song/plan.ts`) still reads its lyrics as English, Greek letters as Greek, whichever
chip is lit.

`src/wasm/chimera.wasm` is rebuilt (Arch `rust` and `rust-wasm` 1.99.1; sha256 in
`PROVENANCE.json`): 1,304,318 bytes, 51,292 more than before.

The sound, measured against yesterday's engine (its judge renders and result file were still
in `/tmp`; the result file is the stored baseline, byte for byte):

- Word-clarity judge (`tools/asr/speech_wer.py`, Whisper small.en): **no clear change**,
  training 18.54 → 18.54 %, held-out 29.33 → 29.33 %. All 80 renders are byte-identical and so
  is the result file. The judge is English only: it says nothing about Finnish.
- The seven demo songs rendered by `chimera render song` (female) are byte-identical, and so
  are `chimera render turkish` and one `chimera render text` sentence against the engine from
  before.
- `chimera render finnish` gives sound (two sentences, 2.9 and 5.3 s, level 0.078 and 0.079
  RMS). Nobody has listened to it.
- The speed bench was not run: no sample is computed differently (the renders above are
  byte-identical); the change is in reading text and planning.

Validation: 431 native tests passed (three ignored, the same three as before; thirteen are new
with this import); 880 Bun tests across 205 files with `--timeout 60000` (five new); typecheck;
content verification (1802 public files).

Browser checks ran in the system Chromium with software rendering against a local server, on
the single-mouth player (`?solo=1`), with the laptop in **power-saver** mode (load average 8
to 15 while they ran). The build published before this import was served on a second port and
checked the same way:

- `tools/e2e.ts`, desktop and phone sizes: five errors, the power-saver set recorded before:
  the voice fell back to 32 kHz at both sizes (engine load 130 and 141 % at 48 kHz), the two
  video-recorder steps found no clip, and the slow-device warning did not show. The previous
  build gave the same five and a sixth ("the tune still sounding after stop", the late-click
  one). Otherwise Speak said its line and fell silent, the EN/TR switch worked, Sing sang and
  stopped, the four animal voices sounded and stopped. Upstream's tongue-grab check was again
  skipped.
- Finnish, with a scratch script at 1440 x 900 and 375 x 812: choosing FI in Speak lists the
  five Finnish examples; "Yöllä Suomi soi hiljaa." is shown as `/ˈyœl̪æ̞ sˈʊɔmi sˈoi hˈil̪jɑ̠/`,
  sounds (0.13 to 0.14 RMS) and falls silent. In Sing, "Hei, olen ilmasta tehty ääni. Yöllä
  Suomi soi." is split Hei, o, len, il, mas, ta, teh, ty, ää, ni, Yöl, lä, Suo, mi, soi and
  sings (0.22 RMS); the choice and the words are still there after a reload. The three chips
  fit on one line inside their screen at both sizes (129 px wide in Speak, 117 px in Sing,
  12 px text). No console or request errors. (This edition's Sing opens with an empty lyric
  box, because its song player's first melody has no words; so choosing FI does not put
  upstream's Finnish opening line there, as choosing TR never put the Turkish one.)
- `tools/layout-lint.ts`, 270 views at 9 sizes: 122 errors and 2 warnings, against 104 on a
  quiet machine. The difference is the "can't keep up" notice of a slow machine, as recorded
  on 2026-11-25, 26 and 29; no finding names the language chips.
  - `shift`, 108 errors: 94 of half a pixel (the test browser's text metrics) and 14 of 7 to
    42 px in running views, where the notice appeared in mid-check.
  - `page-scroll` at 1728 x 808, 13 errors: 402 px for Sing at rest, 426 / 443 / 426 / 438 px
    for Sing running (the song player plus the notice line), 21 px six times for Play and 13
    and 14 px for Speak. The previous build, run right after at that size, gave the same
    thirteen figures and a 22 px shift of its own.
  - `overlap`, 1 error: the known Speak one at 375 x 812 (two "k" labels in the gestural
    score). The caliper label over "OF" did not show this time.
  - The warnings: the two known duet-title ones. No `order` errors, no text under 11 px.
- The band page, a song (`?song=megalovania`), two scene pages (`hello`, `wizard-of-oz`) and
  the single-mouth player were opened on this build and on the previous one at 1440 x 900 and
  375 x 812: no console or request errors on either, and the same page heights as before
  (2275 / 4314, 2185 / 4883, 1730 / 1623, 1834 / 1747, 1227 / 2513 px; a page needs about four
  seconds to reach its height on a loaded machine).

Not tested: anything by ear, Finnish above all (no Finnish speaker and no Finnish judge has
heard it, here or with this edition's longer vowels); the other four Finnish examples and
numbers in a browser (upstream's tests cover them outside it); `chimera render notes` with
`"lang": "fi"`; the speed bench; the browser checks on a quiet machine; a real phone or
tablet; the plugin beyond compiling it and its own tests; playback on the band, song and
scene pages; Safari.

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
