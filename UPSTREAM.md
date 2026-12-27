# Keeping this edition current

Original repository: https://github.com/jamesondh/chimera-vocal-synth, branch `main`.
`PROVENANCE.json` records the last imported upstream revision and check date.
This edition began as an independent export, so its Git history has no common
ancestor with upstream. Import reviewed changes with `git cherry-pick -x`; do
not merge unrelated histories or replace this tree with an upstream checkout.

## Latest synchronization

Checked on 2026-12-27 (unattended daily run), through
`0d05d17ee0920e7fe4401c909c800cca3d81af5a`: four first-parent commits after `c485e8a`, the merges of upstream PRs #264,
#196, #271 and #269, imported with `git cherry-pick -x -m 1`.

What came in:

- **Sperm whale in the Bestiary** (#264, `creatures/spermwhale.rs`): seven Dominica codas, a creak and usual clicks, drawn
  with a "Click path" screen in place of the airway. The gallery is one column per creature (rows of two on a phone).
- **Domestic cat in the Bestiary** (#271, `creatures/cat.rs`): meow, kitten mew, purr, trill, hiss, growl, snarl. A creature can
  ask for a lowest internal rate (`min_rate`); only the cat does.
- **The Tune menu groups the demo songs by language** (#196): moods first, then the songs under a heading. A song in a
  Latin-script language sets EN/TR/ES/FI; one in another script (送别, さくら さくら, Ночной ветер) now leaves the choice alone,
  where it used to switch it to EN.
- **The `chimera` command line has its dictionaries built in** (#269), with `chimera licenses` for their notices. Not on the site.

Conflicts: `README.md` (all four; the edition's text kept) and one import line in `src/ui/singing.ts` (the edition's
song-player imports kept, `isLatin` added). Nothing else was adapted. Apart from the README, upstream's change to every
file arrived whole. No golden fixture and no public file changed.

Engine: 1,431,796 bytes, 29,637 more. Voices, songs and the four earlier animals sound the same as before the import:

- Byte-identical renders: the 80 judge sentences, seven demo songs, English, Turkish, Finnish,
  Spanish and Mandarin speech, and the songbird, seal, alligator and elephant.
- Word-clarity judge: NO CLEAR CHANGE, 18.54 % training and 29.33 % held-out, as before.

Results: 539 native tests passed (3 ignored, as before); 911 Bun tests passed (`rig.test.ts` hit its own 15 s limit
beside the other suites and passed alone, 31 of 31); typecheck; content check (1802 files).

Browser checks, system Chromium against a local preview, laptop in power-saver:

- `tools/e2e.ts` on `?solo=1`, desktop and phone (tongue-grab step skipped as always): five errors, all among
  the last import's six: the 32 kHz fallback on both sizes, Record video offering no clip (twice), and the one-sample level
  reading taken before a clip (0.0040 against 0.005). Speak, Sing, the tunes and the animals sounded and stopped.
- A scratch check on desktop: all seven cat calls, all nine whale calls and a held key on each gave sound, and the
  held keys went silent on release. The Tune menu shows the headings; Daisy Bell, 送别 and さくら さくら sang their words
  (Ночной ветер was not reached before the check's time ran out).
- Layout lint, nine sizes: 132 errors in 35 views a size (122 in 30 views last time; the cat and the whale add five), the kinds on
  record: 109 half-pixel `shift`, 11 readouts moved further (7.5 to 42 px, the size of the slow-device notice line; two
  are the cat's Pitch at 1280x720, where playing its calls was checked not to move the controls), 12 `page-scroll` at 1728x808.

Not run: `tools/plugin-e2e.ts` (fails on this edition with or without an import), the speed bench (no human-voice code
changed), recording a video, a real phone, Safari. Nobody has listened to the cat or the whale.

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
