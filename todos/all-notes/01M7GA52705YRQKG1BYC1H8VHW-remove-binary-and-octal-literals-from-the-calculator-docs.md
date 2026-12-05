---
title: "Remove binary and octal literals from the calculator docs"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Remove binary and octal literals from the calculator docs

Valid for the GPUI build, written on 2026-11-15. The rewrite pins the calculator gadget's expression library `evalexpr` to 11.3.1 (MIT), because evalexpr 12.0.0 and later are AGPL-3.0-only and cannot ship in an MPL-2.0 app. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-evalexpr-calculator-licence.md` (branch `rw-evalexpr`, not merged when written).

## What is true after the rewrite

- Binary literals (`0b101`) and octal literals (`0o17`) no longer parse. The calculator shows an error for them. Hexadecimal literals (`0xff`) still work.
- The host (`torchsnap-core`) no longer depends on evalexpr, so the host licence story needs no evalexpr note.

## What disappears

- Any statement that the calculator accepts binary or octal literals.

## Pages that change

- `src/content/docs/start/gadgets/calculator.mdx`: on 2026-11-15 a search for `0b`, `0o`, hex and literals found no list of supported number literals, so probably no edit. Re-check against the final page, and if it lists literals, drop binary and octal and keep hexadecimal.
- Gadget author docs: the note says the torchsnap repository file `docs/api/gadget-development.md` (line 117) names `evalexpr` as an example third-party crate. That file is not in this repository. If the author pages here (`src/content/docs/development/`) reuse the example, add that evalexpr must stay at `=11.3.1` for licence reasons, or pick another example crate. A search for `evalexpr` in `src/content/docs` found nothing on 2026-11-15.

## Related todos in the torchsnap repository

The source note says two torchsnap todos assume evalexpr 13.x in places and need a check against the pin: `01KQZJDCAK7WZ8CPZSDSZN6C65-audit-and-slim-heavy-gadget-dependencies.md` and `01KMXPWE88DKQYKBMCPRQQ8GSK-support-percentage-syntax-in-calculator-expressions.md`. They are not docs work, so this todo only names them.

## Screenshots

None.
