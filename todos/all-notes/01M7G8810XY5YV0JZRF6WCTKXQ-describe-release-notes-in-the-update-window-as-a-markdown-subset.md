---
title: "Describe release notes in the update window as a Markdown subset"
kind: docs
component: docs
origin: discussion
tags: [gpui-rewrite]
---
# Describe release notes in the update window as a Markdown subset

Valid for the GPUI build, written on 2026-11-15. The update window of the rewrite shows release notes as a Markdown subset, drawn by a Markdown view component. The docs say the window "shows what changed in every version since yours" and nothing about formatting. Once the subset is known, the Updating section and any guide on writing release notes must name what renders. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

## Decision this rests on

- 2026-11-15, Jakob (round 2c): release notes are a Markdown subset. He pointed to his own project patine (MPL-2.0, a terminal Markdown renderer usable as a library) and asked to check whether its parsing or document model can feed a GPUI renderer. The check is not done. Which subset, and whether patine is used, is therefore not settled.

## What is true after the rewrite

- The notes in the update window are rendered Markdown. Headings, lists, emphasis, code and links are the likely core. The exact set is defined by the Markdown view in the app and decides what a release author can use.
- Elements outside the subset are shown in some defined way (dropped, or as plain text). Verify.

## Pages that change

- `src/content/docs/start/installation.mdx`, section "Updating": one sentence on how the notes look, only if users can see a difference from today. Today the window already shows notes from every release since the installed version.
- Any page or tool that tells maintainers how to write release notes (`CHANGELOG.md` conventions live in torchsnap; check the torchsnap README "Making a release" and `tools/release-feed`). If a maintainer guide exists in torchsnap-docs, it lists the supported Markdown.

## Screenshots

- The update window with notes of more than one release shows the formatted notes. It is part of the existing update screenshot todo and is taken from the new window.

## Facts to verify before writing

- torchsnap: the Markdown view component and its supported elements, and how the feed carries the notes (`release.json`, ADR 0053).

## Open edges

- The subset, and the decision on patine.

## Added on 2026-11-15 from the Markdown component (batch 4)

Source note `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-u5-release-notes-markdown-subset.md` (torchsnap branch `rw-u5`, head `4193252d`, merged into `gpui-rewrite`). Check against the merged code and the final update window.

The subset, as built:

- Release notes show headings, paragraphs, bulleted and numbered lists (nested), code blocks and inline emphasis, strong text, inline code and links.
- Raw HTML and images are dropped, and an image drops its alt text too. Block quotes show their content without the quote bar. Rules are dropped. Tables, strikethrough and bare URLs stay plain text.
- A link is clickable only with an `http` or `https` URL. Any other target (`javascript:`, `data:`, `file:`, `mailto:`, relative paths) leaves the link text as plain text. Links open in the default browser through the platform opener.
- Text cannot be selected. The update window offers a copy button for the whole notes.
- Nesting deeper than 16 block levels is cut off, so a hostile feed cannot overflow the stack.
- Bold renders in Inter SemiBold. Italic is synthesised since no italic face is embedded.
- Links have no pointer cursor and cannot be reached by keyboard.

Contributor-facing, goes to the torchsnap repository (README "Releasing" or the contributor docs, see `01M7GEM455PK7SGCC3G8X9A512-rewrite-the-torchsnap-readme-release-docs-for-the-bundle-signing-dmg.md`): every dated `CHANGELOG.md` section must parse with headings and lists, a test enforces it, so changelog sections are release notes and must stay inside this subset.

## Relations

- Relates to: [Describe the app's own updater in the installation docs](01M7G86Z67TFP2XTA1DTWTXC9R-describe-the-apps-own-updater-in-the-installation-docs.md)
