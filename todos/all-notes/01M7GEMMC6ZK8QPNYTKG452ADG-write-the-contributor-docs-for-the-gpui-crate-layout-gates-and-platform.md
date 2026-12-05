---
title: "Write the contributor docs for the GPUI crate layout, gates and platform traits"
kind: docs
component: project
origin: implementation
tags: [gpui-rewrite]
---
# Write the contributor docs for the GPUI crate layout, gates and platform traits

Valid for the GPUI build, written on 2026-11-15. This is a change to the torchsnap repository (README, `docs/`, ADRs), not to the site. The rewrite splits the app into four crates behind an architecture test, a lint set and platform traits with fakes. The notes ask for docs that say what the tests reject and how to add a dependency or a platform service. Apply this when the GPUI work lands on torchsnap `main`.

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `f1-crate-layout.md`, `f1-platform-traits.md`, `rw-f8a-platform-base.md`, `rw-f8e-discovery.md` (platform authors part), `rw-lg2-logging-and-dev-console-opt-in.md` (contributors part). Torchsnap `gpui-rewrite` commits: `2a02c81e` (root workspace), `84867d59` (split into platform, ui and app crates), `f21fb35d` (module stubs), `7b1a941b` (architecture test), `c5ddb727` (ADR 0073), `a1734397` (process-call lints), `8a82e7bd` and `ef2970ed` (platform services). Status "rough"; check against the merged code and ADR 0073 before writing.

## Facts to document

Layout and build:

- The GPUI build is a Cargo workspace at the repository root with four crates: `torchsnap-core`, `torchsnap-platform`, `torchsnap-ui`, `torchsnap-app` (binary `torchsnap`). `src-tauri/` and `gadgets/` stay workspaces of their own with their own lockfiles. ADR 0073 has the dependency table.
- Build and run: `cargo build -p torchsnap-app`, `just start-gpui`. The root `target/` is the build directory (shared with `target/bundled-gadgets/`).
- Gates: `just/rewrite.just` (`test-workspace`, `check-workspace`, `lint-workspace` = clippy plus colour scan, `fmt-workspace`, `fmt-check-workspace`) run inside `just test`, `check`, `lint`, `fmt`, `fmt-check` and so in `fullcycle`. The `*-crates` recipes cover only the Tauri host now; core's tests run in `test-workspace`. `coverage-crates` no longer covers core (not ported to the root).
- Start order: `main.rs` (verify mode, single instance, builder with `with_windowing(Headless)`, open intake, reopen) and `crates/torchsnap-app/src/start.rs` (steps 6 to 22, one owner function each). An owner fills its function; the order test pins the sequence.

What the architecture test (`crates/torchsnap-app/tests/architecture.rs`) rejects:

- a dependency against the table of ADR 0073 (resolved for `aarch64-apple-darwin` only; add a target to `SHIPPED_TARGETS` when one ships);
- a window naming another window, `crate::adapters` or `crate::bridge`; `shared/` naming `crate::windows`; `windows/mod.rs` re-exporting;
- `.remove_window()` outside `shell/registry.rs`; `orderOut`; a `SelectableText` type;
- a `.rs` file without the MPL header.

Lints: a `clippy.toml` per GPUI crate (clippy reads it from the root run) with disallowed blocking calls, `println!`, `eprintln!`, `dbg!` and core handle types outside `adapters/`; `unwrap_used` denied; colours only in `crates/torchsnap-ui/src/theme/`. An exception is an `#[expect(..., reason = "...")]`, never `#[allow]`.

Adding a crate dependency: `cargo add -p <crate>`, licence check over `cargo metadata`, commit the root `Cargo.lock` (the lead does this during the rewrite); the architecture test then checks the direction.

Developer switches: removed `TORCHSNAP_GPUI_HIDE` and `TORCHSNAP_GPUI_BACKEND=mock`; kept `TORCHSNAP_REPO_ROOT`, `TORCHSNAP_RESOURCE_DIR`, `TORCHSNAP_GPUI_SHOW`, `TORCHSNAP_GPUI_QUERY`.

Platform traits:

- Every OS service is a trait in `crates/torchsnap-platform/src/lib.rs`. `Platform` holds the `Send + Sync` ones (Opener, Clipboard, LoginItem, SystemAppearance, Resources, SingleInstance, BundleInstaller, AppDiscovery, SettingsDiscovery, Icons, SystemInfo). `MainThreadPlatform` holds the main-thread ones (NativeWindow, Hotkeys, Tray, KeyCapture) and is installed per thread (`install`, `current`). OS events leave through `PlatformSinks`, given once at construction (hotkey ids, tray events, forwarded launches).
- Tests: `torchsnap_platform::fake::Fake` records every call (`Trait::method args`) and answers from `FakeState`; `fail(op)` makes a call fail. `Platform::unsupported()` refuses everything.
- A new platform service is a trait here plus a fake file and an unsupported file. The app never uses `objc2` directly.
- Later additions (F8a, F8e): `SystemAppearance::reduce_motion` reads `NSWorkspace.accessibilityDisplayShouldReduceMotion` on every call. `NativeWindow` gained `set_collection_behavior` (MoveToActiveSpace | FullScreenPrimary), `set_close_enabled`, `cursor_display` and `deactivate_app` (default no-op; macOS uses `NSApplication.deactivate`, from macOS 14). `Screen` carries `scale` and `display_id` (the CoreGraphics id GPUI's `display_id` names). `SettingsPane` carries `id`, `name`, `url` and the `.appex` `bundle` path; `SystemInfo::os_version` returns `(major, minor, patch)`, `locale` the first preferred language as a BCP 47 tag. Not verifiable without a person: `set_collection_behavior`, `set_close_enabled`, `deactivate_app` and the display ids on real displays (the PB list).
- Logging for host code in core: see the console todo, "Contributors" paragraph (`Log` handle, `record!`, `console_paths.rs`).

Noticed while reading, not a docs change: the comments of `tools/bench-speed` and `tools/bench-memory` still name the process `torchsnap-gpui`, the binary is `torchsnap` now.

## Where it goes

- A torchsnap `docs/` page or a section of torchsnap's `README.md` for contributors (decide with Jakob; today `docs/` holds `api/`, `Gadget-Architecture/`, `adr/` and a Fedora build howto). ADR 0073 stays the source of the dependency table; the page links it instead of copying.

## Relations

- Relates to: [Rewrite the torchsnap README release docs for the bundle, signing, DMG and update tools](01M7GEM455PK7SGCC3G8X9A512-rewrite-the-torchsnap-readme-release-docs-for-the-bundle-signing-dmg.md)
