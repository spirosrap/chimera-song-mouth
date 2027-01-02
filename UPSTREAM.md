# Keeping this edition current

Original repository: https://github.com/jamesondh/chimera-vocal-synth, branch `main`.
`PROVENANCE.json` records the last imported upstream revision and check date.
This edition began as an independent export, so its Git history has no common
ancestor with upstream. Import reviewed changes with `git cherry-pick -x`; do
not merge unrelated histories or replace this tree with an upstream checkout.

## Latest synchronization

Checked on 2027-01-02 (unattended daily run), through
`e6e01d3109b98602bbf5c6d104d2bbdc2f8a5726`: one first-parent commit after `15fe6d2`, the merge of upstream PR #290,
imported with `git cherry-pick -x -m 1`.

What came in:

- **Polish in Speak and Sing** (#290): a fifth language chip, **PL**, beside EN/TR/ES/FI, with four example sentences in Speak.
  Spelling rules, no dictionary (`crates/chimera/src/phonetics/polish.rs`, notes in `docs/polish.md`); `chimera render polish`.
  Numbers are not read out in Polish yet, upstream says so.

Conflicts: `README.md` (the edition's text kept) and a comment in `src/wasm/engine.ts` (upstream's wording, the edition's Greek
sentence kept; the Greek reader still goes first).

Adapted, one test and no engine change: `vowels_are_as_short_as_a_polish_speakers` (`tests/polish.rs`) failed here.
Upstream set its Polish vowel lengths from a native speaker's recordings; this edition lengthens every spoken vowel (clear
speech, 1.4 times stressed, 1.7 unstressed), so they come out longer:

| mean vowel length | upstream's engine | this edition |
| --- | --- | --- |
| stressed | 88.4 ms | 123.7 ms |
| unstressed | 55.7 ms | 94.7 ms |
| a phrase's last | 119.2 ms | 190.7 ms |

The test now takes each vowel back by its own factor, and upstream's limits stay as written. **The owner's to decide:** Polish
Speak keeps the clear-speech lengths, as Turkish, Finnish, Spanish and Mandarin do; California is the one reading without them.

Stored songs and scenes: 10,995 texts from the JSON files under `public/`, read by the old and the new engine for Sing and
for Speak: none differs.

Sound, old engine against new: all 80 judge renders and 18 others (the demo song, the English, Turkish, Finnish, Spanish and
Mandarin renders, the animals) are byte-identical. The engine is 1,740,989 bytes (33,173 more).
Word-clarity judge: the same result file, training 18.54 %, held-out 29.67 %. It knows English only, so it says nothing about
Polish. No speed bench: only text reading changed.

Results: 772 native tests passed (3 ignored, as before); 931 Bun tests passed; typecheck; content check (1802 files).

Browser checks, system Chromium against a local preview, laptop in power-saver:

- `tools/e2e.ts` on `?solo=1`, run in parts, two at a time (tongue-grab step skipped as always): six errors, the same as
  last time: the 32 kHz fallback on both sizes, Record video offering no clip (twice), the can't-keep-up warning not up at the
  test's 10 s look, a tune sounding after Stop on the phone size.
- Layout lint, nine sizes, 35 views a size: 130 errors (137 last time), the kinds on record: 110 half-pixel
  `shift`, 8 readouts moved further (24 or 42 px, the slow-device notice line), 12 `page-scroll` at 1728x808.
- Polish by hand-written script at 1280x800: the chip, the examples, a spoken sentence (sound, right IPA), a sung line split into the
  right syllables, and chip and words kept over a reload; no page errors.

Not run: `tools/plugin-e2e.ts` (fails on this edition with or without an import), the plugin in a DAW, recording a video by
hand, a real phone, any Safari. Nobody has listened to the Polish of this edition.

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
