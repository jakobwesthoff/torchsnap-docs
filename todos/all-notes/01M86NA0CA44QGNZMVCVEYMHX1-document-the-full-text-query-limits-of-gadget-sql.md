---
title: "Document the full-text query limits of gadget SQL"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the full-text query limits of gadget SQL

Reduced on 2026-12-03. `development/interfaces/imports.mdx` ("What your SQL can reach") now lists the pragmas, the functions and their refusal texts, ALTER TABLE, the trigger depth and the indexes on full-text tables. One part is left, from the SDK before gadget API 0.12. The policy code is `gadgets/gadget-sql/src/policy.rs` (allowlists, FTS3 `optimize`, `case_sensitive_like`); the statements about long `MATCH` queries and the FTS3/FTS4 tree limit come from SQLite's own behaviour and are not in the repository code, so test them against the bundled SQLite before writing them. The page already says an FTS5 `'rebuild'` runs under the call's time limit (`imports.mdx`, around line 529), which covers part of the third bullet. Checked 2026-12-05, still open:

- An FTS5 `MATCH` whose query string has very many AND or OR terms runs until the time limit and the gadget is turned off. Advise building `MATCH` strings with a bounded number of terms and never passing an unbounded list from user data.
- FTS3 and FTS4 refuse an AND or OR query of more than 4096 phrases with "FTS expression tree is too large (maximum depth 12)".
- The FTS commands `optimize`, `rebuild` and `integrity-check` take time in proportion to the size of the index.
- `like` on a plain column uses an index only when the column has NOCASE collation, and `name GLOB 'abc*'` uses an index in the default collation. The app's gadget guide says `PRAGMA case_sensitive_like` is refused.

Put them under a "Full-text tables" heading of that section.
