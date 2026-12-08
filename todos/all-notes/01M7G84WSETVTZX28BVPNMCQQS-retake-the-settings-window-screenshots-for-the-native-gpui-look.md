---
title: "Retake the Settings window screenshots for the native GPUI look"
kind: docs
component: docs
origin: discussion
tags: [gpui-rewrite]
---
# Retake the Settings window screenshots for the native GPUI look

The Settings pictures are retaken as framed windows of the GPUI build (2026-12-04), with their `alt` texts and widths checked. The sidebar sentence and every table of `src/content/docs/start/settings.mdx` were walked against the window code on 2026-12-08 (`crates/torchsnap-app/src/windows/settings/`); the page now has the Updates buttons below the switch, the Gadgets page texts ("Installed gadgets", "No permissions", the restart bar, "Retrying *Name*...") and the Developer page in its two sections Log file and Tools.

## What is left

- The Gadgets page draws the image icon of a gadget a moment after the window opens. Wait for it when the picture is taken again.
