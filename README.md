# tree-sitter-gobln

Tree-sitter grammar for the [Gobln](https://github.com/enji/gobln) language.

- Grammar scope: `source.gobln`
- File types: `.gob` and `.gobln`

## Features

- Syntax highlighting, folds, indents, and locals queries
  (`queries/highlights.scm`, `queries/folds.scm`, `queries/indents.scm`,
  `queries/locals.scm`)
- Bare `return` / `return expr` in `match` arms and block tails
- Brace escapes `{{` / `}}` and `\{` / `\}` in strings
- Raw-quote expressions inside `{...}` string interpolation, including
  nested `"..."`, `r"..."`, `"""..."""`, `r"""..."""`, `'...'`, comments,
  and nested `{...}` blocks
- `::` paths, `const` declarations, `pub`, `guard`, raw and multiline
  strings, and top-of-file shebangs

## Development

Generate the parser artifacts:

```sh
tree-sitter generate
```

Run the corpus and highlight tests:

```sh
tree-sitter test
```

Build a local shared library:

```sh
cc -shared -fPIC -O2 -Isrc src/parser.c -o parser.so
```

For manual Neovim installation, see [`doc/neovim.md`](doc/neovim.md).

## Known parser gaps

- Triple-quote newline placement rules (`"""` must be followed by a newline,
  closing `"""` on its own line) are delegated to `gob check`
- Bare `break` / `continue` in `match` arms are not modelled

See [`test/corpus/known-issues.md`](test/corpus/known-issues.md) for the full
list.

## License

MIT
