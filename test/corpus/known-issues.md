# Known pre-fix parser gaps (baseline at 3678dd5)

These constructs appear in the `.gob` corpus (`gobln` @ `d9075c4`) but are not yet
supported by `grammar.js`. They are intentionally not pinned as corpus tests until the
grammar repair phase lands.

- `::` path separators (`use std::io;`, `Sys::args()`, `ErrorKind::Other`, `math::PI`)
- `const` declarations (`const PI: f64 = ...;`, `const ROUNDS: i64 = ...;`)
- `test "..." { ... }` items
- Bitwise / shift / unary-not operators (`&`, `|`, `^`, `<<`, `>>`, `~`)
- Ranges (`a..b`, `a..=b`, `a..`)
- Effect clauses with type arguments (`with(Sys, Failed[Error])`)
- Array literals `[...]` and index expressions `a[i]`
- `enum Name derive(...) { ... }` (derive before body)
- `handle { ... } { ... }` expressions and `Pascal::snake(...) -> expr` arms
- `requires` / `ensures` contract clauses
- `builtin trait` declarations and the `Self` type
- Integer literals in `type_arguments` (`Array[i64, 0]`)
- Default field values in record types (`cause: Option[String] = None`)
- `return` expressions
- `use` and `const` inside `mod` bodies
- `pub` modifier, `guard` statements, `use ... as` aliases
- Raw strings `r"..."`, multiline strings `"""..."""`, byte literals `b'...'`

Baseline measured on 55 sampled `.gob` files: 34 files with `ERROR` nodes
(1372 total `ERROR` captures, 7 `MISSING` captures) using parser ABI 15 at 3678dd5.
