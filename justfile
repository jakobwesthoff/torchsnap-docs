# Task runner and build entrypoint for the Torchsnap documentation.
# Run `just --list` to see all available recipes.

# Show available recipes
default:
    @just --list

# Install dependencies exactly as pinned in bun.lock
install:
    bun install --frozen-lockfile

# Start the dev server on http://localhost:4321
dev:
    bun run dev

# Build the static site into dist/
build:
    bun run build

# Serve dist/ on http://localhost:4321
preview:
    bun run preview

# Regenerate the favicons in public/ from the reading mascot
build-favicon:
    bun run build:favicon

# Regenerate the social card public/og.png
build-og:
    bun run build:og

# Format all code and config (Markdown and MDX pages are left as written)
fmt:
    bunx prettier --write .

# Check formatting without writing
fmt-check:
    bunx prettier --check .

# Lint all code, including accessibility rules for Astro templates
lint:
    bunx eslint .

# The site and the Bun scripts in `tools/` run in different environments
# (browser vs. Bun), so they are two TypeScript projects: the site's
# `tsconfig.json` excludes `tools/`, which has its own with Node's types.

# Type-check the site (astro check) and the scripts in tools/ (tsc)
check:
    bun run astro check
    bunx tsc -p tools

# The pages' Rust examples are compiled against the gadget SDK of a
# torchsnap checkout, `../torchsnap` unless TORCHSNAP_DIR names another.
# The scratch crate in `.snippet-check/` is kept between runs.

# Compile the Rust examples of the pages for wasm32-wasip2
check-snippets:
    bun run tools/check-snippets.ts

# Run all tests (the site's modules and the scripts in tools/)
test:
    bunx vitest run

# Run all tests and report coverage per file
test-coverage:
    bunx vitest run --coverage

# The frozen install comes first so the gates run against the versions
# in bun.lock, not whatever an older install left in node_modules.

# Run the full quality cycle: install, format check, lint, type check, snippet check, test, then build
fullcycle:
    just install
    just fmt-check
    just lint
    just check
    just check-snippets
    just test
    just build
