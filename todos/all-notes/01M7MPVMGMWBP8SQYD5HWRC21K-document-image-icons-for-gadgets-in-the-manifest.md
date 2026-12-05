---
title: "Document image icons for gadgets in the manifest"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document image icons for gadgets in the manifest

Valid for the GPUI build, first written on 2026-11-17. A gadget whose `manifest.toml` sets `icon` to a file path shows that image in the Settings sidebar and on the Gadgets page. The `icon` row of `development/manifest.mdx` names the path form, and `development/search.mdx` ("Icons") gives 1 MiB, 1024 pixels a side, the allowed formats and that an SVG is rebuilt from a subset. What is left is the limits for the manifest icon and the details of the SVG subset and pictures. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until the GPUI release ships (Jakob, 2026-11-15).

Sources: `crates/torchsnap-app/src/shared/gadget_icon.rs` (torchsnap commit `40a740f5`) and the batch-6 doc notes. Recheck against the code.

## What gadget authors and users see

- `icon = "assets/icon.webp"` (a path relative to the gadget root, a file inside the gadget archive) shows that image; `heroicons:<name>` still names a Heroicon. The app decodes PNG, WebP and ICO for this field. Recommend WebP and a square picture, since the app scales the file to a square, and a size near the drawn one, 36 points (72 or 108 pixels).
- A file over 1 MiB, a picture with a side over 1024 pixels, a missing file and a file that is no supported image keep the default icon. Nothing is shown to the user, and the app logs a warning for an unreadable file. A manifest icon whose path has a `..` segment is dropped with a warning.
- The image appears a moment after the window opens, because it is read and decoded off the main thread. Until then the default icon shows.

## Limits of icons and pictures

- An SVG icon is rebuilt from a subset of SVG: `svg`, `g`, `defs`, `path`, `rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `linearGradient`, `radialGradient`, `stop`, presentation and geometry attributes, a `style` attribute of presentation properties, and `url(#id)` only to a gradient. Everything else shows the default icon: style elements, class rules, `use`, `symbol`, `mask`, `clipPath`, `pattern`, `filter`, `marker`, `image`, `text`, compressed files, dash patterns, and anything over 5000 elements, 1 MiB of attribute values, depth 64, 64 stops per gradient, 256 opacity elements or 16384 path tokens. An SVG icon is drawn at most 512 px square.
- A raster picture wider or taller than 4096 pixels, or whose decoding would take more than 64 MiB, is not drawn and the row shows the fallback icon (the gadget UI page has these two figures for views).
- A picture whose decode runs for 15 seconds counts as hung. That gadget gets no more pictures decoded until Torchsnap restarts, and launcher rows and gadget icons show the fallback. Time spent waiting for a turn does not count. Each gadget and each website decodes one picture at a time.
- Favicon lookup waits at most 10 seconds for its decode. A favicon that does not decode in that time is left out, the globe icon is shown, and the result is not cached, so a later lookup fetches it again.
- An icon URL of the form `torchsnap-favicon://localhost/<64 hex>.<ext>` is valid only as `website-metadata` returned it.

## Relations

- Relates to: [Name the Heroicons set and version for gadget icons](01M7GEK2NT73QYW05W87J474J5-name-the-heroicons-set-and-version-for-gadget-icons.md)
