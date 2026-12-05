---
title: "Document the GPUI Gadgets settings page and its changes that wait for a restart"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the GPUI Gadgets settings page and its changes that wait for a restart

Valid for the GPUI build, written on 2026-11-15. The rewrite redraws the Gadgets page of Settings and adds pending changes that take effect after a restart. The user pages for installing, updating and removing gadgets describe the React page. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `rw-s5-gadgets-page.md`, `rw-s5-pending-changes.md`, `rw-s5-enable-failure-retry.md` (torchsnap branch `rw-s5`, head `4fc130b0`, own branch only, not in `rw-f1-batch`). Verify against the merged code. The file picker, the drop zone and the restart prompt come with S6 (branch `rw-s6`), so check the S6 notes before writing the install flow.

## What is true after the rewrite

The page:

- It lists every gadget the host loaded, in the host's order, then the gadgets installed since start (they load after the next restart), by name. A gadget the host reports no source for does not appear.
- Each row has an icon tile, name, version, description, the pending text if a change waits, a one-line permission summary, the enable switch and a fixed-width slot at the right. The slot holds Undo while a change waits, Uninstall for gadgets you installed, and otherwise a source badge (Built-in, Bundled, Dev) whose tooltip says why the gadget cannot be removed.
- The switch writes `enabled.<id>`, and no key means on. It is disabled for a gadget that is not loaded yet and for one that is removed on the next restart.
- The permission line names the groups ("Runs programs", "Network", "Files", "Opens links", "Clipboard", "Own data"), adds "broad access" when any grant is broad, and opens into the grants per group. Native gadgets say permissions are not listed. A gadget without grants says "No permissions".
- The manifest `icon` may name a Heroicon (`heroicons:name`) or a file in the archive, which is drawn once decoded (see the todo `Document image icons for gadgets in the manifest`).

Failed start:

- A gadget that is switched on and failed to start shows a card under its row: "<name> failed to start: <reason>" with Retry. The same card shows above the gadget's own settings page.
- Retry shows "Retrying <name>..." for at least 600 ms with no button, so a retry that answers at once still reads as one. When it ends the card shows the new reason, or disappears once the gadget runs.
- Switching the gadget off hides the card. A gadget that is removed on the next restart shows the reason without a Retry button.

Changes that wait for a restart:

- Installing, updating, reinstalling and uninstalling a gadget take effect after a restart, since the set of loaded gadgets is fixed at start. Until then the row says "Installs on restart", "Updates to X on restart", "Reinstalls X on restart" or "Removed on restart".
- The version column shows `old → new` for an update. A removed gadget shows the version that is still running. An installed, reinstalled or removed gadget is dimmed. An update is not, since the old version keeps running.
- Undo takes the change back as long as the app has not restarted. Undoing an update restores the previous archive, undoing an install removes it.
- A failed Uninstall or Undo shows an error bar above the list with the reason, which Dismiss closes.
- When an archive arrives while no request waits (picked, dropped, opened from Finder, a second launch with a path), an open Settings window switches to the Gadgets page. A window that opens while requests wait starts on that page. A request arriving while others still wait does not move the user away from the page they are on.

## Pages that change

The gadget pages under `src/content/docs/start/gadgets/` and `start/settings.mdx` wherever they describe installing, updating or removing gadgets or the old Gadgets page. Find the pages with `rg -il "uninstall|restart" src/content/docs/start`. The restart marker and the end of undo are in "Describe the restart marker and the end of undo in the gadget install docs". The window shell is in "Document the GPUI Settings window shell and General page".

## Added on 2026-11-17 from the restart bar and gadget page notes (batch 5)

Source notes `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-s6-restart-bar.md` (torchsnap branch `rw-s6`) and `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-pagepolish-gadget-page.md`. Checked against `crates/torchsnap-app/src/windows/settings/install/bars.rs`, `models/install.rs` and `pages/gadget.rs` on `gpui-rewrite` (2299f1bb). The ways a file reaches the install queue and the review are in the todo `Document the gadget install review window and the ways a gadget file reaches it`.

- While any install, replace, reinstall or uninstall waits for a restart, the Gadgets page shows a bar: "1 change applies after a restart" or "N changes apply after a restart", with "Restart now". Undoing a change removes it from the count. While the restart is on its way the bar says "Restarting Torchsnap...".
- "Restart now" writes a marker, starts a helper that opens Torchsnap again once the running process has exited, and quits. After the restart Settings opens on the Gadgets page, once. If the marker cannot be written, Torchsnap still restarts and Settings stays closed. If the helper cannot start (a build that does not run from `Torchsnap.app`), the bar stays and a banner says "Torchsnap did not restart" with the reason. The marker stays and reopens Settings at the next start.
- The marker is taken once at the start, so a second start does not reopen Settings.
- The "Enabled" switch on a gadget's own settings page is greyed while the gadget is not loaded or waits to be removed on restart, the same rule as the switch on the Gadgets page. The docs for gadget settings say the switch is unavailable until the restart. A shortcut item on a gadget page shows no second, empty label next to the recorder, which needs no docs.
