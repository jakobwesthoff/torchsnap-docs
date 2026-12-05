---
title: "Describe the author tool cargo torchsnap build and pack for gadgets"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Describe the author tool cargo torchsnap build and pack for gadgets

One command builds, stamps and packs a gadget, so authors no longer run a separate stamping script. The tool replaces the old stamp step, and its checks are the same ones the host runs when it loads the gadget. Pages: src/content/docs/development/packaging.mdx and src/content/docs/development/your-first-gadget.mdx (the build step), and the install instructions of the start/gadgets pages where a build is named.

## Install and use

- Install with cargo install --git https://github.com/jakobwesthoff/torchsnap torchsnap-gadget-tool. The binary is cargo-torchsnap, so cargo runs it as cargo torchsnap. A crates.io release is not made yet.
- `cargo torchsnap build [<dir>]` builds the gadget in <dir> (default: the current directory). <dir> holds Cargo.toml and manifest.toml. The result is <dir>.torchsnap beside the directory, so gadgets/mygadget becomes gadgets/mygadget.torchsnap.
- `cargo torchsnap pack [<dir>]` runs only the manifest check and the packing for an already built gadget. It runs no cargo, and it stops when the component is missing at the path gadget.wasm names ("build the gadget with cargo torchsnap build first") and when api or level is one the tool's Torchsnap refuses.
- `just package-gadget <name>` runs pack, and `just build-gadget <name>` runs build, for gadgets/<name>.

## Steps of build, in this order, nothing written before the manifest check passes

1. Read the gadget API from the torchsnap-gadget-sdk the gadget resolves (cargo metadata, and the package line of the SDK's wit/torchsnap-gadget.wit). A gadget outside the repository gets the number of the SDK it builds with.
2. Write api = "<major>.<minor>" into [gadget], and level = 1 when the manifest has no level. A level the manifest declares stays. The edit keeps comments and key order. Running it again changes nothing.
3. Check the stamped manifest with the same rules Torchsnap applies at install and enable. Whatever Torchsnap refuses stops the build with the same words, for example an invalid version, a path that leaves the gadget, an unknown permission key, SQL storage without its table, a prefixes key, and an API or level the tool's Torchsnap does not support: "built for gadget API 0.9, this Torchsnap needs 0.11, rebuild the gadget against the current SDK", or for a newer one, "update Torchsnap". Warnings the host would print in the gadget's console (an unknown key, a database size above the cap) print as "warning: ..." and do not stop the build.
4. cargo build --release --target wasm32-wasip2 for the gadget's crate, then copy the component cargo reports to the path gadget.wasm names. Directories below that path are created.
5. Pack every file under <dir> except target/, Cargo.toml, Cargo.lock, src/, .gitignore and .git/ at the top of the directory, and any *.torchsnap file at any depth.

## Requirements and output

- The crate needs crate-type = ["cdylib"] in [lib]. Without a component that cargo reports, the build says so.
- The target wasm32-wasip2 must be installed: rustup target add wasm32-wasip2.
- Errors read "error: <outer>: <inner>" on stderr, and the exit status is 1.
- The archive bytes are the same for the same files, since timestamps are fixed and members are sorted.
- A gadget built any other way must have api set by hand. The old text "just build-gadget writes the field" applies only to the repository recipes.

## Done when

The packaging page and the first-gadget page name the install command, build and pack, the steps, the requirements and the error format, and no page says to run a stamp script.
