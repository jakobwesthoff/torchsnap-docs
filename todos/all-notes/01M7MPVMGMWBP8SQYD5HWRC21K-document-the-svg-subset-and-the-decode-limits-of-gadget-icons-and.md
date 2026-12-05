---
title: "Document the SVG subset and the decode limits of gadget icons and pictures"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the SVG subset and the decode limits of gadget icons and pictures

Reduced on 2026-12-03. `development/manifest.mdx` ("Icons") now has the path form of the manifest icon, the formats (PNG, WebP, ICO, JPEG, GIF, SVG), the 1 MiB and 1024 pixel limits and the default icon, and `development/search.mdx` ("Icons") has the same for `DataUrl` and `AssetIcon`. What is left is below. Recheck against `crates/torchsnap-app/src/shared/gadget_icon.rs` and the code that rebuilds SVGs; none of it is verified.

- An SVG icon is rebuilt from a subset of SVG: `svg`, `g`, `defs`, `path`, `rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `linearGradient`, `radialGradient`, `stop`, presentation and geometry attributes, a `style` attribute of presentation properties, and `url(#id)` only to a gradient. Everything else shows the default icon: style elements, class rules, `use`, `symbol`, `mask`, `clipPath`, `pattern`, `filter`, `marker`, `image`, `text`, compressed files, dash patterns, and anything over 5000 elements, 1 MiB of attribute values, depth 64, 64 stops per gradient, 256 opacity elements or 16384 path tokens. An SVG icon is drawn at most 512 px square.
- A raster picture wider or taller than 4096 pixels, or whose decoding would take more than 64 MiB, is not drawn and the row shows the fallback icon.
- A picture whose decode runs for 15 seconds counts as hung. That gadget gets no more pictures decoded until Torchsnap restarts, and launcher rows and gadget icons show the fallback. Time spent waiting for a turn does not count. Each gadget and each website decodes one picture at a time.
- A favicon lookup waits at most 10 seconds for its decode. A favicon that does not decode in that time is left out, the globe icon shows, and the result is not cached, so a later lookup fetches it again.
- An icon URL of the form `torchsnap-favicon://localhost/<64 hex>.<ext>` is valid only as `website-metadata` returned it.
- A manifest icon whose path has a `..` segment is dropped with a warning, and the image appears a moment after the window opens because it is decoded off the main thread.
