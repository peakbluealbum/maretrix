# Upstream naming contracts — what stays Sable

This fork keeps the `sable` name in a few places **on purpose**. They are not
oversights and they are not branding debt. Renaming any of them breaks the
licence or loses interoperability, so treat them as frozen interfaces.

## 1. Upstream attribution — a licence requirement

`LICENSE` is AGPL-3.0. The upstream project, its repository URLs, and the
`@sableclient/*` npm package scope must stay named as they are: those are real
dependency names and required attribution, not branding. `README.md`,
`CHANGELOG.md` and `TRADEMARKS.md` refer to Sable deliberately — they document
the upstream base (`98416a9`). The upstream git dependencies in
`src-tauri/Cargo.toml` (`github.com/SableClient/tauri-*`) are real remotes and
stay as they are.

## 2. External hosts

Two Sable hosts are external services, not our names: `gifs.sable.moe` (the GIF
proxy in `src/app/utils/klipy.ts`) and the `*.sable.chat` Sentry scrub pattern
in `src/instrument.ts`.

## 3. Test fixtures

Test fixtures and snapshot data may still carry `sable` names (`app.sable.moe`,
`gifs.sable.moe`, `@sable:example.org`, …). They are sample data, not
contracts.

---

## What changed in 1.2.0 (de-Sable)

Everything else was renamed; the old names are read only by the one-time 1.2.0
migrations and those fallbacks are deleted in 1.3.0.

| Surface | 1.2.0 name | Read-old fallback |
|---|---|---|
| Matrix wire namespace (account data, profile fields, room state, event content, capabilities) | `lol.maretrix.*` in `src/unstable/prefixes/maretrix/` | `src/app/utils/wireNamespaceMigration.ts` copies `moe.sable.*` → `lol.maretrix.*`; room state and forward metadata fall back to the old event types |
| CSS custom properties (the theme API) | `--mrx-*` | `src/app/theme/themeCssNamespace.ts` rewrites `--sable-*` on load |
| Theme file format | `@mrx-theme`, `@mrx-tweak`, `.mrx.css`, `maretrix-import://` | `src/app/theme/metadata.ts` still accepts `@sable-theme` / `@sable-tweak` markers on import |
| Custom protocol schemes | `maretrix-media:`, `maretrix-tiles:` | none (cache subdirectories renamed) |
| Build/dev flags and environment variables | `MARETRIX_*` | none |
| Internal identifiers and types | `Maretrix*` | none |

The old `moe.sable.*` and `--sable-*` names are upstream contracts of Sable,
not of Maretrix: do not write them again, and do not re-introduce the old
namespace in new code.
