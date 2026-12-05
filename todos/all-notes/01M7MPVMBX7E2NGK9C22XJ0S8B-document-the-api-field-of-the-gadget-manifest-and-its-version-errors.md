---
title: "Document the api field of the gadget manifest and its version errors"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the api field of the gadget manifest and its version errors

Valid for the GPUI build, written on 2026-11-17. The manifest gets an optional `api` field in `[gadget]` that names the gadget API (the WIT package version) a gadget was built for, and a gadget built for another version now fails with a readable message instead of a linker error. `src/content/docs/development/manifest.mdx` lists no such field. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-wit03.md`, section "Gadget API in the manifest" (torchsnap branch `rw-wit03`, ADR 0093, which amends ADR 0056). Checked against `crates/torchsnap-core/src/wasm/manifest/api.rs` and `error_texts.rs` on `gpui-rewrite` (2299f1bb).

## What is true after the rewrite

- `[gadget] api = "0.3"` is optional and holds `major.minor` of the WIT package `torchsnap:gadget`, which is 0.3 in this release. A value that is not `major.minor` (`"0.3.0"`, `"three"`, an empty string, a number) fails the manifest load with "invalid manifest: `api` must look like `0.3` (major.minor), found `x`".
- A mismatch fails the enable. Settings show the message under the gadget's switch, and the install review refuses the gadget with the same sentence. The user reads "<Gadget> was made for an older version of Torchsnap. Install an updated version of the gadget." or, for a newer API, "<Gadget> needs a newer version of Torchsnap. Update Torchsnap."
- The developer's wording goes to the log as a warn record: "built for gadget API X, this Torchsnap needs 0.3, rebuild the gadget against the current SDK", or "built for gadget API X, this Torchsnap supports up to 0.3, update Torchsnap".
- A component without `api` that fails to link because it imports `torchsnap:gadget/...@X` for another version gets the same user message, with the version read from the linker error.
- `just build-gadget` writes the field (`tools/stamp-gadget-api`, called from `just/gadgets.just`). A gadget built any other way adds it by hand.
- The WIT package is 0.3.0 and gadgets built against 0.2.0 do not load (see the logging API todo).

## Pages that change

- `development/manifest.mdx`: the `[gadget]` field table and example get `api`, with the failure texts above.
- `development/packaging.mdx` and `your-first-gadget.mdx`: wherever they build a gadget without `just build-gadget`, say the field is added by hand.
- `start/gadgets/installing.mdx`: the refusal sentence in the install review section.

## Relations

- Relates to: [Rewrite the gadget logging API docs for WIT 0.3.0](01M7GA5VDQJJ2T5BM6F3H0HSDC-rewrite-the-gadget-logging-api-docs-for-wit-0-3-0.md)
