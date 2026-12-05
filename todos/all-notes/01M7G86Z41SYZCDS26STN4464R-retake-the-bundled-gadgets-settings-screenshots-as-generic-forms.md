---
title: "Retake the bundled gadgets settings screenshots as generic forms"
kind: docs
component: docs
origin: discussion
tags: [gpui-rewrite]
---
# Retake the bundled gadgets settings screenshots as generic forms

The settings of Bangs, Calculator and Clipboard are generic forms that the host draws from a declaration. The prose on `start/gadgets/bangs.mdx`, `calculator.mdx` and `clipboard-manager.mdx` describes these forms since 2026-12-03. The three screenshots still show the old hand-built React panels: `settings-bangs`, `settings-calculator` and `settings-clipboard`, light and dark each, in `src/assets/screenshots/`.

Retake them in the same window framing as the retaken Settings screenshots, with `maxWidth="600px"` unless the new window needs another.

What each page shows, as the manifests and the clipboard settings module declare it:

- Calculator: switches "Detect math expressions without prefix" and "Save calculation history", a retention slider "Keep entries for" from 1 to 365 days ("1 year" at 365, greyed while history is off), statistics with refresh, and "Clear history" with a confirmation ("Delete all calculation history?"). The slider text reads "30 days", not "30d".
- Bangs: statistics with refresh (counts get thousands separators, the import date shows as UTC `YYYY-MM-DD HH:MM`), a "Refresh bang database" action (a failed download shows under the row) and the DuckDuckGo attribution note with its link.
- Clipboard: the shortcut "Open Clipboard History", the switch "Bring to front on paste", the slider "Keep entries for", statistics (total, formats by count, storage) and "Clear history".

A gadget's page in Settings shows its name, its description, an "Enabled" switch, then the page the gadget declares. The failed-start box with Retry sits above the page.

## Relations

- Relates to: [Document gadget settings declared in the manifest](01M7G8666ZTMXR44YCEHRPVHJV-document-gadget-settings-declared-in-the-manifest.md)
- Relates to: [Retake the Settings window screenshots for the native GPUI look](01M7G84WSETVTZX28BVPNMCQQS-retake-the-settings-window-screenshots-for-the-native-gpui-look.md)
