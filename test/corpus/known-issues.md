# Remaining known parser gaps (after Phase 3)

The Phase 2/3 grammar repair now covers all 55 sampled `.gob` files from the `gobln`
corpus (`d9075c4`) with zero `ERROR` and zero `MISSING` nodes. The following spec
constructs are still not modelled by `grammar.js`; none of them occur in the sampled
corpus, so they are tracked here rather than pinned as corpus tests.

- `pub` modifier on `fn` / `type` / `enum` / `const` / `effect`
- `guard` statements (spec `guard_stmt`)
- Raw strings `r"..."`, multiline strings `"""..."""`, raw multiline `r"""..."""`
- Shebang lines (`#!...`) at the top of a file

Resolved since `3678dd5`:

- `::` path separators, `use` aliases, `mod`/`effect`/`trait`/`extern` declarations
- `const` declarations (uppercase names) and `::`-qualified initializers
- Bitwise / shift / unary-not operators and range expressions
- `test "..." { ... }` items, `handle { ... } { ... }`, `requires` / `ensures`
- `builtin trait` / `Self`, integer literals in `type_arguments`, default field values
- Array literals, index expressions, `return`, `self` in `use_list`, byte literals
- `use` and `const` inside `mod` bodies

Baseline at `3678dd5`: 34/55 files with `ERROR` nodes (1372 `ERROR` captures, 7 `MISSING`).
