import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CHECK_KINDS,
  FenceError,
  extractBlocks,
  main,
  mapDiagnostics,
  moduleName,
  parseCheckKind,
  parseTarget,
  renderLib,
  renderManifest,
  renderModule,
  rustSnippets,
  siblingOfMainTree,
  stubModule,
  stubsFor,
  type Snippet,
} from "./check-snippets";

function snippet(overrides: Partial<Snippet> = {}): Snippet {
  return {
    file: "src/content/docs/development/ui-kit/layout.mdx",
    line: 40,
    lang: "rust",
    meta: "",
    code: "fn a() {}",
    kind: "items",
    target: "ThisGadget",
    ...overrides,
  };
}

describe("extractBlocks", () => {
  it("returns the language, meta, code and fence line of a block", () => {
    const source = ["# Title", "", '```rust title="a.rs" check=file', "let a = 1;", "```"].join(
      "\n",
    );
    expect(extractBlocks(source, "page.mdx")).toEqual([
      {
        file: "page.mdx",
        line: 3,
        lang: "rust",
        meta: 'title="a.rs" check=file',
        code: "let a = 1;",
      },
    ]);
  });

  it("returns blocks in page order, whatever their language", () => {
    const source = "```toml\na = 1\n```\n\n```rust\nfn b() {}\n```\n";
    expect(extractBlocks(source, "p").map((block) => [block.lang, block.line])).toEqual([
      ["toml", 1],
      ["rust", 5],
    ]);
  });

  it("removes the indentation of a fence inside a list or a component", () => {
    const source = [
      "1. Step",
      "",
      "   ```rust",
      "   fn a() {",
      "       b();",
      "   }",
      "   ```",
    ].join("\n");
    expect(extractBlocks(source, "p")[0].code).toBe("fn a() {\n    b();\n}");
  });

  it("keeps a line that is indented less than its fence", () => {
    const source = ["  ```rust", "fn a() {}", "  ```"].join("\n");
    expect(extractBlocks(source, "p")[0].code).toBe("fn a() {}");
  });

  it("does not take a fence quoted in a longer fence for a block", () => {
    const source = [
      "````md",
      "```rust",
      "fn quoted() {}",
      "```",
      "````",
      "",
      "```rust",
      "fn real() {}",
      "```",
    ].join("\n");
    const blocks = extractBlocks(source, "p");
    expect(blocks.map((block) => block.lang)).toEqual(["md", "rust"]);
    expect(blocks[0].code).toBe("```rust\nfn quoted() {}\n```");
    expect(blocks[1].code).toBe("fn real() {}");
  });

  it("gives a block without a language an empty one", () => {
    expect(extractBlocks("```\ntext\n```", "p")[0]).toMatchObject({ lang: "", meta: "" });
  });

  it("ignores an unterminated fence", () => {
    expect(extractBlocks("```rust\nfn a() {}", "p")).toEqual([]);
  });

  it("keeps an empty block", () => {
    expect(extractBlocks("```rust\n```", "p")[0].code).toBe("");
  });
});

describe("parseCheckKind", () => {
  it.each(CHECK_KINDS)("reads check=%s", (kind) => {
    expect(parseCheckKind(`check=${kind}`, "p:1")).toBe(kind);
  });

  it("finds the kind between other meta", () => {
    expect(parseCheckKind('title="src/lib.rs" check=stmts {1-2}', "p:1")).toBe("stmts");
  });

  it("returns null without a check=", () => {
    expect(parseCheckKind('title="src/lib.rs"', "p:1")).toBeNull();
    expect(parseCheckKind("", "p:1")).toBeNull();
  });

  it("does not read a check= inside a quoted title", () => {
    expect(parseCheckKind('title="check=skip"', "p:1")).toBeNull();
    expect(parseCheckKind("title='check=skip'", "p:1")).toBeNull();
  });

  it("does not read a check= that is part of another word", () => {
    expect(parseCheckKind("recheck=skip", "p:1")).toBeNull();
  });

  it("rejects an unknown kind and names the place", () => {
    expect(() => parseCheckKind("check=fn", "page.mdx:12")).toThrow(FenceError);
    expect(() => parseCheckKind("check=fn", "page.mdx:12")).toThrow(
      /page\.mdx:12: unknown check=fn/,
    );
  });

  it("rejects an empty kind", () => {
    expect(() => parseCheckKind("check=", "p:1")).toThrow(/unknown check=,/);
  });
});

describe("rustSnippets", () => {
  const block = (lang: string, meta = "", line = 1) => ({
    file: "p.mdx",
    line,
    lang,
    meta,
    code: "x",
  });

  it("gives an unmarked rust block the default kind", () => {
    expect(rustSnippets([block("rust")])[0].kind).toBe("items");
  });

  it("takes rs as rust", () => {
    expect(rustSnippets([block("rs", "check=stmts")])[0].kind).toBe("stmts");
  });

  it("leaves other languages out", () => {
    expect(rustSnippets([block("toml"), block("sh"), block("")])).toEqual([]);
  });

  it("keeps a toml block with check=manifest", () => {
    expect(rustSnippets([block("toml", "check=manifest")])[0].kind).toBe("manifest");
  });

  it("rejects check= on a language that is never compiled", () => {
    expect(() => rustSnippets([block("sh", "check=skip", 7)])).toThrow(/p\.mdx:7: check= applies/);
  });

  it("rejects a toml block with a kind other than manifest", () => {
    expect(() => rustSnippets([block("toml", "check=skip")])).toThrow(FenceError);
  });
});

describe("parseTarget", () => {
  it("reads on=<Type> from the meta", () => {
    expect(parseTarget("check=impl on=Snippets")).toBe("Snippets");
  });

  it("defaults to ThisGadget", () => {
    expect(parseTarget("check=impl")).toBe("ThisGadget");
    expect(parseTarget("")).toBe("ThisGadget");
  });

  it("does not read an on= inside a quoted title", () => {
    expect(parseTarget('title="on=Other"')).toBe("ThisGadget");
  });

  it("is part of a rust snippet", () => {
    const block = {
      file: "p.mdx",
      line: 1,
      lang: "rust",
      meta: "check=impl on=Snippets",
      code: "x",
    };
    expect(rustSnippets([block])[0].target).toBe("Snippets");
  });
});

describe("moduleName", () => {
  it("joins the page path and the fence line", () => {
    expect(moduleName(snippet())).toBe("development_ui_kit_layout_l40");
  });

  it("is unique for two blocks of a page", () => {
    expect(moduleName(snippet({ line: 1 }))).not.toBe(moduleName(snippet({ line: 2 })));
  });

  it("is a valid Rust identifier for a page name with dashes and dots", () => {
    const name = moduleName(snippet({ file: "src/content/docs/a-b/c.d.mdx" }));
    expect(name).toMatch(/^[a-z_][a-z0-9_]*$/);
  });
});

describe("stubsFor", () => {
  const available = ["development", "development__ui-kit", "development__interfaces__imports"];

  it("takes the stub file of the longest matching prefix", () => {
    expect(stubsFor(snippet(), available)).toBe("development__ui-kit");
    expect(
      stubsFor(snippet({ file: "src/content/docs/development/interfaces/imports.mdx" }), available),
    ).toBe("development__interfaces__imports");
  });

  it("falls back to a shorter prefix", () => {
    expect(stubsFor(snippet({ file: "src/content/docs/development/search.mdx" }), available)).toBe(
      "development",
    );
  });

  it("returns null for a page without a stub file", () => {
    expect(stubsFor(snippet({ file: "src/content/docs/start/index.mdx" }), available)).toBeNull();
  });

  it("returns null when there are no stub files", () => {
    expect(stubsFor(snippet(), [])).toBeNull();
  });
});

describe("stubModule", () => {
  it("makes an identifier of a stub file name", () => {
    expect(stubModule("development__ui-kit")).toBe("stubs_development_ui_kit");
  });
});

describe("renderModule", () => {
  const stubs = { name: "development__ui-kit", locals: "" };

  it("emits a file as it is, with no names in scope", () => {
    const source = renderModule(snippet({ kind: "file", code: "use a::b;" }), stubs);
    expect(source).toBe("#![allow(unused, dead_code)]\nuse a::b;\n");
  });

  it("puts the prelude and the page's stubs in scope for items", () => {
    const source = renderModule(snippet(), stubs);
    expect(source.split("\n")[0]).toContain("use torchsnap_gadget_sdk::prelude::*;");
    expect(source.split("\n")[0]).toContain("use crate::stubs_development_ui_kit::*;");
    expect(source.split("\n")[1]).toBe("fn a() {}");
  });

  it("leaves the stubs out for a page without any", () => {
    expect(renderModule(snippet(), null)).not.toContain("crate::stubs_");
  });

  it("wraps impl code in an impl of ThisGadget", () => {
    const source = renderModule(snippet({ kind: "impl", code: "fn q(&self) {}" }), stubs);
    expect(source).toContain("impl ThisGadget {\nfn q(&self) {}\n}");
  });

  it("wraps impl code in an impl of the type the fence names", () => {
    const source = renderModule(
      snippet({ kind: "impl", target: "Snippets", code: "fn q(&self) {}" }),
      stubs,
    );
    expect(source).toContain("impl Snippets {\nfn q(&self) {}\n}");
  });

  it("wraps arm code in a method of the type the fence names", () => {
    const source = renderModule(
      snippet({ kind: "arm", target: "Snippets", code: "_ => x," }),
      stubs,
    );
    expect(source).toContain("impl Snippets { fn update_arms");
  });

  it("wraps arm code in a match on the event with a catch-all arm", () => {
    const source = renderModule(
      snippet({ kind: "arm", code: "GadgetEvent::Stop => Cmd::none()," }),
      stubs,
    );
    expect(source).toContain(
      "match event {\nGadgetEvent::Stop => Cmd::none(),\n_ => Cmd::none() }",
    );
  });

  it("wraps statements in an async function and ends them with a semicolon", () => {
    const source = renderModule(snippet({ kind: "stmts", code: "Cmd::none()" }), stubs);
    expect(source).toContain("async fn snippet() -> Result<(), crate::support::Error> {");
    expect(source).toContain("\nCmd::none()\n;\n");
  });

  it("opens the statements with the page's locals on the header line", () => {
    const source = renderModule(snippet({ kind: "stmts", code: "use_it(a);" }), {
      name: "x",
      locals: "let a = 1;\nlet b = 2;\n",
    });
    const lines = source.split("\n");
    expect(lines[0]).toContain("{ let a = 1; let b = 2;");
    expect(lines[1]).toBe("use_it(a);");
  });

  it.each(["items", "impl", "arm", "stmts"] as const)(
    "starts the code of a %s block on line 2, so a diagnostic maps back to the page",
    (kind) => {
      expect(renderModule(snippet({ kind, code: "CODE" }), stubs).split("\n")[1]).toBe("CODE");
    },
  );

  it.each(["manifest", "skip"] as const)("refuses a %s block", (kind) => {
    expect(() => renderModule(snippet({ kind }), stubs)).toThrow(/have no module/);
  });
});

describe("renderManifest", () => {
  const sdkLine =
    'torchsnap-gadget-sdk = { git = "https://github.com/jakobwesthoff/torchsnap", tag = "v0.17.0" }';
  const testingLine =
    'torchsnap-gadget-sdk = { git = "https://github.com/jakobwesthoff/torchsnap", tag = "v0.17.0", features = ["testing"] }';
  const manifest = [
    "[package]",
    'name = "quotes-gadget"',
    "",
    "[dependencies]",
    sdkLine,
    "",
    "[dev-dependencies]",
    testingLine,
    "",
  ].join("\n");

  it("points every SDK dependency at the checkout", () => {
    const out = renderManifest(manifest, "/ts/gadgets/gadget-sdk");
    expect(out).toContain('torchsnap-gadget-sdk = { path = "/ts/gadgets/gadget-sdk" }');
    expect(out).toContain(
      'torchsnap-gadget-sdk = { path = "/ts/gadgets/gadget-sdk", features = ["testing"] }',
    );
    expect(out).not.toContain("github.com");
  });

  it("drops a branch or a revision as it drops a tag", () => {
    for (const reference of ['branch = "main"', 'rev = "5f5b9faa5"']) {
      const pinned = `[dependencies]\ntorchsnap-gadget-sdk = { git = "https://github.com/jakobwesthoff/torchsnap", ${reference} }`;
      expect(renderManifest(pinned, "/sdk")).toContain('torchsnap-gadget-sdk = { path = "/sdk" }');
    }
  });

  it("leaves another crate from the same repository alone", () => {
    const tool = 'tool = { git = "https://github.com/jakobwesthoff/torchsnap", tag = "v0.17.0" }';
    const out = renderManifest(`${manifest}\n[build-dependencies]\n${tool}\n`, "/sdk");
    expect(out).toContain(tool);
  });

  it("detaches the crate from any workspace above it", () => {
    expect(renderManifest(manifest, "/sdk").endsWith("\n[workspace]\n")).toBe(true);
  });

  it("rejects a manifest without a dependencies table", () => {
    expect(() => renderManifest('[package]\nname = "a"', "/sdk")).toThrow(/no \[dependencies\]/);
  });

  it("rejects a manifest without the SDK git dependency", () => {
    expect(() => renderManifest('[dependencies]\nserde = "1"', "/sdk")).toThrow(/gadget-sdk git/);
  });

  it("rejects an SDK taken by path, which no reader outside the repository has", () => {
    const byPath = '[dependencies]\ntorchsnap-gadget-sdk = { path = "../gadget-sdk" }';
    expect(() => renderManifest(byPath, "/sdk")).toThrow(/gadget-sdk git/);
  });

  it("rejects an SDK from another git URL, which the patch would not reach", () => {
    const fork =
      '[dependencies]\ntorchsnap-gadget-sdk = { git = "https://github.com/someone/torchsnap.git" }';
    expect(() => renderManifest(fork, "/sdk")).toThrow(/gadget-sdk git/);
  });
});

describe("renderLib", () => {
  it("declares the support module, the stubs and the snippets in that order", () => {
    expect(renderLib(["a_l1", "b_l2"], ["stubs_x"])).toBe(
      "mod support;\nmod stubs_x;\nmod a_l1;\nmod b_l2;\n",
    );
  });

  it("declares only the support module when there are no snippets", () => {
    expect(renderLib([], [])).toBe("mod support;\n");
  });
});

describe("mapDiagnostics", () => {
  const places = new Map([["page_l40", { file: "src/content/docs/p.mdx", line: 40 }]]);

  it("turns a module location into the line of the page", () => {
    const output = " --> src/page_l40.rs:3:9\n";
    expect(mapDiagnostics(output, places)).toBe(" --> src/content/docs/p.mdx:42:9\n");
  });

  it("maps every location in the output", () => {
    const output = "src/page_l40.rs:2:1 and src/page_l40.rs:5:7";
    expect(mapDiagnostics(output, places)).toBe(
      "src/content/docs/p.mdx:41:1 and src/content/docs/p.mdx:44:7",
    );
  });

  it("leaves a location in another module alone", () => {
    const output = "src/stubs_x.rs:3:9 and src/lib.rs:1:1";
    expect(mapDiagnostics(output, places)).toBe(output);
  });
});

describe("siblingOfMainTree", () => {
  it("names the torchsnap directory next to the main working tree", () => {
    expect(siblingOfMainTree("/dev/torchsnap-docs/.git")).toBe("/dev/torchsnap");
  });

  it("is the same from a worktree, whose common directory is the main tree's", () => {
    expect(siblingOfMainTree("/dev/torchsnap-docs/.git")).toBe(
      siblingOfMainTree("/dev/torchsnap-docs/.git/"),
    );
  });
});

describe("main", () => {
  let root: string;

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "check-snippets-"));
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  function write(path: string, content: string) {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), content);
  }

  it("does nothing when told to skip, not even looking for the SDK", () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    expect(main({ root, torchsnapDir: join(root, "missing"), skip: true })).toBe(0);
    expect(console.error).not.toHaveBeenCalled();
  });

  it("reports a torchsnap directory without the SDK", () => {
    expect(main({ root, torchsnapDir: join(root, "missing") })).toBe(2);
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining("TORCHSNAP_DIR"));
  });

  it("reports pages without a manifest block", () => {
    write("torchsnap/gadgets/gadget-sdk/Cargo.toml", "");
    write("src/content/docs/a.mdx", "```rust\nfn a() {}\n```\n");
    expect(main({ root, torchsnapDir: join(root, "torchsnap") })).toBe(2);
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining("found 0"));
  });

  it("reports pages with two manifest blocks", () => {
    write("torchsnap/gadgets/gadget-sdk/Cargo.toml", "");
    const manifest = "```toml check=manifest\n[dependencies]\n```\n";
    write("src/content/docs/a.mdx", manifest + manifest);
    expect(main({ root, torchsnapDir: join(root, "torchsnap") })).toBe(2);
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining("found 2"));
  });

  it("rejects an unknown kind with the place of the fence", () => {
    write("torchsnap/gadgets/gadget-sdk/Cargo.toml", "");
    write("src/content/docs/a.mdx", "text\n\n```rust check=nope\nfn a() {}\n```\n");
    expect(() => main({ root, torchsnapDir: join(root, "torchsnap") })).toThrow(
      /src\/content\/docs\/a\.mdx:3: unknown check=nope/,
    );
  });
});
