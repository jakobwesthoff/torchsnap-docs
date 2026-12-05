---
title: "Document the seasonal mascot occasions and the mascot draw"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the seasonal mascot occasions and the mascot draw

Valid for the GPUI build, written on 2026-11-15. The rules part of the seasonal mascots (L1) defines which Snappy appears when. The Settings page only says Snappy picks a random costume, "including seasonal outfits". Users can now be told when seasonal mascots show and how often. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-l1-seasonal-mascots.md` (branch `rw-l1`, not merged when written).

## What is true after the rewrite

Occasions and their windows, in the user's local wall clock time:

| Occasion | Window |
|---|---|
| Halloween | October 24 to 31 |
| Christmas | December 20 to 26 |
| New Year | December 31, 20:00 to January 1, 12:00 |
| Easter | Good Friday to Easter Monday (Easter Sunday by the Anonymous Gregorian algorithm) |
| Full-moon night | the nearest full moon is at most 1 day away (rounded, so up to 1.5 days) and it is twilight or night |

Night and twilight:

- They come from civil twilight at the approximate location of the system time zone: night is the sun below -6 degrees, twilight is between -0.833 and -6 degrees.
- Zones without a location entry (`UTC` included) and a system that reports no zone use fixed windows: night 19:00 to 06:00, twilight the 35 minutes before 19:00 and after 06:00.
- Polar day has neither night nor twilight. Polar night is night all day.

The draw:

- It has two layers. Occasions whose condition holds are walked in a fixed order. Each takes a share of the launches still left: full moon 90%, New Year 90%, Christmas, Halloween and Easter 40% each. A full-moon night at Christmas splits 90 / 4 / 6 (full moon / Christmas / all-year). On New Year's Eve it splits 90 / 9 / 1.
- An occasion whose pool has no eligible mascot passes its share down, for example when it has only non family-friendly mascots and those are switched off. If no occasion is picked, the all-year pool is used.
- Inside a pool the draw picks a character uniformly, then one of its variants. A character with nine costumes shows as often as one with one, and a family-friendly and non family-friendly pair of one character never doubles it.
- The last 20 shown characters are remembered. The draw leaves out the most recent ones of the chosen pool, but fewer than half of its characters (pool of 3: 1 left out, pool of 5: 2, pool of 1 or 2: none).
- `original` is always in the all-year pool. Seasonal groups show only on their occasion. A mascot may name further seasonal groups to join them as well.

Gadget authors see none of this. The data files are the mascot repository's export plus the occasions file, and a new kind of timing needs a condition in the code.

## Pages that change

- `src/content/docs/start/settings.mdx`, "Snappy the mascot": the row **Let Snappy do Cosplay** says "random costume from over 150 hand-drawn variants ... seasonal outfits". Add a short subsection or note for the occasions (the table above, without the share numbers unless Jakob wants them public) and that **Enable non family-friendly mascots** also filters seasonal variants. Check the variant count against the final export (`src/derived/mascots.json` in torchsnap) before keeping "over 150".
- Whether the share numbers, the twilight rule and the no-repeat memory belong in public docs is a wording choice for the docs writer. The note records them as facts, not as a request to publish them all.

## What disappears

Nothing. The random draw described today becomes a described draw with occasions.

## Screenshots

An optional launcher screenshot with a seasonal mascot (for example Halloween) for the new subsection, light and dark. Not required.

## Added on 2026-11-15 from the launcher port (batch 4)

Source note `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-l2-seasonal-mascots.md` (torchsnap branch `rw-l2`, head `f56d39b4`, merged into `gpui-rewrite`). Check against the merged code. Settings that change the mascot live are in the todo `Document the live mascot settings and the mascot info easter egg`.

- The GPUI launcher draws costumes like the React one. On Halloween, Christmas, Easter, New Year and full-moon nights the occasion's costumes take their share of the launches (order and shares from `occasions.json`), the rest draws from the all-year pool.
- The launcher draws its mascot when it opens (torchsnap ADR 0027), so the time of opening decides the occasions. Hiding records the shown character in the recent list and drops the image. The character on screen is remembered (up to 20) and left out of the next draws while the pool is large enough.
- A mascot shown with `randomMascots` off is the plain `original` and is not remembered.
- The time zone of the system decides night and twilight (fallback 19:00 to 06:00 when the zone is unknown). The checks use the local clock at the moment the launcher opens, so a costume always matches the time of opening.
- The dev-only debug panel of the React launcher is not ported, so nothing in the docs may point to it.
