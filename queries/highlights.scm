; --- Comments ---

(line_comment) @comment
(block_comment) @comment
(shebang) @comment

((line_comment) @comment.documentation
  (#lua-match? @comment.documentation "^///[^/]"))

((line_comment) @comment.documentation
  (#lua-match? @comment.documentation "^///$"))

((line_comment) @comment.documentation
  (#lua-match? @comment.documentation "^//!"))

((block_comment) @comment.documentation
  (#lua-match? @comment.documentation "^/%*[*][^/*]"))

; --- Strings (placed before general identifier rules so interpolation works cleanly) ---

(string_literal
  "\"" @string)

(string_content) @string
(escape_sequence) @string.escape

(raw_string_literal) @string

(multiline_string_literal
  "\"\"\"" @string)

(multiline_string_content) @string

(raw_multiline_string_literal
  "r\"\"\"" @string)

(raw_multiline_string_literal
  "\"\"\"" @string)

(raw_multiline_string_content) @string

; --- Literals ---

(boolean_literal) @boolean
(integer_literal) @number
(float_literal) @number.float
(char_literal) @character
(byte_literal) @character

; --- Identifiers & Types (general fallbacks; overridden below) ---

(identifier) @variable
(type_identifier) @type
(primitive_type) @type.builtin

; --- Keywords ---

"use" @keyword.import
"fn" @keyword.function
"as" @keyword.operator

[
  "type"
  "enum"
] @keyword.type

[
  "if"
  "else"
  "match"
] @keyword.conditional

[
  "let"
  "pub"
  "guard"
  "const"
  "impl"
  "for"
  "derive"
  "with"
  "mod"
  "trait"
  "extern"
  "test"
  "return"
  "requires"
  "ensures"
  "handle"
] @keyword

[
 "builtin"
] @keyword.modifier

; --- Punctuation & Operators ---

[
  "."
  "::"
  ","
  ";"
  ":"
] @punctuation.delimiter

[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
] @punctuation.bracket

[
  "="
  "!"
  "+"
  "-"
  "*"
  "/"
  "%"
  "=="
  "!="
  "<"
  "<="
  ">"
  ">="
  "&&"
  "||"
  "|"
  "&"
  "^"
  "<<"
  ">>"
  "~"
  ".."
  "..="
  "?"
  "->"
] @operator

; Override punctuation/operator tokens inside specific constructs
(bottom_type) @type.builtin
(self_type) @type.builtin
(wildcard_pattern) @variable.builtin

(closure_parameters
  [
    "|"
    "||"
  ] @punctuation.bracket)

(interpolation
  "{" @punctuation.special
  "}" @punctuation.special)

; --- Imports (use_declaration: Solution 1) ---

(use_declaration
  module: (_) @module)

(use_declaration
  name: (identifier) @module)

(use_declaration
  name: (type_identifier) @type)

(use_declaration
  alias: (identifier) @module)

(use_declaration
  alias: (type_identifier) @type)

(use_list
  (identifier) @module)

(use_list
  (type_identifier) @type)

(use_list 
  "self" @module)

"effect" @keyword

(effect_declaration
  name: (type_identifier) @type)

(effect_operation
  name: (identifier) @function.method)

; --- Types, Traits, Enums, Effects ---

(type_declaration
  name: (type_identifier) @type.definition)

(trait_declaration
  name: (type_identifier) @type.definition)

(const_declaration
  name: (type_identifier) @constant
  (#set! priority 101))

(enum_declaration
  name: (type_identifier) @type.definition)

(enum_variant
  name: (type_identifier) @constructor)

(impl_declaration
  trait: (type_identifier) @type)

(trait_bounds
  (type_identifier) @type)

(derive_clause
  (type_identifier) @type)

(type_path
  (identifier) @module)

(type_path
  (type_identifier) @type)

(constructor_path
  (identifier) @module)

(constructor_path
  (type_identifier) @constructor)

(constructor_path
  (type_identifier) @type
  .
  [
    "."
    "::"
  ]
  .
  (type_identifier))

; Only non-final lowercase segments of a path are modules (`math::PI`,
; `std::math::PI`); type segments and trailing call names stay untouched.
(path_expression
  (identifier) @module
  .
  "::"
  (#set! priority 101))

; --- Fields & Members ---

(labeled_type_field
  name: (identifier) @variable.member)

(labeled_field
  name: (identifier) @variable.member)

(field_pattern
  name: (identifier) @variable.member)

(field_expression
  field: (identifier) @variable.member)

(field_expression
  field: (type_identifier) @constructor)

(field_expression
  object: (field_expression
    field: (type_identifier) @type))

; --- Mod --- 
(mod_declaration
  name: (identifier) @module)

; --- Functions & Methods ---

(builtin_function_declaration
  name: (identifier) @function.builtin)

(function_declaration
  name: (identifier) @function)

(impl_body
  (function_declaration
    name: (identifier) @function.method))

; --- Parameters ---

(parameter
  pattern: (identifier) @variable.parameter)

(parameter
  pattern: (tuple_pattern
    (identifier) @variable.parameter))

(parameter
  pattern: (record_pattern
    (field_pattern
      pattern: (identifier) @variable.parameter)))

(parameter
  pattern: (variant_pattern
    payload: (pattern_arguments
      (identifier) @variable.parameter)))

(parameter
  pattern: (variant_pattern
    payload: (pattern_arguments
      (field_pattern
        pattern: (identifier) @variable.parameter))))

(closure_parameter
  pattern: (identifier) @variable.parameter)

(closure_parameter
  pattern: (tuple_pattern
    (identifier) @variable.parameter))

(closure_parameter
  pattern: (record_pattern
    (field_pattern
      pattern: (identifier) @variable.parameter)))

(closure_parameter
  pattern: (variant_pattern
    payload: (pattern_arguments
      (identifier) @variable.parameter)))

(closure_parameter
  pattern: (variant_pattern
    payload: (pattern_arguments
      (field_pattern
        pattern: (identifier) @variable.parameter))))

; --- Calls (placed after field_expression so method/function names win) ---

(call_expression
  function: (identifier) @function.call)

(call_expression
  function: (type_identifier) @constructor)

(call_expression
  function: (field_expression
    field: (identifier) @function.call))

(call_expression
  function: (field_expression
    field: (type_identifier) @constructor))

(qualified_dot_call_expression
  function: (module_path
    (identifier) @module))

(qualified_dot_call_expression
  function: (module_path
    (type_identifier) @type))

(qualified_dot_call_expression
  function: (module_path
    (identifier) @function.call .))

(qualified_dot_call_expression
  function: (module_path
    (type_identifier) @constructor .))
