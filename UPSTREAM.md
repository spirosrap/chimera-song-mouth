# Keeping this edition current

Original repository: https://github.com/jamesondh/chimera-vocal-synth, branch `main`.
`PROVENANCE.json` records the last imported upstream revision and check date.
This edition began as an independent export, so its Git history has no common
ancestor with upstream. Import reviewed changes with `git cherry-pick -x`; do
not merge unrelated histories or replace this tree with an upstream checkout.

## Latest synchronization

Checked on 2026-12-29 (unattended daily run), through
`f58c5e21f575fd2fb2a9b4f66b1ee6e981229ba3`: five first-parent commits after `4d24055`, the merges of upstream PRs #278,
#279, #280, #281 and #282, imported with `git cherry-pick -x -m 1`. All page and rig work: nothing under `crates/` or
`public/` changed, and the engine rebuilt from source is the recorded one, byte for byte.

What came in:

- **One text box above the button in Speak and Sing** (#282, `WordsField.tsx`): it grows with the words (five lines, seven on
  a phone), then scrolls, has a button to clear it, and nothing under it moves. The syllables keep two rows that follow the
  marked one, with a From the start button beside them; Tab passes them in one press. The languages, and Speak's IPA chip,
  sit beside the main button.
- **Voice menu** (#279): every voice is always listed, beside Male / Female / Child, and California is now an entry of it
  (Speak only) rather than a separate choice. It is an accent on the voice chosen. The view options have shorter names.
- **Phone layout** (#280, #281): the top bar and the head's header take two rows each; the engine load is not shown there.
- **Muscle chart for the body rig** (#278, `src/rig/muscles.ts`, `docs/rig.md`): the dev page `rig.html` only, not on the site.

Conflicts: `README.md` (the edition's text kept); `SingPanel.tsx` and `styles.css` (upstream's text box in the Sing panel; the
edition's song player keeps its own screen right after it, on a phone too, and the pitch roll its 240fr row).

Adapted:

- The edition's two `.s-lyrics` rules went with the Lyrics screen they styled. Sing's words are now in the app's vector font,
  as in Speak, not in Archivo.
- The song player's caption points at "the lyrics box above".
- `tools/e2e.ts` declared `lyricsBox` twice after the pick; the edition's second declaration is gone.

Results: 731 native tests passed (3 ignored, as before); 925 Bun tests passed; typecheck; content check (1802 files).
No golden fixture changed. The word-clarity judge was not run, since the engine is the same: 18.54 % training and
29.33 % held-out stand.

Browser checks, system Chromium against a local preview, laptop in power-saver:

- `tools/e2e.ts` on `?solo=1`, desktop and phone (tongue-grab step skipped as always): four errors, all known kinds: the
  32 kHz fallback on both sizes and Record video offering no clip (twice). Its new text-box and syllable steps passed.
- A scratch check at 1440x980 and 390x844: the song player's three melodies fill the new box, typed Greek is split into
  syllables and sung on Female 2 with the marks following, and the `?solo=1&voice=california` link opens as before.
  The band page and a scene page open without errors.
- Layout lint, nine sizes: 137 errors in 35 views a size (135 last time), the kinds on record: 108 half-pixel `shift`, 17
  readouts moved further (7 to 42 px, the slow-device notice line), 12 `page-scroll` at 1728x808 (Sing 381 to 423 px over,
  about 21 px less than before).

Not run: `tools/plugin-e2e.ts` (fails on this edition with or without an import), the plugin's page, `rig.html` in a browser,
recording a video, a real phone, any Safari.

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
