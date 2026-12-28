# maretrix — an uncucked matrix client

A Matrix client that aims to be the complete one: every room feature you actually use, every
message type, every transport, on every platform I can build for. It runs at
<https://app.daiwascarlet.com>, and the same tree produces the web app, the macOS, Windows and
Linux desktop builds, Android, and the iOS app.

No telemetry, no upsell, no feature parked behind a roadmap. If it's listed below, it works.

## The iOS part

iOS WebKit is where Matrix clients go to show you a blank timeline. The usual cause is a
virtualised list that measures its viewport wrong on the first frame and never recovers. Maretrix
doesn't measure on iOS: the timeline is a plain, bounded list of real rows, and every scroll
position comes from the scroller's own height. Rooms open on the first frame; history loads above
you without moving the row you are reading; a message arriving while you're scrolled up stays
below you. Everywhere else it uses the normal virtual list, because there the measurement works.

That fix landed in 1.1.1 and still holds in 1.2.0 — it is the most stable Matrix I've had on a phone.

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
rules, and an Android battery-optimisation screen for the push service.

**Interface.** Six built-in themes — Deep Scarletpunk, Scarletpunk, Scarlet (classic), Scarlet Dark
(classic), Basic White and Basic Midnight (OLED) — plus local theme file import; three message
layouts (modern, bubble, compact), adjustable spacing, keyboard shortcuts, slash commands, a PWA
share target, and Element widgets.

The long game is simple: the most complete client, not the most minimal one.

## Where it comes from

A fork of Sable v1 — the Cinny/React client, frozen upstream at `98416a9`, the last commit before
Sable was rewritten in Rust and SvelteKit. This fork stays on the version that works and keeps
shipping: bug fixes, the iOS timeline, and whatever the protocol grows next.

## What's different from Sable

- The iOS timeline, and the release line that carries it.
- Branding, icons and theme; upstream's `TRADEMARKS.md` allows forks to do this.
- My homeserver as the default, so a fresh install lands somewhere real.
- Pronouns, "animal identity" cosmetics and PluralKit are removed, not hidden behind a flag.

> The Matrix wire namespace is `lol.maretrix.*` and the theme namespace is `--mrx-*`; the
> `@sableclient/*` packages and upstream attribution stay Sable's.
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
