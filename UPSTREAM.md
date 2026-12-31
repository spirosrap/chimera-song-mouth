# Keeping this edition current

Original repository: https://github.com/jamesondh/chimera-vocal-synth, branch `main`.
`PROVENANCE.json` records the last imported upstream revision and check date.
This edition began as an independent export, so its Git history has no common
ancestor with upstream. Import reviewed changes with `git cherry-pick -x`; do
not merge unrelated histories or replace this tree with an upstream checkout.

## Latest synchronization

Checked on 2026-12-31 (unattended daily run), through
`05a8e93e9ac99dd3cbaf1640a92ada152b1b3489`: three first-parent commits after `f277ac4`, the merges of upstream PRs #260,
#286 and #287, imported with `git cherry-pick -x -m 1`. No conflicts, nothing adapted, no golden fixture touched.

What came in:

- **An idle plugin instance sleeps** (#260, `engine.rs`, `sources/glottis.rs`, `voice/human_voice.rs`, `crates/chimera-plugin`):
  with nothing to sound for half a second the airway simulation stops until something new arrives. It is off by default and
  only the plugin turns it on (`Engine::set_sleep`), so this website runs every sample as before. This edition builds no plugin.
- **Your own words come back after a demo song, even after a reload** (#286, `src/ui/singing.ts`): Sing keeps the player's words
  beside the demo song's in the browser's storage. A demo song's words that were changed count as the player's own.
- **Speak, IPA mode: the "Not said" notice no longer covers the Speak button** (#287, `src/ui/styles.css`).

Sound, old engine against new: all 80 judge renders, the demo songs, the English, Turkish, Finnish, Spanish and Mandarin
renders and the animals are byte-identical. The engine is 1,702,668 bytes (4,310 more: the sleep code).
Word-clarity judge: the same result file, training 18.54 %, held-out 29.67 %.
Speed bench, both engines in turn, three times: 33.1 to 34.1 % of a core now, 33.3 to 34.2 % before.

Results: 748 native tests passed (3 ignored, as before); 926 Bun tests passed (two, in `the-subway.test.ts` and
`wasm-engine.test.ts`, hit their own 15 s and 30 s limits beside the native build and passed in 5.5 and 22 s afterwards);
typecheck; content check (1802 files).

Browser checks, system Chromium against a local preview, laptop in power-saver:

- `tools/e2e.ts` on `?solo=1`, run in parts, two at a time (tongue-grab step skipped as always). The new check that the
  "Not said" notice stays in its row passes on both sizes. Seven errors, six of them the ones recorded last time: the 32 kHz
  fallback on both sizes, Record video offering no clip (twice), the can't-keep-up warning not up at the test's 10 s look,
  a tune sounding after Stop on the phone size. The seventh is new on record: "the mouse didn't hold the lowest on-screen
  key" on the phone size, once. It did not come back in three repeats on this build or on the previous one. It appears on both
  builds when the can't-keep-up line is hidden between the test's measuring the key and pressing it: the key moves up 42 px
  and the click misses it. That is an upstream layout fault on slow phones, not this import's.
- Layout lint, nine sizes, 35 views a size: 135 errors (139 last time), the kinds on record: 110 half-pixel `shift`, 13
  readouts moved further (7 to 42 px, the slow-device notice line), 12 `page-scroll` at 1728x808, the same figures as last
  time. 2560x1440 died without a summary the first time and was run again alone.
- A scratch check: own words typed in Sing, a demo song picked, the page reloaded, a mood picked: the own words came back.

Not run: `tools/plugin-e2e.ts` (fails on this edition with or without an import), the plugin in a DAW, recording a video by
hand, a real phone, any Safari.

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
