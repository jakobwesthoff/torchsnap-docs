---
title: "Rewrite the gadget development setup for the GPUI app"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Rewrite the gadget development setup for the GPUI app

Valid for the GPUI build, first written on 2026-11-15. `development/your-first-gadget.mdx` is rewritten (`just start`, the debug build loading the `gadgets/` directory of the checkout, `just build-gadget`) and `development/packaging.mdx` describes `cargo torchsnap build`. What is left is the install-flow test recipe, the developer environment variables and a check of the debug discovery rule. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until the GPUI release ships (Jakob, 2026-11-15).

Sources: torchsnap ADRs 0033, 0014 and 0025 (notes `rw-f2b-fonts-and-icons.md` and `f1-crate-layout.md`), the recipes in `just/workspace.just` and the torchsnap README, "Building from source". Check against the merged code.

## Left to do

- `development/packaging.mdx`, "Testing the install flow": it says to run a release build (`just build --release`) that does not load development gadgets. Replace it with the recipe of the GPUI build (`just bundle`, see the README for the bundle recipes).
- `development/packaging.mdx`, "Development": it says the host discovers every directory under the `gadgets/` workspace in a debug build. The notes confirm the dev root `gadgets/`, `TORCHSNAP_REPO_ROOT` and the resource directory, not the exact discovery rule. Verify it, since a release build ignores the checkout.
- A short section on the development pages or in the README of torchsnap-docs for the environment variables. List only variables the code still reads. Kept: `TORCHSNAP_REPO_ROOT` (points a debug build at a checkout), `TORCHSNAP_RESOURCE_DIR` (points a binary outside a bundle at a directory laid out like `Contents/Resources`: `mascot/images`, `mascot/derived`, `gadgets`), `TORCHSNAP_GPUI_SHOW` and `TORCHSNAP_GPUI_QUERY`. Removed: `TORCHSNAP_GPUI_HIDE` and `TORCHSNAP_GPUI_BACKEND=mock`. For update rehearsals: `TORCHSNAP_UPDATE_FEED` for the feed; a rehearsal against a local http feed needs a build with the core feature `test-update-trust` (ADR 0025), which release builds never have.
- A debug build outside a bundle no longer loads the Tauri bundle's gadgets by default. Put gadget archives in `TORCHSNAP_RESOURCE_DIR/gadgets`, or use the dev root `gadgets/`.
- Building Torchsnap or a gadget needs no bun, and the root `target/` is the build directory, shared with `target/bundled-gadgets/`. The stamp script `tools/stamp-gadget-api` is gone.

## Relations

- Relates to: [Rewrite the gadget view docs once gadgets have their own UI again](01M7G85QPHCDY3NHXJP4NEE0Q2-rewrite-the-gadget-view-docs-once-gadgets-have-their-own-ui-again.md)
