# Remaining known parser gaps (after Phase 3 + spec follow-ups)

The grammar covers all 55 sampled `.gob` files from the `gobln` corpus
with zero `ERROR` and zero `MISSING` nodes, and models the remaining
lexical/declaration constructs from `spec/syntax_and_grammar.md`:

- `pub` modifier on `fn` / `type` / `enum` / `const` / `effect`
  (`pub` on `mod` / `impl` remains rejected, matching the spec)
- `guard` statements (spec `guard_stmt`); context restrictions such as
  `E0106_INVALID_GUARD_CONTEXT` are semantic and not enforced by the grammar
- Raw strings `r"..."`, multiline strings `"""..."""`, and raw multiline
  strings `r"""..."""` (dedentation/interpolation semantics are semantic)
- Shebang lines (`#!...`) only at byte offset 0; mid-file `#!` is a parse error
- Bare `return` / `return expr` in `match` arms and block tails (no trailing
  semicolon required)
- Brace escapes `{{` / `}}` and `\{` / `\}` in strings; isolated `}` is rejected
  by `string_content` / `multiline_string_content`
- Raw-quote expressions inside `{...}` string interpolation (unescaped
  `"..."`, `r"..."`, `"""..."""`, `r"""..."""`, `'...'`, comments, nested blocks)

Remaining known parser-level gaps:

- No syntax-level enforcement of semantic rules such as `pub` placement inside
  `stdlib/*.gob`, `use` placement (`E0113_MISPLACED_USE`), or guard contexts
  (`E0106_INVALID_GUARD_CONTEXT`); these are validated by the compiler.
- Triple-quote newline placement rules (`"""` must be followed by a newline,
  closing `"""` on its own line) are not enforced by the grammar and are
  delegated to `gob check` (`E0103_INVALID_LITERAL`).
- Bare `break` / `continue` in `match` arms are not modelled (only `return`).
- Typed holes (`?` / `?hole`) are still not modelled as dedicated nodes.

Resolved since `3678dd5`:

- `::` path separators, `use` aliases, `mod`/`effect`/`trait`/`extern` declarations
- `const` declarations (uppercase names) and `::`-qualified initializers
- Bitwise / shift / unary-not operators and range expressions
- `test "..." { ... }` items, `handle { ... } { ... }`, `requires` / `ensures`
- `builtin trait` / `Self`, integer literals in `type_arguments`, default field values
- Array literals, index expressions, `return`, `self` in `use_list`, byte literals
- `use` and `const` inside `mod` bodies
- `pub`, `guard`, raw/multiline strings, and top-of-file shebang
- Bare `return` in `match` arms and `{{` / `}}` brace escapes (`8bfcd9b`)

Baseline at `3678dd5`: 34/55 files with `ERROR` nodes (1372 `ERROR` captures, 7 `MISSING`).
