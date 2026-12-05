---
title: "Document the GPUI Settings window shell and General page"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the GPUI Settings window shell and General page

Valid for the GPUI build, written on 2026-11-15. The rewrite redraws the Settings window and its General page. `src/content/docs/start/settings.mdx` describes the React window. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `rw-s1-settings-pages-shell.md` (torchsnap branch `rw-s1`, head `1123cb7b`, merged into `gpui-rewrite`), `rw-s3-settings-pages-general.md` (branch `rw-s3`, head `150587ee`, in `rw-f1-batch`, not yet on `gpui-rewrite`) and `rw-sh1-shortcut-capture.md` (branch `rw-sh1`, merged into `gpui-rewrite`). Verify against the merged code. The pages after S3 (Appearance, Frecency, Website Metadata) are placeholders ("This page is not available yet") until S4 to S7 land, so describe nothing about them from these notes. Their content is in the todo `Document the Appearance, Frecency and Website Metadata pages of the GPUI Settings window`.

## What is true after the rewrite

Shell (S1):

- Settings opens at 720x520 and cannot be resized below 600x400. The title bar is transparent and the traffic lights sit in the sidebar.
- The sidebar lists General and Gadgets, then a Customization group (Appearance, Frecency, Website Metadata), then a Gadgets group with one item per gadget. Without gadgets the last group is absent.
- Opening Settings without a section starts on General. Opening it again while it is open keeps the page the user is on. The window forgets its page when closed. A reopen marker or `show_settings(gadget)` from a gadget passes the section explicitly.
- A section id that names no page and no listed gadget opens the Gadgets page. Gadget pages use the gadget's id as section id.
- Cmd+, opens Settings, Cmd+W closes it. The sidebar is one Tab stop on the shown page, and Up, Down, Home and End move between its entries (Enter or Space opens one).
- A gadget that failed to start shows "<name> failed to start: <reason>" with a Retry button above its page. Retry shows "Retrying <name>..." for at least 600 ms.

General page (S3):

- Sections in order: Startup, the global shortcut, Updates, Advanced, then the link to torchsnap.app with the build line `Build: v<version> (<hash>)`.
- Launch at login reads its state from the system (the LaunchAgent `~/Library/LaunchAgents/Torchsnap.plist`), not from settings. The switch takes no input until the system answered. If the system refuses a change, the switch goes back and a red line says "Launch at login could not be changed: <reason>". If the state cannot be read, the switch starts off and stays usable. The setting lives in the system, so turning it off in System Settings shows in Torchsnap the next time the page opens.
- The shortcut row records the launcher shortcut (`globalShortcut`) and shows the reason when it is not registered (taken, invalid, rejected). The row and its four problem sentences are in the recorder todo, "Document which keys the shortcut recorder can capture".
- "Check for updates automatically" is off until the user answers, here or in the welcome window. The sentence under it says the request carries the IP address and nothing else. "Show Welcome" reopens the welcome window and "Check for Updates" starts a manual check.
- Advanced has two switches: Control API (`controlChannel.enabled`) and Developer console (`devConsole.enabled`). The docs list what each does (the console is in "Document the opt-in developer console and its host errors").
- The torchsnap.app link is a text button until a full-colour emblem asset exists in the UI crate. Do not describe the emblem yet.
- Tab order: launch at login, shortcut recorder, automatic checks, Show Welcome, Check for Updates, Control API, Developer console, website link.
- Settings keep 0.16's `settings.json` format (one flat JSON object with dotted keys). A 0.16 profile opens unchanged, and what the GPUI build writes opens in 0.16. Defaults of the host keys: `globalShortcut` "CmdOrCtrl+Shift+Space", `controlChannel.enabled` false, `mascotMode` "center", `randomMascots` true, `showNsfwMascots` true, `frecency.enabled` true, `websiteMetadata.cacheTtlDays` 30, `updates.automaticChecks`, `updates.lastCheck` and `updates.skippedVersion` unset, `devConsole.enabled` false (note `rw-f6-settings-model.md`, branch `rw-f6`, merged into `gpui-rewrite`). A missing, `null` or wrong-typed value reads as the default.

## Pages that change

- `src/content/docs/start/settings.mdx`: the window shell, the sidebar, the General page rows in the order above, with the key defaults in the keys it lists.
- Screenshots are in the retake todo for the Settings window.

## Added on 2026-11-17 from the acknowledgements note (batch 5)

Source note `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-acknowledge.md` (torchsnap ADR 0099, commit `906c393b`). Checked against `crates/torchsnap-app/src/windows/settings/pages/general.rs` and `CHANGELOG.md` on `gpui-rewrite` (2299f1bb).

- The footer of the General page has an "Acknowledgements" button next to the "torchsnap.app" button, above the build line. It opens `ACKNOWLEDGEMENTS.txt` from the app bundle in the default text viewer.
- The file joins the third-party notices, the Inter licence (SIL OFL 1.1), the Heroicons licence (MIT) and the licence texts of every Rust crate in the app and the shipped gadgets. The separate licence files stay in `Contents/Resources/licenses/`.
- A debug build outside a bundle opens the checkout's `THIRD-PARTY-NOTICES`. A release binary outside a bundle hides the link.
- Add the link to the General description in `start/settings.mdx`. If the site has a licences or about page, point it to this link. None exists in `src/content/docs` on 2026-11-17, so no new page is implied.
