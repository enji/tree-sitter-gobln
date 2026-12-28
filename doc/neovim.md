
# Neovim Setup (`nvim-treesitter`, `main` branch)

This guide covers using `tree-sitter-gobln` with [`nvim-treesitter`](https://github.com/nvim-treesitter/nvim-treesitter) on the **`main` branch** (not the legacy `master` branch, where `get_parser_configs()` was defined).

## Prerequisites

- Neovim with Tree-sitter support
- `nvim-treesitter` tracking `branch = "main"`
- `tree-sitter-cli` installed and available on `PATH` (for generating/building from `grammar.js`)
- A C compiler (`cc` / `gcc` / `clang`)

## Quick Setup (`lazy.nvim`)

Register `gobln` inside a `User TSUpdate` autocmd **before** calling `require("nvim-treesitter").install(...)` so the custom parser definition is already loaded during install/update.

```lua
{
	"nvim-treesitter/nvim-treesitter",
	branch = "main",
	build = ":TSUpdate",
	init = function()
		vim.api.nvim_create_autocmd("User", {
			pattern = "TSUpdate",
			callback = function()
				require("nvim-treesitter.parsers").gobln = {
					install_info = {
						-- Local checkout (recommended while developing the grammar):
						path = vim.fn.expand("/path/to/tree-sitter-gobln"),
						queries = "queries",

						-- Or install directly from Git (when the repository is accessible):
						-- url = "[https://github.com/enji/tree-sitter-gobln](https://github.com/enji/tree-sitter-gobln)",
						-- branch = "main",
						-- queries = "queries",
					},
				}
			end,
		})
	end,
	config = function()
		local ensure_installed = {
			-- your other parsers...
			"gobln",
		}

		vim.filetype.add({
			extension = {
				gob = "gobln",
				gobln = "gobln",
			},
		})

		local installed = require("nvim-treesitter.config").get_installed()
		local missing = vim.tbl_filter(function(p)
			return not vim.tbl_contains(installed, p)
		end, ensure_installed)
		if #missing > 0 then
			require("nvim-treesitter").install(missing)
		end

		vim.api.nvim_create_autocmd("FileType", {
			pattern = ensure_installed,
			callback = function(args)
				vim.treesitter.start(args.buf)
			end,
		})

		vim.api.nvim_create_autocmd("FileType", {
			pattern = ensure_installed,
			callback = function(args)
				vim.bo[args.buf].indentexpr = "v:lua.require'nvim-treesitter'.indentexpr()"
			end,
		})
	end,
}
```

### Local Development Note

When using `install_info.path`, run `tree-sitter generate` in the root of `tree-sitter-gobln` after editing `grammar.js` if `src/parser.c` is not already up to date, then update the parser in Neovim:

```vim
:TSUpdate gobln
```

After restarting Neovim (or reloading the buffer), `gobln` picks up the rebuilt parser and queries from `queries/`.

## Optional: Folding

`tree-sitter-gobln` ships `queries/folds.scm`. To enable Tree-sitter folding for Gobln buffers:

```lua
vim.api.nvim_create_autocmd("FileType", {
	pattern = "gobln",
	callback = function()
		vim.wo.foldmethod = "expr"
		vim.wo.foldexpr = "v:lua.vim.treesitter.foldexpr()"
	end,
})
```

## Note on Filetype Registration

Because both the filetype name and parser name are `gobln`, `vim.treesitter.language.register("gobln", "gobln")` is unnecessary, and a single `FileType` autocmd covering `ensure_installed` is enough to attach highlighting.

## Verification

Open a `.gob` (or `.gobln`) file and check:

- `:InspectTree` — opens the live syntax tree for the buffer (replaces legacy `:TSPlaygroundToggle`)
- `:Inspect` — shows the Tree-sitter capture group and highlight group under the cursor
- `:EditQuery` — interactively tests queries against the current buffer
- `:checkhealth nvim-treesitter` — confirms the `gobln` parser and runtime environment

## Troubleshooting

- **Prompted for `src/grammar.js` during install/update:** Run `tree-sitter generate` from the `tree-sitter-gobln` repository root first so `src/` files exist, then re-run `:TSUpdate gobln`.
- **Parser not found on first startup:** Ensure the `User TSUpdate` autocmd is registered inside `init` (or before `require("nvim-treesitter").install(missing)`), then run `:TSInstall gobln` or `:TSUpdate gobln`.
- **Unexpected highlight color on a capture (e.g., `@constructor`):** Run `:verbose hi @constructor` (or the capture name shown by `:Inspect`). A colorscheme or config calling `vim.cmd("hi clear")` after highlights are linked can reset Tree-sitter groups back to Neovim defaults.
