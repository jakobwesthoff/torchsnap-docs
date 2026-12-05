---
title: "Rewrite the torchsnap README release docs for the bundle, signing, DMG and update tools"
kind: docs
component: project
origin: implementation
tags: [gpui-rewrite]
---
# Rewrite the torchsnap README release docs for the bundle, signing, DMG and update tools

Valid for the GPUI build, written on 2026-11-15. This is a change to the torchsnap repository, not to the site: the rewrite replaces the Tauri bundler with its own recipes and tools, so the sections "Signing macOS builds" and "Releasing" of torchsnap's `README.md` (lines 130 to 260 on `gpui-rewrite`) and the "Releases and signing" rules in torchsnap's `CLAUDE.md` describe a pipeline that goes away. Apply this when the GPUI work lands on torchsnap `main`; nothing here is user-facing, and torchsnap-docs only keeps this todo because the notes were filed here. Move it to the torchsnap vault if Jakob prefers.

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `r1-bundle-layout-and-info-plist.md`, `r1-minimum-macos.md`, `r2-signing-and-notarization.md`, `r3-dmg-window-layout-and-tool.md`, `r4-update-signing.md`, `r4-feed-min-macos.md`, `rw-updater-updating.md`, `rw-r7-bundle-installer.md`. Torchsnap `gpui-rewrite` commits: `8347a8ec` (bundle recipe), `c2044f5c`, `5d3a8ca5` (minimum and bundle verification), `2a6ec0b4` (signing and notarization recipes), `783f126d` and `176bb912` (dmgbuild, ADR 0087), `3dd0d4bb` and `30073b80` (update signing tool, ADR 0086), `98f5390c` (feed `min_macos`, public key from a file), `55976b58` (`packaging/updater/pubkey.txt`), `8a82e7bd` (bundle swap), `72a7ac32` (ADRs 0080 and 0088 proposed), `dfd7795e` (ADR 0089 proposed). All status "rough" when written. Re-check against the merged code.

## Facts to carry into the README

Bundle (R1):

- `Torchsnap.app` with the executable `Contents/MacOS/torchsnap` (existing LaunchAgents point at it), identifier `app.torchsnap`, no Dock icon (`LSUIElement`), app icon from `Assets.car` (macOS 26) or `icon.icns` (older), and `.torchsnap` files opening with Torchsnap through the exported type `app.torchsnap.gadget`.
- Below `Contents/Resources`: `icon.icns`, `Assets.car`, `gadget-document.icns`, `gadgets/*.torchsnap` (the ids of `gadgets/bundled.toml`), `mascot/images/` and `mascot/derived/*.json`. Fonts and Heroicons live in the binary.
- The Info.plist is a template, `packaging/macos/Info.plist.in`. A new runtime file needs a line in `packaging/macos/resources.manifest` and, when code looks it up, in `packaging/macos/required-resources.txt` (and `REQUIRED_RESOURCES`, ADR 0076).
- `just bundle` builds the release binary outside the home directory (`/private/tmp`, override with `TORCHSNAP_RELEASE_TARGET_DIR`) and assembles `target/bundle/Torchsnap.app`. `just bundle-verify [--signed] [--stapled]` checks it. The release binary must not contain the home or checkout path (`packaging/macos/path-allowlist.txt` lists exceptions).
- Minimum macOS 11.0, from the single file `packaging/macos/min-macos`, which sets `MACOSX_DEPLOYMENT_TARGET` (`.cargo/config.toml` carries the same value), `LSMinimumSystemVersion` and the feed's `min_macos`. `tools/verify-bundle` fails when binary, plist and file disagree. Raising it is an edit of the file and `.cargo/config.toml`. Not measured: a start on Big Sur.

Signing and notarization (R2):

- `just bundle` leaves the app unsigned so lldb can attach. `just sign-bundle` signs with `codesign --options runtime` and `packaging/macos/Entitlements.plist` (the two entitlements of ADR 0046), identity from `APPLE_SIGNING_IDENTITY`, default `-` (ad hoc, no timestamp). A Developer ID adds `--timestamp`. It ends with `codesign --verify --deep --strict`.
- `just notarize-app` zips the app with `ditto`, runs `tools/notarize` and staples the ticket. It skips with a printed reason for an ad-hoc identity and for missing credentials, both with exit 0.
- `tools/notarize <zip|dmg> [--staple <path>]` is shared by app and DMG. Credentials: `APPLE_API_KEY`, `APPLE_API_ISSUER`, `APPLE_API_KEY_PATH`, or `APPLE_ID`, `APPLE_PASSWORD`, `APPLE_TEAM_ID` (key wins). Only the JSON status "Accepted" counts; otherwise it prints the notary log and exits 1. A half-set credential group fails and names the missing variable.
- `just verify-signed [--stapled]` runs `tools/verify-bundle --signed`.
- The entitlements file is `packaging/macos/Entitlements.plist`, a copy of the Tauri one until the removal package deletes the original. Ad-hoc builds are for local use only.

DMG (R3, ADR 0087):

- Same window as before: 640 x 500, app at (150, 250), `Applications` link at (490, 250), the winter-night background, no toolbar, status bar, path bar or sidebar.
- `just dmg` (or `tools/build-dmg --app <Torchsnap.app> --out <dmg>`) builds the image with dmgbuild through `uv`. It needs macOS, `uv` and network on the first run, and does not sign or notarize; the release recipe does that afterwards. The layout is `packaging/macos/dmg-settings.py`. dmgbuild writes the `.DS_Store`, so no Finder windows open and the build cannot hang on Finder.
- dmgbuild, ds-store and mac-alias are pinned in the tool's inline metadata (all MIT). A pin change needs a licence check. Icon size 128 and text size 16 are dmgbuild defaults, set explicitly: compare the first DMG with a 0.16.x one in Finder (not done).
- `tools/tests/test_build_dmg.py` builds a real image from a stub app and reads the `.DS_Store`; it is skipped without macOS, `uv` or `hdiutil`. The tracked TIFF background is used unchanged.

Update archive and feed (R4, ADR 0086, 0088, 0089):

- A release signs `Torchsnap.app.tar.gz` with `torchsnap-sign-update --key-file <key> --version <V> --file <archive> --pubkey-file packaging/updater/pubkey.txt`. It writes `<archive>.sig`, the base64 of the minisign signature file, which is the feed's `signature`. The key password comes from `TORCHSNAP_UPDATER_KEY_PASSWORD`, else `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`, never from a flag. The Tauri CLI is no longer needed to sign. The tool verifies its output like the updater (public key, archive bytes, `version:` in the trusted comment) and writes no `.sig` when that fails. The key file `tauri signer generate -w` writes works unchanged.
- Feed fields: `version`, `pub_date`, `notes`, `platforms`, `releases`, `commit`, `dmg_sha256`, plus top-level `min_macos` (dotted numeric such as `14.0`) when `release-feed --min-macos` is given. It is one value for the newest release; entries in `releases` carry none. `release-feed` takes the public key from `--pubkey-file` or inline `--pubkey`. The golden feed is `tools/tests/fixtures/release.json`.
- The public key lives in `packaging/updater/pubkey.txt`; a tool test keeps it equal to `tauri.conf.json` while that exists. Local update rehearsals need a build with the core feature `test-update-trust` (trusts `TORCHSNAP_UPDATE_PUBKEY` and an http feed on 127.0.0.1); release builds never have it.
- Installing an update: `crates/torchsnap-platform/src/macos/bundle.rs` ports `tauri-plugin-updater` 2.14.1's macOS install. Differences: the admin step runs `/usr/bin/osascript` as a child process off the main thread; paths must be absolute and UTF-8 or the install refuses before moving anything; the privileged command calls `/bin/mv` and `/bin/rm` by absolute path; a staged bundle on another volume is refused before any rename; the backup lives in the engine's staging directory as `<Name>.app.previous`; `touch` is `utimensat`; `locate` refuses an executable outside `<Name>.app/Contents/MacOS/` and follows a symlinked executable into its bundle. `PlatformError` gained `Cancelled` and `NotReplaced { kept_backup }`, which the app adapter maps to core's `SwapError::AuthorizationCancelled` and `SwapError::Replace`. The hostile-path tests run the privileged command through `sh -c` and through `osascript` without the administrator clause; the real password prompt is checked by hand only (REL 12.2 `--readonly`).

## Where it goes

- torchsnap `README.md`, "Signing macOS builds" and "Releasing" (and "Making a release"): replace the Tauri bundler steps by the recipes above. Keep the order the rules in torchsnap's `CLAUDE.md` name (version bump, `release-build`, DMG trial, `release-publish`).
- torchsnap `CLAUDE.md`, "Releases and signing" and "App icon" rules: update the recipe names and the paths (`packaging/macos/Entitlements.plist`) once the Tauri bundler is gone.
- Release procedure of ADR 0050 and 0053: check which ADRs the new tools amend (0080, 0086 to 0089 carry the decisions; amend with links both ways as the ADR rules say).

## Added on 2026-11-15 from the updater follow-up and hardening packages (batch 4)

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `rw-r8b-updating.md` (torchsnap branch `rw-r8b`, head `3f35ab4a`, own branch only), `rw-sec-updater-hardening.md` (branch `rw-sec`, head `76537ae0`, merged into `gpui-rewrite`), `rw-sec2-root-install-checks.md` (branch `rw-sec2`, head `92914a83`, in `rw-f1-batch`) and `rw-u5-release-notes-markdown-subset.md` (branch `rw-u5`, merged into `gpui-rewrite`). Check each against the code.

Facts to carry into the README and the release procedure:

- The release script runs `torchsnap --verify-update <archive> <sig file> <version>`: exit 0 for a valid archive, 1 for a bad one, 2 for wrong arguments. It uses the production key compiled into the binary. The flag is hidden and not a user feature, so it belongs in the release chapter only.
- `tools/verify-bundle --check-paths` (run by `just bundle`) fails a bundle whose binary contains `TORCHSNAP_UPDATE_PUBKEY`, that is a build with core's `test-update-trust` feature. A rehearsal bundle is verified without `--check-paths`. Its ad-hoc builds update each other only because the feature accepts any valid signature.
- With `test-update-trust`, a feed on `http://127.0.0.1` may redirect only to https or to `http://127.0.0.1`. Any other http target fails the download. The feature is for rehearsals only, with a throwaway key.
- Release archives are unpacked with modes masked to `0755` (no group or world write). Limits: 100,000 entries, 1024 bytes per entry path, 2 GiB unpacked, 2.5 GiB decompressed stream. An update download is capped at 512 MiB.
- Every dated `CHANGELOG.md` section must parse with headings and lists, and a test enforces it. Changelog sections are the update window's release notes and must stay inside the Markdown subset described in `01M7G8810XY5YV0JZRF6WCTKXQ-describe-release-notes-in-the-update-window-as-a-markdown-subset.md`.
- The welcome window's 60 s first check is not started by `update::start_schedule`. The welcome window code must call `UpdateModel::check_if_due` after `FIRST_CHECK_DELAY` (contributor fact).
- ADRs 0079, 0080 and 0089 now describe the hardened install ("Describe the hardened update install in ADRs 79, 80 and 89", `76537ae0`). Check whether the README text duplicates them.

## Relations

- Relates to: [Describe the app's own updater in the installation docs](01M7G86Z67TFP2XTA1DTWTXC9R-describe-the-apps-own-updater-in-the-installation-docs.md)
