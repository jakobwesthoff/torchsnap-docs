---
title: "Give the primitives that no kit block covers a reference page"
kind: docs
component: docs
status: needs-discussion
origin: request
tags: [gpui-rewrite]
---
# Give the primitives that no kit block covers a reference page

The UI kit reference (`development/frontend/kit/`, five pages with a picture and an example for each building block) covers every kit component and the three primitives the gallery shows: `text`, `markdown` and `time`. The pictures come from the torchsnap repository's docs gallery (`just docs-gallery`, scenes in `crates/torchsnap-app/src/windows/launcher/screenshots/docs_gallery/`).

The primitives `div`, `icon`, `image`, `actionable`, `tabgroup`, `overlay`, `animate`, `virtual_list` and `virtual_grid` have no page of their own. Gadget UI (`development/frontend/index.mdx`) lists them in a table, and the views page and the keyboard page describe them where a view uses them. A gadget author who wants to see what a `div`, an `icon` or an `image` can do has no picture to page through.

## Open

- Whether these primitives get pages of their own or a page per group, as the kit has.
- Which of them need a picture, as `div`, `icon`, `image` and `animate` draw something and `actionable` and `tabgroup` group what is already drawn.
- The gallery has no scene for them, so each picture needs a scene in the torchsnap repository first.
