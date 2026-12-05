---
title: "Write the contributor docs for the GPUI component set, the gallery and the visual tests"
kind: docs
component: project
origin: implementation
tags: [gpui-rewrite]
---
# Write the contributor docs for the GPUI component set, the gallery and the visual tests

Valid for the GPUI build, written on 2026-11-15. This is a change to the torchsnap repository (a contributor page, the `torchsnap-ui` crate docs, ADRs), not to the site. The rewrite has a component set, a story gallery, a text field, scrolling parts and pixel-exact visual tests that contributors must know how to use. Apply this when the GPUI work lands on torchsnap `main`.

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `rw-f9b-visual-tests.md`, `rw-f2a-theme-follows-os.md`, `rw-f3a-component-set-and-focus.md`, `rw-f3b-component-set-and-focus-layout.md`, `rw-f4-text-editing.md`, `rw-f5-scrolling.md`. Torchsnap `gpui-rewrite` commits: `f5c2a81d` and `5fa22789` (visual runner and diff image), `61efaabf` (gallery registry), `fb694542` (gallery stories), `e530598a` (Button and interaction base), `7c3fcd0d`, `238cb476`, `877df073`, `1220b0fe`, `ac8c589c`, `84c8c9f3`, `70b63cc0` (controls), `f0a4b4be`, `91959b1f`, `4197bc10`, `62c9f6a4`, `2b0bc4e3`, `09e8d72f`, `2c05ddb8` (layout parts), `b39241a8`, `010f2342`, `a7011088`, `67797844` (scrolling), `d703f671` (theme tokens), `63c58b1d` (ADR 0085). Status "rough"; the text field notes feed ADR 0075. Check against the merged code.

## Facts to document

Visual tests (F9b):

- `just test-visual` renders every story of `torchsnap-ui` and the launcher windows of `torchsnap-app` in light and dark and compares each image with the tracked PNG in the crate's `tests/references/`. It needs a Mac with Metal. No window opens and a locked screen does not matter. The renderer is Metal at scale factor 2.0, which rules out Linux CI.
- A story is a `Story { name, size, build }` in the list in `crates/torchsnap-ui/tests/visual.rs`; a story `badge` has the references `badge-light.png` and `badge-dark.png`. Another crate keeps its own list and calls `test_support::visual::check_stories` with its reference directory.
- `just test-visual-update` accepts the current rendering and deletes references no story produces any more. Review the changed PNGs, then commit them with the change that caused them. Update mode stores whatever the tests render, so the app crate's two tests that plant a changed pixel are skipped by the update recipe.
- A failed run lists every changed image and writes `<name>.diff.png` next to each rendered image in `target/screenshots/` (the reference with the differing pixels in red). Comparison is pixel-exact. `Tolerance { channel, pixel_fraction }` loosens it per call, only when a second Mac or macOS version renders differently. A different image size always fails.
- The recipe is not part of `just fullcycle` until the references held on a second machine. The tests sit behind the `visual-tests` feature, so `cargo test --workspace` skips them (the launcher's own screenshot tests in the app crate still run there).

Theme and gallery (F2a):

- The Rust `Colors` mirror `packages/gadget-sdk/theme.css` token for token; a test fails when either side changes alone. Extra tokens with no CSS counterpart: error, warning, text selection, focus ring, modal scrim, log levels. The modal scrim (black at 40 % light, 60 % dark) and the debug and trace log colours are chosen, not ported. Fonts: Inter for text, Menlo for key caps (from `assets.rs`).
- `cargo run -p torchsnap-ui --example gallery` shows all registered stories. A component owner adds a `STORIES` slice and names it in `gallery::SOURCES`.

Controls (F3a, F3b), for component authors:

- Every interactive control is a tab stop; Tab and Shift+Tab move, Space and Enter activate; the focus ring (2 px accent) shows for keyboard focus only; a disabled control takes no focus and fires nothing.
- `Switch`, `Checkbox` and `FilterPill` report the value they ask for (the opposite of what they show); the owner decides whether to show it. `SegmentedControl` reports the chosen value and nothing when the shown segment is chosen again. `ConfirmButton` shows "confirm" and "cancel" on the first press. `CopyButton` shows "copied" for 1.5 s. Labels come from the caller; the ui crate has no strings.
- Layout: `Section` (card, optional title, 1 px hairlines between rows), `Row` (44 px, 62 px with a description, label click runs the row's toggle handler, the control's own click does not), `StatRow` (36 px, tabular figures), `Banner` (error announced as alert, info and notice as status; needs an accessible label for its dismiss button), `Sidebar` (200 px, groups and items, items do not select themselves), `WindowChrome` (38 px title strip, drag area), `Tooltip` (one style, wraps at 280 px or the window width minus 8 px each side), `Disclosure` (32 px header, open state belongs to the `id`), `DropZone` (accent border and selection tint while files hover, disabled zone accepts nothing, paths in order).
- Not yet when written: the switch thumb jumps and the pulsing progress bar ignores Reduce Motion, both until the theme carries the flag (F2a). Person-deferred checks: dragging the window by the strip and the sidebar inset, a real Finder drag onto `DropZone`.
- Accessibility roles: Button, Switch, CheckBox, RadioGroup with RadioButton segments, ProgressIndicator; gaps go to todos tagged `accessibility` (ADR 0085).

Scrolling (F5): `ScrollView` fills its parent and scrolls vertically, its position lives under its id or in a `ScrollHandle` passed with `track`. `Scrollbar` takes any `ScrollSource` (`ScrollHandle`, `UniformListScrollHandle`, `ListState`) and must sit in a `relative` parent. `VirtualList` is an entity the caller keeps: `variable(id, count, estimated_row_height, row)` or `uniform(id, count, row)`, `follow_tail()`, `rows_appended`, `rows_removed_from_start`, `reset`, `jump_to_tail`, with events `RowsBelow { pending }` and `TailReached`. For variable rows pass a height near the mean row height: unmeasured rows count at that height and the scrollbar thumb is only as accurate as the estimate. Rows appended while the user is scrolled up do not enlarge the scroll range until seen. Row counts and filters are the caller's; the list stores no rows.

Text field (F4): the behaviour list is in the keyboard shortcuts todo. For contributors: the field is one line, control characters become spaces, undo keeps 100 steps and a run of typing is one step, input methods work and a composition is one undo step, and a disabled field takes no input and is skipped by Tab.

## Where it goes

- A contributor page or the crate docs of `torchsnap-ui` in the torchsnap repository, plus ADR 0075 for the text field once it exists. Do not duplicate the user-facing keyboard list there; link the site page.
- torchsnap `CLAUDE.md` and README: the `just test-visual` and `just test-visual-update` recipes, once the references held on a second machine and the recipe joins `fullcycle`.

## Added on 2026-11-15 from the overlay, recorder, slider and Markdown components (batch 4)

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `rw-u1-slider.md`, `rw-u2-select-popover.md`, `rw-u3-modal-and-focus-trap.md`, `rw-u4-shortcut-recorder.md` and `rw-u5-release-notes-markdown-subset.md` (torchsnap branches `rw-u1` to `rw-u5`, heads `62691bdf`, `5350432c`, `3763b7a1`, `299a1d4b`, `4193252d`, all merged into `gpui-rewrite`). The user-facing behaviour of slider, select and recorder is in the site todos for the manifest settings and the shortcut recorder.

Modal and FocusTrap (U3):

- `Modal::new(id, title)` takes body content as children, `.secondary(Button)` (any number, left to right), `.primary(Button)` (last, rightmost, focused on open) and `.on_cancel(handler)`. Render it as a direct child of the window root, which must be positioned (`relative`) and fill the window, since the scrim covers the root's box and paints above everything else.
- A window registers `overlay::modal::bindings()` once with `cx.bind_keys` and binds Tab through `ui::focus_bindings` as for every window. The trap handles the actions inside the card. Escape is bound in the `Modal` key context and runs the cancel handler.
- Look: a card centred over a dimmed scrim (24 px margin, card at most 448 px wide, rounded, title in semibold base size, buttons right aligned at the bottom). The window behind gets no clicks and no hover. Clicking the scrim does nothing. Tab and Shift+Tab wrap inside the card, the primary button has focus on open so Enter confirms, and with no or a disabled primary button the first control has focus.
- State is keyed by the modal's id: the open flag and the trap survive re-renders, and a new id is a new modal that takes focus again. A caller that wants focus back on a control after the modal closes restores it itself, the modal does not remember the previous focus.
- `FocusTrap` works on its own (`attach` to any interactive container, `focus_first`, `step`). GPUI keeps the tab order private, so the trap lets the window move focus and, if focus left the container, redoes the step from inside (container first for forward, walk forward to the last stop for backward).
- `Button::track_focus(&FocusHandle)` lets an owner focus a button from code. A disabled button ignores the handle.
- Accessibility: the card has role `Dialog` and the title as its label. GPUI at the pin has no `aria-modal`, so assistive technology may still read the window behind (best effort, ADR 0085).

Select and Popover (U2): Select has a single mode and a multi mode (rows with checkboxes, the list stays open, the closed button shows the placeholder, one label or "N selected", and the reported list follows the order of the options). Popover is a building block: content that floats next to a trigger, a click on the trigger is never an outside click so the trigger can toggle it. A popover opened in the very first frame of a window appears one frame later, once the trigger has been measured.

Slider (U1): the control reports its value on release and on each key step, not while dragging. See the manifest todo for the user-visible rules.

ShortcutRecorder (U4):

- `controls/shortcut_combo.rs` holds the GPUI-free rules and the state machine (idle, recording, holding a complete combination; commit and cancel are the effects a transition returns). `controls/shortcut_recorder.rs` is the `ShortcutRecorder` entity.
- The entity needs a `KeySource`, since the ui crate cannot name the platform crate. The app passes `shell::key_source::PlatformKeySource`. It emits `ShortcutRecorderEvent::Changed(accelerator)` and keeps showing its old value until the owner calls `set_value`.
- `App::intercept_keystrokes` suppresses app key bindings for recorded key-downs. Standalone modifier releases are left alone on purpose, since stopping them would skip the element's modifiers-changed listener.
- Open, person-deferred (PB4): real keys in the running app, a second keyboard layout, and the launcher shortcut while recording.

Markdown view (U5): the subset and its limits are in the todo about release notes. Contributors need the 16 level nesting cap, the dropped HTML and images, and the rule that every dated `CHANGELOG.md` section must parse (a test enforces it).

## Relations

- Relates to: [Update the text editing shortcuts for the new text field](01M7GEJH5DRRD3MWTG4Y4HYYMG-update-the-text-editing-shortcuts-for-the-new-text-field.md)
