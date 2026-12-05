---
title: "Document the command rule limits, the opener names and the program that runs"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the command rule limits, the opener names and the program that runs

The command permission of a gadget has its own limits and rules, and the manifest page still says that the per-rule limits are not enforced. The GPUI build enforces them. Pages: src/content/docs/development/manifest.mdx (the command rule table, rows for timeout-ms-max, max-output-bytes and max-stdin-bytes around lines 355 to 357, and the caution aside "TODO: Per-rule limits are not enforced" with its comment around lines 396 to 406, which must be removed) and src/content/docs/development/interfaces/imports.mdx (the command section).

## Limits

- timeout-ms-max and max-output-bytes now cut the gadget's own values. The host's own limits are a timeout of at most 30 minutes (the default is 10 seconds) and at most 64 MiB of captured output per stream, with a default of 4 MiB per stream for stdout and for stderr. The output limit applies per stream, not to stdout and stderr together.
- max-stdin-bytes: a call with more stdin than the rule allows is refused as permission-denied. The host has no maximum for stdin.
- The install review and the gadget card show the limits of each rule as one line, for example "limited to 1 minute, 1 MiB of output per stream and 4 KiB of input", with the parts that do not apply left out. A rule that sets no limit below the host's own gets no line. Source: crates/torchsnap-core/src/gadget_install (permission groups) and the reviewbounds note.
- In a replace review, a raised limit lists the program as new. A lowered or equal limit changes nothing.

## Output may be incomplete

- A command that exits while a process it started still holds its stdout or stderr pipe no longer fails with a timeout. 500 ms after the exit the call returns the exit code (or signal) and the output read until then. The result has output-incomplete set in that case. Timeout means only that the call's own timeout passed.
- The host logs a warning on gadget.cap.command with the status incomplete-output.

## Which program runs

- The rule's program is resolved before each call, and the file it resolves to is what runs. argv[0] stays the name the rule gives.
- A #! script started through a symbolic link sees its resolved path in $0, not the link's path.
- A bare program name that the fixed PATH does not resolve fails with "spawn <name>: No such file or directory (os error 2)". A bare name whose only matches lack an execute bit fails the same way.

## Openers in command rules

- A rule may not name an opener, that is open, xdg-open or start, under any name. The check uses the base name, in any directory and in any case, so /usr/bin/open and OPEN are refused. Such a rule fails to parse with: Command rule N: the binary "<binary>" is an opener, which starts whatever application is registered for its argument; use [permissions.opener] open-path = true instead.
- A name that only contains one of them (openssl, startx, opener-tool) is accepted.
- At run time a call is refused with permission-denied when the file the program resolves to, after links are followed, is an opener: "<binary> resolves to the opener <path>; use the opener permission instead". A copy or hard link of an opener under another name is not detected.

## Done when

The rule table gives the three limits without "not enforced", the TODO aside is gone, the command section names the stdin refusal, the incomplete output, the resolved program and the opener rule.
