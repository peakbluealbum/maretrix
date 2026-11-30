## Signing secrets for releases

Commands to generate the signing secrets used by the release workflows. Placeholders in `<...>` are chosen or provided by the maintainer.

### Android

```bash
# ANDROID_KEY_ALIAS     — e.g. "upload"
# ANDROID_KEY_PASSWORD  — a strong password (store & key must match)

keytool -genkeypair -v \
  -keystore upload-keystore.jks \
  -alias "$ANDROID_KEY_ALIAS" \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -storepass "$ANDROID_KEY_PASSWORD" \
  -keypass  "$ANDROID_KEY_PASSWORD" \
  -dname "CN=<app>, O=<org>, C=<country>"

# ANDROID_KEY_BASE64
base64 -w0 upload-keystore.jks > android-key-base64.txt
```

Keep `upload-keystore.jks` safe — losing it blocks future Play Store updates.

### Desktop auto-updater

```bash
# TAURI_SIGNING_PRIVATE_KEY_PASSWORD — a chosen password (may be empty)
pnpm tauri signer generate -w ~/.config/maretrix/updater/maretrix.key
```

This writes `~/.config/maretrix/updater/maretrix.key` (private) and `.pub` beside it.

- `TAURI_SIGNING_PRIVATE_KEY` — contents of the private key
- `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` — the chosen password
- Put the contents of the `.pub` file in `plugins.updater.pubkey` in `tauri.conf.json`

Never share the private key. Losing it prevents publishing updates to installed apps.

### macOS — CI code signature (optional)

The macOS job signs with a self-signed certificate when the secret exists, and falls back to ad-hoc
(`-`) otherwise. A stable certificate keeps the designated requirement stable, so the keychain ACL for
"Maretrix WebCrypto Master Key" survives updates and macOS stops re-prompting on every WebCrypto
access.

1. Keychain Access → Certificate Assistant → Create a Certificate: name it, choose **Code Signing**,
   self-signed.
2. Export it as `.p12`, then `base64 -w0 cert.p12 > macos-cert-base64.txt`.
3. Secrets: `MACOS_CERT_P12` (that base64), `MACOS_CERT_PASSWORD` (the export password).
4. Repository **variable** `MACOS_SIGN_IDENTITY` — the certificate's CN.

There is no paid Apple account, no Developer ID and no notarization. First launch still needs
right-click → **Open** (or `xattr -dr com.apple.quarantine /Applications/Maretrix.app`).
