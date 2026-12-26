// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import starlightLlmsTxt from "starlight-llms-txt";
import starlightLinksValidator from "starlight-links-validator";
import icon from "astro-icon";
import tailwindcss from "@tailwindcss/vite";

const macchiatoModule = await import("@shikijs/themes/catppuccin-macchiato");
const macchiato = JSON.parse(JSON.stringify(macchiatoModule.default));
macchiato.colors["editor.background"] = "#1f1f21";
macchiato.colors["editorGroupHeader.tabsBackground"] = "#1a1a1c";
macchiato.colors["tab.activeBackground"] = "#1f1f21";
macchiato.colors["titleBar.activeBackground"] = "#1a1a1c";
macchiato.colors["tab.activeBorderTop"] = "#f97316";
macchiato.colors["tab.activeForeground"] = "#f97316";
macchiato.colors["terminal.background"] = "#1f1f21";
macchiato.colors["titleBar.activeForeground"] = "#f97316";

const latteModule = await import("@shikijs/themes/catppuccin-latte");
const latte = JSON.parse(JSON.stringify(latteModule.default));
latte.colors["editor.background"] = "#f9fafb";
latte.colors["editorGroupHeader.tabsBackground"] = "#f3f4f6";
latte.colors["tab.activeBackground"] = "#f9fafb";
latte.colors["titleBar.activeBackground"] = "#f3f4f6";
latte.colors["tab.activeBorderTop"] = "#f97316";
latte.colors["tab.activeForeground"] = "#ea580c";
latte.colors["terminal.background"] = "#f9fafb";
latte.colors["titleBar.activeForeground"] = "#ea580c";

export default defineConfig({
  site: "https://docs.torchsnap.app",
  // Lossless whitespace compression. The JSX-style default drops the
  // whitespace between adjacent elements, and starlight-llms-txt turns
  // the rendered HTML into text, so link titles and image pairs in the
  // llms*.txt files would run into the following word.
  compressHTML: true,
  // Scoped styles keep the specificity of the selector as written.
  // Starlight's default, "attribute", raises it.
  scopedStyleStrategy: "where",
  vite: {
    plugins: [tailwindcss()],
    server: {
      allowedHosts: [".trycloudflare.com"],
    },
  },
  integrations: [
    icon(),
    starlight({
      title: "Torchsnap Docs",
      favicon: "/favicon-32.png",
      head: [
        {
          tag: "link",
          attrs: {
            rel: "icon",
            href: "/favicon.ico",
            sizes: "32x32",
          },
        },
        {
          tag: "link",
          attrs: {
            rel: "apple-touch-icon",
            href: "/apple-touch-icon.png",
          },
        },
        {
          tag: "link",
          attrs: {
            rel: "icon",
            type: "image/png",
            sizes: "192x192",
            href: "/icon-192.png",
          },
        },
        {
          tag: "link",
          attrs: {
            rel: "manifest",
            href: "/manifest.json",
          },
        },
        // Starlight emits og:title, og:description and a
        // summary_large_image twitter:card, but no image. Every page
        // shares the one card from tools/build-og.tsx; the per-page
        // title and description already appear as text in link previews.
        ...[
          ["og:image", "https://docs.torchsnap.app/og.png"],
          ["og:image:width", "1200"],
          ["og:image:height", "630"],
          ["og:image:alt", "Snappy the owl reading a book above the Torchsnap Docs wordmark"],
        ].map(([property, content]) => ({
          tag: /** @type {const} */ ("meta"),
          attrs: { property, content },
        })),
        ...[
          ["twitter:image", "https://docs.torchsnap.app/og.png"],
          ["twitter:image:alt", "Snappy the owl reading a book above the Torchsnap Docs wordmark"],
        ].map(([name, content]) => ({
          tag: /** @type {const} */ ("meta"),
          attrs: { name, content },
        })),
      ],
      social: [],
      components: {
        SiteTitle: "./src/components/SiteTitle.astro",
        Hero: "./src/components/Hero.astro",
        ThemeSelect: "./src/components/ThemeSelect.astro",
        Footer: "./src/components/Footer.astro",
        SocialIcons: "./src/components/SocialIcons.astro",
        Sidebar: "./src/components/Sidebar.astro",
      },
      plugins: [
        // Fails the build on a broken internal link or anchor. External
        // links are not fetched. The landing page is an Astro page the
        // validator cannot see, and the Network row of the permissions
        // table in installing.mdx quotes a localhost address as an
        // example of what the host marks, not as a link to follow.
        starlightLinksValidator({
          exclude: ["/", "http://localhost:9993"],
        }),
        starlightLlmsTxt({
          description:
            "Documentation for Torchsnap, a keyboard-driven launcher for macOS and, in beta, Linux with sandboxed WebAssembly gadgets.",
          details: [
            "Torchsnap is a keyboard-driven application launcher for macOS, and in beta for Linux. Everything the launcher can do is provided by gadgets: sandboxed WebAssembly components that plug into the search pipeline. A set of built-in gadgets ships with Torchsnap (app launcher, clipboard manager, calculator, emoji picker, system commands, and others). Users can also install third-party gadgets or build their own.",
            "## Documentation structure",
            "This documentation is organized into three areas, each available as a separate subset file for targeted retrieval:",
            "**User Guide** covers installation, configuration, keyboard shortcuts, and the built-in gadgets. Start here if you need to understand what Torchsnap does and how end users interact with it.",
            "**Gadget development** is split across multiple subsets. The **Gadget API** subset covers the core development workflow: a step-by-step tutorial for building a first gadget, the search pipeline (catalog mode for static entries, query mode for dynamic results, prefix routing), the manifest format (metadata, permissions, settings, storage, the settings page, keyboard shortcuts), and the WIT interface contract that defines the boundary between host and gadget. The **Gadget UI** subset covers views, inline views and settings pages, which a gadget builds in Rust as trees of layout primitives that the host draws, the UI kit's functions and primitives that build them, and the keyboard rules of views. The **Packaging** subset covers building `.torchsnap` archives for distribution. The **Devtools** subset covers the developer console, which lists the log records of Torchsnap and of every gadget, used for debugging gadgets during development.",
            "**Control API** covers driving Torchsnap programmatically from external programs via JSON-RPC over a Unix domain socket.",
            "## Technical context",
            "Gadgets compile to the `wasm32-wasip2` target using the WebAssembly Component Model. The host loads them at runtime via wasmtime. The host-gadget boundary is defined by a WIT (WebAssembly Interface Types) contract specifying what the gadget exports (lifecycle, gadget-events, query, ui) and what the host provides (logging, settings, clipboard, SQLite storage, HTTP, filesystem, command execution, and more). Every host capability beyond a minimal baseline requires an explicit permission grant in the gadget's manifest.",
            "A gadget is written in Rust using the `torchsnap-gadget-sdk` crate, its UI included: views, inline views and settings statistics are trees of layout primitives built with the SDK's UI kit, and the host draws them with one renderer. There is no separate frontend.",
          ].join("\n\n"),
          exclude: ["style-reference"],
          promote: ["start/**", "development/**"],
          demote: ["control-api/**"],
          customSets: [
            {
              label: "User Guide",
              description: "installation, configuration, keyboard shortcuts, and built-in gadgets",
              paths: ["start/**"],
            },
            {
              label: "Gadget API",
              description:
                "core gadget development: search, manifests, permissions, and WIT interfaces",
              paths: [
                "development/index",
                "development/your-first-gadget",
                "development/search",
                "development/manifest",
                "development/interfaces/**",
              ],
            },
            {
              label: "Gadget UI",
              description:
                "views, inline views and settings pages built from layout primitives, the UI kit, and their keyboard rules",
              paths: ["development/gadget-ui/**", "development/ui-kit/**"],
            },
            {
              label: "Packaging",
              description: "packaging gadgets for distribution and use outside development",
              paths: ["development/packaging"],
            },
            {
              label: "Devtools",
              description: "the developer console for gadget debugging and logging",
              paths: ["development/devtools"],
            },
            {
              label: "Control API",
              description: "JSON-RPC automation over a Unix domain socket",
              paths: ["control-api/**"],
            },
          ],
        }),
      ],
      expressiveCode: {
        themes: [macchiato, latte],
        styleOverrides: {
          frames: {
            tooltipSuccessBackground: "#f97316",
            tooltipSuccessForeground: "#ffffff",
          },
        },
      },
      customCss: ["./src/styles/custom.css"],
      sidebar: [
        {
          label: "Getting Started",
          items: [
            "start",
            "start/using-the-launcher",
            "start/installation",
            "start/installing-on-linux",
            "start/building-from-source",
            "start/linux",
            "start/settings",
            "start/keyboard-shortcuts",
            "start/accessibility",
            "start/troubleshooting",
            {
              label: "Gadgets",
              items: [{ autogenerate: { directory: "start/gadgets" } }],
            },
          ],
        },
        {
          label: "Development",
          items: [
            "development",
            "development/your-first-gadget",
            "development/search",
            "development/manifest",
            {
              label: "Interfaces",
              items: [
                {
                  autogenerate: {
                    directory: "development/interfaces",
                  },
                },
              ],
            },
            {
              label: "Gadget UI",
              items: [
                "development/gadget-ui",
                "development/gadget-ui/views",
                "development/gadget-ui/inline-views",
                "development/gadget-ui/settings-panels",
                "development/gadget-ui/keyboard",
                "development/gadget-ui/a-complete-view",
              ],
            },
            {
              label: "UI Kit",
              items: [
                "development/ui-kit",
                "development/ui-kit/layout",
                "development/ui-kit/text",
                "development/ui-kit/collections",
                "development/ui-kit/controls",
                "development/ui-kit/facts",
                "development/ui-kit/div",
                "development/ui-kit/icons-and-images",
                "development/ui-kit/interaction",
                "development/ui-kit/virtual-collections",
              ],
            },
            "development/packaging",
            "development/devtools",
          ],
        },
        {
          label: "Control API",
          items: ["control-api", "control-api/commands"],
        },
      ],
    }),
  ],
});
