---
title: "Document the SQL time, memory, size and migration bounds of gadgets"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the SQL time, memory, size and migration bounds of gadgets

A gadget's SQL runs under a time limit, a memory budget and a size bound. A statement that runs past its time limit can turn the gadget off, and its database may stay closed until that statement ends. Gadget authors need the numbers and the failure texts, and the migration rules. Pages: src/content/docs/development/interfaces/imports.mdx (sql-storage section) and src/content/docs/development/manifest.mdx ("How migrations work" and the storage.sql table).

## Time

- A statement still running 250 ms after the call's time limit, or after the user turned the gadget off, is given up. The call ends with "ran longer than its time limit of 2 s" (or 10 s). The gadget is turned off as after a crash, and its database does not open again until that statement has ended. Turning the gadget on meanwhile fails with "the gadget's previous SQL statement is still ending".
- A statement SQLite stops in time, for example a loop past the deadline, still returns an error "the statement ran past the call's time limit" and the connection keeps working.
- SQLite checks the time only at the end of a loop and when it returns a row. A statement without a loop over large values can therefore run past the limit, and the host gives it up instead.
- Time waiting for a lock counts as guest time. A statement that waits for a lock held by another connection to the same file waits at most 5 s, and less when the call's time limit comes first or the gadget is turned off. It then fails with the time-limit text.
- A single call of a built-in SQLite function over long values, such as like, glob, instr, replace or unhex over values up to 16 MiB, can take minutes. The docs advise short arguments or substr.
- FTS5 rebuilds: INSERT INTO <table>(<table>) VALUES('rebuild') runs for up to 300 s in all within the calls that may rebuild (enable, describe, update and stats). Such a call runs longer than its own limit of 120 s, and the note the user sees says so. The rebuild does not count against the ceiling of 150 s. Elsewhere (search, the UI calls and teardown) it runs like any statement. Failure texts: "the FTS5 rebuild used up the 300 s a call has for rebuilds", and "an FTS5 rebuild ran longer than the 300 s a call has for rebuilds". Only the literal statement with the table name twice and 'rebuild' as text counts.
- VACUUM: the host runs it on request through sql-handle.vacuum. A gadget's own VACUUM statement still fails with "authorization denied", and VACUUM INTO and ATTACH stay refused. It runs under the call's time limit and is refused inside a transaction with "cannot VACUUM from within a transaction". Call it from update or a task, not search. The copy back into the file has no time limit.

## Memory

- All of a gadget's memories and tables together are limited to 256 MiB. A gadget's SQLite connection may hold 128 MiB of SQLite's own memory (cache, values, rows, sorts and temporary tables together). A statement that needs more fails with "needed more than the 128 MiB of memory its database may use", and the gadget is turned off. A result row is built in full before the 16 MiB result cap applies, so a row of many large values reaches the memory bound first.
- A statement that fails for its own reason (a constraint, a syntax error) keeps that error, even when the memory bound refused an allocation SQLite could do without. Only a failure out of memory turns the gadget off.

## Size and sizes

- A query whose result would exceed 16 MiB fails with "the result is larger than 16777216 bytes". A statement has at most 2 000 columns. A gadget can neither write nor read a single value over 16 MiB.
- A statement (not a migration) may be at most 1 MiB of SQL and compile to at most 16 384 instructions. Past that it fails with "the statement compiles to more than 16384 instructions or needs more memory than SQLite could get". A call's SQL text holds one statement. Several fail with "Multiple statements provided".
- The database file may grow to 256 MiB, and temporary tables may take 256 MiB more. A write past the bound fails with "database or disk is full", an ordinary statement error. A database that grew past the bound keeps its data and takes no new pages.
- The manifest sets the size with [storage.sql] max-size = "512 MiB": a whole number with KiB, MiB or GiB. The default is 256 MiB and the cap is 4 GiB. Below 1 MiB, or any other form, the manifest is refused. A larger value is held to 4 GiB with a console warning.
- Migrations may grow the file 16 MiB past the bound, or past the file's size if larger, so an update that adds a table still works. A migration that needs more fails the start.
- A write past the size bound inside a transaction: a statement that writes many rows fails alone and the transaction goes on. Any other write past the bound, and a COMMIT past it, rolls back the whole transaction. The gadget's COMMIT then fails with "cannot commit - no transaction is active". Check the result of COMMIT.
- An update that lowers max-size below the database's size starts the gadget, reads work, and writes that need new pages fail. The console says the database takes more than its manifest allows until the gadget deletes rows and runs VACUUM.

## Migrations

- Migrations a start has not yet run run in one transaction begun by the host (BEGIN IMMEDIATE) and committed. user_version counts the migrations that ran. A failing migration rolls back all migrations of that start. The next start runs them again.
- BEGIN, COMMIT, END and ROLLBACK in a migration file fail with "not authorized". SAVEPOINT, RELEASE and ROLLBACK TO work. A database whose user_version is negative or larger than the number of listed migrations does not open.
- Migrations run each time the gadget is turned on, before enable() runs, and already applied ones are skipped. Together they get 10 s. A migration that runs past that fails the start, and Settings shows "open the gadget's database: ... ran past the call's time limit".
- A migration may compile to at most 32 768 instructions and be 32 MiB long. Past the instructions the start fails with "the migration statement compiles to more than 32 768 instructions or needs more memory than SQLite could get".
- A migration file runs statement by statement. Once the start's time limit passes or the gadget is turned off, the next statement does not run. When the user turns the gadget off during its start, the migrations stop within about a second, and the start ends with "the gadget was turned off while it started" without an error record.
- An FTS5 table migration may take up to 300 s for its rebuild, as above.
- A file [storage.sql] may list no migration. The database then opens empty.

## Done when

The sql-storage section gives the time, memory, size and migration figures with their failure texts, and the manifest migrations section states that migrations run at each start before enable() and what happens at the limits.
