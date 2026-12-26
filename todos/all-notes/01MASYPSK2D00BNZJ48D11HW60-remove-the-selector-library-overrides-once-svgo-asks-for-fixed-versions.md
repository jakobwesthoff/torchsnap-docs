---
title: "Remove the selector library overrides once svgo asks for fixed versions"
kind: chore
component: project
status: blocked
impact: low
origin: upstream
---
# Remove the selector library overrides once svgo asks for fixed versions

`package.json` forces `css-select` to `^7.0.0` and `css-what` to `^8.1.0` through `overrides`. svgo 4.1.0, the newest release on 2026-12-26, asks for `css-select` 6 and `css-what` 7, and the advisories against those (and against the `domutils` 3 that `css-select` 6 brings) are only fixed in the newer majors. svgo therefore runs outside the versions it declares. Once it declares them itself, the overrides only hold versions back.

## What to do

1. Remove both entries from `overrides` in `package.json` and run `bun install`, which updates `bun.lock`.
2. Check that `bun audit` stays clean. svgo arrives on two paths, `astro > svgo` and `astro-icon > @iconify/tools > svgo`. `@iconify/tools` asks for svgo `^4.1.0` and would not pick up a svgo 5, so both paths need a fixed version.
3. Run `just fullcycle`.

## What was checked when the overrides went in

On 2026-12-26 the built site was identical with and without them, but the build probably never runs svgo, as the site has no local icons and no svgo setting. Old and new svgo gave the same output for 357 SVG files and for one sample with CSS selectors. Only one of those files has a `<style>` block, so the selector behaviour rests mostly on the sample.

## Relations

- Blocked by: a svgo release that depends on `css-select` 7 or newer and `css-what` 8.1.0 or newer, used by both Astro and `@iconify/tools`
