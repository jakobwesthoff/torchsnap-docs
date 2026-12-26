# Torchsnap Docs

This repository holds the documentation of
[Torchsnap](https://github.com/jakobwesthoff/torchsnap), the launcher you
drive with the keyboard. It is published at <https://docs.torchsnap.app>.
You'll work here when you fix or extend a page, or when you document a
change to Torchsnap.

The site is built with [Starlight](https://starlight.astro.build), the
documentation theme of [Astro](https://astro.build). The app itself lives
in the torchsnap repository, and the website at torchsnap.app in
[torchsnap-web](https://github.com/jakobwesthoff/torchsnap-web).

## How the site is built

Every page is an MDX file in `src/content/docs/`, Markdown that can also
use Starlight's components. `astro.config.mjs` defines the sidebar and
the site's settings. The landing page and the Impressum are plain Astro
pages in `src/pages/`.

[docs/documentation-writing-howto.md](docs/documentation-writing-howto.md)
says how we write and structure a page. It also covers the screenshots
and the components the pages use. Read it before your first
page.

Many pages show Rust code from the gadget SDK, the library a gadget
author writes against. A check compiles every one of these examples
against the SDK of a torchsnap checkout. That's why the repository needs
the torchsnap repository next to it, as the next section shows.

We record decisions as ADRs in `docs/adr/`, and open work as notes in
`todos/`, an [ntropy](https://github.com/jakobwesthoff/ntropy) vault.

## Which branch to work on

docs.torchsnap.app shows the documentation of the latest Torchsnap
release. The branch `main` holds that version, and every push to it
publishes the site. The branch `next` holds the documentation of
torchsnap's `main`, the version that isn't released yet. It is checked
on every push but never published.

> [!IMPORTANT]
> Document a change to Torchsnap on `next`. Pushed to `main`, the page
> would go live before the version it describes is released. Only a
> correction to the released documentation goes to `main`, and we merge
> `main` into `next` right after.

## Getting started

Every task in this repository runs through
[`just`](https://github.com/casey/just), and `just --list` shows the
recipes. Besides `just`, you need these tools:

- [Bun](https://bun.sh) installs the packages and runs the scripts.
- Node.js 26 runs the Astro command line tool, which Bun starts. With
  [nvm](https://github.com/nvm-sh/nvm), `nvm install` reads the version
  from `.nvmrc` and switches to it.
- A checkout of torchsnap in `../torchsnap` provides the gadget SDK for
  the check of the Rust examples. From a worktree of this repository,
  the check still looks next to the main working tree.
  `TORCHSNAP_DIR` points it elsewhere.
- Rust with the `wasm32-wasip2` target compiles the examples. The check
  uses the compiler that torchsnap's `rust-toolchain.toml` pins.
  `rustup toolchain install` in the torchsnap checkout installs it.

With these in place, two recipes start the site:

```sh
just install
just dev
```

`just install` installs exactly the package versions in `bun.lock`.
`just dev` starts a dev server on <http://localhost:4321> that reloads a
page when you save it.

> [!TIP]
> If you want to open the dev server from another device, you can put a tunnel in front of the
> dev server. One tool for that is
> [cloudflared](https://github.com/cloudflare/cloudflared):
> `cloudflared tunnel --url http://localhost:4321`. The dev server only
> answers to hosts in `allowedHosts` in `astro.config.mjs`, which has
> `.trycloudflare.com` already. For another tool, add its host there.

## Making a change

To change a page, edit its MDX file in `src/content/docs/`. Its path is
its address: `start/settings.mdx` is the page at `/start/settings/`.

To add a page, create the MDX file and add it to the sidebar in
`astro.config.mjs`. A few folders fill their sidebar group on their own,
such as `start/gadgets/`, and there the file alone is enough.

To add a Rust example, write it as a fenced `rust` block. The check
compiles it as code from a gadget's source file, with the SDK's prelude
in scope. A `check=<kind>` in the fence changes that, such as
`check=stmts` for statements from inside a function or `check=skip` for
a block that can't compile on its own. The writing guide lists all
kinds.

The scripts in `tools/` and the browser code in `src/` are TypeScript.
We recommend writing the test first, especially for a bug. `just test`
runs all tests, and `just test-coverage` shows what is still untested.

## Checking a change

`just fullcycle` runs every check we have. It installs the packages,
checks the formatting, runs the linter and the type checks, compiles the
Rust examples, runs the tests and builds the site. The build fails on an
internal link or anchor that points nowhere. External links aren't
fetched. The build prints no warning, so fix any new one.

Each step also has its own recipe, such as `just check-snippets` for the
Rust examples or `just lint`. Without a torchsnap checkout,
`SKIP_SNIPPET_CHECK=1` skips the examples.

After the checks, `just build` and `just preview` serve the built site on
<http://localhost:4321>. Look at the pages you changed, the search
dialog, and both the light and the dark theme in a browser.

## What the build writes

`just build` writes the static site to `dist/`, one `index.html` per
page. Next to the pages it writes the index behind the search dialog in
`pagefind/`, the sitemap, and everything in `public/`, such as the
favicons.

It also writes text versions of the documentation for language models:
`llms.txt`, `llms-full.txt` and a few sets for one topic each, such as
`_llms-txt/user-guide.txt`. `astro.config.mjs` defines the sets.

Absolute URLs in the output come from `site` in `astro.config.mjs`,
which is `https://docs.torchsnap.app`.

> [!IMPORTANT]
> If you change `compressHTML` in `astro.config.mjs`, check the
> `llms*.txt` files afterwards. With Astro's default whitespace handling,
> link titles and images in those files run into the following word.

## Favicons and the social card

The favicons and `public/og.png`, the card that link previews show for
every page, are generated and committed. Both come from
`src/assets/mascot-reading-1024.png`, the reading mascot. Regenerate
them only when their source changes, and commit the results:

- `just build-favicon` writes the favicons into `public/`.
- `just build-og` writes the social card.

Both recipes compress the images with
[oxipng](https://github.com/shssoichiro/oxipng) and fail without it on
your `PATH`.

The card is the docs version of the torchsnap.app card, which
`web/tools/build-og.tsx` in torchsnap-web builds. A design change to one
card usually needs the same change in the other.

## Publishing

The site runs on GitHub Pages under the custom domain
`docs.torchsnap.app`, set in the repository's Pages settings. The
workflow `.github/workflows/deploy.yml` runs `just fullcycle` on every
push to `main` or `next`, on pull requests and on manual runs. It
publishes `dist/` only from `main`.

On `main` the workflow skips the check of the Rust examples. `main` only
ever moves to a `next` that passed it, and after a release torchsnap's
`main` moves on to newer APIs that the released pages don't describe.

At a release, once torchsnap's `just release-publish` has finished,
fast-forward `main` to `next` and push it. That push publishes the
site:

```sh
git checkout main
git merge --ff-only next
git push origin main
git checkout next
```

If the fast-forward fails, a correction on `main` is missing from
`next`. Merge `main` into `next`, push `next`, and fast-forward again.
