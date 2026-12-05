---
title: "Document the manifest level field and the gadget API refusal in the install docs"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the manifest level field and the gadget API refusal in the install docs

Valid for the GPUI build, first written on 2026-11-17. `development/manifest.mdx` ("The gadget API version") documents `api`, the two user messages and that the host checks `api` before anything else. What is left is the `level` field, the developer's wording of the refusal, the by-hand case and the install page. Unreleased docs work goes to the `next` branch (ADR 0003), and public wording stays unchanged until the GPUI release ships (Jakob, 2026-11-15).

Source: torchsnap ADR 0088 (amends ADR 0056), `crates/torchsnap-core/src/wasm/manifest/api.rs` and `error_texts.rs`. Gadget API 0.12 is the current value; recheck every text against the code.

## Left to document

- The optional `[gadget] level` is a positive integer, and 1 is the only level. `cargo torchsnap build` writes `level = 1` when the manifest has none and keeps a declared one. The manifest page lists no `level`, and a gadget for another level gets the same version message first.
- A value of `api` that is not `major.minor` fails the manifest load with "invalid manifest: `api` must look like `0.12` (major.minor), found `x`".
- The developer's wording goes to the log as a warn record: "built for gadget API X, this Torchsnap needs 0.12, rebuild the gadget against the current SDK", or "built for gadget API X, this Torchsnap supports up to 0.12, update Torchsnap". A component whose imports name another version of `torchsnap:gadget` gets the same user message.
- A gadget built without `cargo torchsnap build` sets `api` and `level` by hand. `development/packaging.mdx` and `development/your-first-gadget.mdx` do not say so where they describe a build without the tool.
- `start/gadgets/installing.mdx`: the install review refuses such a gadget with the user message; the page does not name the refusal.

## Relations

- Relates to: [Rewrite the gadget logging API docs for the current logging interface](01M7GA5VDQJJ2T5BM6F3H0HSDC-rewrite-the-gadget-logging-api-docs-for-the-current-logging-interface.md)
