---
title: "State the raised minimum macOS version in the installation docs"
kind: docs
component: docs
origin: discussion
tags: [gpui-rewrite]
---
# State the raised minimum macOS version in the installation docs

Valid for the GPUI build, written on 2026-11-15. The GPUI build needs a higher minimum macOS version than 0.16.0. The installation page states only "Apple silicon", no minimum version, so it gets a requirement line, and the update feed protects older Macs from an update they cannot run. The number is not known yet. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

## Decision this rests on

- 2026-11-15, Jakob (round 2c, confirmed default): the macOS minimum is raised, and the feed protects old Macs from installing a build they cannot run.

Not settled: the version number. The release work names it. Do not guess it.

## What is true after the rewrite

- Torchsnap requires macOS X or later (X from the release work) on a Mac with Apple silicon.
- A Mac on an older macOS keeps running the last Torchsnap release it can run and is not offered the GPUI release by the updater. Whether the user sees a message about it is not decided.

## Pages that change

- `src/content/docs/start/installation.mdx`, section "macOS" (opens with "Torchsnap runs on Macs with Apple silicon. Macs with an Intel processor are not supported."): add the minimum version here.
- `src/content/docs/start/installation.mdx`, section "Updating": one sentence that Macs below the minimum are not offered the update, if the final behaviour is that way.
- The updater shows a release that needs a newer macOS than the Mac runs as its own phase to manual checks and never offers it for install (R8a note, `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/R8a-update-state-machine.md`). Automatic checks stay silent about it. This settles part of the open question above: a manual check tells the user. Describe the wording the window uses.
- Other pages that claim an OS version: `rg -n -i "macOS [0-9]|Sonoma|Sequoia|Tahoe|Ventura" src/content/docs` (none found on 2026-11-15, check again). Also check the README and the site's download area in torchsnap-web.

## Facts to verify before writing

- torchsnap: the deployment target in the build configuration and in the app bundle's `Info.plist` (`LSMinimumSystemVersion`), and how the feed marks the minimum version (`tools/release-feed`, `release.json`).

## Open edges

- The version number. Ask Jakob if the release notes do not name it.

## Settled by the release work (added 2026-11-15)

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `r1-minimum-macos.md`, `r4-feed-min-macos.md`. Torchsnap `gpui-rewrite` branch: commits `c2044f5c`, `5d3a8ca5`, `98f5390c`, `aadfec5a`; ADR 0088 (proposed in `72a7ac32`, check its final text).

- The number is known: the first GPUI release needs macOS 11.0 (Big Sur) or newer on Apple silicon. Measured on the release binary: its `minos` is 11.0 and it links system frameworks only. The Tauri build declared 10.13, which no arm64 Mac could run anyway. So the "Open edges" question about the number is answered, and the installation page line becomes "macOS 11 or newer".
- One source holds the number: `packaging/macos/min-macos`. It feeds the build's `MACOSX_DEPLOYMENT_TARGET` (`.cargo/config.toml` carries the same value), `LSMinimumSystemVersion` in the bundle, and `min_macos` in the update feed. `tools/verify-bundle` fails when binary, plist and file disagree.
- Feed: `release-feed --min-macos <dotted number, e.g. 11.0>` writes a top-level `min_macos`. It is one value for the newest release; entries in `releases` carry none. A Mac below it is shown "needs macOS X" by a manual check and is never offered the install (see the updater todo for the wording of the window).
- Not measured: a real start on Big Sur (needs real hardware; Apple silicon VMs run macOS 12 or newer guests, unverified). Do not claim Big Sur is tested; ask Jakob before the page names 11 if nobody has tried it.
- Raising the minimum later is an edit of `packaging/macos/min-macos` and `.cargo/config.toml`. That belongs in the contributor release docs (torchsnap README, "Releasing", and `docs/development.md`), not in the user docs.

## Relations

- Relates to: [Describe the app's own updater in the installation docs](01M7G86Z67TFP2XTA1DTWTXC9R-describe-the-apps-own-updater-in-the-installation-docs.md)
