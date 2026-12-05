---
title: "Document the command rule limits, the opener names and the program that runs"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the command rule limits, the opener names and the program that runs

The command permission of a gadget has its own limits and rules. `development/manifest.mdx` ("Command execution") now enforces the per-rule limits in its text (timeout 10 s by default and at most 30 minutes, 4 MiB output per stream and at most 64 MiB, `permission-denied` for too much stdin) and says that `open`, `xdg-open` and `start` cannot be a rule's `binary`, also by symbolic link. `development/interfaces/imports.mdx` ("Command") has `output_incomplete` with its 500 ms rule and `SpawnFailed` for a bare name that the `PATH` does not hold. What is left is below; check each fact against the code.

## Limits

- The output limit applies per stream, not to stdout and stderr together. The host has no maximum for stdin.
- The install review and the gadget card show the limits of each rule as one line, for example "limited to 1 minute, 1 MiB of output per stream and 4 KiB of input", with the parts that do not apply left out. A rule that sets no limit below the host's own gets no line. Source: `crates/torchsnap-core/src/gadget_install` (permission groups) and the reviewbounds note.
- In a replace review, a raised limit lists the program as new. A lowered or equal limit changes nothing.

## Output may be incomplete

- The host logs a warning on `gadget.cap.command` with the status `incomplete-output`. `Timeout` means only that the call's own timeout passed.

## Which program runs

- The rule's program is resolved before each call, and the file it resolves to is what runs. `argv[0]` stays the name the rule gives.
- A `#!` script started through a symbolic link sees its resolved path in `$0`, not the link's path.
- A bare name whose only matches lack an execute bit fails like a name no directory holds: "spawn <name>: No such file or directory (os error 2)".

## Openers in command rules

- The check uses the base name of the binary in any directory and in any case, so `/usr/bin/open` and `OPEN` are refused. A rule that names one fails to parse with: Command rule N: the binary "<binary>" is an opener, which starts whatever application is registered for its argument; use [permissions.opener] open-path = true instead.
- A name that only contains one of them (`openssl`, `startx`, `opener-tool`) is accepted.
- At run time a call is refused with `permission-denied` when the file the program resolves to, after links are followed, is an opener: "<binary> resolves to the opener <path>; use the opener permission instead". A copy or hard link of an opener under another name is not detected.

## Done when

The manifest page names the review line, the resolved program and the exact refusal texts of the opener rule, and the command section of the imports page names the stdin refusal.
