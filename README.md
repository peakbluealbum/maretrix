# maretrix — an uncucked matrix client

Matrix doesn't lack protocol features — it lacks a client that finishes them. While the rest of the
ecosystem spent years adding a hundred different options and variants for pronouns, identities and
every flavor of sexuality, I built what Matrix is actually missing: a client that works on every
platform I can build for, and one that doesn't look like a copy of Discord.

Maretrix is a fork of Sable (itself a fork of Cinny) that stopped apologizing for the fork and
became its own client. One tree ships the web app at <https://app.daiwascarlet.com>, the macOS,
Windows and Linux desktop builds, Android, and the iOS app.

No telemetry. No upsell. No "coming soon" behind a roadmap.

![Maretrix — Deep Scarletpunk, default dark theme](docs/media/scarletpunk-dark.png)
![Maretrix — Scarletpunk, default light theme](docs/media/scarletpunk-light.png)

## What's new in 1.2.0

**Deep Scarletpunk and Scarletpunk** — a real interface redesign, not a color swap. A deep
blue-black field with a fine blueprint grid and a soft ambient glow; squared panels and chamfered
message bubbles with hairline rules and a scarlet edge filament; scarlet kept for unread counts,
selections, primary actions and focus; a geometric display face for names and headers, monospace
for timestamps, counts and labels, and a humanist sans for message text; a scarlet glow on hovered
rows and bubbles. Scarletpunk is the same interface on blue paper — switching light/dark changes
the palette, not the design.

Six built-in themes — **Deep Scarletpunk**, **Scarletpunk**, **Scarlet (classic)**,
**Scarlet Dark (classic)**, **Basic White**, **Basic Midnight (OLED)** — plus local theme files.

![The six built-in themes](docs/media/themes-gallery.png)

**Independent of Sable.** The wire namespace is `lol.maretrix.*`, the theme namespace is `--mrx-*`,
the Sable theme catalog is gone and themes are local files. Old Sable account data and saved themes
migrate once on first start; old Sable-format theme files still import.

**Small things that matter.** New defaults (server-side embeds on, Twitter emoji off, system
notifications on), an emoji/GIF/sticker board that stays open while you pick, a release-notes block
on the welcome screen, new splash lines, an About page that credits Sable above Cinny, and release
builds that show just the version number.

## iOS is where Matrix goes to die

The iOS situation is genuinely absurd. Element — the company that literally runs the Matrix
standard — ships three apps on iOS: Element Classic, Element X and Element Pro. Element X and
Element Pro are practically the same thing; both are rewrites of Element Classic. And Element
Classic, ironically, is the most feature-complete client you can get on the App Store — the one
Element themselves tell you not to download. Since iOS 27 forced the new liquid-glass keyboard
across the system it doesn't even work on current iOS, and it's still up there. Bad look.

Cinny is unstable and incomplete. Sable squandered a good product on ideological nonsense and a
totally unnecessary client rewrite. And every one of their timelines shares the same failure: a
virtualized list that measures its viewport wrong on the first frame and never recovers — a room
opens empty, or a handful of rows stretched across the screen, and scrolling never brings the
timeline back.

I don't know how we got here, but Maretrix is the best client we got.

We stopped playing WebKit's measurement game. On iOS, Maretrix renders the timeline as a plain,
bounded list of real rows and takes every scroll position from the scroller's own height: rooms
open on the first frame, history loads above you without moving the row you are reading, and a
message arriving while you're scrolled up stays where it was put. Everywhere else it keeps the
virtual list, because there the measuring works.

## The same room, three iOS clients, one loop

Open the client → enter the channel → scroll up into history. Same server, same room, same scroll:

| Cinny | Sable | Maretrix |
|---|---|---|
| ![Cinny — iOS timeline](docs/media/ios-timeline-cinny.gif) | ![Sable — iOS timeline](docs/media/ios-timeline-sable.gif) | ![Maretrix — iOS timeline](docs/media/ios-timeline-maretrix.gif) |

- **Cinny** loads the timeline, then falls apart the moment it has to load older messages.
- **Sable** can't even fully paint a timeline.
- **Maretrix** paints the timeline on first load and keeps loading older messages without a hitch.

This is not an accomplishment. Opening a room and scrolling up is the default expected behavior of
any messaging platform — the floor, not the ceiling. Neither Cinny's nor Sable's timeline problem
has been fixed in upwards of a year. That's why the fork exists: the other projects just aren't
serious about what they're building. Period.

## What it does

**Rooms and spaces.** Rooms, spaces and sub-spaces, forums, room directory and explore, invites,
bookmarks, pinned messages, tombstones for upgraded rooms, per-room notification levels, power
levels and permission editing, member list, and full room settings.

**Messages.** Rich text and markdown, code blocks, replies with jump-to-parent, threads (drawer and
browser), edits, redactions, reactions, polls, stickers, custom emoji and image packs, files,
images, video, voice notes, location, URL previews, GIF search (Tenor/Klipy), per-message personas,
mentions, and message search.

**Calls.** MatrixRTC over LiveKit: voice, video, group calls, screen share, in-call chat, and an
Android foreground service so a call survives backgrounding.

**Crypto.** E2EE with matrix-sdk-crypto (vodozemac), cross-signing, device verification, key backup
and recovery, and per-device management.

**Sync and accounts.** Sliding sync (MSC3575) or classic `/sync`, multiple accounts with a switcher,
SSO and password login.

**Notifications.** Web Push, UnifiedPush and native push, with per-room levels, keyword and mention
rules, and an Android battery-optimization screen for the push service.

**Interface.** Six built-in themes — Deep Scarletpunk, Scarletpunk, Scarlet (classic), Scarlet Dark
(classic), Basic White and Basic Midnight (OLED) — plus local theme file import; three message
layouts (modern, bubble, compact), adjustable spacing, keyboard shortcuts, slash commands, a PWA
share target, and Element widgets.

The long game is simple: the most complete client, not the most minimal one.

## What Maretrix has that the others don't

Competitor cells are from their public builds and issue trackers, December 2026 — an open feature
request counts as missing.

| | Element X | FluffyChat | Cinny | Maretrix |
|---|:---:|:---:|:---:|:---:|
| Native GIF search in the composer (Tenor/Klipy) | ✅ | — | — (open issue #1557) | ✅ |
| URL previews / rich embeds | ✅ | — (open issues #3075, #4099) | ✅ | ✅ |
| Classic `/sync` **or** sliding sync, per account | sliding only | classic only | classic only | ✅ |
| Six built-in themes, two full redesigns; local theme files | light/dark | Material You | light/dark | ✅ |
| Three message layouts (modern / bubble / compact) | — | — | — | ✅ |
| Forums, bookmarks, per-message personas | — | — | — | ✅ |
| Multiple accounts with a switcher | — | — | — | ✅ |
| PWA share target (share from the OS into a room) | — | — | — | ✅ |
| Android foreground service that keeps a call alive | ✅ | — | n/a | ✅ |
| No telemetry by default | opt-in analytics | ✅ | ✅ | ✅ |

## Where it comes from

A fork of Sable v1 — the Cinny/React client, frozen upstream at `98416a9`, the last commit before
Sable was rewritten in Rust and SvelteKit. This fork stays on the version that works and keeps
shipping: bug fixes, the iOS timeline, and whatever the protocol grows next.

## What's different from Sable

- The iOS timeline, and the release line that carries it.
- Branding, icons and themes; upstream's `TRADEMARKS.md` allows forks to do this.
- My homeserver as the default, so a fresh install lands somewhere real.
- Pronouns, "animal identity" cosmetics and PluralKit are removed, not hidden behind a flag.
- `lol.maretrix.*` wire namespace, `--mrx-*` theme namespace, account data under `lol.maretrix.*`
  with a one-time migration from the old keys.

> The `@sableclient/*` packages and upstream attribution stay Sable's.
> [docs/upstream-contracts.md](docs/upstream-contracts.md) explains what is frozen and why.

## iOS builds

Release IPAs are unsigned (`Maretrix-<version>-ios-arm64.ipa`) and live on the releases page. Sign
with your own Apple ID — Xcode, AltStore or Sideloadly. A free Personal Team works and expires
after seven days; that's Apple's limit, not the client's. From source,
`scripts/install-ios-device.sh --release` builds and installs straight to a connected phone.

## Configuration

`config.json` is committed empty on purpose: no homeserver, no API keys, no push gateway. Real
deployments merge `config.secrets.json` at build time (gitignored, mode 600). CI does it
automatically.

## Building

```sh
docker build -t maretrix .
docker run -p 8080:8080 maretrix
```

Base image `node:24.18.0-alpine`; upstream pins 24.13.1, which cannot satisfy the `jsdom@30.0.1`
their lockfile resolves.

Linux packages live in `packaging/arch` and build against the system WebKitGTK — deliberately. The
old AppImage bundled a WebKit that aborts on Mesa 26, which is what made the window blank.

## Licensing

AGPL-3.0. Upstream notices and third-party credits are intact. Section 13 applies: publishing this
source *is* the offer.
