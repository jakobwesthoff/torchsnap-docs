---
title: "Document the size limits of gadget archives, directories and files"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the size limits of gadget archives, directories and files

Torchsnap checks the size of every file of a gadget before it reads it, both in an installed .torchsnap archive and in a gadget directory. A gadget that exceeds a limit does not install or does not load. `development/packaging.mdx` already says an installed archive may be at most 16 MiB, and `development/interfaces/imports.mdx` says `assets::read` fails over 32 MiB; the rest below is on no page (checked 2026-11-29). Pages: src/content/docs/development/packaging.mdx (the archive and install flow), src/content/docs/development/manifest.mdx (assets and the component), and src/content/docs/start/gadgets/installing.mdx (the refusal the user reads).

## Limits

- A file in the archive may decompress to at most 32 MiB (33554432 bytes). This covers assets, migrations and data files. The WASM component may decompress to at most 64 MiB. manifest.toml may be at most 1 MiB.
- The size measured is the size the archive declares for each entry. The limits hold at install and at every read. A header that declares more than the file holds counts as an oversized file.
- Installing an archive whose file declares more than the limit fails, and the error names the file: "gadget file <name> exceeds the N-byte decompressed size limit". An archive whose component decompresses past 64 MiB, or whose component entry is missing or fails its checksum, fails at install with the reason, not when the gadget first runs.
- A larger manifest.toml keeps the archive from opening. A larger component fails at activation.
- The same limits apply to a gadget in directory form, whatever its root (development, hand-placed user or system folder). A directory whose manifest.toml is larger than 1 MiB means the gadget does not load. Paths that are not regular files, such as a pipe, are refused instead of blocked on.
- assets::read over the limit fails with the io error "gadget file <path> exceeds the 33554432-byte decompressed size limit". Reading a regular file through the filesystem interface is capped at 16 MiB. A directory, FIFO, device or longer file returns the io error "not a regular file" or "the file is longer than the 16777216-byte read limit".
- The bundled gadgets are far below the limits: the largest component is 1.7 MB and the largest bundled file is 2.2 MB.

## Done when

The packaging page gives the three limits and the install failure text, the manifest page's assets and component parts name the same limits, and the install page describes the refusal the user sees.
