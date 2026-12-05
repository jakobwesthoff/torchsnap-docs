---
title: "Rewrite the gadget development setup for the GPUI app"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Rewrite the gadget development setup for the GPUI app

Valid for the GPUI build, written on 2026-11-15. The author docs tell developers to run `just start` and say a debug build discovers the gadgets of the `gadgets/` workspace. In the GPUI build the start recipe, the gadget lookup and the developer environment variables are different. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `rw-f2b-fonts-and-icons.md` (torchsnap branch `rw-f2b`, commit `c8b9308c` "Resolve bundle resources by name in the platform crate", `a71bded9`, ADR 0076) and `f1-crate-layout.md` (branch `rw-f1`, torchsnap ADR 0073). Both merged into `gpui-rewrite`; status rough. Check against the merged code and the recipes in `just/rewrite.just`.

## What is true after the rewrite

- Build and run: `cargo build -p torchsnap-app` and `just start`, which runs `cargo run --package torchsnap-app --bin torchsnap`. The Tauri host is gone, and building Torchsnap or a gadget needs no bun. The root `target/` is the build directory, shared with `target/bundled-gadgets/`.
- `TORCHSNAP_RESOURCE_DIR` points a binary outside a bundle at a directory laid out like `Contents/Resources` (`mascot/images`, `mascot/derived`, `gadgets`). `TORCHSNAP_REPO_ROOT` points a debug build at a checkout. A release build ignores the checkout.
- A debug build outside a bundle no longer loads the Tauri bundle's gadgets by default. Put gadget archives in `TORCHSNAP_RESOURCE_DIR/gadgets`, or use the dev root `gadgets/`.
- Developer switches removed: `TORCHSNAP_GPUI_HIDE` (order-out mode) and `TORCHSNAP_GPUI_BACKEND=mock`. Kept: `TORCHSNAP_REPO_ROOT`, `TORCHSNAP_RESOURCE_DIR`, `TORCHSNAP_GPUI_SHOW`, `TORCHSNAP_GPUI_QUERY`.
- Update rehearsals: `TORCHSNAP_UPDATE_FEED` for the feed; a rehearsal against a local http feed needs a build with the core feature `test-update-trust` (ADR 0089), which release builds never have.

## Pages that change

- `src/content/docs/development/your-first-gadget.mdx` (line 445, "In debug builds, the host automatically discovers every directory under `gadgets/` that contains a `manifest.toml`", and the `just start` block above it, which is still the right command): verify that statement for the GPUI app (the notes confirm the dev root `gadgets/`, `TORCHSNAP_REPO_ROOT` and the resource directory, not the exact discovery rule) and change the start command to the final recipe.
- `src/content/docs/development/packaging.mdx`, "Testing the install flow" (line 186): "run a release build (`just build --release`), which does not load development gadgets" needs the recipe of the GPUI build (`just bundle`, see the torchsnap README, "Building from source", for the bundle recipes).
- `src/content/docs/development/frontend/index.mdx` (line 162, `just build-gadget` with bun): the gadget is built and stamped with `cargo torchsnap build`. This is the author tool. It writes `api` and `level`, checks the manifest, builds the `wasm32-wasip2` component and packs the archive. `just build-gadget <name>` and `just package-gadget <name>` run it for `gadgets/<name>`. The stamp script `tools/stamp-gadget-api` is gone.
- New short section on the development pages or in `README.md` of torchsnap-docs: the environment variables above. Only list variables the code still reads.

## Relations

- Relates to: [Rewrite the gadget view docs once gadgets have their own UI again](01M7G85QPHCDY3NHXJP4NEE0Q2-rewrite-the-gadget-view-docs-once-gadgets-have-their-own-ui-again.md)
