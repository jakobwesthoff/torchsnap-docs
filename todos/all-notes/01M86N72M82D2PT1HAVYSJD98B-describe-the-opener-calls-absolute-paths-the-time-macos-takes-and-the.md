---
title: "Describe the opener calls: absolute paths, the time macOS takes and the cut at the ceiling"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Describe the opener calls: absolute paths, the time macOS takes and the cut at the ceiling

The opener interface opens URLs and files through macOS. Its calls wait for macOS, and that wait does not count against the call's time limit in the same way as the gadget's own work. The absolute path rule and `invalid-path` are documented (`development/interfaces/imports.mdx`, "Opener", and `development/manifest.mdx`, "Opener"). What is left is the wait, for the opener section of `imports.mdx`. Check each fact against the code.

## Waiting for macOS

- `open-url`, `open-path` and `reveal-path` wait for `/usr/bin/open` to exit. That wait does not count against the call's time limit (2 s or 10 s). It counts against the ceiling, which is the limit plus 30 seconds, the same way a WASI sleep does.
- A slow start of the default browser, or of the app that opens a file, therefore does not make the call run out of time and turn the gadget off.
- An opener call still waiting at the ceiling ends the whole call, and the gadget is turned off as at its time limit. What macOS has already started, such as an app that is launching, goes on.
- An opener call that failed on its own (no handler, missing file) still returns an error to the gadget. An opener call that succeeded returns success even when the ceiling is reached right after.
- `open` and `reveal` pass the URL or the path after `--` to `/usr/bin/open`, so a value that starts with a dash is not read as an option.
- The text of an opener error never contains the path. URLs go through `open-url` and its `schemes` list, never through the path calls.

## Done when

The opener section says the wait counts against the ceiling and names the cut. The limits section of the exports page (`development/interfaces/exports.mdx`, "Limits") carries the same sentence next to the time limits.
