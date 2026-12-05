---
title: "Document publishing the catalog of always-on entries from a gadget"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document publishing the catalog of always-on entries from a gadget

A gadget can publish a list of entries that the launcher matches without calling the gadget on each keystroke. The list is published, not computed per query. Pages: src/content/docs/development/search.mdx (where search results and their icons are described) and src/content/docs/development/interfaces/exports.mdx (the catalog export).

## Verify first

The facts come from the SDK before 0.11. Check the 0.11 names of the catalog interface (publish takes a tree of entries and answers with a publish-outcome) before writing.

## Rules

- Gadget::catalog(&self) returns Vec<ui::Item<Msg>> and is public. It returns the whole list.
- The SDK asks for the list after start and at the end of every call that ran update (enable, gadget-events update, search when a task it started delivered a message, and handle-message). It asks once per call and publishes only when the list differs from the one published last. A search that ran no update asks for nothing.
- The list must be a function of the gadget's value as update leaves it. A list that reads a Cell changed in search, a setting read through the settings host, or the clock is not republished by itself.
- The host ignores an entry's score and highlights. At most 512 entries are kept, and the rest are cut. A tree over 2 000 nodes or 2 MiB of text is refused and the previous entries stay, with one gadget.catalog warning record per second.
- A list that depends on the query belongs in search, not in the catalog.
- A new list counts from the next keystroke. Cmd::refresh_search() asks search again and does not match the catalog again.
- A gadget that publishes from a non-SDK component calls catalog.publish with a tree of ts.item nodes. An empty tree clears the list. The list stops when the gadget stops.
- Logging: on an accepted publish a Debug record "published N catalog entries" on the gadget.catalog target. A refused tree or a repair is a Warn record. An icon the host drops is a Warn record.
- Testing: testing::catalog(&gadget) returns the declared list and fails when it differs from the published one, when the host would refuse the tree, or when an action's message does not survive its JSON.
- Removed: the old CatalogEntry type, Search::entries and the gadget.entries log operation. Migrating a gadget means moving its always-on entries to Gadget::catalog.

## Done when

The search page says what a catalog entry is and when a list is republished, and the exports page names the catalog export and its rules.
