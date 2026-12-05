---
title: "Document which SQL a gadget may run: pragmas, functions, ALTER TABLE, triggers and indexes"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document which SQL a gadget may run: pragmas, functions, ALTER TABLE, triggers and indexes

The GPUI build runs a gadget's SQL under allowlists. Statements the host refuses fail with a not authorized or a named error, and the gadget's unit tests fail on the same SQL. Gadget authors need the lists and the forms that work. Pages: src/content/docs/development/interfaces/imports.mdx (the sql-storage section, "What your SQL can reach") and src/content/docs/development/manifest.mdx (migrations).

## Pragmas

- Only listed pragmas run. Any other pragma fails with "not authorized", for reading as well as setting.
- May be set: user_version, application_id, foreign_keys, defer_foreign_keys, recursive_triggers, query_only. journal_mode may only be set to wal.
- May be read: the schema pragmas (table_info, table_xinfo, table_list, index_list, index_info, index_xinfo, foreign_key_list, foreign_key_check) and the host's settings (journal_mode, synchronous, busy_timeout, cache_size, temp_store, page_size, page_count, freelist_count, auto_vacuum, encoding, schema_version, data_version, collation_list). recursive_triggers is readable, and reading it gives 0 when it is off.
- The sentence "PRAGMA journal_mode = OFF is ignored" in imports.mdx becomes "fails with not authorized".
- PRAGMA busy_timeout reads 0 on a gadget's connection.

## Functions

- These functions fail with "not authorized to use function: <name>": load_extension, sqlite_log, sqlite_compileoption_get, sqlite_compileoption_used, rtreecheck, rtreedepth, rtreenode and fts3_tokenizer. A function SQLite adds in a later version is refused until it is listed.
- Changes to the allowlist: json_patch, jsonb_patch, json_pretty and unhex work. FTS3's optimize() works again. The FTS commands optimize, rebuild and integrity-check take time in proportion to the size of the index.
- A function call takes at most 127 arguments ("too many arguments on function <name>").
- SQLite's internal ALTER helpers and the test functions fail with "a gadget's SQL may not name SQLite's internal function <name>", in any letter case, quoted, inside a string or inside a comment. The names are sqlite_rename_column, sqlite_rename_table, sqlite_rename_test, sqlite_rename_quotefix, sqlite_drop_column, sqlite_drop_constraint, sqlite_fail, sqlite_add_constraint, sqlite_find_constraint. A longer name such as sqlite_failure_count is fine. The test functions implies_nonnull_row, expr_compare, expr_implies_expr and affinity fail the same way.
- A denied function reached through a column default, a CHECK constraint, an index expression or a generated column fails with "<name>() is not allowed in a gadget's SQL". A column default that calls a refused function is accepted by CREATE TABLE, but an INSERT that needs the default fails. The same applies to databases written by an older Torchsnap.
- The list of refused functions applies wherever the function is called.
- Not refused but stopped by time: instr, replace, trim, ltrim, rtrim, like and glob are SQLite's own functions in a gadget's connection replaced by host versions that stop at the time limit. A LIKE on a plain column can use an index only when the column uses NOCASE collation or PRAGMA case_sensitive_like is ON. name GLOB 'abc*' uses a default-collation index.

## ALTER TABLE

- Works: renaming tables and columns, adding and dropping columns, dropping constraints (DROP CONSTRAINT, ALTER COLUMN ... DROP NOT NULL), ALTER TABLE ... ADD COLUMN with a CHECK constraint, a generated NOT NULL column, or on a STRICT table.
- Fails with "not authorized to use function: sqlite_fail": ADD CHECK (...), ADD CONSTRAINT ... CHECK (...), ALTER COLUMN ... SET NOT NULL. The reason is that SQLite checks existing rows in a nested parse that would run the replaced functions. A gadget recreates the table with the constraint instead. An earlier draft said these forms fail with "constraint failed" when rows break them. That error text is a separate case and is not the refusal above.

## Triggers

- Triggers, foreign key actions included, may fire each other at most 16 levels deep. Deeper, the statement fails with "too many levels of trigger recursion".

## Indexes on internal tables

- CREATE INDEX on the internal tables of a full-text table fails in a statement and in a migration, with "the index <name> on <table> is not allowed: indexes on the internal tables of the full-text table <fts> are not allowed". The internal tables are the _data, _idx, _docsize, _content and _config tables of an FTS5 table, and _content, _segments, _segdir, _docsize and _stat of an FTS4 table. A database that already holds such an index does not open, and the console (target gadget.cap.sql, level Error) carries the same text.

## Full-text queries

- An FTS5 MATCH whose query string has very many AND or OR terms ends at the time limit and the gadget is turned off. Build MATCH strings with a bounded number of terms, and do not pass an unbounded list from user data. FTS3 and FTS4 refuse an AND or OR query of more than 4096 phrases with "FTS expression tree is too large (maximum depth 12)".

## Done when

The imports page lists the pragma and function allowlists, the ALTER TABLE forms that work and fail, the trigger depth, the internal-table index refusal and the full-text advice. The manifest migrations part links to this section.
