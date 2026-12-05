---
title: "Rewrite the gadget view docs once gadgets have their own UI again"
kind: docs
component: docs
origin: discussion
tags: [gpui-rewrite]
---
# Rewrite the gadget view docs once gadgets have their own UI again

Valid for the GPUI build, written on 2026-11-15. The first GPUI release does not run gadget React frontends. A gadget that returns a custom or inline view falls back to plain result rows. Every docs page that teaches custom views, inline views or React settings panels describes something the app no longer does. How the docs say so (mark as planned, remove, or keep) is open, so this todo needs a decision before anyone edits pages. Apply it when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

## Decisions this rests on

- 2026-11-17, Jakob (asqr 01M7MQ56X70H2BPZ45TT9ZN1ED): there is no release before gadgets can show their own UI again in some form. Custom views as these pages describe them no longer work and will come back with a new design and a new method; when that exists, these pages are rewritten for it. Until then this todo records that the pages describe the old way, and nothing is published (option 1 in spirit, without editing the pages now).

- 2026-11-15, Jakob (updater, gadget views and docs rule, 19:25): accept the loss of gadget custom views for now. Before a real release the gadget UI design must be solved anyway. Everything else must run; calculator and clipboard may not work for now.
- 2026-11-15, Jakob (round 2c, confirmed): public wording in torchsnap-docs and the website stays unchanged now and is adapted later through the doc todos.

Settled since (2026-11-24, lead, from the code): the new design exists on torchsnap `gpui-rewrite`. Gadgets draw launcher views and an inline view from a declarative tree (torchsnap ADRs 0078, 0099 to 0105 and 0109; steps U3 to U6 of the rebuild plan merged, gadget API 0.11). Under the 2026-11-17 decision above the pages are now rewritten for that design: they teach the declarative views of 0.11, not the old React frontends.

## What was true before the new design (2026-11-15, superseded)

- A `CustomUi` or `InlineUi` response renders as result rows. Custom launcher views, inline strips above the results and React settings panels do not run.
- The manifest `[frontend]` section no longer does anything for the host.

## Options considered before the new design (superseded)

1. Mark the frontend pages as planned, with a note that the first GPUI release shows result rows. Keeps the pages, risks readers building something that does not run.
2. Remove the frontend pages and every reference. Clean, but throws away text that comes back once the gadget UI design exists.
3. Keep the pages as they are. Only honest if the release still runs React views, which contradicts the decision above.

## Pages that change (whichever option)

All under `src/content/docs/`:

- `development/frontend/index.mdx`, `views.mdx`, `settings-panels.mdx`, `messaging.mdx`: the whole frontend section.
- `development/manifest.mdx`: the "Frontend bundles" section with "Custom views", "Inline views" and "Settings panel" (the `[frontend]` fields and `[frontend.views]`, `[frontend.inline-views]`).
- `development/packaging.mdx`: the frontend rows of the bundle table (`[frontend] launcher-bundle`, `launcher-css`, `settings-bundle`, `settings-css`) and the "build the frontend bundles" step.
- `development/index.mdx`, `development/your-first-gadget.mdx`, `development/search.mdx` (`CustomUi` and `InlineUi` rows and the Frontend Views links), `development/interfaces/exports.mdx` (`CustomUi` row, `view` field, the Messaging section about the frontend's `sendMessage`), `development/interfaces/index.mdx`.
- Gadget pages: `start/gadgets/calculator.mdx` (the sentence about the dedicated calculator view), `start/gadgets/clipboard-manager.mdx` (history view with a preview pane), `emoji-picker.mdx`, `bangs.mdx`, `zerotier.mdx`. Check each against the final behaviour. `rg -il "frontend|view"` over `src/content/docs/start/gadgets/` finds the exact sentences. Screenshots of the gadget views (`gadget-calculator`, `gadget-clipboard-manager`, `gadget-emoji-picker` and others) are covered by the launcher screenshot work.
- Site: torchsnap-web: `web/src/landing/gadgets/EcosystemPillars.astro` (the pillar "Optional React frontends", lines near the top comment and the card text) and `web/src/landing/gadgets/gadgets.ts` (comment at the top about the custom React grid). torchsnap-web has only `main` and a push deploys, so change it only when the release ships.

## Open edges

- `clipboard-manager` is inferred to have a frontend from Jakob's note; verify in torchsnap.
- Whether the control API pages mention the launcher's "frontend" (`control-api/commands.mdx`); that wording is about the launcher window, not gadget frontends, and needs its own check once the control API changes.

## Added on 2026-11-15 from the launcher actions (batch 4)

Source notes `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-l3-gadget-views.md` (torchsnap branch `rw-l3`, head `1a9f4d5d`, merged into `gpui-rewrite`; commit `35d777d2` "Tell the user in the footer when an entry asks for a gadget view").

What a gadget author and a user see until the launcher can show gadget views:

- An entry whose action asks for a custom gadget view (the `ShowCustomUI` post action) keeps the launcher open and shows "<entry title>: view not available yet" in the footer, in the error colour. The next key clears it.
- Gadgets that open a view from a global shortcut (`show_launcher_with_gadget_view`) do nothing visible yet. The host logs the request.
- Whichever option is decided above, the docs list the gadgets that rely on views as limited until gadget views return. In the repository only the built-in clipboard gadget (`crates/torchsnap-core/src/gadgets/clipboard/mod.rs`) returns the custom-view post action. The gadgets under `gadgets/` were not scanned for views of their own, so scan them before writing the list.

## Added on 2026-11-17 from the removal note and the 0.3.0 note (batch 5)

Source notes `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/t1-gadget-views-removed.md` (torchsnap branch `rw-t1`, ADR 0078, accepted) and `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-wit03.md`. Checked against ADR 0078, the calculator and template gadgets and `CHANGELOG.md` `Removed` on `gpui-rewrite` (2299f1bb). The removal is built, so the docs describe it as done. The options above still need Jakob's choice on how the pages say it.

What users see:

- No gadget draws its own view. A search answer that asks for a custom or inline view shows its result rows only. The calculator lists its history rows behind the prefix `=` and shows no computed result. Math typed without the prefix shows nothing, although the setting "Detect math expressions without prefix" is still on the calculator's settings page and the gadget still returns an inline view with no rows for it. Whether that switch still does anything is open: ask Jakob before the calculator page keeps describing it.
- The emoji picker (`:`) lists emoji as ordinary result rows instead of a grid. The clipboard history entry ("Clipboard History") shows "Clipboard History: view not available yet" in the launcher footer. A global shortcut that opens a gadget view does nothing visible, and the host logs the request.
- Gadget settings exist only as host-drawn pages (`[settings-page]`, ADR 0077): calculator, bangs, clipboard and the template have one. ZeroTier (not bundled) has none, so its remembered networks list cannot be declared and its token override cannot be set from the UI.

What gadget authors see:

- A gadget is Rust plus `manifest.toml`. No `frontend/` folder, no TypeScript SDK, no bun step in `just build-gadget`.
- `[frontend]`, `[frontend.views]`, `[frontend.inline-views]` and `[frontend.settings]` still parse and are ignored. The host reads none of the files they name and no longer checks their paths. The docs say: delete these tables.
- `SearchResponse::CustomUi` and `InlineUi` still exist in the SDK and the WIT. The launcher shows their `results`, and `view` and `data` are unused. The docs recommend `Results` and say views return with the gadget UI design. The WIT docs say `custom-ui`, `inline-ui`, `view` and `data` are placeholders that the host ignores (ADR 0078) and that may change when the gadget UI system is designed.
- The template (`gadgets/template`) shows a settings page: a text field `greeting`, a toggle `verbose` and a statistics block fed by `settings_stats`. Its `tpl:` prefix returns a result row.
- Messages from a settings page use the `settings_` prefix. The old names the React panels sent (`stats`, `clear_history`, `refresh`) are gone.

Gadgets limited by the removal, for the lists on the gadget pages: calculator, emoji picker, clipboard history (launcher views) and ZeroTier (settings). This replaces the statement above that the gadgets under `gadgets/` were not scanned.

## Notes that feed this rewrite

Added 2026-11-24 from the batch-6 doc notes, for gadget API 0.11. Source notes are in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`.

These notes describe the view model before gadget API 0.11, so every fact is re-checked against `gadgets/gadget-ui/vocabulary.json` before a page is written.

- `detailpane.md`: detail pane room, facts and loading state.
- `imagelayout.md`: images in views.
- `rw-u3inline.md`: inline view and rows as trees, calculator prefix mode.
- `rw-u5early.md` and `u5fix.md`: picture limits and the decode hang rule.
- `u5b.md`: groups, split, code, markdown, images in views.
- `u5d1.md`: emoji picker as a grid view.
- `u5d2.md`: clipboard history view.
- `rw-u6tasks.md`: tasks in views, stamp lifetime of 30 minutes in the code.
- `validator.md` and `valnits.md`: markdown link hosts, refusal texts, fallback for requires-ui.

## Running log of API 0.12 decisions and changes (from 2026-11-28)

Jakob, 2026-11-28 (asqr round 72): the docs site gets its pass for API 0.12 after the landing's squash in torchsnap; until then this log keeps keywords on each API decision and change, so the pass has a basis. Each line names the torchsnap commit or asqr round; check it against the code before writing a page.

- The gadget UI is trees of layout primitives drawn by one host renderer; the kit's components are builders that return such trees; only primitives travel (torchsnap ADR 0078, `docs/spec/gadget-ui.md`). API 0.12; a 0.11 gadget is refused at load. The repository's guide `docs/api/gadget-development.md` is rewritten for 0.12 (`c257ef07`, `c758df5d`).
- The host repairs nothing: a list over 512 sent rows, two siblings with one key, and text with bidi or invisible characters are refused, not cut or cleaned (`cc056af5`).
- Kit components in use: `list`, `grid`, `list_entry` (icons drawn at 36 pt in the secondary text colour; `EntrySize::Compact` 44 pt; `Subtitle::Time`; `ef55694e0`), `ListWithDetail` with a free detail pane the gadget fills and `facts` as its key-value view (`8b8f27a03`), `dialog` (`92b29631`), `card`, `code`, `scroll_area`, `column`, `empty_state`, `status_line`, `progress`, `facts`, `badge`.
- Dialog: `Dialog { key, tone, icon, title, message, confirm, cancel }`; Return runs confirm (`TabgroupProps.initial`), Escape sends cancel, or confirm without cancel (rounds 54 to 67, `92b29631`). The launcher's confirmation of destructive actions is this dialog in danger, with a warning icon and the title centred beside it (round 69).
- Focus: a focused kit button shows a ring outside it, drawn by the host from a new `Look.focus_ring` flag on the wire ("focus_ring": true); the check refuses it on a div that clips; it takes no room and shows for click focus too (round 69, `4e9a7a7f`).
- Long lists: `RowSource::new(total, |range| rows)` builds rows only for the excerpt the host asks for; the wire is unchanged; a `collect()` whose type came from the `list` or `grid` argument needs `Vec<_>` (`a5b86688`).
- Scrolling: lists and grids scroll by whole rows; every scroll area of the app (lists, grids, settings pages, documents, the console) shows its bar only while the pointer is at its edge, unless the system shows scrollbars always (`5e5009b1`, round 69, `4e9a7a7f`); the install review's body has no bar at all. Where a list rests follows the scroll direction: scrolled down, the bottom row is whole; scrolled up, the top row; the ends sit flush; without a direction (a dragged scrollbar, Ctrl+D/U, a resize, a new tree) the nearest row top, never past the end; the content is as high as its rows, no room below the last; the launcher result list already rests flush at both edges (rounds 70 and 74, `f72b47d4`).
- Placeholders: placeholder rows before a view's first tree; a picture on its way pulses, a failed one stays still (`5115d23d`, round 71); a failed picture in a large box shows the heroicon `photo` in the muted colour, centred, only in a box at least 48 points each way, at two fifths of its height and 48 points at most (round 75, `e413b4c2`); the emoji picker caption is `base` text on a 28 pt row (`e413b4c2`).
- Code that does not wrap is marked `reading`: never the stop that takes the search field's keys; Ctrl+D/U scroll it (`5115d23d`).
- Selection: a view subscribes with `Sub::selection()` and gets `Event::Selected` once the selection rests 50 ms; the emoji picker draws its own caption with match highlights from it (round 63, `292a694c`).
- Inline view: a bare `InlineTree` object drawn in the kit's card, 56 to 140 pt (`1e2a964f`).
- Settings page stats: a display-only tree, built with the kit's `facts` (L5, `de4c9f6d1`).
- Primitives review (rounds 68, 76, 77; to be built after the squash, so check each against its commit): the wire JSON is snake_case throughout (WIT stays kebab); `Action`/`Actions` refuse unknown fields; `selection-changed` and `select` carry the stop's key path (SDK field `key`); highlight offsets strictly ascending, no count cap; a list's `total` limited only by the f32 scroll height (about 300,000 rows of 56 pt), since the renderer computes row positions; the tree text limit is set by a frame-time measurement (0.5, 1, 2 MiB); zero sizes and sections in grids are refused; `code` loses its label; the SDK no longer builds a tree over the cap a second time, it is refused and logged; `progress` draws a non-finite fraction as 0; a disabled actionable is no stop and runs nothing, a disabled row stays selectable; the kit gets one calling convention (struct with `new(...)` beyond two arguments, `impl Into<Line>` texts, lengths in points); the list-with-detail pane leaves the detail root's `grow` and `min.height` to the gadget; a held Return or Space under any overlay presses nothing, and no slot key repeats (built: `3ec3f634`, ADR 117; the slot keys are matched by the launcher, not the keymap).
- Tab stops (`2667030e`): one walk in the kit (`ui_kit::stops`) decides stops and group members for the host's check and the renderer. Refused: a list, grid, overlay or scrolling div directly in a tabgroup; an overlay in an actionable, row or cell; a scrolling div, list, grid, tabgroup or `scroll_from_field` div inside an actionable or a row. Links in a row or an actionable stay clickable but are no tab stops. New wire field `active` on `virtual_list`/`virtual_grid` (`"active": true`, left out when false; refused together with `reading`), SDK `ui::active(stop)` marks a list, grid or tabgroup to take the search field's keys.
- Selection and overlays (`7cfe8f1c`): every reader of a view's selection goes by the focused stop (`selection-changed`, slot keys, footer, Left/Right); Escape dismisses a view's overlay wherever the focus is; while an overlay shows, the card is hidden from assistive technology, the field scrolls only inside the overlay, and the selections behind it are kept; a disabled actionable is no tab stop and runs nothing, a disabled row stays selectable but runs nothing.
- Lists and grids (`8b74d4c13`): rows are computed from their index, so `total` costs nothing; the host refuses a collection taller than 2^24 points (a list: total × row height + sections × section height; a grid: total × 2 × min cell width / aspect), and sections in a grid; row and section height 16 to 400, min cell width 16 to 400, aspect 0.25 to 4. A selection scrolls into view only when a key moved it, never on hover; a tabgroup in a scroll area reveals its selection the same way.
- Rounds 78/79 (`786b8f430`): a selectable row or cell is an `actionable` at its root, an actionable deeper in a row is refused, a row's further actions are its slots; Cmd+, runs the selected entry's open-settings slot, else opens the settings; Ctrl+D/U move a list of lines by half the rows the view holds whole (at least one) as a scroll direction; **before 1.0 each new minor of the gadget API is a hard cut** (ADR 119): no list of breaks against older APIs, 0.12 is documented as a new API.
- Settings actions of native gadgets can report a `notice` (ADR 118, `11c21f96`); the app launcher and system settings gadgets have a "Rescan now" button.
- Renderer (`30bbbd8b9`): the state of scroll areas, tabgroups and collections (scroll, focus, rest) lives under their key path, so unkeyed nodes appearing around them keep it; a lone actionable's focus stays under its full path. A grid child's span and start go along the grid's tracks; an actionable or animation wrapper takes its child's sizing. Text, time and icons take `color_in.hover` and `pressed`; disabled wins. Pictures are handed out by source. Tab under an overlay reaches only the overlay's stops.
- Wire contract (`75393cb25`): WIT `ui-types` gets `record selection { stop-key-path, key }` and `record select-target { stop-key-path: option, key }`; `effect.select(select-target)`; `event.selection-changed(option<selection>)`; WIT `tree` drops `value.nodes`. SDK: `Event::Selected { stop_key_path, key }`, `Cmd::select_in`, `SelectTarget`, `Selection`, `Rendered::warnings`, `CutCollection.{starved, points}`, `limits::COLLECTION_POINTS`, harness `select_in`. JSON snake_case throughout (`open_settings`, `hero_icon`, `data_url`, `asset_icon`, `app_icon`, `title_highlights`, `subtitle_highlights`); `Action`/`Actions` refuse unknown fields. New refusals: one key path per tabgroup, scrolling div or collection (`DuplicateKey`); an emoji that is not one clean grapheme, a Heroicons name outside 1-64 `[a-z0-9-]` (`BadValue`); highlights not strictly ascending; a tree's text over 512 KiB (`TooMuchText`, rows too, were 2 MiB; round 84 asks 512 vs 256). The SDK builds a tree once: over the node cap it is refused and logged. `progress` draws a non-finite fraction as 0.
- Pictures and pointer looks (`cb449071`): an `image` lies over its box and never sizes it (a picture of another shape keeps the box); a `div`'s `pressed` look is refused outside an `actionable` and inside one follows its press, hover or not; under a disabled actionable a div's hover and pressed looks are off. The launcher recognises equal picture bytes by content.
- Kit calling convention (`3608d1c5`): `ui::List`/`Grid`/`Code`/`Column::new(..)` structs, `ListWithDetail::new(list, detail)`, `active` a field of `List`/`Grid`/`TabgroupProps` (`ui::active` gone), `horizontal_divider()`/`vertical_divider()` instead of `divider(Axis)`, text inputs `impl Into<Line>`, optional ones `Option<Line>`, padding `Edges<f32>`; `code` has no label; `EmptyState::new`, `Dialog::new`.
- Detail pane and empty state (`0fbb525c`): the list-with-detail pane keeps the detail root's own sizing; a detail that fills the pane sets `grow` 1 and `min.height` 0 on its root. `EmptyState::new(title)`; its key comes with its actions (`actions: Some((key, actions))`).
- Colours and text (`fb66452e`): muted text gray 11, placeholder gray 10 and error text red 11 as roles of their own (error fills stay red 9), focus ring accent 10, light sidebar selection accent 4 over a gray 3 hover; the wire's `placeholder` fill is gray 10 at 15 %; the kit's danger badge label red 11. A wrapping `text` shrinks in a row; a label that must stay whole goes in a `div` with `shrink: 0`.
- Pages the pass replaces or edits (survey of 2026-11-28, line numbers not re-checked): the four `development/frontend/` pages, `development/index.mdx`, `development/search.mdx`, `development/interfaces/exports.mdx` and `index.mdx`, `development/manifest.mdx` (no `[frontend]`; add `[permissions] inline-view`, `[settings-page]`), `development/packaging.mdx`, `development/your-first-gadget.mdx`, `start/keyboard-shortcuts.mdx` (PageUp/Down move by the rows in view; Tab over view stops; Ctrl+D/U; grid Left/Right), `start/gadgets/clipboard-manager.mdx` (detail pane, stats tree), `start/gadgets/index.mdx`, possibly `control-api/commands.mdx`.
- Written (docs pass, 2026-11-29, against torchsnap `94be2a54`): `development/frontend/index.mdx` ("Gadget UI": primitives, kit, calling convention, text, layout and look, the host's check, limits) covers the lines "The gadget UI is trees", "The host repairs nothing", "Kit components in use", "Focus", "Primitives review" (snake_case, text limit 512 KiB, one calling convention), "Lists and grids" (limits), "Wire contract" (refusals, 512 KiB), "Pictures and pointer looks" (pressed look), "Kit calling convention", "Colours and text" (a wrapping text shrinks in a row) and "Rounds 78/79" (hard cut, ADR 119).
- Written: `development/frontend/views.mdx` ("Views": View trait, events, effects, lists, long lists, grids, detail pane, other components, dialogs, images, testing) covers "Kit components in use", "Dialog", "Long lists", "Placeholders" (pictures), "Code that does not wrap", "Selection", "Lists and grids" (rows from index), "Rounds 78/79" (actionable at a row's root), "Wire contract" (`Event::Selected`, `Cmd::select_in`, `select_in` of the harness), "Pictures and pointer looks" (an image never sizes its box), "Kit calling convention" and "Detail pane and empty state".
- Written: `development/frontend/inline-views.mdx` (new) covers "Inline view" and the `inline-view` permission; `development/frontend/settings-panels.mdx` ("Settings pages": declaration, item types, rules, statistics, actions) covers "Settings page stats".
- Written: `development/frontend/keyboard.mdx` (new, replaces `messaging.mdx`: actionables, tab stops, the search field's keys, Ctrl+D/U, slot keys, overlays, resting) covers "Scrolling", "Code that does not wrap", "Primitives review" (disabled actionable, held Return or Space, slot keys once per press), "Tab stops", "Selection and overlays", "Lists and grids" (scroll into view by key only), "Rounds 78/79" (Cmd+, and Ctrl+D/U by half the rows held whole), "Renderer" (state under key path, Tab under an overlay) and "Dialog" (Return and Escape).
- Written: `development/search.mdx`, `development/interfaces/exports.mdx`, `development/interfaces/index.mdx`, `development/index.mdx`, `development/your-first-gadget.mdx`, `development/manifest.mdx` and `development/packaging.mdx`, rewritten for gadget API 0.12 as a whole (Gadget trait, query, catalog, effects, tasks, timers, WIT 0.12, `inline-view`, `[settings-page]`, `[schedules.<id>]`, `cargo torchsnap build`, no `[frontend]`); they cover "The gadget UI is trees" (API 0.12, the guide's facts), "Wire contract" (WIT records, snake_case JSON) and "Rounds 78/79" (hard cut).
- Written: `start/keyboard-shortcuts.mdx` covers "Rounds 78/79" (Cmd+, and Ctrl+D/U), "Primitives review" (slot keys once per press), "Tab stops" and "Selection and overlays" (Escape on a dialog); PageUp/Down move by the rows in view, at most 8 in the result list. `start/gadgets/clipboard-manager.mdx` covers "Detail pane and empty state" (detail pane, facts) and "Settings page stats"; `start/gadgets/index.mdx` and `control-api/commands.mdx` (`inlineView` with key and title) name views and inline views as they are.
- Not written to a page in the first pass: "Settings actions of native gadgets can report a `notice`" (native gadgets only; the app launcher's and system settings' "Rescan now" belong to their gadget pages), "Colours and text" (the colour steps of the roles), "Renderer" (grid span along tracks, colours in `hover` and `pressed`), the emoji picker caption size, and `progress` with a non-finite fraction.
- Written (docs pass 2, 2026-11-29, against torchsnap `94be2a54`): `development/frontend/index.mdx` gets "Colours" (roles, steps, contrast, the step jobs, `Step::of`, ADR 116) and covers "Colours and text" as far as a gadget names colours; the theme's own role steps stay in torchsnap. `development/frontend/views.mdx` covers `progress` with a non-finite fraction ("Primitives review", "Wire contract").
- Written: `development/interfaces/imports.mdx`, rewritten for the 0.12 imports (WIT `torchsnap:host@0.12.0`: logging without spans, `requests`, http, command and website-metadata as tasks, `SqlError` and `vacuum`, frecency by view and key, `path-resolver` behind its permission); `development/devtools.mdx`, rewritten for the developer console (Settings switch, rows, filters, keys, copy line, operations, host records); `development/manifest.mdx` opener, HTTP (`local-network`, private addresses), filesystem and command (per-rule limits enforced, opener programs) re-checked; `control-api/commands.mdx` (not-ready and unanswered errors, `status` with `shownCount`, `windows` with `open`, `snapshot` fields and example); `style-reference.mdx` facts and its link to `/development/search/`; `start/gadgets/builtin-commands.mdx` (Developer Tools only while the console is on).
- Settled in pass 2: the native `notice` and "Rescan now" are on the app launcher and system preferences pages already (commit `006c27e`), and the settings page doc says a WASM gadget cannot show a success text. Still not on a page: "Renderer" (grid span along tracks, colours in `hover` and `pressed`) and the emoji picker caption size.

## Relations

- Relates to: torchsnap todo 01M7V7NPYBDJYBJDA0HGQHS6R5 (Rebuild the gadget API and gadget UI on one declarative model); the design is torchsnap ADR 0078
