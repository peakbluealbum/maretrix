# Changelog

This fork versions independently of upstream, starting at 1.0.0. Upstream's own changelog lives at
<https://github.com/SableClient/Sable/blob/dev/CHANGELOG.md>.

## Unreleased

Nothing yet.

## 1.2.0

The release where Maretrix stops being a reskin: a new default theme pair, new defaults, a friendlier
composer and welcome screen, and everything that still said Sable now says Maretrix.

### Features

**Themes**

- **New default themes: Deep Scarletpunk (dark) and Scarletpunk (light).** A full interface
  redesign rather than a color swap: a deep blue-black field with a fine blueprint grid and a soft
  ambient glow; square-cornered panels, chamfered (cut-corner) message bubbles with hairline rules and
  a blue edge filament; a scarlet accent kept for unread counts, selections, primary actions and
  focus; two type faces (a geometric display face for room names, headers and buttons, a monospace
  face for timestamps, counts, labels and code) while message text stays on the regular body face;
  and a scarlet glow on hovered room rows and message bubbles. Light is the same interface on bright
  blue paper — same components, same grid — so switching with the system theme changes the colors,
  not the layout.
- **The classic Scarlet pair stays.** Scarlet (classic) and Scarlet Dark (classic) remain in the
  picker with their 1.1.1 colors; fresh installs get the Scarletpunk pair and stored choices are kept.
- **Basic White and Basic Midnight (OLED) join the lineup** — neutral light and dark built-ins with the
  scarlet accent and glow, no blue tint.
- **The Sable community theme catalog is gone.** The built-ins and local theme-file import are the
  whole theme system; nothing fetches a Sable URL on startup.
- **Theme files speak Maretrix.** Custom themes use `@mrx-theme` / `@mrx-tweak` and `--mrx-*`
  variables; old Sable-format theme files still import.
- Syne and IBM Plex Mono are bundled with the app — no font hotlinks.

**Defaults**

- Server-side embeds in encrypted rooms: on. Twitter emoji: off. System notifications: on. In-app
  notification sound: off. Clear notifications when read elsewhere: on.
- "Allow Whimsy" is now "Extra Effects" — "Disable to keep the interface from horsing around".

**Home, About, version**

- **The empty state shows the release notes.** A collapsed "Release notes — v1.2.0" block sits under
  the logo; expanding shows the latest CHANGELOG section.
- The welcome subtitle and About now read "An uncucked Matrix client", with the new About copy and
  Sable credited above Cinny.
- Release builds show `v1.2.0` only — no `-dev`, no commit hash.

**Composer**

- **The emoji, GIF and sticker picker stays open after a pick.** Emoji insert into the message, GIFs
  still send immediately, and the board closes only when you close it; reopening starts with an empty
  search.

**Splash**

- The loading screen rotates through a new set of lines instead of "Petting …"; the animal easter
  egg is gone.

**Under the hood**

- Everything that still carried the Sable name now says Maretrix: the `maretrix-media:` and
  `maretrix-tiles:` schemes, `maretrix.log`, notification action ids, storage keys, and event-id
  prefixes.

### Migration notice

- **Account data moves to `lol.maretrix.*`.** On first start, 1.2.0 copies the old `moe.sable.*`
  account data (settings, nicknames, pins, GIFs, dismissed invites, added servers, profile colors) to
  the new keys and writes only the new keys from then on. Room-level cosmetics still read the old
  state event as a fallback; 1.3.0 drops the old read.
- **Saved custom themes are migrated** — `--sable-*` variables become `--mrx-*` — and old
  Sable-format theme files still import.
- **A few stored preferences fall back to their defaults once**: the telemetry consent flag, the
  chat-widget theme toggle, the call ringtone choice, and the browser caches (their keys were renamed
  in the de-Sable pass). Everything else you set is kept; the new defaults apply to new installs only.

### Fixes

- The code-block theme that was labeled "Scarlet" is now labeled "Dracula" (it always was).

## 1.1.1

Fix release for the iOS timeline, plus the desktop and web fixes that came out of the same hunt.

### iOS

- **A channel that is mostly threads opens full.** A room whose recent traffic lives in threads used
  to show a handful of stretched rows with the screen empty around them, and it would not scroll; it
  now fills the viewport with history and every row keeps its natural height.
- **Opening a room cold loads its history immediately.** A fresh session used to sit on the last few
  messages until you switched away and back; older pages now load while the room opens, so threads
  and history are there on the first look.
- **The room timeline no longer goes blank.** On iOS the scroller renders a bounded plain list of
  recent messages instead of a virtualised one, so opening a room, switching rooms and coming back
  fill the viewport from the newest message instead of leaving it empty.
- **Loading history does not move you.** Paging in older messages keeps the row you were reading
  where it is, and a message arriving while you are scrolled up stays below you instead of pulling
  the view back to the bottom.
- **Busy and encrypted rooms open.** The window update now runs once per change rather than on every
  render, which removes the update loop that could crash the app ("maximum update depth exceeded"
  in the 1.1.0 web build).

### Every platform

- **History stops running backwards when it loads.** On the desktop timeline, paging in older
  messages left the reader a page further back each time, so a long scroll-up walked back through
  days. virtua's own prepend compensation was disabled on every virtualised surface in 1.1.1; it is
  back on for prepends and stays off for appends, edits and redactions.
- **The timeline no longer bounces the whole window.** Overscroll is contained to the message list,
  so reaching the end of a room on a trackpad or touchscreen leaves the rest of the app still.
- **Swiping back to the channel list no longer flashes white.** The room surface is painted while it
  moves, and the room is promoted to its own compositing layer only for the duration of the gesture.
- **The last pronoun controls are gone.** The room and space pronouns toggle in room settings →
  cosmetics, the `/pronoun` and `/spronoun` commands, and the pronoun field in the per-message
  profile editor are removed. Room pronoun state already set is left alone; nothing renders it.

### Web app

- **A rotated script now fails as a 404, not as the app shell.** A browser holding an old precache
  was answered with `index.html` where a module should be, and cached it for a year. Installs still
  on a broken build need the home-screen app removed and re-added once.
- **The update banner loads the build it advertises.** The page reloads when the new service worker
  takes control rather than on the next line, so the old precache cannot win the race.

### Native

- **"Sign in with SSO" reaches the app.** The redirect was built with the upstream `sable://`
  scheme, which no platform registers; it now uses `maretrix://`, and the callback is accepted
  instead of discarded as a protocol mismatch.

### macOS

- **One DMG for both architectures.** The macOS build defaults to a universal binary; a host-arch
  build had shipped before while the updater advertised both darwin architectures against it.

### Windows

- **The app and the installer use the current icon.** The shipped `.ico` was a 100%-opaque navy tile
  carrying the old red mark, so Windows showed a solid square where every other platform shows the
  glyph. It is rebuilt from the current artwork, transparent at rest, with the full size ladder.

### Android

- **The APK is named like every other artifact** — `Maretrix-<version>.apk`, instead of
  the Gradle default.

### Under the hood

- virtua is now 0.54.2 (was 0.50.1) on every platform that still virtualises rows; iOS uses the
  plain list instead.

## 1.1.0

Focus: shipping the native clients properly, and making Linux installable at all. This entry
covers the whole rc1 -> rc2 -> 1.1.0 line; the release candidates were never published as stable.

### Windows

- **Windows ships again.** Two blockers, both independent of the Tauri version mismatch that had
  been blamed: `vite-plugin-static-copy` was given an absolute path, which is not a valid glob on
  Windows, so the frontend build died before Rust ran; and the WiX/MSI target rejects a
  non-numeric pre-release identifier (`1.1.0-rc2`). The config is now emitted as a bundle asset
  instead of copied, and Windows bundles NSIS only.

### macOS

- **The Dock icon actually renders the Liquid Glass asset.** The `.icon` document was one opaque raster with
  `specular`, `glass` and `translucency` all disabled, and it was compiled under the name `Icon` while
  `Info.plist` asked for `AppIcon` — so macOS silently fell back to the flat `.icns` and every icon change
  was invisible. Recomposed as a system gradient fill + bloom layer + glass glyph (refractivity, specular
  placement, system shadow), and the compiled `Assets.car` name now matches `CFBundleIconName`.
- Clear and Tinted icon styles no longer read as mud: the field is 82% opaque and the Tinted appearance uses
  a monochrome glyph, because the Tinted style recolours by luminance.
- **Local builds now ship the real `config.json`.** A plain `pnpm tauri build` embedded the empty template —
  no homeserver, no GIF keys, no push gateway. `scripts/build-macos-local.sh` merges `config.secrets.json`
  into a scratch file, points vite at it via `MARETRIX_CONFIG_PATH`, signs the updater artefacts and asserts
  the result before declaring success.
- Built and verified on Xcode 27.2 / Tauri 2.12.5 after a clean `cargo clean`; the `.icns`, `Assets.car` and
  embedded config in the installed bundle were checked against the repo copies.

### iOS

- **The app launches.** iOS 27 terminates any app that has not adopted the UIScene lifecycle
  (`EXC_BREAKPOINT` in `_UIApplicationEvaluateRuntimeIssueForNoSceneLifecycleAdoption`, before app code runs).
  `tao` 0.35 (Tauri 2.11) has no scene delegate, so the whole Tauri family moved to 2.12.5 and the iOS
  Info.plist now declares `UIApplicationSceneManifest`.
- **Shipping a Liquid Glass app icon on iOS too**, from the same Icon Composer document: xcodegen places it in
  Resources, Xcode compiles it with `actool`, and one car provides the iOS 26+ `IconImageStack` (light, dark,
  tinted) plus the loose PNGs iOS 16–25 reads. The duplicate legacy appiconset was removed — one `Assets.car`
  per bundle, and a duplicate name silently loses.
- `scripts/install-ios-device.sh`: builds signed with a free Personal Team, blanks the `aps-environment` /
  App Group entitlements a free team cannot provision, merges the real config, and installs with `devicectl`.
- Verified on an iPhone 14 Pro Max / iOS 27.2: login, device verification, calls, GIF search, file and photo
  upload.

### Linux

- **The blank window is fixed by packaging, not code.** The AppImage bundled a WebKitGTK from an Ubuntu 22.04
  build that cannot create an EGL display against Mesa 26, so the WebProcess died and only the window
  background showed. The same application built against the distro's WebKitGTK 2.54 runs cleanly on Artix with
  no performance problem.
- New `packaging/arch/PKGBUILD` (+ `.SRCINFO`, AUR runbook) so Arch-based systems build against their own
  WebKitGTK; CI grew a `linux-arch` job that produces a `.pkg.tar.zst`.
- Linux releases are now **deb/rpm only**; the AppImage is dropped.
- Masked, high-resolution icons for Linux desktops (they draw the bitmap verbatim, so the old unmasked 32×32
  square looked blurry and hard-edged), with the 512 px icon leading `bundle.icon` so the WM downsamples.
- `docs/INSTALL-linux.md`, including the honest limitation: Arch's WebKitGTK is built without WebRTC, so calls
  do not work there (Debian's does).

### Web

- Welcome page carries the three links the fork owes its users: the project site, the source (AGPL §13) and the
  terms.

### Known issues

- **iOS: the timeline stays blank for a moment after switching channels** until any touch scrolls or taps the
  page. Not a paint bug — the virtual list renders a single item because its first measurement of the scroll
  container is short, and it re-measures only when something resizes. Cosmetic and self-healing.
- **Linux (Arch-based): voice/video calls are unavailable** because the distro's WebKitGTK is compiled without
  WebRTC (`RTCPeerConnection` is undefined even though GStreamer's `webrtcbin` is present).
- **Prerelease builds log `update endpoint did not respond`** on startup: GitHub has no `latest.json` for a
  release candidate, so the auto-updater's check 404s.

## 1.0.0

Initial release of Maretrix, based on upstream Sable `98416a9` (*chore: prepare release 1.22.11*, 2026-09-30).

- Rebranded: name, logo, icons and favicons.
- Built-in dark theme repainted navy/scarlet, with a scarlet accent and halo on the interactive action icons
  and notification badges.
- `config.json` ships as an empty template; deployment-specific values are merged in at build time from an
  untracked `config.secrets.json`.
- Removed: pronouns, the "animal identity" cosmetics, and PluralKit.
- Own version line, independent of upstream.
