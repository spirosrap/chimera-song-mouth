# Keeping this edition current

Original repository: https://github.com/jamesondh/chimera-vocal-synth, branch `main`.
`PROVENANCE.json` records the last imported upstream revision and check date.
This edition began as an independent export, so its Git history has no common
ancestor with upstream. Import reviewed changes with `git cherry-pick -x`; do
not merge unrelated histories or replace this tree with an upstream checkout.

## Latest synchronization

Checked on 2026-12-21 (second import that day, in a session with the owner), through
`b2e681c3b48f18f7c9ed67e2bd08e8f8539f8160`: one first-parent commit after `56866e8`, the merge of
upstream PR #226 (sixteen commits by an outside contributor), imported with
`git cherry-pick -x -m 1`. Nothing was left out.

The commit before the pick also settles the live site: the band-page change published on
2026-12-13 from the Mac mini's checkout (the band page opens from the score; recordings load on
Play or Download) is now committed with its check `tools/band-loading.mjs`, on the owner's word.

What came in: **Speak says Mandarin.** Han characters and lines of toned pinyin are read as
Mandarin with the tones drawn as pitch; other Latin words in the same line keep the chosen
language (`phonetics/speak.rs`, `mandarin.rs`, `planner.rs`). Mandarin's own vowel durations,
spoken y-/w- glides, [h] for h, a later fold opening for Mandarin f (sung too), a new CLI
`chimera render mandarin`. English, Turkish, Finnish and Spanish readers were refactored to share
the splitter.

Conflict: `crates/chimera/src/phonetics/durations.rs` only. Upstream made the English-speech flag
per segment; the edition's clear-speech vowel scale and its floor-after-scale order are kept, with
`english_speech[i]`. Every other touched file is byte-identical to upstream's, apart from the
edition's existing lines in `src/wasm/engine.ts`.

Adapted (commit after the pick): Speak now reads text through `speakPhrases`, which has no Greek;
Greek typed into Speak would have been dropped ("Hello Αθήνα" said only "hello"). `speakPhrases`
in `src/wasm/engine.ts` now sends Greek to the edition's reader first, as `toPhrases` does;
`tests/greek.test.ts` checks it.

For the owner: Mandarin speech is spoken with this edition's longer clear-speech vowels (1.4x
stressed, 1.7x unstressed), which upstream did not tune it for (its 87 % figure is on its own
lengths). Nobody has listened to it.

Results: 522 native tests passed (3 ignored, as before); 909 Bun tests, of which three
`tests/rig.test.ts` cases hit their own 15 s limit while the judge ran beside them in power-saver
and passed when the file was rerun alone (31 of 31); typecheck; content check (1802 files). All 763
stored lyrics and 17,648 stored speech texts read identically with the old and new engine, so no
score changed. Word-clarity judge NO CLEAR CHANGE, 18.54 % / 29.33 %, all 80 renders
byte-identical (the old engine reproduced the stored baseline). Six of the seven demo songs
byte-identical; 送别 (Mandarin) same length and level, 15 of about 1,080 50 ms windows move more
than 3 dB (the sung f/h changes). English, Turkish, Finnish and Spanish CLI renders byte-identical.
wasm 1,399,608 bytes, 54,086 more.

Browser checks, system Chromium against a local preview, laptop in power-saver:

- `tools/band-loading.mjs` passed: the opening band fetches no recordings, a failed transfer
  shows an error and keeps the mute, a second Play loads and sounds, a replay reuses the audio.
- `tools/e2e.ts` on `?solo=1`, desktop and phone (tongue-grab step skipped as always): one
  error, "the can't-keep-up warning didn't show" on the simulated slow device, a power-saver
  timing error recorded before (2026-11-21, 2026-12-02). Speak, Sing, the tunes and the animal
  voices sounded and stopped.
- Typed into Speak at 1440 x 900 and 375 x 812, each sounded (peak 0.09 to 0.17 RMS) and fell
  silent, no console or request errors: "你好。我是一个声音。" →
  `/nˈi hˈaʊ̠ | wˈu̠ɔ ʂˈʅ jˈi kˈɤ ʂˈɤŋ jˈin/`; "Καλημέρα, τι κάνεις;" → `/kalimˈeɾa ti kˈanis/`
  (the edition's Greek reader); "Hello Αθήνα." → `/həlˈoʊaθˈina/`. In "Hello, 你好, nǐ hǎo." the
  toned pinyin after the comma is spelled as letters (`ˈɛn ˈeɪtʃ ˈoʊ`): upstream's splitter,
  unchanged here, takes a phrase of pinyin as Mandarin only beside Han or alone on its line.

Not run: the layout lint (no style changed; the band page is outside it), the speed bench, a
real phone, Safari. Published on 2026-12-21 through the new server's SSH publisher (see
DEPLOYMENT.md).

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
