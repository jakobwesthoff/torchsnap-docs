---
title: "Describe the opener calls: absolute paths, the time macOS takes and the call's time limit"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Describe the opener calls: absolute paths, the time macOS takes and the call's time limit

The opener interface opens URLs and files through macOS. Its calls wait for macOS, and that wait counts against the call's time limit like any other time. The absolute path rule and `invalid-path` are documented (`development/interfaces/imports.mdx`, "Opener", and `development/manifest.mdx`, "Opener"). What is left is the wait, for the opener section of `imports.mdx`. Check each fact against the code.

## Waiting for macOS

- `open-url`, `open-path` and `reveal-path` wait for `/usr/bin/open` to exit. That wait is wall time and counts against the call's time limit (60 s or 120 s) like a WASI sleep or a SQL statement. There is no separate allowance for the wait and no ceiling above the limit.
- A slow start of the default browser, or of the app that opens a file, therefore uses up the call's time. It turns the gadget off only when it outlasts the limit.
- An opener call still waiting at the call's limit ends the whole call, and the gadget is turned off as at its time limit. What macOS has already started, such as an app that is launching, goes on.
- An opener call that failed on its own (no handler, missing file) still returns an error to the gadget.
- `open` and `reveal` pass the URL or the path after `--` to `/usr/bin/open`, so a value that starts with a dash is not read as an option.
- The text of an opener error never contains the path. URLs go through `open-url` and its `schemes` list, never through the path calls.

## Done when

The opener section says the wait counts against the call's time limit and names the cut at that limit. The limits section of the exports page (`development/interfaces/exports.mdx`, "Limits") carries the same sentence next to the time limits.
