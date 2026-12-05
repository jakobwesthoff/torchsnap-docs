---
title: "Decide whether the mascot draw rules go on the Settings page"
kind: docs
component: docs
status: needs-discussion
origin: implementation
tags: [gpui-rewrite]
---
# Decide whether the mascot draw rules go on the Settings page

`start/settings.mdx` ("Seasonal costumes", written 2026-12-03) lists the five occasions with their dates and says that a share of the launches shows a costume for the occasion. It names no shares and no draw rules. Whether the rules below belong in the public docs is a wording choice for Jakob. The note they come from records them as facts, not as a request to publish them.

Checked on 2026-12-03 against `assets/mascot/occasions.json`: the order and the shares (full moon 90%, New Year 90%, Christmas 40%, Halloween 40%, Easter 40%) and the condition names. The rest comes from the note `rw-l1-seasonal-mascots.md` of 2026-11-15 and was not read in the code again.

The draw has two layers:

- Occasions whose condition holds are walked in the order of `occasions.json`. Each takes its share of the launches still left. A full-moon night at Christmas splits 90 / 4 / 6 (full moon / Christmas / all-year). On New Year's Eve it splits 90 / 9 / 1.
- An occasion whose pool has no eligible mascot passes its share down, for example when it has only non family-friendly mascots and those are switched off. If no occasion is picked, the all-year pool is used.
- Inside a pool the draw picks a character uniformly, then one of its variants. A character with nine costumes shows as often as one with one, and a family-friendly and non family-friendly pair of one character never doubles it.
- The last 20 shown characters are remembered. The draw leaves out the most recent ones of the chosen pool, but fewer than half of its characters (pool of 3: 1 left out, pool of 5: 2, pool of 1 or 2: none).
- `original` is always in the all-year pool. Seasonal groups show only on their occasion. A mascot may name further seasonal groups to join them as well.

Night and twilight for the full-moon occasion:

- They come from civil twilight at the approximate location of the system time zone: night is the sun below -6 degrees, twilight is between -0.833 and -6 degrees.
- Zones without a location entry (`UTC` included) and a system that reports no zone use fixed windows: night 19:00 to 06:00, twilight the 35 minutes before 19:00 and after 06:00.
- Polar day has neither night nor twilight. Polar night is night all day.

Gadget authors see none of this. The data files are the mascot repository's export plus the occasions file, and a new kind of timing needs a condition in the code.

## Screenshots

An optional launcher screenshot with a seasonal mascot (for example Halloween) for the "Seasonal costumes" section, light and dark. Not required.
