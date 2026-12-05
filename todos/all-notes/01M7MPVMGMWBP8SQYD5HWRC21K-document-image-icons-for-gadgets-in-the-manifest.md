---
title: "Document image icons for gadgets in the manifest"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document image icons for gadgets in the manifest

Valid for the GPUI build, written on 2026-11-17. A gadget whose `manifest.toml` sets `icon` to a file path now shows that image in the Settings sidebar and on the Gadgets page. Earlier todos said the image was accepted but not drawn yet, which no longer holds. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-gicons-gadget-image-icons.md`. Checked against torchsnap commit `40a740f5` and `crates/torchsnap-app/src/shared/gadget_icon.rs` on `gpui-rewrite` (2299f1bb).

## What gadget authors and users see

- `icon = "assets/icon.webp"` (a path relative to the gadget root, a file inside the gadget archive) shows that image. `icon = "heroicons:<name>"` still names a Heroicon.
- The app decodes PNG, WebP and ICO. The docs recommend WebP (the manifest reference says so) and a square picture, since the app scales the file to a square.
- A file over 1 MiB, a picture with a side over 1024 pixels, a missing file and a file that is no supported image all keep the default icon. Nothing is shown to the user. The app logs a warning for an unreadable file.
- The image appears a moment after the window opens, because it is read and decoded off the main thread. Until then the default icon shows.

## Pages that change

- `development/manifest.mdx`, field `icon` and its example, and the places listed in the Heroicons todo (`your-first-gadget.mdx`, `interfaces/imports.mdx`, `interfaces/index.mdx`, `search.mdx`): add the file path form with the limits above. Check which of them describe the gadget's own icon and which the icon of a search entry; only the manifest `icon` is covered here.

## Limits of icons and pictures

Added 2026-11-24 from the batch-6 doc notes, for gadget API 0.11.

- An SVG icon is rebuilt from a subset of SVG: `svg`, `g`, `defs`, `path`, `rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `linearGradient`, `radialGradient`, `stop`, presentation and geometry attributes, a `style` attribute of presentation properties, and `url(#id)` only to a gradient.
- Everything else shows the default icon. That covers style elements, class rules, `use`, `symbol`, `mask`, `clipPath`, `pattern`, `filter`, `marker`, `image`, `text`, compressed files, dash patterns, and anything over 5000 elements, 1 MiB of attribute values, depth 64, 64 stops per gradient, 256 opacity elements or 16384 path tokens.
- An SVG icon is drawn at most 512 px square.
- A raster picture wider or taller than 4096 pixels, or whose decoding would take more than 64 MiB, is not drawn and the row shows the fallback icon.
- A picture whose decode runs for 15 seconds counts as hung. That gadget gets no more pictures decoded until Torchsnap restarts. Time spent waiting for a turn does not count.
- Each gadget and each website decodes one picture at a time.
- Favicon lookup waits at most 10 seconds for its decode. A favicon that does not decode in that time is left out, the globe icon is shown, and the result is not cached, so a later lookup fetches it again.
- Under a hostile icon, launcher rows and gadget icons show the fallback after 15 seconds.
- A manifest icon whose path has a `..` segment is dropped with a warning.
- An icon URL of the form `torchsnap-favicon://localhost/<64 hex>.<ext>` is valid only as `website-metadata` returned it.
- Recommend icons near their drawn size, 36 points (72 or 108 pixels).

## Relations

- Relates to: [Name the Heroicons set and version for gadget icons](01M7GEK2NT73QYW05W87J474J5-name-the-heroicons-set-and-version-for-gadget-icons.md)
