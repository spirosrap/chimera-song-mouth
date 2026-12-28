# Keeping this edition current

Original repository: https://github.com/jamesondh/chimera-vocal-synth, branch `main`.
`PROVENANCE.json` records the last imported upstream revision and check date.
This edition began as an independent export, so its Git history has no common
ancestor with upstream. Import reviewed changes with `git cherry-pick -x`; do
not merge unrelated histories or replace this tree with an upstream checkout.

## Latest synchronization

Checked on 2026-12-28 (unattended daily run), through
`4d240556b64a1de71221f9c7b78bd87920c95d66`: four first-parent commits after `0d05d17`, the merges of upstream PRs #272,
#261, #274 and #275, imported with `git cherry-pick -x -m 1`.

What came in:

- **Voice presets** (#274): a Voice menu under Male/Female/Child in the single-mouth app: Default voice, Male 1, Female 1,
  Female 2, Child 1, each a body, a tone and a vibrato set together. The engine's body has a third number, the length of the tract.
- **California English in Speak** (#275, `phonetics/california/`, `docs/california.md`): a CHIMERA / California choice beside the
  text when the language is EN. CHIMERA, the voice of before, stays the default. The gestural score's labels no longer
  collide. The gesture record grew (layout version 3), and the page now refuses a stale engine.
- **Safari 15** (#261): the build also targets `safari15`, so three.js loads there.
- **Speed** (#272): very long consonant runs and Russian voicing in linear time.

Conflicts: `README.md` (twice; the edition's text kept), `AGENTS.md` (both sides' rules kept), `vite.config.ts` (upstream's
target, the edition's `sourcemap: false` and movie option), and the imports of `src/ui/singing.ts` (both kept).

Adapted:

- **California keeps upstream's own timing.** With this edition's clear-speech vowels (1.4x and 1.7x) 9 of upstream's 169
  California tests failed, some audibly ("You got it?" at 2x lost its tap; the pitch of "We should go." leapt to 1.20 of its start,
  limit 1.12). The reading now plans without that scale (`clear` in `speech_durations`), and all 169 pass unchanged.
  12 California renders are byte-identical to upstream's own engine. Every other reading keeps the clear-speech lengths.
- **The song player uses a preset's tract length**, in the offline render and for the picture (`src/band/render.ts`,
  `AudioEngine.playPreparedSong`; test in `tests/prepared-song.test.ts`).
- The California listening link is `?solo=1&voice=california` here (without `solo` this edition opens on the band page).

Engine: 1,698,532 bytes, 266,736 more. The default voice, songs and animals sound the same as before the import:

- Byte-identical renders: the 80 judge sentences, seven demo songs, English, Turkish, Finnish, Spanish and Mandarin
  speech, and the six animals. 10,995 stored texts are read the same by the old and the new engine.
- Word-clarity judge: NO CLEAR CHANGE, 18.54 % training and 29.33 % held-out, as before.
- The same judge on California, for information: 17.88 % and 18.67 %. With the clear-speech vowels left on it would be 13.58 %
  and 14.00 %, clearer to Whisper but with the nine faults above. Which to prefer is the owner's to decide.
- Speed bench, male at 2x, power-saver, four alternating runs: 31.7-32.8 % of a core before, 33.3-34.6 % after.

Results: 731 native tests passed (3 ignored, as before); 919 Bun tests passed; typecheck; content check (1802 files).
No golden fixture and no public file changed.

Browser checks, system Chromium against a local preview, laptop in power-saver:

- `tools/e2e.ts` on `?solo=1`, desktop and phone (tongue-grab step skipped as always): five errors, all known kinds: the
  32 kHz fallback on both sizes, Record video offering no clip (twice), the slow-device warning not showing. Its new
  California step passed.
- A scratch check: the five voices and California sounded in Speak, each with its own body, and the song player sang
  Ode to Joy on Female 2 with the picture following.
- Layout lint, nine sizes: 135 errors in 35 views a size (132 last time), the kinds on record: 110 half-pixel `shift`, 13
  readouts moved further (7 to 42 px, the slow-device notice line), 12 `page-scroll` at 1728x808.

Not run: `tools/plugin-e2e.ts` (fails on this edition with or without an import), recording a video, a real phone, any
Safari (so the Safari 15 fix is checked only by its bundle test). Nobody has listened to the new voices or to California.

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
