# Writing a documentation page

This guide shows you how to write a page for docs.torchsnap.app, from the
first fact you check to the push. It covers who reads the pages, how a page is
built and how its sentences read, and then the site's mechanics: callouts,
adding a page, links, code examples and screenshots.

## Who reads the pages

The site has three parts, and each part has its own reader:

- **Getting Started** (`src/content/docs/start/`) is for people who use
  Torchsnap. They want to install it, open the launcher, change a setting or
  use a gadget.
- **Development** (`src/content/docs/development/`) is for developers who
  write a gadget in Rust. They know what Torchsnap does, but not how it works
  inside.
- **Control API** (`src/content/docs/control-api/`) is for people who drive
  Torchsnap from a script or another program.

All of them come with something they want to get done. A reader may follow a
page from the top like a how-to, or jump into any section and work through it,
so every section has to make sense on its own.

Write about what the reader does and sees. How Torchsnap works inside belongs
in the `docs/` folder of the torchsnap repository. When a gadget
author needs an internal detail to decide correctly, give its consequence and
leave out the mechanism: "Torchsnap remembers how many migrations it has
applied, so add new files at the end", not "the host stores a counter in
`PRAGMA user_version`".

## Before you write

A page is only useful if the reader can rely on it. So before you describe
something, take a look at how Torchsnap really does it. The
[torchsnap repository](https://github.com/jakobwesthoff/torchsnap) has the
answers: the default of a setting, its key, the label in the UI, the text of
an error. Trying it out in the running app works just as well.

It is worth checking even the things you are sure about, as the code may have
changed since you last saw it, and architecture notes can be out of date. If
there is something you can't check, please leave it off the page for now.

Work on the branch that matches the version you describe. `next` holds the
documentation of torchsnap's `main`, unreleased changes included. `main` is the
published site of the latest release and takes only corrections to it, which
you then merge into `next`.

If you plan a new page, share an outline with the maintainer first: the
sections with one line each, and the screenshots the page needs. That way you
don't write a page that has to be rearranged afterwards.

## How a page is built

The first sentences say what the page is about and what the reader gets from
it. Nothing comes before them: no status, no caveat, no history. Status and
coverage follow in a note (see [Callouts](#callouts)), phrased as what is
covered and what comes next. The Linux page opens like this:

```mdx
Torchsnap runs on Linux desktops, too. This page shows how to set it up
there: you give it a keyboard shortcut in your desktop, reach Settings and
Quit from the launcher, and let it start when you log in. The last sections
list what your desktop decides for Torchsnap.

<Aside type="note" title="The first Linux version">
The first Linux version of Torchsnap is tested mainly on GNOME with Wayland.
Tests on other desktops follow, and this page grows with them.
</Aside>
```

Each `##` section covers one topic. It says why the reader is here and leads to
the next one. A list dropped under a heading is not a section: give it a
sentence that says what the list is for.

Write each section from what the reader wants to do, then how to do it. Why
Torchsnap works that way comes after, in a note for the curious. On the Linux
page, "Opening the launcher with a shortcut" gives the steps, and the note
"Why the shortcut lives in your desktop" explains why Wayland needs it there.
A procedure is a numbered list, one action per step.

A section that documents settings, fields or commands opens with what they are
for and when the reader needs them. Then comes the table, then a sentence that
says what the example shows, then the example. Its heading names the thing in
words, `## SQL storage`, and the first sentence names the syntax,
`[storage.sql]`.

When something differs between environments, such as desktops or shells,
explain the general case first. Each environment then gets its own `###`
subsection, so another one can join later. Name an environment as an example,
never as the only one, and explain the reader's platform on its own terms, not
by comparison with a platform the reader may not use.

Name a limit where it applies, as a limit of the environment, with its reason.
Never promise what Torchsnap cannot control: "It is most likely the screen you
are working on, but Torchsnap cannot guarantee it."

When Torchsnap cannot do something the reader will look for, the page still
has a section for it that shows another way to get it done, such as starting
Torchsnap at login through the desktop's autostart settings.

On `next`, a page that others must link to before it has content may exist with
an "Under construction" note. Fill it in before `next` goes to `main`, so the
published site never shows one.

A page that leads on to several others ends with `## Next steps` and a grid of
link cards.

## Sentences and words

- Write in the second person, present tense and active voice. Name every
  actor: "Torchsnap checks the manifest", not "the manifest is checked".
- One idea per paragraph, two to five lines. Sentences of about 10 to 25
  words with one main clause, without nests of "which", "such as" and
  parentheses.
- Several rules in one paragraph become a list, one rule per item.
- Say what a thing is before what limits it.
- Explain a term the first time it appears, in plain words, or use the plain
  words instead. A field or mode is introduced before a sentence relies on it.
  If it is introduced further down, link to it.
- Let each sentence build on the one before, so the reader sees why it
  follows.
- Use Torchsnap's own terms, the same word for the same thing every time.
- Write UI labels in bold with their exact text, such as **Add Shortcut…**,
  and check them in the UI or its source first.
- Titles and headings use sentence case.
- No em dashes or en dashes, no marketing words, no filler. Restructure the
  sentence instead of swapping the dash for another mark.

## What stays off the page

Completeness is not the goal. Flow and the how-to matter more than having
every fact on the page, so leave out:

- How the operating system or the window manager behaves in general.
- History: how a feature came to be or what it did before. A fact from the
  past that still binds the reader, such as old versions that must keep
  working, goes into one callout that says what to keep working. A stopgap is
  described as the current state.
- Rare edge facts. Keep the one worth keeping in a note.
- Complete lists and counts of things that grow, such as gadgets, commands or
  platforms. Name a few as examples and link the page that lists them all.
- Facts another page owns. Each fact lives on one page, and the others link to
  it. When two pages cover the same ground, merge them and fix every link to
  the one that goes.

What you leave out on purpose goes into a todo, not onto the page. So does
debt you find in Torchsnap while you document it: the page describes the
current behaviour, and a todo in the torchsnap repository describes what should
change. File todos as `AGENTS.md` describes.

## Callouts

A callout is Starlight's `Aside` component. Pick its type by what it means for
the reader:

| Type | Use it for |
|---|---|
| `note` | Status and coverage after the opening, the technical why, an edge fact worth keeping |
| `tip` | A workaround or a recommendation |
| `caution` | A limit or a step that costs the reader when missed, and advice that should steer a decision, placed where the reader decides |
| `danger` | A security risk |

The title says when the callout matters to the reader, not what it is about
technically: "When the launcher does not open in the middle", not "Window
placement on GNOME 46".

```mdx
import { Aside } from '@astrojs/starlight/components';

<Aside type="tip" title="When the launcher does not open in the middle">
GNOME before version 47 places the launcher at the top left, below the top
bar. Switch on GNOME's setting for centring new windows to get it in the
middle.
</Aside>
```

## Adding a page to the site

A page is an MDX file under `src/content/docs/`, and its path is its URL:
`start/linux.mdx` is served at `/start/linux/`. A section's first page is its
`index.mdx`. Each page starts with its frontmatter:

```mdx
---
title: Installing on Linux
description: Download Torchsnap for Linux as an AppImage or a tarball, install it, update it and remove it.
sidebar:
  order: 3
---
```

`title` is the page's heading and its label in the sidebar. `description` is
one sentence on what the reader finds on the page, and link previews show it
with the title.

`sidebar` in `astro.config.mjs` lists the pages of most sections one by one,
so a new page there needs an entry at the place it should appear. Two folders
fill their sidebar group themselves: `start/gadgets/` and
`development/interfaces/`. There `sidebar.order` sorts the pages, lowest
first. In the other sections it has no effect. `sidebar.label` sets a sidebar
label that differs from the title.

The build also writes the pages as text files for language models:
`llms.txt`, `llms-small.txt`, `llms-full.txt`, and one file per set in
`_llms-txt/`. `customSets` in `astro.config.mjs` puts pages into sets by
path. Some sets take a whole folder, such as `start/**`. Others list their
pages one by one, as the Gadget API set does, so a new page directly under
`development/` is in no set until you add it to one.

Imports follow the frontmatter: Starlight's components first, then the site's
own components, then images. Their paths are relative to the page, with one
`../` per folder up to `src/`.

Starlight's components come from `@astrojs/starlight/components`:

- `Aside` for callouts.
- `Steps` around a numbered list for a procedure.
- `Tabs` and `TabItem` for one variant per platform. Tab groups with the same
  `syncKey`, such as `syncKey="os"`, switch together.
- `CardGrid` with `LinkCard`s for `## Next steps`.
- `Card`, `Badge` and `FileTree`.

Pages also use two of the site's own components from `src/components/`.
`Screenshot` is described under [Screenshots](#screenshots). `PlatformBadge`
shows a platform with its availability, and without `available` it reads
"coming soon":

```mdx
<div class="not-content flex flex-wrap gap-2 mb-4">
  <PlatformBadge os="mac" available />
  <PlatformBadge os="linux" />
  <PlatformBadge os="win" />
</div>
```

The hidden page `src/content/docs/style-reference.mdx`, served at
`/style-reference/`, shows the Starlight components as the site renders them.

## Links

Internal links are absolute paths with a trailing slash, such as
`[Installing on Linux](/start/installing-on-linux/)`. A link to a section adds
the anchor that Starlight makes from the heading:
`/start/linux/#starting-torchsnap-at-login`.

`just build` fails on an internal link or anchor that points nowhere, so a
renamed heading means fixing the links to it. External links are not checked.
The check knows only the docs pages. A link to an Astro page in `src/pages/`,
such as the landing page `/`, needs an entry in the `exclude` list of
`starlightLinksValidator` in `astro.config.mjs`.

Link where the reader needs to go on. A term links to the page that explains
it at its first mention in a section, a gadget to its page under
`/start/gadgets/`, and a third-party project such as
[TOML](https://toml.io/) at its first mention. The link text names what the
reader finds there, never "click here".

## Code, keys and MDX

A code block names its language on the fence. `title="manifest.toml"` puts a
file name above it. Names from the code, file names, commands and setting keys
go in inline code.

An example is short, shows one concept and uses realistic data: a quotes
gadget with real authors, a view called `EmojiGrid` rather than `MyView`. It
does exactly what the sentence before it says, so the manifest of a gadget
that only opens web links does not set `open-path = true`.

A key is a `<kbd>` element, and keys pressed together are joined with `+`:
`<kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>Space</kbd>`. When a shortcut differs
between platforms, say which platform each one belongs to.

In prose, MDX reads `{` as the start of a JavaScript expression and `<` as the
start of a tag. Inside inline code and code blocks both are plain text, so a
placeholder such as `${home}` or `<uid>` goes in backticks. Outside of code,
`{"${home}"}` prints the text as it stands. Inside backticks that form shows
its braces and quotes on the page.

## Checked code examples

`just check-snippets` compiles every Rust block of the pages for
`wasm32-wasip2` against the gadget SDK of the torchsnap checkout. It finds the
checkout next to this repository's main working tree, also from a worktree,
and `TORCHSNAP_DIR` names another one. `just fullcycle` runs the check. An
error names the page and the line on the page. Fix the example against the SDK
source, and never mark a block `skip` to silence an error that points at a real
mistake.

`check=` on the fence says how the block is compiled. The page does not show
it:

````md
```rust check=stmts
let theme: String = settings::get_or("theme", "dark".to_owned());
```
````

| Fence | The block holds | The check compiles it |
|---|---|---|
| `rust` or `rust check=items` | Functions, types and impls as in a gadget's source | As written, with the SDK prelude and the page's stubs in scope |
| `check=file` | A whole file such as `lib.rs` | As written, with nothing in scope, so a missing `use` is an error |
| `check=impl` | Methods from inside an `impl` block | Inside `impl ThisGadget { ... }` |
| `check=arm` | Match arms of `update` | Inside a `match` on `event: GadgetEvent<Command>`, with a catch-all arm after them |
| `check=stmts` | Statements from inside a function | Inside an `async fn`, so `?` and `.await` work |
| `check=manifest` | The `Cargo.toml` of the examples, on a `toml` fence | As the manifest of the checked crate. The site has exactly one. |
| `check=skip` | Code that cannot compile on its own | Not at all |

Mark a block `skip` only when it cannot compile on its own: a list of
signatures, an `impl` with `// ...` in it, a fragment whose types come from its
surroundings, or test code, which the check does not build. A `toml` or shell
block needs no mark, and `check=` on any language other than Rust fails the
check, the one manifest block aside.

The names an example takes from the gadget's own code, such as `ThisGadget`,
`Command` or `Note`, come from stub files in `tools/snippet-stubs/`. A stub
file is named after a page path with `/` written as `__`, and it serves every
page whose path starts with that name: `development__ui-kit.rs` serves all UI
kit pages. The longest match wins. A `.locals` file of the same name holds
`let` lines that open every `stmts` block of its pages, for the variables those
examples read. When an example needs a name, add it to the stub file rather
than bending the example.

Two `impl` or `arm` blocks on one page that define a method of the same name
need two types. Name the second in the fence, `check=impl on=SnippetsGadget`,
and define it in the stub file.

The `manifest` block takes the SDK by git from the Torchsnap repository, as a
reader's gadget does. The check swaps that source for the SDK in the checkout,
so the tag the block names need not exist yet. Any other way of naming the SDK
fails the check.

## Screenshots

Every screenshot is a pair, one in the light theme and one in the dark theme:
`<name>-light.png` and `<name>-dark.png` in `src/assets/screenshots/`, and UI
kit pictures in its `kit/` folder. The `Screenshot` component shows the one
that matches the site's theme:

```mdx
import Screenshot from '../../../components/Screenshot.astro';
import dmgDark from '../../../assets/screenshots/dmg-dark.png';
import dmgLight from '../../../assets/screenshots/dmg-light.png';

<Screenshot dark={dmgDark} light={dmgLight} alt="Torchsnap DMG installer window" maxWidth="400px" />
```

The component treats a screenshot as taken at twice its display size. Without
`maxWidth` it fills the width of the text column. Give a small window a
`maxWidth` so it shows smaller, as the DMG window above does. A screenshot
that spans the column, such as the launcher bar, needs none.

The alt text describes what the screenshot shows, not what it is:
`"Searching for 'ghost' showing the Ghostty application as a result"`, not
`"search screenshot"`.

The [torchsnap-web repository](https://github.com/jakobwesthoff/torchsnap-web)
has the tools that prepare a screenshot before it goes into this repository.
Run both steps in a checkout of it and give them absolute paths. First, the
trim recipe cuts the fully transparent margins:

```sh
just trim-image <input> <output>
```

Then a light screenshot of a macOS window with a translucent background is
flattened onto white. Dark screenshots stay as they are. This one runs in the
`web/` folder of the checkout:

```sh
cd web
bun -e "
import sharp from 'sharp';
const flat = await sharp('<path>').flatten({ background: { r: 255, g: 255, b: 255 } }).png().toBuffer();
await Bun.write('<path>', flat);
"
```

## Before you push

While you write, `just dev` serves the site on <http://localhost:4321>. Run
`just build` after every larger change, as it stops on MDX errors and broken
links.

A long page goes to review section by section. A section that passed is not
shown again.

`just fullcycle` is the quality gate: it installs, checks formatting, lints,
type-checks, compiles the code examples, runs the tests and builds the site. It
must pass, and the build prints no warning. Then `just preview` serves the
built site. Check the pages you changed, the search dialog, and both themes in
a browser.
