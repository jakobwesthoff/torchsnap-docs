---
title: "Update the text editing shortcuts for the new text field"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Update the text editing shortcuts for the new text field

Valid for the GPUI build, written on 2026-11-15. The rewrite brings its own single-line text field with a much larger set of editing keys than the Emacs-style five the keyboard shortcuts page lists. The page's "Text editing" table must become the real list. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-f4-text-editing.md` (torchsnap branch `rw-f4`, merged into `gpui-rewrite` via `rw-f1-batch`; feeds ADR 0075). Status rough: the behaviour is tested in `torchsnap-ui`, and no window used the field yet when written (the launcher moves onto it in package L3). Check against the merged launcher before writing.

## What is true after the rewrite

- One line only. Newlines, tabs and other control characters in typed or pasted text become spaces.
- Left, Right, Backspace and Delete step over whole characters as people see them: a flag, an emoji family, a letter with an accent mark is one step.
- Option+Left and Option+Right jump to the start or end of a word. Words follow the Unicode rules, so "don't" is one word and commas and spaces are skipped. Option+Backspace and Option+Delete delete to the start or end of the word.
- Cmd+Left and Home go to the start, Cmd+Right and End to the end. Cmd+Backspace deletes to the start.
- Shift with any of those moves extends the selection (Shift+Left/Right, Shift+Option+Left/Right, Shift+Cmd+Left/Right, Shift+Home/End). Cmd+A selects everything.
- Readline keys: Ctrl+A start, Ctrl+E end, Ctrl+U delete to start, Ctrl+K delete to end, Ctrl+W delete the word before the cursor up to the previous space. In Ctrl+W punctuation counts as part of the word, unlike Option+Backspace. This is a difference from the old table ("Delete word backward") worth stating.
- Mouse: a click places the cursor, Shift+click extends the selection, dragging selects, a double click selects the word (or the run of spaces) under the pointer, a triple click selects everything.
- Cmd+C and Cmd+X work only while text is selected. Without a selection Cmd+C goes to the window: in the launcher it copies the selected result.
- Cmd+V inserts the clipboard's text in place of the selection.
- Undo with Cmd+Z, redo with Shift+Cmd+Z. A run of typing is one undo step, a run of Backspace or Delete is one step, and every paste, word deletion and line deletion is a step of its own. Moving the cursor ends a run. Undo after typing over a selection brings the selection back. Up to 100 steps are kept. When an app sets the field's text itself (the launcher clearing its query) the undo history starts over.
- Input methods (Japanese, Chinese, Korean, the accent menu on a long key press, dictation) work: the text being composed is underlined until it is committed, and a whole composition is one undo step.
- Enter in a field also triggers the window's own Enter action (in the launcher: run the selected result).
- A disabled field shows its text in the muted colour, takes no typing, mouse or keys, and Tab skips it. An empty field shows its placeholder.
- A text field reports the text input role and the label the window gives it to assistive technology (best effort under ADR 0085; not checked with VoiceOver).

## Pages that change

- `src/content/docs/start/keyboard-shortcuts.mdx`, section "Text editing" (lines 61 to 70 on 2026-11-15): extend the table and the sentence "The search field supports Emacs-style text editing shortcuts" to the groups above (move by character and word, line start and end, selection, readline keys, clipboard, undo and redo). The page keeps the Ctrl shortcuts.
- Check that "Escape" and Enter rows of "In-launcher shortcuts" still hold with the new field, in particular Cmd+C copying the selected result when no text is selected. Cmd+Enter is a different binding.
- Other windows with text fields (settings, the developer console filter): say that the same keys work there, once the windows use the field.

## Added on 2026-11-15 from the launcher search field (batch 4)

Source note `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-l3-launcher-actions.md` (torchsnap branch `rw-l3`, head `1a9f4d5d`, merged into `gpui-rewrite`). The launcher's search field is the shared text field, so Option+arrows and Option+Backspace move and delete by word, Shift extends the selection and Cmd+Z undoes. Cmd+Backspace deletes the selected entry when it has a delete action and edits the query otherwise. The launcher also has the readline keys listed in the todo `Document the standard shortcuts in every window and the Accessory app behavior`. Describe Cmd+Backspace with both cases.

## Added on 2026-11-17 from the masked field note (batch 5)

Source note `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-tf-masked-field.md`, checked against `crates/torchsnap-ui/src/text/text_field.rs` on `gpui-rewrite` (2299f1bb). A masked field (a settings text item with `secret = true`) shows one bullet per character. Cmd+C and Cmd+X do nothing in it and the keys reach the window instead, so a secret cannot be copied out. Pasting works. Pressing Enter in a text field never adds a character. Enter in a settings field writes the draft.

## Relations

- Relates to: [Document the standard shortcuts in every window and the Accessory app behavior](01M7G8812ZTPQA6KC3MJBWY9PJ-document-the-standard-shortcuts-in-every-window-and-the-accessory-app.md)
