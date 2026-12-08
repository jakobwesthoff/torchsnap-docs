// Compile-checks the Rust examples of the documentation pages.
//
// Every ```rust block in src/content/docs/**/*.mdx becomes one module of
// a scratch crate, and `cargo check --target wasm32-wasip2` runs over the
// crate against the gadget SDK of a torchsnap checkout. The crate and its
// build directory live in `.snippet-check/` (gitignored) and are reused
// between runs: files are rewritten only when their content changed, so
// cargo recompiles just the modules that differ.
//
// A fence says how its block is checked with `check=<kind>` in the fence
// meta. docs/documentation-writing-howto.md, "Checked code examples",
// describes the kinds for page authors.

import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// =========================================================
// Extracting fenced blocks
// =========================================================

/**
 * How a block is compiled.
 *
 * - `file`: verbatim, as a module of its own. Nothing is imported for it,
 *   so a missing `use` is an error, as it is for a reader who copies the
 *   file.
 * - `items`: functions, types and impls that sit in a gadget's source.
 *   The SDK prelude and the stand-ins for the gadget's own types are in
 *   scope.
 * - `impl`: methods and associated items from the inside of an
 *   `impl` block, wrapped in `impl ThisGadget { ... }`. The page's stubs
 *   define `ThisGadget` as the gadget's own type, and `on=<Type>` in the
 *   fence names another one.
 * - `arm`: match arms of a gadget's `update`, wrapped in a `match` on
 *   `event: GadgetEvent<Command>` with a catch-all arm after them, inside
 *   a method of `ThisGadget` that returns `Cmd<Command>`.
 * - `stmts`: statements from the inside of a function, wrapped in an
 *   `async fn` whose error type takes any `Display` error, so `?` and
 *   `.await` work. The same names are in scope as for `items`.
 * - `manifest`: the Cargo.toml the checked crate takes its dependencies
 *   from. At most one block may have it.
 * - `skip`: shown but not compiled.
 */
export const CHECK_KINDS = ["file", "items", "impl", "arm", "stmts", "manifest", "skip"] as const;
export type CheckKind = (typeof CHECK_KINDS)[number];

/** The kind of a Rust block whose fence has no `check=`. */
export const DEFAULT_KIND: CheckKind = "items";

export interface Block {
  /** Path of the page, relative to the repository root. */
  file: string;
  /** 1-based line of the opening fence. */
  line: number;
  lang: string;
  meta: string;
  /** The block's lines with the fence's indentation removed. */
  code: string;
}

/** An unknown `check=` value, reported with the place of the fence. */
export class FenceError extends Error {}

export function extractBlocks(source: string, file: string): Block[] {
  const blocks: Block[] = [];
  const lines = source.split("\n");
  let open: { indent: string; ticks: number; block: Block; body: string[] } | null = null;

  lines.forEach((text, index) => {
    if (open) {
      // A fence closes on a line of at least as many backticks as opened
      // it and nothing else, which lets a longer fence quote a shorter one.
      const closing = /^\s*(`{3,})\s*$/.exec(text);
      if (closing && closing[1].length >= open.ticks) {
        open.block.code = open.body.join("\n");
        blocks.push(open.block);
        open = null;
        return;
      }
      open.body.push(
        text.startsWith(open.indent) ? text.slice(open.indent.length) : text.trimStart(),
      );
      return;
    }
    const opening = /^(\s*)(`{3,})\s*([\w+-]*)\s*(.*)$/.exec(text);
    if (opening) {
      open = {
        indent: opening[1],
        ticks: opening[2].length,
        block: { file, line: index + 1, lang: opening[3], meta: opening[4], code: "" },
        body: [],
      };
    }
  });
  return blocks;
}

/** The `check=` kind in a fence's meta, or null when it has none. */
export function parseCheckKind(meta: string, where: string): CheckKind | null {
  // A quoted title may contain anything, `check=` included.
  const unquoted = meta.replace(/"[^"]*"|'[^']*'/g, "");
  const found = /(?:^|\s)check=(\S*)/.exec(unquoted);
  if (!found) return null;
  if (!(CHECK_KINDS as readonly string[]).includes(found[1])) {
    throw new FenceError(
      `${where}: unknown check=${found[1]}, expected one of ${CHECK_KINDS.join(", ")}`,
    );
  }
  return found[1] as CheckKind;
}

export interface Snippet extends Block {
  kind: CheckKind;
  /**
   * The type an `impl` or `arm` block belongs to, from `on=<Type>` in
   * the fence. Two blocks that define the same method need two types,
   * as inherent methods of one type may not repeat.
   */
  target: string;
}

export const DEFAULT_TARGET = "ThisGadget";

/** The `on=` type of a fence, or the default. */
export function parseTarget(meta: string): string {
  const unquoted = meta.replace(/"[^"]*"|'[^']*'/g, "");
  return /(?:^|\s)on=(\w+)/.exec(unquoted)?.[1] ?? DEFAULT_TARGET;
}

/**
 * The Rust blocks of a page with their kinds. Other languages are never
 * compiled, so a `check=` on them is rejected as a likely typo.
 */
export function rustSnippets(blocks: Block[]): Snippet[] {
  const snippets: Snippet[] = [];
  for (const block of blocks) {
    const where = `${block.file}:${block.line}`;
    const kind = parseCheckKind(block.meta, where);
    const isRust = block.lang === "rust" || block.lang === "rs";
    const isManifest = block.lang === "toml" && kind === "manifest";
    if (kind !== null && !isRust && !isManifest) {
      throw new FenceError(`${where}: check= applies to rust blocks and one toml manifest only`);
    }
    if (isRust)
      snippets.push({ ...block, kind: kind ?? DEFAULT_KIND, target: parseTarget(block.meta) });
    if (isManifest) snippets.push({ ...block, kind: "manifest", target: DEFAULT_TARGET });
  }
  return snippets;
}

// =========================================================
// Generating the scratch crate
// =========================================================

/** The module name of a snippet, unique per page and fence line. */
export function moduleName(snippet: Snippet): string {
  const page = snippet.file
    .replace(/^src\/content\/docs\//, "")
    .replace(/\.mdx?$/, "")
    .replace(/[^A-Za-z0-9]+/g, "_")
    .toLowerCase();
  return `${page}_l${snippet.line}`;
}

// Lints that fire on every example: a snippet defines things it never
// calls. Everything else stays a diagnostic.
const ALLOW = "#![allow(unused, dead_code)]";
const PRELUDE = "use torchsnap_gadget_sdk::prelude::*;";

/**
 * The stand-ins for a page's own names live in
 * `tools/snippet-stubs/<name>.rs`, where `<name>` is a page path
 * without `src/content/docs/` and extension, `/` written as `__`.
 * A stub file serves every page whose name starts with its own, so
 * `development__ui-kit.rs` covers the UI kit pages. The longest match
 * wins. Returns null for a page without one.
 */
export function stubsFor(snippet: Snippet, available: string[]): string | null {
  const page = pageName(snippet.file).replaceAll("/", "__");
  const matches = available.filter((name) => page.startsWith(name));
  matches.sort((a, b) => b.length - a.length);
  return matches[0] ?? null;
}

function pageName(file: string): string {
  return file.replace(/^src\/content\/docs\//, "").replace(/\.mdx?$/, "");
}

/**
 * What a page's stubs add to a module: the stub file's name, and the
 * `let` lines of `<name>.locals` that open every `stmts` function of the
 * page. Examples read variables of the function they sit in, and a
 * module-level constant cannot stand in for one because a `let` of the
 * same name would then try to match against it.
 */
export interface Stubs {
  name: string;
  locals: string;
}

/** The module of a stub file in the scratch crate. */
export function stubModule(name: string): string {
  return `stubs_${name.replace(/[^A-Za-z0-9]+/g, "_").toLowerCase()}`;
}

/**
 * The source of a snippet's module. The header and the wrapper opening
 * share line 1 with nothing of the example, so line N of the module is
 * line N-1 of the block and `mapDiagnostics` can point back at the page.
 */
export function renderModule(snippet: Snippet, stubs: Stubs | null): string {
  const scope = `${PRELUDE}${stubs ? ` use crate::${stubModule(stubs.name)}::*;` : ""}`;
  const locals = (stubs?.locals ?? "").replaceAll(/\s*\n\s*/g, " ").trim();
  switch (snippet.kind) {
    case "file":
      return `${ALLOW}\n${snippet.code}\n`;
    case "items":
      return `${ALLOW} ${scope}\n${snippet.code}\n`;
    case "impl":
      return `${ALLOW} ${scope} impl ${snippet.target} {\n${snippet.code}\n}\n`;
    case "arm":
      return `${ALLOW} ${scope} impl ${snippet.target} { fn update_arms(&mut self, event: GadgetEvent<Command>) -> Cmd<Command> { match event {\n${snippet.code}\n_ => Cmd::none() } } }\n`;
    case "stmts":
      return `${ALLOW} ${scope} async fn snippet() -> Result<(), crate::support::Error> {${locals ? ` ${locals}` : ""}\n${snippet.code}\n;\n#[allow(unreachable_code)] Ok(())\n}\n`;
    default:
      throw new Error(`${snippet.kind} blocks have no module`);
  }
}

/** The git source the pages take the SDK from, as a reader's gadget does. */
const SDK_GIT = "https://github.com/jakobwesthoff/torchsnap";

/**
 * An SDK dependency on `SDK_GIT` up to the end of its source: the URL and
 * the tag, branch or revision that may follow it.
 */
const SDK_FROM_GIT = new RegExp(
  `(torchsnap-gadget-sdk\\s*=\\s*\\{\\s*)git\\s*=\\s*"${SDK_GIT.replaceAll(".", "\\.")}"(?:\\s*,\\s*(?:tag|branch|rev)\\s*=\\s*"[^"]*")?`,
  "g",
);

/**
 * The checked crate's Cargo.toml: the manifest block of the pages with
 * the SDK's git source replaced by the SDK of the torchsnap checkout, so
 * cargo fetches nothing and the tag the page names need not exist yet.
 * The empty `[workspace]` keeps cargo from attaching the crate to a
 * workspace further up the directory tree.
 */
export function renderManifest(manifest: string, sdkDir: string): string {
  const depends = /^\s*\[dependencies\]/m.test(manifest);
  if (!depends) throw new Error("the manifest block has no [dependencies] table");
  const pointed = manifest.replaceAll(SDK_FROM_GIT, `$1path = "${sdkDir}"`);
  if (pointed === manifest) {
    throw new Error(`the manifest block has no gadget-sdk git dependency on ${SDK_GIT}`);
  }
  return `${pointed.trimEnd()}\n\n[workspace]\n`;
}

export function renderLib(modules: string[], stubModules: string[]): string {
  return ["support", ...stubModules, ...modules].map((name) => `mod ${name};`).join("\n") + "\n";
}

// =========================================================
// Reporting
// =========================================================

/**
 * Rewrites the `--> src/<module>.rs:L:C` locations in cargo's output to
 * `<page>:L:C`, so a diagnostic names the line of the page to edit.
 */
export function mapDiagnostics(
  output: string,
  places: Map<string, { file: string; line: number }>,
): string {
  return output.replaceAll(/src\/(\w+)\.rs:(\d+):(\d+)/g, (whole, name, line, column) => {
    const place = places.get(name);
    if (!place) return whole;
    return `${place.file}:${place.line + Number(line) - 1}:${column}`;
  });
}

// =========================================================
// Running
// =========================================================

function rustFiles(dir: string): string[] {
  return existsSync(dir) ? readdirSync(dir).filter((name) => name.endsWith(".rs")) : [];
}

function readIfExists(path: string): string {
  return existsSync(path) ? readFileSync(path, "utf8") : "";
}

function pages(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return pages(path);
    return entry.name.endsWith(".mdx") ? [path] : [];
  });
}

/** Writes a file only when its content differs, to keep cargo's mtimes. */
function writeIfChanged(path: string, content: string): void {
  if (existsSync(path) && readFileSync(path, "utf8") === content) return;
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

export interface CheckOptions {
  root: string;
  torchsnapDir: string;
  /** Report success without compiling anything. */
  skip?: boolean;
}

/**
 * The `torchsnap` directory next to the main working tree of this
 * repository. In a linked worktree `../torchsnap` would name a sibling
 * of the worktree, which holds no checkout, so the main tree is found
 * through git's common directory (`<main tree>/.git`).
 */
export function siblingOfMainTree(commonDir: string): string {
  return resolve(commonDir, "..", "..", "torchsnap");
}

export function main(options: CheckOptions): number {
  const { root, torchsnapDir } = options;
  if (options.skip) {
    console.log("check-snippets: skipped by SKIP_SNIPPET_CHECK");
    return 0;
  }
  const sdkDir = join(torchsnapDir, "gadgets", "gadget-sdk");
  if (!existsSync(join(sdkDir, "Cargo.toml"))) {
    console.error(
      `check-snippets: no gadget SDK at ${sdkDir}. Point TORCHSNAP_DIR at a torchsnap checkout.`,
    );
    return 2;
  }

  const snippets = pages(join(root, "src/content/docs"))
    .sort()
    .flatMap((path) => {
      const file = relative(root, path);
      return rustSnippets(extractBlocks(readFileSync(path, "utf8"), file));
    });
  const manifests = snippets.filter((snippet) => snippet.kind === "manifest");
  if (manifests.length !== 1) {
    console.error(
      `check-snippets: expected one toml block with check=manifest, found ${manifests.length}`,
    );
    return 2;
  }

  const crateDir = join(root, ".snippet-check");
  const here = dirname(fileURLToPath(import.meta.url));
  const stubDir = join(here, "snippet-stubs");
  const stubNames = rustFiles(stubDir).map((name) => name.replace(/\.rs$/, ""));
  const places = new Map<string, { file: string; line: number }>();
  const modules: string[] = [];
  for (const snippet of snippets) {
    if (snippet.kind === "manifest" || snippet.kind === "skip") continue;
    const name = moduleName(snippet);
    const stubName = stubsFor(snippet, stubNames);
    const stubs = stubName
      ? { name: stubName, locals: readIfExists(join(stubDir, `${stubName}.locals`)) }
      : null;
    places.set(name, { file: snippet.file, line: snippet.line });
    modules.push(name);
    writeIfChanged(join(crateDir, "src", `${name}.rs`), renderModule(snippet, stubs));
  }

  const stubModules = stubNames.map(stubModule);
  for (const name of stubNames) {
    writeIfChanged(
      join(crateDir, "src", `${stubModule(name)}.rs`),
      readFileSync(join(stubDir, `${name}.rs`), "utf8"),
    );
  }

  // Modules of earlier runs, for fences that moved or were removed.
  for (const entry of rustFiles(join(crateDir, "src"))) {
    const name = entry.replace(/\.rs$/, "");
    if (name !== "lib" && name !== "support" && !places.has(name) && !stubModules.includes(name)) {
      rmSync(join(crateDir, "src", entry));
    }
  }

  writeIfChanged(
    join(crateDir, "src", "support.rs"),
    readFileSync(join(here, "snippet-support.rs"), "utf8"),
  );
  writeIfChanged(join(crateDir, "src", "lib.rs"), renderLib(modules, stubModules));
  writeIfChanged(join(crateDir, "Cargo.toml"), renderManifest(manifests[0].code, sdkDir));

  // The toolchain pin and the lockfile of the gadget workspace keep the
  // check on the compiler and on the dependency versions the gadgets
  // build with. The lockfile is a starting point only: cargo extends it
  // for what the pages use beyond the workspace.
  writeIfChanged(
    join(crateDir, "rust-toolchain.toml"),
    readFileSync(join(torchsnapDir, "rust-toolchain.toml"), "utf8"),
  );
  const lock = join(crateDir, "Cargo.lock");
  const workspaceLock = join(torchsnapDir, "gadgets", "Cargo.lock");
  if (!existsSync(lock) && existsSync(workspaceLock)) {
    writeFileSync(lock, readFileSync(workspaceLock));
  }

  const result = spawnSync("cargo", ["check", "--target", "wasm32-wasip2", "--color", "never"], {
    cwd: crateDir,
    encoding: "utf8",
    env: {
      ...process.env,
      CARGO_TARGET_DIR: process.env.CARGO_TARGET_DIR ?? join(crateDir, "target"),
    },
  });
  const report = mapDiagnostics(`${result.stdout}${result.stderr}`, places);
  if (result.status !== 0) {
    console.error(report);
    console.error(`check-snippets: ${modules.length} snippets checked, compilation failed`);
    return 1;
  }
  console.log(`check-snippets: ${modules.length} snippets compile`);
  return 0;
}

if (import.meta.main) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const git = spawnSync("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], {
    cwd: root,
    encoding: "utf8",
  });
  const fallback =
    git.status === 0 ? siblingOfMainTree(git.stdout.trim()) : resolve(root, "../torchsnap");
  const torchsnapDir = resolve(root, process.env.TORCHSNAP_DIR ?? fallback);
  process.exit(main({ root, torchsnapDir, skip: Boolean(process.env.SKIP_SNIPPET_CHECK) }));
}
