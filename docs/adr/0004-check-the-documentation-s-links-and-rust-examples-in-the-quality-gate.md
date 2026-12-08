# 4. Check the documentation's links and Rust examples in the quality gate

Date: 2026-12-08

## Status

Accepted

## Context

The pages link to each other and to anchors inside each other, and they
show about a hundred Rust examples of the gadget SDK. Neither was
checked. A moved heading breaks the links to it without a warning, and
an example that names a function or a field the SDK no longer has stays
on the page until a reader fails to copy it.

## Decision

`just fullcycle` fails on a broken internal link or anchor, through the
`starlight-links-validator` plugin of the Starlight build. External
links are not fetched.

`just check-snippets` compiles every Rust block of `src/content/docs`
for `wasm32-wasip2` against the SDK of a torchsnap checkout
(`TORCHSNAP_DIR`, default `../torchsnap`). `tools/check-snippets.ts`
writes one module per block into a scratch crate in `.snippet-check/`
and runs `cargo check` on it. `just fullcycle` runs the recipe.

The deploy workflow checks out torchsnap's `main` into `.torchsnap`,
installs the toolchain its `rust-toolchain.toml` pins and sets
`TORCHSNAP_DIR`. It skips the snippet check on pushes to this
repository's `main` by setting `SKIP_SNIPPET_CHECK`, which
`check-snippets` honours. `main` is only fast-forwarded to a `next`
that passed, and after a release torchsnap's `main` moves on to newer
APIs, so checking `main` against it would fail for the wrong reason.
Pushes to `next` and pull requests run the check.

A fence says how its block is compiled with `check=<kind>` in its meta
(`items`, `file`, `impl`, `arm`, `stmts`, `manifest`, `skip`). A block
without it is checked as `items`. The kinds, and the stub files that
stand in for the gadget's own names, are in
`docs/documentation-writing-howto.md`.

## Consequences

- A new example is compiled unless its author marks it `skip`, so a
  wrong API call fails the gate before it reaches the page.
- The gate needs a torchsnap checkout and Rust with the `wasm32-wasip2`
  target. Locally the checkout is the `torchsnap` directory next to
  the main working tree of this repository, also from a worktree, unless
  `TORCHSNAP_DIR` says otherwise. The workflow provides both.
- A change to this repository's `main` is not compiled against any SDK.
  It was checked on `next` before the fast-forward.
- An SDK change that breaks an example fails the docs gate. The docs
  branch `next` follows torchsnap's `main` (ADR 0003), so the checkout
  must be on the matching revision.
- Examples that cannot compile on their own, and the tests of the
  tutorial, are marked `skip` and stay unchecked.
- Examples take the names of the gadget's own code from stub files. A
  stub that drifts from the real type can hide a mistake in an example.
