# AGENTS.md — Maretrix

Maretrix is a Matrix client (Tauri + React) forked from Sable. This file covers building, testing and
contributing in this repository.

## Build and test

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test:run      # Node 24.18.0, the CI pin; Node 26 produces false test failures
pnpm build         # vite
pnpm tauri build   # native bundles
```

## Layout

| Path | Contents |
|---|---|
| `src/` | React app |
| `src-tauri/` | Rust / Tauri shell |
| `packaging/arch/` | Arch `PKGBUILD` and `.SRCINFO` |
| `docs/` | User-facing documentation |

## Conventions

- A version bump moves six files in one commit: `package.json`, `src-tauri/tauri.conf.json`,
  `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock`, `packaging/arch/PKGBUILD` (`pkgver` and `_gh_tag`)
  and `packaging/arch/.SRCINFO`.
- Signing is ad-hoc; no Developer ID and no notarization.
- Keep changes scoped, and describe user-visible changes in `CHANGELOG.md`.
- Release process and deploy steps are maintained outside this repository.
