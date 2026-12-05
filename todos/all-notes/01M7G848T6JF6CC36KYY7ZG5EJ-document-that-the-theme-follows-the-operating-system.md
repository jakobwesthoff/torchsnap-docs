---
title: "Document that the theme follows the operating system"
kind: docs
component: docs
origin: discussion
tags: [gpui-rewrite]
---
# Document that the theme follows the operating system

Valid for the GPUI build, written on 2026-11-15. The rewritten Torchsnap has no theme choice. Light or dark follows the operating system, so the docs must stop describing a Theme setting. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); the public wording stays unchanged until then.

## Decision this rests on

- 2026-11-15, Jakob (rewrite ground rules, 19:18): the theme follows the OS only, provided Linux and Windows can supply the OS theme later. This is a precondition for keeping the decision, not a settled risk. If it turns out Linux or Windows cannot supply it, the decision is reopened and this todo with it.

## What is true after the rewrite

- There is no Theme row in Settings. The app is light or dark as the system is, and changes when the system changes.
- Nothing else in the app offers a Light, Dark or System choice.

## Pages that change

- `src/content/docs/start/settings.mdx`, section "Appearance": delete the table row `**Theme**` ("Choose between System, Light, and Dark."). The "Appearance" section stays for the mascot settings. Replace the deleted row with one sentence that the theme follows the system.
- `src/content/docs/start/settings.mdx`, the whole Appearance screenshot: it shows the Theme row, so it is retaken (see below).
- `src/content/docs/style-reference.mdx`, the settings JSON example around `"theme": "system"`: drop or replace the key. `src/content/docs/development/frontend/settings-panels.mdx` (`theme = "auto"`) and `development/interfaces/imports.mdx` use a gadget's own `theme` setting as an example and are unrelated.
- `docs/documentation-writing-howto.md` (screenshots section) and `README.md` mention light and dark themes for screenshots; read them for any instruction to set the theme in the app.
- The Screenshot component keeps showing a light and a dark file for every picture. That is unrelated to the app's theme setting and stays.

## Screenshots

- `settings-appearance-light.png` and `settings-appearance-dark.png` in `src/assets/screenshots/`: retake after the settings shell look is frozen (see the todo about the Settings window screenshots).
- Light and dark pairs are now made by switching the operating system appearance, not a setting. Any instruction in `docs/documentation-writing-howto.md` or the README on how to make dark screenshots must say so.

## Facts to verify before writing

- torchsnap: how the GPUI app reads the OS appearance and whether it updates live (source of the new "changes when the system changes" claim).
- The `theme` key in `settings.json` (the "Settings file" section of `settings.mdx` lists no keys, only the path): check whether the key is gone or ignored, and fix the `style-reference.mdx` example accordingly.

## Open edges

- Whether the Appearance section keeps its name once only mascot settings remain.

## Built behaviour (added 2026-11-15, from F2a and F2b)

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `rw-f2a-theme-follows-os.md` (torchsnap branch `rw-f2a`, commit `d703f671`), `rw-f2b-fonts-and-icons.md` (branch `rw-f2b`, commits `a71bded9`, `d3263881`; ADR 0014), `rw-f3a-component-set-and-focus.md`. All merged into `gpui-rewrite` via `rw-f1-batch`; status "rough".

- The launcher and every window follow the OS appearance, light or dark, and switch live when the OS does. There is no theme setting and no toggle; the React `ThemeToggle` and the `torchsnap_theme` setting are gone. This confirms the claims above and settles the "reads the OS appearance and updates live" fact to verify.
- Reduce Motion in the OS switches animations off in components that animate: the switch thumb jumps instead of sliding and the pulsing progress bar is still under Reduce Motion, because it consults the setting (`crates/torchsnap-ui/src/controls/progress_bar.rs` around line 97, checked 2026-11-17). The app also follows a change of the setting while it runs: a macOS observer of the accessibility display options updates the theme live (torchsnap `gpui-rewrite` 44f30a6b, merged 2026-11-17).
- Fonts: Inter (Regular and SemiBold) in every window, embedded in the binary. Nothing is read from disk for fonts or icons, so the docs may say the app needs no extra files for its look. Key caps use Menlo.
- Gadget frontends still get their tokens from `packages/gadget-sdk/theme.css` while the React host exists; the Rust `Colors` mirror that file token for token and a test fails when either side changes alone. That matters for the custom views todo, not for this page.
- Developers: `cargo run -p torchsnap-ui --example gallery` shows every registered story, in the OS appearance. For screenshots of both appearances switch the operating system appearance (see Screenshots above).

## Reduce Motion

Added 2026-11-24 from the batch-6 doc notes.

Torchsnap follows the Reduce Motion switch of macOS live. Switching it on or off changes the animations of open windows and of a launcher opened from the tray or the control channel, without a restart. The docs name the setting in System Settings > Accessibility and name no pane path. The earlier claim that the pulsing progress bar ignores Reduce Motion is stale, because the progress bar consults it. The docs may say the pulsing progress bar is still under Reduce Motion.
