---
title: "Update the gadget author pages to gadget API 0.11 names and manifest rules"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Update the gadget author pages to gadget API 0.11 names and manifest rules

The GPUI build ships gadget API 0.11 (WIT package torchsnap:gadget@0.11.0). Gadgets built for 0.10 must be rebuilt, and the author pages still teach names that 0.11 removed or renamed. This todo lists every change of the pages to the 0.11 names, so the pages are rewritten in one pass. The pages are under src/content/docs/development/ (manifest.mdx, packaging.mdx, your-first-gadget.mdx, interfaces/index.mdx, interfaces/exports.mdx, interfaces/imports.mdx, search.mdx, frontend pages) and under src/content/docs/start/gadgets/ where they name a permission.

## Why the minor version matters

- Each 0.x minor refuses the gadgets of the previous minor. A gadget built for 0.10 does not load on the GPUI build and must be rebuilt with cargo torchsnap build. A newer gadget is refused on an older Torchsnap with "needs a newer version of Torchsnap. Update Torchsnap." A gadget for an older minor gets "was made for an older version of Torchsnap. Install an updated version of the gadget."
- Versions stay out of the user pages except where a gadget author must set api in the manifest.

## Renames to apply (old name, 0.11 name)

- The export search is query. query.describe reports the prefixes, and query.answer takes a query-request and returns a query-response. The effect refresh-search is rerun-query. The effect close is close-view.
- gadget-events.describe, gadget-info and stat-row are gone. gadget-events.update, gadget-events.stats and ui.close take request records (update-request, stats-request, close-info). A settings stats item answers with a ts.facts tree, and a tree has no root field: its first node is the root.
- Requests are split by capability. http has start and take. command has start and take. website-metadata has start-fetch and take-fetch. requests keeps request-id, start-error, start-sleep(duration-ms) and cancel. start-error has the cases permission-denied, invalid-argument, busy, not-in-call and other. The Rust names are RequestError with Rejected, Failed and Lost.
- A gadget that imports http without an origins list under [permissions.http], or command without a [[permissions.command]] rule, is refused at load.
- Every error variant of the host package ends in other(string). clipboard-error has permission-denied and other. opener-error has invalid-path (for a relative path) and no backend-failure. fs-error has not-downloaded, too-large and not-a-file besides earlier cases. assets-error.io-error is io. website-metadata-error and command-error have no permission-denied. A command result has output-incomplete and no timed-out. SQL calls fail with sql-error (full, too-large, busy, constraint, invalid-statement, other).
- Units are in names: duration-ms, interval-ms, max-body-bytes, size-bytes, duration-us. The filesystem calls are read, exists and metadata. A frecency item has a key.
- frecency.top-items(view, limit) reads the result list's items with view none, and one view's items with view some(name). The prefix view: is reserved for the host's stored keys, and the host does not record a result row whose key starts with it.
- Host records end in props, a list of prop values that a host ignores when it does not know them: http-request, http-response, command-options, command-result, file-metadata, cache-entry and frecency-item.
- A timer is { key, interval-ms, props }. Effects travel as one list per command. An extension the host cannot honour and that is not marked optional drops its whole command.
- catalog.publish returns publish-outcome (accepted, cut, reason, props). See the catalog page for the rules.
- The Rust SDK has one module per capability with SDK-owned types. The generated bindings are hidden.

## Manifest rules in 0.11

- [schedules.<id>] with a cron key replaces [[tasks]]. [[tasks]] is refused.
- Schedule, shortcut and settings item ids and view names use lowercase letters, digits and inner hyphens. A stats or action item in a settings page names an id, unique on the page.
- [storage.sql] grants the database by itself. The permission keys sql-storage, settings and frecency are gone. settings and frecency need no permission. The icon-cache permission is app-icons.
- [gadget] prefixes is gone: list the prefixes in code (Gadget::PREFIXES). A manifest that still has it fails with "[gadget] prefixes is gone from the manifest: list the prefixes in the gadget's code (Gadget::PREFIXES)".
- [gadget] version must be a semantic version such as 1.2.0 or 1.0.0-beta.1. latest, 1.0 and v1.0.0 are refused.
- [gadget] api is major.minor, and level is a positive integer (1 is the only level). A gadget for another API or level gets the version message first, whatever else its manifest holds.
- An unknown key in a permissions table or in a [[permissions.command]] rule refuses the manifest and names the key. An unknown key at the top of the manifest or in [gadget] only warns in the gadget's console. A [permission] table or an old [frontend] table is ignored with the warning.
- Gadget ids use lowercase letters, digits and hyphens, with no hyphen at either end. A refused id names the id to use (app.calc becomes app-calc).
- A filesystem read pattern takes a literal backslash. Application\ Support matches nothing, so write the space as it is.
- Declared features need their export: a settings page with a stats or action item needs the gadget-events export, like the schedules and shortcuts do. SDK gadgets export it always.
- Reserved method prefixes: settings_ stays reserved for settings calls.

## Frontend and old interfaces

- Gone in 0.8: the interfaces types, setting-events, shortcuts, messaging and tasks, and search.execute. Their replacements are all gadget-events.update events: action, shortcut(id), setting-changed, scheduled(id), settings-action and stats. messaging.handle-message has no replacement.
- The [frontend], [frontend.views], [frontend.inline-views] and [frontend.settings] tables parse and are ignored. The docs say to delete them. The React frontend, the TypeScript SDK and the bun step are gone.
- SearchResponse::CustomUi and InlineUi and their fields are placeholders that the host ignores. Pages that describe custom views or inline views link the view docs todo instead.

## Current names to avoid in the pages (search the pages for these)

[[tasks]], search (as the export), refresh-search, requests.start-http, settings_stats, the removed permission keys, the TypeScript SDK, log_info! macros, the span logging API, gadget.entries, CatalogEntry, ScoredEntry, PostAction, Lifecycle and LifecycleGuest in the old form.

## Done when

Each page names the 0.11 names of its interfaces. The manifest page lists the rules above. No page names a removed name. Every page that tells a developer to set api or to rebuild says the 0.11 value.
