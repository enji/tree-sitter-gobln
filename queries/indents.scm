; --- Delimited containers ---

[
  (block)
  (match_block)
  (enum_body)
  (impl_body)
  (use_list)
  (parameter_list)
  (argument_list)
  (variant_fields)
  (pattern_arguments)
  (effect_clause)
  (derive_clause)
  (type_parameters)
  (type_arguments)
  (tuple_type)
  (parenthesized_type)
  (function_type)
  (parenthesized_expression)
  (tuple_expression)
  (record_expression)
  (tuple_pattern)
  (record_pattern)
  (interpolation)
] @indent.begin

; --- Clause / expression continuations ---

[
  (let_statement)
  (type_declaration)
  (match_arm)
  (closure_expression)
  (closure_parameters)
] @indent.begin

; --- Closing delimiters & branch tokens ---

[
  "}"
  ")"
  "]"
] @indent.branch @indent.end

"else" @indent.branch

(closure_parameters
  "|" @indent.branch @indent.end .)

(let_statement
  ";" @indent.end)

(type_declaration
  ";" @indent.end)

; --- Comments & strings ---

[
  (line_comment)
  (block_comment)
] @indent.auto

[
  (string_content)
  (escape_sequence)
] @indent.ignore

