# Versions

Maretrix versions independently of upstream Sable. One active release line at a time; a new line
starts only when the current one is done or clearly trending to done.

| Line | Branch | Worktree | Version files | State | Notes |
|---|---|---|---|---|---|
| 1.0.0 | main (tag) | — | 1.0.0 (4 of 6 — no Arch package yet) | shipped | fork baseline |
| 1.1.0 | main (tag) | — | all six at 1.1.0 | shipped | native clients, Linux installable |
| 1.1.1 | main (tag `v1.1.1`) | — | all six at 1.1.1 | shipped 2026-11-30 | iOS WebKit timeline, native SSO, remaining pronoun controls, Windows icon and Android artifact naming; device pass passed on 66897d6; supported until 1.2.0 ships |
| 1.2.0 | `main` (opened 2026-12-19) | `~/maretrix-1.2.0` | all six at 1.2.0 (bump `3028e4a`) | **tag `v1.2.0` re-cut 2026-12-31 to `3706678` (tag object `e09359e`); build run 53023851940: create-release, Linux x86_64, Linux aarch64, Windows NSIS and Android green, `Linux (Arch package)` FAILED in prepare (`cd: maretrix-1.2.0: No such file or directory` — synthetic archive prefixed `maretrix-$tag/` = `maretrix-v1.2.0/`, PKGBUILD after 58 does `cd "$pkgname-$pkgver"`); macOS/iOS skipped (dispatch-only); release live, Arch asset still the 09:44Z build from the first tag** (first tag `45e81ae` on `653addd` failed Windows on the changelog step, run 52938638441, fixed by 57 `ac5a344`; 58 `323a1ec` restored Arch `sha256sums=('SKIP')` + `cd "$pkgname-$pkgver"`; 60 `a424e2a` makes `linux-arch` apply `config.secrets`; 50's `7be6725a` pin dead; 59 `fa57b7f` pins the re-cut tarball `74a0f268…a7678`, 20,573,003 bytes); `main` ahead of `origin/main` by 2 (`12295ea` + `fa57b7f`) — push pending; next: 61 (`linux-arch` prefix), 62 (Arch SKIP), then owner re-tag and a re-pin from the new tarball | quality-of-life release: Deep Scarletpunk/Scarletpunk theme pair (proofs 06 dark + 07 hover-glow / 06 light; passes 3–8: bubble timeline, proof channel panel, numbered rooms, grid fix, render-loop hotfix, sidebar polish, theme names, hover toolbar, home/direct fold, message chrome, icon glow, grid cohesion, mobile rail, own-message rail + toolbar, space actions, featured space, DM screen, hover tooltips, grid under messages, light-mobile fixes, Arch SKIP pre-tag, own rail 3, sidebar setting migration, old-theme regressions, own cut bottom-left, hover MXID inline, hover MXID no-reserve), Basic Midnight (OLED)/Basic White neutrals, classic pair kept, Sable catalog dropped + catalog guard, new defaults, splash rotation, persistent composer picker + mobile lift, About attribution, text changelog at home, version-only label, de-Sable namespaces (`lol.maretrix.*`, `--mrx-*`); 59/60 tasks done (50 Arch sha256 pin, 57 Windows changelog shell, 58 Arch SKIP + PKGBUILD `cd` fix, 59 re-cut Arch sha pin, 60 Arch CI config), **09 Android attach deferred to 1.3.0**; 61/62 opened after the re-cut build; scope in `~/maretrix-workspace/docs/PLAN-1.2.0.md`; tasks in `~/maretrix-workspace/TASKS/1.2.0/` |
| 1.3.0 | — (not opened) | — | — | planned | feature release after 1.2.0: maretrix-engine, Music Presence v1; `~/maretrix-workspace/docs/PLAN-1.3.0.md` |

## Rules

- **Six version-bearing files move together in one commit**, not two:
  1. `package.json` — `version`
  2. `src-tauri/tauri.conf.json` — `version`
  3. `src-tauri/Cargo.toml` — `[package] version`
  4. `src-tauri/Cargo.lock` — the `name = "maretrix"` entry's `version`
  5. `packaging/arch/PKGBUILD` — `pkgver` **and** `_gh_tag`
  6. `packaging/arch/.SRCINFO` — `pkgver`

  Drift blocks a release. The Arch pair is the quiet one: a stale `_gh_tag` ships a package whose
  source URL points at the previous tarball, and it builds cleanly. `e1e5398` ("release: 1.1.0") is
  the shape to copy. At 1.0.0 there was no Arch package, so the first four were the whole set.
- Fixes land on the newest line; 1.1.1 takes only fixes, dependency security updates, and platform
  breakage — no features, no refactors.
- 1.1.1 is closed (`v1.1.1`, squashed onto `main` as `049c62e`); its line takes nothing further. New work
  lands on the newest line, and 1.2.0 branches from `main`.
- Signing stays ad-hoc (`APPLE_SIGNING_IDENTITY='-'`). No Developer ID, no notarization.
- CI (`build.yml`) builds native targets only — it runs no lint, typecheck or tests. The release
  checklist is the only gate those checks have.

## Branch map

- `main` — 1.1.1, squashed from `release/1.1.1` as `049c62e` (tag `v1.1.1`, published 2026-11-30); the
  tag sits on that commit. Previously the 1.1.0 release plus the forward-ported pronoun-residue fix
  `0fe0e5c`. (`1b3955d` is a discarded first squash attempt from 2026-11-29, tree `eb20d4c`, unreachable
  from any branch — do not tag or revive it.)
- `release/1.1.1` — the line 1.1.1 was built on. Kept as archaeology: far ahead of `main` by count (the
  squash breaks patch-id matching, so the raw number is meaningless) and no longer tree-identical,
  because the record moved out of the public tree. `main` carries only post-tag material — the ship
  record, docs moves, `e6ca85f` (updater notes in `build.yml`) and `63fb69e` (Arch checksum pin; the tag
  itself still carries `sha256sums=('SKIP')`). Nothing to backport, and do not re-cut a release from this
  branch: it would drop all of it.
- `ios27-scene-lifecycle` (local `a060096`, origin `0eaf29c`) — the 1.1.0 rc2 iOS UIScene-lifecycle
  work. Both tips are ancestors of `v1.1.0` and `main` with zero unique commits; stale, harmless, and
  safe to delete when the owner wants the names gone.
- `1.1.1-webkit-timeline` — experimental branch the 1.1.1 work was built on; history is the raw
  iteration log, not the release history. Its checkout `~/maretrix` is parked and dirty (202 deleted
  `src-tauri/gen/android` files, untracked `docs/design/`) — do not commit there, and do not read it as
  a line.
- Checkouts today: `~/maretrix-1.2.0` holds `main` (the 1.2.0 line, opened 2026-12-19);
  `~/maretrix-1.1.1` is on `release/1.1.1` (archaeology); `~/maretrix` is parked on the evidence branch
  and dirty. Task worktrees `~/maretrix-1.2.0-t*` exist for merged tasks and can be pruned.
