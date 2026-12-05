---
title: "Document the api field of the gadget manifest and its version errors"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the api field of the gadget manifest and its version errors

Valid for the GPUI build, written on 2026-11-17. The `[gadget]` table of the manifest has an `api` field and an optional `level` field. A gadget built for another gadget API fails with a readable message instead of a linker error. `src/content/docs/development/manifest.mdx` lists neither field. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003), and public wording stays unchanged until then (Jakob, 2026-11-15). Rewritten 2026-11-24 for gadget API 0.11.

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-wit03.md`, section "Gadget API in the manifest" (torchsnap branch `rw-wit03`, ADR 0093, which amends ADR 0056). The first check was against `crates/torchsnap-core/src/wasm/manifest/api.rs` and `error_texts.rs` on `gpui-rewrite` (2299f1bb). The numbers below are for gadget API 0.11.

## What is true after the rewrite

- `[gadget] api` holds `major.minor` of the WIT package `torchsnap:gadget`. In the GPUI build that is 0.11 (package `torchsnap:gadget@0.11.0`). A value that is not `major.minor` fails the manifest load with "invalid manifest: `api` must look like `0.11` (major.minor), found `x`".
- The optional `level` field is a positive integer. 1 is the only level. `cargo torchsnap build` writes `level = 1` when the manifest has none.
- A mismatch fails the enable. Settings show the message under the gadget's switch, and the install review refuses the gadget with the same sentence.
- For an older API the user reads "<Gadget> was made for an older version of Torchsnap. Install an updated version of the gadget." For a newer API the user reads "<Gadget> needs a newer version of Torchsnap. Update Torchsnap."
- The developer's wording goes to the log as a warn record: "built for gadget API X, this Torchsnap needs 0.11, rebuild the gadget against the current SDK", or "built for gadget API X, this Torchsnap supports up to 0.11, update Torchsnap".
- A component whose imports name another version of `torchsnap:gadget` gets the same user message.
- Gadgets built for 0.10 do not load and must be rebuilt.
- A gadget built without `cargo torchsnap build` sets `api` and `level` by hand.

## Pages that change

- `development/manifest.mdx`: the `[gadget]` table and example get `api` and `level`, with the three texts and the two levels above.
- `development/packaging.mdx` and `development/your-first-gadget.mdx`: wherever they build a gadget without `cargo torchsnap build`, say that `api` and `level` are set by hand.
- `start/gadgets/installing.mdx`: the refusal sentence in the install review section.

Done when the three texts and the two levels are on the manifest page.

## Relations

- Relates to: [Rewrite the gadget logging API docs for WIT 0.3.0](01M7GA5VDQJJ2T5BM6F3H0HSDC-rewrite-the-gadget-logging-api-docs-for-the-current-logging-interface.md)
