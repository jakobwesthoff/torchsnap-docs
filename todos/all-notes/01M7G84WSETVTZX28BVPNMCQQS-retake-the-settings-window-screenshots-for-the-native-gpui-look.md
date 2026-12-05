---
title: "Retake the Settings window screenshots for the native GPUI look"
kind: docs
component: docs
origin: discussion
tags: [gpui-rewrite]
---
# Retake the Settings window screenshots for the native GPUI look

The Settings pictures are retaken as framed windows of the GPUI build (2026-12-04), with their `alt` texts and widths checked. What remains is walking the tables of `src/content/docs/start/settings.mdx` against the final window. The sidebar sentence at the top of that page already matches the window (General, Gadgets, Customization with Appearance, Frecency and Website Metadata, Developer, then one page per gadget; checked 2026-12-05 against `crates/torchsnap-app/src/windows/settings/navigation.rs`).

## What is left

- Walk every table of `start/settings.mdx` (General, Appearance, Frecency, Website Metadata, Developer, Gadgets) against the final window. Section names, labels and the order of controls are claims that must match.
- The Gadgets page draws the image icon of a gadget a moment after the window opens. Wait for it when the picture is taken again.
