
# Manual Installation for Neovim

This guide covers installing this parser and its highlight queries manually using Neovim's built-in Tree-sitter support (no `nvim-treesitter` plugin required).

## Prerequisites

- **Neovim** with built-in Tree-sitter support (generally **0.10 or later**)
- **C compiler** (`gcc`, `clang`, or `cc`)
- **Git**
- **Tree-sitter CLI** (optional; required only if using `tree-sitter build` or regenerating `src/parser.c`)

## 1. Clone the Repository

```sh
git clone [https://github.com/enji/tree-sitter-gobln.git](https://github.com/enji/tree-sitter-gobln.git)
cd tree-sitter-gobln
```

Verify that `src/parser.c` and `queries/` exist in the repository root.

## 2. Compile the Parser

Create a `parser/` directory and build the shared library using either option below.

### Option A: Tree-sitter CLI (recommended)

```sh
mkdir -p parser
tree-sitter build -o parser/gobln.so
```

On Windows, use `parser/gobln.dll` instead of `parser/gobln.so`. The CLI compiles `src/scanner.c` automatically if it exists.

### Option B: C compiler directly (Linux / macOS)

```sh
mkdir -p parser
cc -o parser/gobln.so -shared src/parser.c -fPIC -O2 -Isrc
```

If the repository includes `src/scanner.c`, append it to the command:

```sh
cc -o parser/gobln.so -shared src/parser.c src/scanner.c -fPIC -O2 -Isrc
```

Verify that `parser/gobln.so` (or `parser/gobln.dll` on Windows) was created:

```sh
ls -l parser/
```

## 3. Install the Parser and Queries

Neovim searches its `runtimepath` for `parser/<lang>.so` (or `.dll`) and `queries/<lang>/*.scm`.

> **Note:** In a standard Tree-sitter repository, query files live directly under `queries/` (for example, `queries/highlights.scm`). When installing manually into Neovim, they must be placed under `queries/gobln/` so Neovim can discover them.

On Linux and macOS, install into Neovim's standard `site/` data directory:

```sh
NVIM_SITE="${XDG_DATA_HOME:-$HOME/.local/share}/nvim/site"
mkdir -p "$NVIM_SITE/parser" "$NVIM_SITE/queries"

# Copy the compiled parser library
cp parser/gobln.so "$NVIM_SITE/parser/gobln.so"

# Symlink query files (recommended for local development)
# Remove "$NVIM_SITE/queries/gobln" first if it already exists as a real directory.
ln -sfn "$(pwd)/queries" "$NVIM_SITE/queries/gobln"

# Or copy instead of symlinking:
# cp -r queries "$NVIM_SITE/queries/gobln"
```

On Windows (or if using a custom `XDG_DATA_HOME`), check your Neovim data directory path by running:

```vim
:lua print(vim.fn.stdpath("data"))
```

Then copy `parser/gobln.dll` into `<data-dir>\site\parser\` and copy the `queries/` directory to `<data-dir>\site\queries\gobln\`.

Verify the installed paths:

```sh
ls -l "$NVIM_SITE/parser/gobln.so" "$NVIM_SITE/queries/gobln/"
```

## 4. Configure Neovim

Add the following to your `init.lua` (or a dedicated module loaded on startup):

```lua
-- Needed only if Neovim does not already recognize the file extension
vim.filetype.add({
  extension = {
    gob = "gobln",
  },
})

-- Needed only if the parser name differs from the Neovim filetype
vim.treesitter.language.register("gobln", "gobln")

-- Enable Tree-sitter highlighting when opening matching files
vim.api.nvim_create_autocmd("FileType", {
  pattern = "gobln",
  callback = function(args)
    vim.treesitter.start(args.buf, "gobln")
  end,
})
```

Restart Neovim after saving your configuration.

## 5. Verify the Installation

Open a `.gob` file in Neovim and run the following commands:

1. Check overall Tree-sitter health:

   ```vim
   :checkhealth vim.treesitter
   ```

2. Confirm which parser binary Neovim loads (the first path listed typically takes precedence):

   ```vim
   :lua print(vim.inspect(vim.api.nvim_get_runtime_file("parser/gobln.so", true)))
   ```

3. Inspect loaded parser metadata (including its ABI version):

   ```vim
   :lua print(vim.inspect(vim.treesitter.language.inspect("gobln")))
   ```

4. Open the syntax tree and inspect highlight captures under the cursor:

   ```vim
   :InspectTree
   :Inspect
   ```

## Updating

From the cloned repository directory:

```sh
git pull
tree-sitter build -o parser/gobln.so
cp parser/gobln.so "${XDG_DATA_HOME:-$HOME/.local/share}/nvim/site/parser/gobln.so"
```

If you copied `queries/` instead of symlinking it, replace `"$NVIM_SITE/queries/gobln"` with the updated directory as well, then restart Neovim.

## Uninstalling

Remove the installed parser and queries:

```sh
NVIM_SITE="${XDG_DATA_HOME:-$HOME/.local/share}/nvim/site"
rm -f "$NVIM_SITE/parser/gobln.so"
rm -rf "$NVIM_SITE/queries/gobln"
```

Then remove the Lua configuration snippet added in Step 4.

## Troubleshooting

- **ABI version mismatch:** Recent `tree-sitter` CLI releases default to ABI 15, which older Neovim builds (such as 0.10 or earlier) may fail to load. Regenerate with ABI 14, rebuild, and copy the updated library:

  ```sh
  tree-sitter generate --abi 14
  tree-sitter build -o parser/gobln.so
  cp parser/gobln.so "${XDG_DATA_HOME:-$HOME/.local/share}/nvim/site/parser/gobln.so"
  ```

- **`:InspectTree` works, but there is no syntax highlighting:** Confirm Neovim can locate `highlights.scm` under `queries/gobln/` (not `queries/` directly):

  ```vim
  :lua print(vim.inspect(vim.api.nvim_get_runtime_file("queries/gobln/highlights.scm", true)))
  ```

  If this returns `{}`, verify your symlink or copy at `$NVIM_SITE/queries/gobln/highlights.scm`.  - **Missing symbol or linker errors during manual compilation:** Check whether `src/scanner.c` exists in the repository and include it alongside `src/parser.c` in your `cc` command.  - **Conflict with a bundled parser:** If Neovim ships a parser with the same name (for example, under `$VIMRUNTIME/parser/`), check the runtimepath lookup order in Step 5 to ensure your `site/parser/gobln.so` is listed first.
