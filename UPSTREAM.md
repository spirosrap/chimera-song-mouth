# Keeping this edition current

Original repository: https://github.com/jamesondh/chimera-vocal-synth, branch `main`.
`PROVENANCE.json` records the last imported upstream revision and check date.
This edition began as an independent export, so its Git history has no common
ancestor with upstream. Import reviewed changes with `git cherry-pick -x`; do
not merge unrelated histories or replace this tree with an upstream checkout.

## Latest synchronization

Checked on 2026-11-29, through `1061b9872ef02d9d1be41ee0794a6487559ceb20`
(three first-parent commits after `720b241`, all merge commits: `68b4bc7` (upstream PR #189),
`fd4ae29` (PR #129) and `1061b98` (PR #191), each imported with `git cherry-pick -x -m 1`;
nothing left out).

What came in:

- **English speech: which stops get a puff of air, and a floor under the shortest vowels**
  (PR #191; `crates/chimera/src/phonetics/planner.rs`, `durations.rs`, `english.rs`, `mod.rs`).
  Three things, all behind a new switch (`english_speech` in Rust, `englishSpeech` in the page)
  that is off unless a caller sets it:
  - A voiceless stop (p, t, k) is aspirated at the start of a word, or before a stressed vowel,
    also through a consonant group English allows there ("play", "apply", "betray": these were
    not aspirated before, the old rule only looked one sound ahead), and not after s. A stop
    before an unstressed vowel inside a word is no longer aspirated ("happy", "actor", "doctor",
    "after": the folds part to 0.22 where they went to 0.36).
  - An unstressed vowel between a voiceless stop or affricate and another stop or affricate
    lasts at least 100 ms, so it has time to sound between the first one's release and the next
    one's closure.
  - In a hyphenated word the second part starts like a word ("up-to-go" keeps its t, no tap).

  The switch is set by Speak for English text and for IPA input (not for Turkish), by
  `chimera render text` and `render speech`, and by the plugin. Singing, live notes and every
  caller that does not set it plan exactly as before. **This edition's own callers do not set
  it**: scene dialogue (`src/scene/dialogue.ts`, `src/scene/clarity.ts`), the band's spoken
  lines (`src/band/planning.ts`) and the scene render tools (`tools/render-*-scene.ts`). They
  were left as they are (the import adds upstream's changes only), so a spoken scene rendered
  again would still get the old consonants. Whether they should use the new rule is the
  owner's decision; it is one option at each call.
- **Singing: the breath out at a comma no longer cuts into the next note** (PR #129;
  `crates/chimera/src/phonetics/sing.rs`). Inside a song, where a phrase ends and another
  follows, the folds part for a moment. When the next phrase's first consonant began before
  they could close again, the next note lost level (upstream's test: sixteenth notes separated
  by commas lost more than 6 dB). Now that parting is left out when it cannot start before the
  next sound, and made shorter and weaker when it only partly fits. A song's last breath out is
  unchanged. Four new tests in `crates/chimera/tests/sung_release.rs`.
- **The MusicXML converter (`tools/musicxml-to-notes.ts`, a developer tool)**: its error for a
  measure skipped by repeat endings now ends "or write out the repeats." (PR #189).

Conflicts and what was adapted:

- `crates/chimera/src/phonetics/durations.rs` (PR #191): upstream's floor landed on the line
  where this edition multiplies vowels to clear-speech length (unstressed x 1.7, stressed
  x 1.4). Both are kept, the scale first and the floor on the result: the floor is about the
  time the vowel really has, and the other order would make such a vowel 170 ms. So here the
  floor rarely does anything: the shortest case upstream fixed (58.59 ms there) was already
  99.60 ms in this edition and is now 100 ms, and none of the judge's 80 sentences changed
  length by a sample.
- Two of upstream's new tests in `crates/chimera/tests/aspiration.rs` assert upstream's shorter
  vowels and failed here for that reason alone; they now carry this edition's measured lengths
  with the reason in a comment (separate commit after the picks):
  `english_speech_timing_is_opt_in…` expects 99.600552 ms where upstream has 58.58856 ms
  (x 1.7), and `weak_vowel_floor_includes_affricates` expects 107.611632 ms for upstream's word
  (63.30096 ms upstream; here above the floor with or without the switch) and gains a second
  word, tʃ-ʌ-tʃ, which is 99.600552 ms without the floor and 100 ms with it, so the floor is
  still tested on affricates.
- `crates/chimera/tests/golden/planning.json` (PR #129): the edition's fixture was kept and
  re-blessed twice with that one commit applied (identical both times). The bless changed the
  seven songs and nothing else: 5,994 values in the same seven groups as upstream's own change,
  and the songs section is byte-identical to upstream's after it (it was identical before,
  too: singing does not use the clear-speech lengths). In "Made of air" one of the
  four breaths out between phrases went, two shrank to almost nothing and one became 40 ms
  shorter; "Twinkle, twinkle" lost its one and the melisma song its two; no segment moved.
- `phonetics-g2p.json` and `phonetics-phrases.json` (PR #191, ten markers for the second part
  of hyphenated words) applied as they are and equal upstream's; PR #191 does not change
  `planning.json`, and the planning golden passes unblessed with it.

Everything else is byte-identical to upstream's at `1061b98` except `src/wasm/engine.ts`,
which differs only by the edition's earlier additions. Nothing under `public/` changed, no
workflow file came with the range.

`src/wasm/chimera.wasm` is rebuilt (Arch `rust` and `rust-wasm` 1.99.1; sha256 in
`PROVENANCE.json`): 1,251,961 bytes, 305 more than before.

The sound, measured against yesterday's engine (the same engine as this repository before the
import; its judge result file is the stored baseline, byte for byte):

- Word-clarity judge (`tools/asr/speech_wer.py`, Whisper small.en): **no clear change**,
  training 19.87 → 18.54 %, held-out 30.00 → 29.33 %. 36 of the 80 renders differ, none in
  length, each within 0.5 dB of its earlier level. Whisper heard 12 sentences differently:
  8 with fewer wrong words ("planks" for "blanks", "a chicken leg" for "the chicken leg",
  "tree" for "tray", "bonds" for "buns"), 2 with more ("the salt breeze" became
  "the saltberries", "helps" became "helped"), 2 with the same count.
- The seven demo songs rendered by `chimera render song` (female): Daisy Bell and the live
  phrase are byte-identical; Made of air, Twinkle twinkle, Ночной ветер, さくら さくら and 送别
  differ at phrase joins only (7, 2, 2, 16 and 17 stretches of 50 ms where the level moves more
  than 3 dB), same length, overall level within 0.09 dB.
- The speed bench was not run: only planning code changed (what the voice is told to do, not
  how a sample is computed), and with the laptop in power-saver and a load average near 20 it
  reads nothing reliable.
- The prepared songs and scenes are recordings: none was re-rendered.

Validation: 417 native tests passed (three ignored, the same three as before; ten are new with
this import); 875 Bun tests across 204 files with `--timeout 60000` (one new with this import,
one arrived with the BTS scene); typecheck; content verification (1802 public files).

Browser checks ran in the system Chromium with software rendering against a local server, on
the single-mouth player (`?solo=1`), with the laptop in **power-saver** mode and other work
running (load average 18 to 28). Yesterday's build was served beside this one for comparison:

- `tools/e2e.ts`, desktop and phone sizes: six errors, all of the kinds recorded for
  power-saver on 2026-11-20 and 2026-11-21, and yesterday's build run right after gave the
  same six (the fall back to 32 kHz at both sizes, engine load 155 to 222 % when it happened;
  the missing can't-keep-up notice in the slow-device step; the two video-recorder steps; "the
  tune still sounding after stop" once, at the desktop size on this build and at the phone
  size on yesterday's). Speak said its line and fell silent, Sing sang, the four animal voices
  sounded and stopped, at both sizes. Upstream's tongue-grab check was again skipped.
- `tools/layout-lint.ts`, 270 views at 9 sizes: 116 errors and 2 warnings.
  - `shift`, 102 errors: 94 are the half-pixel differences of the test browser's text metrics
    (95 and 96 on earlier days). 8 are larger, in "Play (running)" at six sizes: one readout
    24 or 42 px lower (7.5 px at 1920 x 1080) after its dial was turned. That is the "this
    device can't keep up" notice appearing under the main button while the check is under way.
    At 1280 x 720 this build showed it in 1 of 2 repeats and yesterday's build in 2 of 3, the
    same 640 → 682 px.
  - `page-scroll` at 1728 x 808, 13 errors: the thirteen figures recorded on 2026-11-26 for a
    busy machine (Sing 402 px at rest, 426 / 443 / 426 / 438 px running; Play 21 px six times;
    Speak 13 and 14 px), the notice line again.
  - `overlap`, 1 error: the known Speak one at 375 x 812 (two "k" labels in the gestural
    score). The caliper label over the sung word "OF" did not show this time.
  - The warnings: the two known duet-title ones. No `order` errors, no text under 11 px.
- The band page, a song (`?song=megalovania`), two scene pages (`hello`, `wizard-of-oz`) and
  the single-mouth player were opened on this build at 1440 x 900 and 375 x 812: no console or
  request errors, and the same page heights as yesterday (2275 / 4314, 2185 / 4883,
  1730 / 1623, 1834 / 1747, 1227 / 2513 px).

Not tested: anything by ear (nobody listened to the new consonants in Speak or to a song's
phrase joins; the judge and the level figures above are all there is); the Speak change in a
browser beyond the e2e's own Speak step and the Bun test that drives `speakText` with the real
engine; the browser checks on a quiet machine at 48 kHz; the speed bench; the MusicXML
converter beyond its own tests; a real phone or tablet; the plugin beyond compiling it and its
own tests; playback on the band, song and scene pages; Safari.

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
