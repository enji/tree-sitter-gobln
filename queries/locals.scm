; --- Scopes ---

[
  (source_file)
  (type_declaration)
  (enum_declaration)
  (impl_declaration)
  (function_declaration)
  (closure_expression)
  (block)
  (match_arm)
  (trait_declaration)
  (handler_arm)
] @local.scope

; --- Definitions ---

; Imports (use_declaration: Solution 1)
(use_declaration
  name: (identifier) @local.definition.import)

(use_declaration
  name: (type_identifier) @local.definition.import)

(use_declaration
  alias: (identifier) @local.definition.import)

(use_declaration
  alias: (type_identifier) @local.definition.import)

(use_list
  (identifier) @local.definition.import)

(use_list
  (type_identifier) @local.definition.import)

; Types, Enums, Variants, Type Parameters
(type_declaration
  name: (type_identifier) @local.definition.type)

(trait_declaration
  name: (type_identifier) @local.definition.type)

(const_declaration
  name: (type_identifier) @local.definition.constant)

(enum_declaration
  name: (type_identifier) @local.definition.type)

(enum_variant
  name: (type_identifier) @local.definition.type)

(type_parameter
  name: (type_identifier) @local.definition.type)

(mod_declaration) @local.scope
(mod_declaration
  name: (identifier) @local.definition)

(effect_declaration
  name: (type_identifier) @local.definition)

(effect_declaration
  body: (effect_body) @local.scope)

; Functions & Methods
(function_declaration
  name: (identifier) @local.definition.function)

(function_signature
  name: (identifier) @local.definition.function)

(handler_arm
  parameters: (handler_parameters
    (identifier) @local.definition.parameter))

; Parameters (parameter / closure_parameter inline hidden _simple_pattern)
(parameter
  pattern: (identifier) @local.definition.parameter)

(parameter
  pattern: (tuple_pattern
    (identifier) @local.definition.parameter))

(parameter
  pattern: (record_pattern
    (field_pattern
      pattern: (identifier) @local.definition.parameter)))

(parameter
  pattern: (variant_pattern
    payload: (pattern_arguments
      (identifier) @local.definition.parameter)))

(parameter
  pattern: (variant_pattern
    payload: (pattern_arguments
      (field_pattern
        pattern: (identifier) @local.definition.parameter))))

(closure_parameter
  pattern: (identifier) @local.definition.parameter)

(closure_parameter
  pattern: (tuple_pattern
    (identifier) @local.definition.parameter))

(closure_parameter
  pattern: (record_pattern
    (field_pattern
      pattern: (identifier) @local.definition.parameter)))

(closure_parameter
  pattern: (variant_pattern
    payload: (pattern_arguments
      (identifier) @local.definition.parameter)))

(closure_parameter
  pattern: (variant_pattern
    payload: (pattern_arguments
      (field_pattern
        pattern: (identifier) @local.definition.parameter))))

; let bindings
(let_statement
  pattern: (identifier) @local.definition.var)

(let_statement
  pattern: (tuple_pattern
    (identifier) @local.definition.var))

(let_statement
  pattern: (record_pattern
    (field_pattern
      pattern: (identifier) @local.definition.var)))

(let_statement
  pattern: (variant_pattern
    payload: (pattern_arguments
      (identifier) @local.definition.var)))

(let_statement
  pattern: (variant_pattern
    payload: (pattern_arguments
      (field_pattern
        pattern: (identifier) @local.definition.var))))

; match arm bindings (`pattern` wraps `_simple_pattern` and `or_pattern` only here)
(pattern
  (identifier) @local.definition.var)

(pattern
  (tuple_pattern
    (identifier) @local.definition.var))

(pattern
  (record_pattern
    (field_pattern
      pattern: (identifier) @local.definition.var)))

(pattern
  (variant_pattern
    payload: (pattern_arguments
      (identifier) @local.definition.var)))

(pattern
  (variant_pattern
    payload: (pattern_arguments
      (field_pattern
        pattern: (identifier) @local.definition.var))))

; --- References ---

(identifier) @local.reference
(type_identifier) @local.reference

