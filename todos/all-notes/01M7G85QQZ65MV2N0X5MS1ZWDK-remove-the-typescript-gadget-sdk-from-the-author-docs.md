---
title: "Remove the TypeScript gadget SDK from the author docs"
kind: docs
component: docs
origin: discussion
tags: [gpui-rewrite]
---
# Remove the TypeScript gadget SDK from the author docs

Valid for the GPUI build, written on 2026-11-15. The rewrite deletes the `@torchsnap/gadget-sdk` TypeScript package. The author docs name it as one of two SDKs and teach its hooks and components, so the pages must stop doing that. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

## Decision this rests on

- 2026-11-15, Jakob (round 2c, confirmed default): the TypeScript SDK is deleted at the Removal package of the rewrite.

The Rust SDK `torchsnap-gadget-sdk` stays. Do not confuse the two.

## What is true after the rewrite

- Gadget authors have one SDK, the Rust crate `torchsnap-gadget-sdk`, and the WIT interface it is generated from.
- No npm package for gadgets exists.

## Pages that change

All under `src/content/docs/`:

- `development/index.mdx`: line about the `@torchsnap/gadget-sdk` package in the overview, and the section "The `@torchsnap/gadget-sdk` TypeScript package provides types, hooks, and..." (find with `rg -n "@torchsnap/gadget-sdk"`).
- `development/interfaces/index.mdx`: the note saying the Rust SDK and the TypeScript SDK share a version number: keep only the Rust SDK.
- `development/frontend/*` (`index`, `views`, `settings-panels`, `messaging`): they import from `@torchsnap/gadget-sdk` throughout. They are handled as a whole by the todo on custom views; this todo only makes sure no mention of the package survives anywhere else.
- Final check: `rg -n "@torchsnap/gadget-sdk|TypeScript SDK" src docs` returns nothing, and torchsnap-web: `rg -il "gadget-sdk"` is checked for the same text.

## Open edges

- Depends on the outcome of the custom views decision for the frontend pages. If those pages stay as "planned", the package name stays in them and this todo shrinks to the other pages.

## Relations

- Relates to: [Decide how the docs treat gadget custom views that fall back to result rows](01M7G85QPHCDY3NHXJP4NEE0Q2-decide-how-the-docs-treat-gadget-custom-views-that-fall-back-to-result.md)
