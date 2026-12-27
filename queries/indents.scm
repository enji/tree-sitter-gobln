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
  (mod_body)
  (effect_body)
  (trait_body)
  (handler_block)
  (handler_parameters)
  (extern_declaration)
] @indent.begin

; --- Clause / expression continuations ---

[
  (let_statement)
  (guard_statement)
  (const_declaration)
  (type_declaration)
  (effect_alias)
  (match_arm)
  (handler_arm)
  (closure_expression)
  (closure_parameters)
  (call_expression)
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

(guard_statement
  ";" @indent.end)

(const_declaration
  ";" @indent.end)

(type_declaration
  ";" @indent.end)

(effect_alias
  ";" @indent.end)

; --- Comments & strings ---

[
  (line_comment)
  (block_comment)
  (shebang)
] @indent.auto

[
  (string_content)
  (multiline_string_content)
  (raw_multiline_string_content)
  (escape_sequence)
] @indent.ignore

