/**
 * @file Gobln grammar for tree-sitter
 * @author enji
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const PREC = {
  CLOSURE: 1,
  RANGE: 2,
  OR: 3,
  AND: 4,
  COMPARE: 5,
  BIT_OR: 6,
  BIT_XOR: 7,
  BIT_AND: 8,
  SHIFT: 9,
  ADD: 10,
  MUL: 11,
  AS: 12,
  UNARY: 13,
  CALL: 15,
  FIELD: 15,
  TRY: 15,
};

/**
 * @param {RuleOrLiteral} rule
 */
function commaSep1(rule) {
  return seq(rule, repeat(seq(',', rule)));
}

/**
 * @param {RuleOrLiteral} rule
 */
function commaSepTrailing(rule) {
  return optional(seq(commaSep1(rule), optional(',')));
}

/**
 * @param {RuleOrLiteral} rule
 * @param {RuleOrLiteral} separator
 */
function sep1(rule, separator) {
  return seq(rule, repeat(seq(separator, rule)));
}

export default grammar({
  name: 'gobln',

  extras: $ => [
    /\s/,
    $.line_comment,
    $.block_comment,
  ],

  word: $ => $.identifier,

  conflicts: $ => [
    [$.type_path, $._expression_without_block],
    [$.tuple_type, $.unit_expression],
    [$.type_path, $.path_expression],
    [$.type_arguments, $.literal],
  ],

  rules: {
    source_file: $ => seq(optional($.shebang), repeat($._item)),

    _item: $ => choice(
      $.use_declaration,
      $.mod_declaration,              
      $.effect_declaration,
      $.builtin_function_declaration,
      $.trait_declaration,
      $.function_declaration,
      $.const_declaration,
      $.type_declaration,
      $.enum_declaration,
      $.impl_declaration,
      $.extern_declaration,
      $.test_declaration,
    ),

    // Shebang is only valid as the very first token of the file (byte offset 0).
    shebang: $ => token.immediate(seq('#!', /[^\n]*/)),

    // --- Imports ---
    use_declaration: $ => seq(
      'use',
      choice(
        field('name', choice($.identifier, $.type_identifier)),
        seq(
          repeat1(seq(field('module', choice($.identifier, $.type_identifier)), choice('.', '::'))),
          choice(
            field('name', choice($.identifier, $.type_identifier)),
            field('items', $.use_list),
          ),
        ),
      ),
      optional(seq('as', field('alias', choice($.identifier, $.type_identifier)))),
      ';',
    ),
    use_list: $ => seq(
      '{',
      commaSep1(choice(
        'self',
        $.identifier,
        $.type_identifier,
      )),
      optional(','),
      '}',
    ),

    module_path: $ => sep1(choice($.identifier, $.type_identifier), choice('.', '::')),

    // --- Declarations ---
    mod_declaration: $ => seq(
      'mod',
      field('name', $.identifier),
      field('body', $.mod_body),
    ),

    mod_body: $ => seq(
      '{',
      repeat($._item),
      '}',
    ),

    effect_declaration: $ => seq(
      optional('pub'),
      'effect',
      field('name', $.type_identifier),
      optional(field('type_parameters', $.type_parameters)),
      choice(
        field('body', $.effect_body),
        field('alias', $.effect_alias),
      ),
    ),
  
    effect_body: $ => seq(
      '{',
      repeat($.effect_operation),
      '}',
    ),

    trait_declaration: $ => seq(
      optional('builtin'),
      'trait',
      field('name', $.type_identifier),
      optional(field('type_parameters', $.type_parameters)),
      field('body', $.trait_body),
    ),

    trait_body: $ => seq(
      '{',
      repeat($.effect_operation),
      '}',
    ),

    test_declaration: $ => seq(
      'test',
      field('name', $.string_literal),
      field('body', $.block),
    ),

    extern_declaration: $ => seq(
      'extern',
      field('abi', $.string_literal),
      '{',
      repeat($.function_signature),
      '}',
    ),

    function_signature: $ => seq(
      'fn',
      field('name', $.identifier),
      optional(field('type_parameters', $.type_parameters)),
      field('parameters', $.parameter_list),
      optional(seq('->', field('return_type', $._type))),
      optional(field('effects', $.effect_clause)),
      repeat($.contract_clause),
      ';',
    ),
  
    effect_alias: $ => seq(
      '=',
      $._type,
      repeat(seq('+', $._type)),
      ';',
    ),
  
    effect_operation: $ => seq(
      'fn',
      field('name', $.identifier),
      optional(field('type_parameters', $.type_parameters)),
      field('parameters', $.parameter_list),
      optional(seq('->', field('return_type', $._type))),
      optional(field('effects', $.effect_clause)),
      repeat($.contract_clause),
      ';',
    ),

    builtin_function_declaration: $ => seq(
      'builtin',
      'fn',
      field('name', $.identifier),
      optional(field('type_parameters', $.type_parameters)),
      field('parameters', $.parameter_list),
      optional(seq('->', field('return_type', $._type))),
      optional(field('effects', $.effect_clause)),
      repeat($.contract_clause),
      ';',
    ),

    function_declaration: $ => seq(
      optional('pub'),
      'fn',
      field('name', $.identifier),
      optional(field('type_parameters', $.type_parameters)),
      field('parameters', $.parameter_list),
      optional(seq('->', field('return_type', $._type))),
      optional(field('effects', $.effect_clause)),
      repeat($.contract_clause),
      field('body', $.block),
    ),

    contract_clause: $ => seq(
      choice('requires', 'ensures'),
      field('condition', $._expression),
    ),

    const_declaration: $ => seq(
      optional('pub'),
      'const',
      field('name', $.type_identifier),
      ':',
      field('type', $._type),
      '=',
      field('value', $._expression),
      ';',
    ),

    parameter_list: $ => seq(
      '(',
      commaSepTrailing($.parameter),
      ')',
    ),

    parameter: $ => seq(
      field('pattern', $._simple_pattern),
      ':',
      field('type', $._type),
    ),

    effect_clause: $ => seq(
      'with',
      '(',
      commaSepTrailing(seq($.type_path, optional($.type_arguments))),
      ')',
    ),

    type_declaration: $ => seq(
      optional('pub'),
      'type',
      field('name', $.type_identifier),
      optional(field('type_parameters', $.type_parameters)),
      '=',
      field('type', $._type),
      optional($.derive_clause),
      ';',
    ),

    enum_declaration: $ => seq(
      optional('pub'),
      'enum',
      field('name', $.type_identifier),
      optional(field('type_parameters', $.type_parameters)),
      optional($.derive_clause),
      field('body', $.enum_body),
      optional(';'),
    ),

    enum_body: $ => seq(
      '{',
      commaSepTrailing($.enum_variant),
      '}',
    ),

    enum_variant: $ => seq(
      field('name', $.type_identifier),
      optional(field('fields', $.variant_fields)),
    ),

    variant_fields: $ => seq(
      '(',
      commaSepTrailing(choice($.labeled_type_field, $._type)),
      ')',
    ),

    derive_clause: $ => seq(
      'derive',
      '(',
      commaSep1($.type_identifier),
      optional(','),
      ')',
    ),

    // Closed built-in traits only (validated semantically by the compiler)
    impl_declaration: $ => seq(
      'impl',
      optional(field('type_parameters', $.type_parameters)),
      field('trait', $.type_identifier),
      'for',
      field('type', $._type),
      field('body', $.impl_body),
    ),

    impl_body: $ => seq(
      '{',
      repeat($.function_declaration),
      '}',
    ),

    // --- Generics ---

    type_parameters: $ => seq(
      '[',
      commaSep1($.type_parameter),
      optional(','),
      ']',
    ),

    type_parameter: $ => seq(
      field('name', $.type_identifier),
      optional(seq(':', field('bounds', $.trait_bounds))),
    ),

    trait_bounds: $ => sep1($.type_identifier, '+'),

    // Prefer interpreting `path::fn[T](...)` / `path::fn[3](...)` as a call with
    // type arguments over an index expression whose result is called. The
    // dynamic precedence resolves the `[type_arguments, literal]` and
    // `[type_path, path_expression]` GLR conflicts in favor of the generic call
    // when a `(` follows the closing bracket.
    type_arguments: $ => prec.dynamic(1, seq(
      '[',
      commaSep1(choice($._type, $.integer_literal)),
      optional(','),
      ']',
    )),

    // --- Types ---

    _type: $ => choice(
      $.primitive_type,
      $.self_type,
      $.bottom_type,
      $.named_type,
      $.tuple_type,
      $.parenthesized_type,
      $.function_type,
    ),

    self_type: $ => 'Self',

    primitive_type: $ => choice(
      'i32', 'i64', 'i128',
      'u8', 'u16', 'u32', 'u64', 'u128', 'usize',
      'f32', 'f64',
      'bool', 'char',
    ),

    bottom_type: $ => '!',

    named_type: $ => prec.left(seq(
      field('name', $.type_path),
      optional(field('type_arguments', $.type_arguments)),
    )),

    type_path: $ => prec.right(choice(
      seq($.type_identifier, repeat(seq('::', choice($.identifier, $.type_identifier)))),
      seq($.identifier, repeat1(seq('::', choice($.identifier, $.type_identifier)))),
    )),

    tuple_type: $ => choice(
      seq('(', ')'),
      seq('(', commaSep1($.labeled_type_field), optional(','), ')'),
      seq('(', $._type, ',', commaSepTrailing($._type), ')'),
    ),

    labeled_type_field: $ => seq(
      field('name', $.identifier),
      ':',
      field('type', $._type),
      optional(seq('=', field('default', $._expression))),
    ),

    parenthesized_type: $ => seq('(', $._type, ')'),

    function_type: $ => prec.right(seq(
      'fn',
      '(',
      commaSepTrailing($._type),
      ')',
      optional(seq('->', field('return_type', $._type))),
      optional(field('effects', $.effect_clause)),
    )),

    // --- Blocks & Statements ---

    block: $ => seq(
      '{',
      repeat($.statement),
      optional(field('tail', choice($._expression, $.return_expression))),
      '}',
    ),

    statement: $ => choice(
      $.let_statement,
      $.guard_statement,
      $.function_declaration,
      $.return_statement,
      $.expression_statement,
    ),

    guard_statement: $ => seq(
      'guard',
      field('condition', $._expression),
      ';',
    ),

    return_statement: $ => seq(
      'return',
      optional(field('value', $._expression)),
      ';',
    ),

    let_statement: $ => seq(
      'let',
      field('pattern', $._simple_pattern),
      optional(seq(':', field('type', $._type))),
      '=',
      field('value', $._expression),
      ';',
    ),

    expression_statement: $ => choice(
      seq($._expression, ';'),
      prec(-1, $._expression_with_block),
    ),

    // --- Expressions ---

    _expression: $ => choice(
      $._expression_without_block,
      $._expression_with_block,
    ),

    _expression_with_block: $ => choice(
      $.block,
      $.if_expression,
      $.match_expression,
      $.handle_expression,
    ),

    _expression_without_block: $ => choice(
      $.identifier,
      $.type_identifier,
      $.path_expression,
      $.literal,
      $.array_expression,
      $.unit_expression,
      $.parenthesized_expression,
      $.tuple_expression,
      $.record_expression,
      $.closure_expression,
      $.binary_expression,
      $.unary_expression,
      $.as_expression,
      $.try_expression,
      $.call_expression,
      $.qualified_dot_call_expression,
      $.field_expression,
      $.index_expression,
      $.range_expression,
      $.range_inclusive_expression,
    ),

    if_expression: $ => seq(
      'if',
      field('condition', $._expression),
      field('consequence', $.block),
      optional(seq(
        'else',
        field('alternative', choice($.if_expression, $.block)),
      )),
    ),

    match_expression: $ => seq(
      'match',
      field('value', $._expression),
      field('body', $.match_block),
    ),

    match_block: $ => seq(
      '{',
      commaSepTrailing($.match_arm),
      '}',
    ),

    match_arm: $ => seq(
      field('pattern', $.pattern),
      optional(seq('if', field('guard', $._expression))),
      '->',
      field('value', choice($._expression, $.return_expression)),
    ),

    // `return` / `return expr` without a trailing semicolon, for match arm bodies.
    // A bare `return` ends before `,` or `}` because those cannot start an expression.
    return_expression: $ => seq(
      'return',
      optional(field('value', $._expression)),
    ),

    handle_expression: $ => seq(
      'handle',
      field('body', $.block),
      field('handlers', $.handler_block),
    ),

    handler_block: $ => seq(
      '{',
      commaSepTrailing($.handler_arm),
      '}',
    ),

    handler_arm: $ => seq(
      field('effect', $.type_identifier),
      optional(field('type_arguments', $.type_arguments)),
      '::',
      field('operation', $.identifier),
      field('parameters', $.handler_parameters),
      '->',
      field('body', $._expression),
    ),

    handler_parameters: $ => seq(
      '(',
      commaSepTrailing($.identifier),
      ')',
    ),

    closure_expression: $ => prec.right(PREC.CLOSURE, seq(
      field('parameters', $.closure_parameters),
      choice(
        seq(
          '->',
          field('return_type', $._type),
          optional(field('effects', $.effect_clause)),
          field('body', $.block),
        ),
        field('body', $._expression),
      ),
    )),

    closure_parameters: $ => choice(
      '||',
      seq('|', commaSepTrailing($.closure_parameter), '|'),
    ),

    closure_parameter: $ => seq(
      field('pattern', $._simple_pattern),
      optional(seq(':', field('type', $._type))),
    ),

    binary_expression: $ => {
      const table = [
        [PREC.OR, '||'],
        [PREC.AND, '&&'],
        [PREC.COMPARE, choice('==', '!=', '<', '<=', '>', '>=')],
        [PREC.BIT_OR, '|'],
        [PREC.BIT_XOR, '^'],
        [PREC.BIT_AND, '&'],
        [PREC.SHIFT, choice('<<', '>>')],
        [PREC.ADD, choice('+', '-')],
        [PREC.MUL, choice('*', '/', '%')],
      ];
      return choice(...table.map(([precedence, operator]) =>
        prec.left(precedence, seq(
          field('left', $._expression),
          field('operator', operator),
          field('right', $._expression),
        )),
      ));
    },

    range_expression: $ => prec.left(PREC.RANGE, seq(
      field('left', $._expression),
      '..',
      optional(field('right', $._expression)),
    )),

    range_inclusive_expression: $ => prec.left(PREC.RANGE, seq(
      field('left', $._expression),
      '..=',
      field('right', $._expression),
    )),

    unary_expression: $ => prec(PREC.UNARY, seq(
      field('operator', choice('!', '-', '~')),
      field('operand', $._expression),
    )),

    as_expression: $ => prec.left(PREC.AS, seq(
      field('value', $._expression),
      'as',
      field('type', $._type),
    )),

    try_expression: $ => prec.left(PREC.TRY, seq(
      field('value', $._expression),
      '?',
    )),

    call_expression: $ => prec.left(PREC.CALL, seq(
      field('function', $._expression),
      optional(field('type_arguments', $.type_arguments)),
      field('arguments', $.argument_list),
    )),

    // Module-qualified dot call: expr.(mod::fn)(args) / expr.(mod::fn)[T](args)
    qualified_dot_call_expression: $ => prec.left(PREC.CALL, seq(
      field('receiver', $._expression),
      '.',
      '(',
      field('function', $.module_path),
      ')',
      optional(field('type_arguments', $.type_arguments)),
      field('arguments', $.argument_list),
    )),

    field_expression: $ => prec.left(PREC.FIELD, seq(
      field('object', $._expression),
      '.',
      field('field', choice($.identifier, $.type_identifier, $.integer_literal)),
    )),

    index_expression: $ => prec.left(PREC.FIELD, seq(
      field('object', $._expression),
      '[',
      field('index', $._expression),
      ']',
    )),

    array_expression: $ => seq(
      '[',
      commaSepTrailing($._expression),
      ']',
    ),

    path_expression: $ => prec.right(choice(
      seq($.type_identifier, repeat1(seq('::', choice($.identifier, $.type_identifier)))),
      seq($.identifier, repeat1(seq('::', choice($.identifier, $.type_identifier)))),
    )),
    argument_list: $ => seq(
      '(',
      commaSepTrailing(choice($._expression, $.labeled_argument)),
      ')',
    ),

    labeled_argument: $ => seq(
      field('name', $.identifier),
      ':',
      field('value', $._expression),
    ),

    unit_expression: $ => seq('(', ')'),

    parenthesized_expression: $ => seq('(', $._expression, ')'),

    tuple_expression: $ => seq(
      '(',
      $._expression,
      ',',
      commaSepTrailing($._expression),
      ')',
    ),

    record_expression: $ => seq(
      '(',
      commaSep1($.labeled_field),
      optional(','),
      ')',
    ),

    labeled_field: $ => seq(
      field('name', $.identifier),
      ':',
      field('value', $._expression),
    ),

    // --- Patterns ---

    pattern: $ => choice(
      $._simple_pattern,
      $.or_pattern,
    ),

    or_pattern: $ => prec.left(seq(
      $.pattern,
      '|',
      $.pattern,
    )),

    _simple_pattern: $ => choice(
      $.wildcard_pattern,
      $.identifier,
      $.literal_pattern,
      $.tuple_pattern,
      $.record_pattern,
      $.variant_pattern,
    ),

    wildcard_pattern: $ => '_',

    literal_pattern: $ => choice(
      $.integer_literal,
      $.float_literal,
      $.char_literal,
      $.byte_literal,
      $.boolean_literal,
      $.string_literal,
      $.raw_string_literal,
      $.multiline_string_literal,
      $.raw_multiline_string_literal,
      seq('-', choice($.integer_literal, $.float_literal)),
    ),

    tuple_pattern: $ => choice(
      seq('(', ')'),
      seq('(', $._simple_pattern, ')'),
      seq('(', $._simple_pattern, ',', commaSepTrailing($._simple_pattern), ')'),
    ),

    record_pattern: $ => seq(
      '(',
      commaSep1($.field_pattern),
      optional(','),
      ')',
    ),

    field_pattern: $ => seq(
      field('name', $.identifier),
      ':',
      field('pattern', $._simple_pattern),
    ),

    variant_pattern: $ => seq(
      field('constructor', $.constructor_path),
      optional(field('payload', $.pattern_arguments)),
    ),

    constructor_path: $ => choice(
      seq($.type_identifier, repeat(seq(choice('.', '::'), choice($.identifier, $.type_identifier)))),
      seq($.identifier, repeat1(seq(choice('.', '::'), choice($.identifier, $.type_identifier)))),
    ),

    pattern_arguments: $ => seq(
      '(',
      optional(seq(
        choice(
          commaSep1($.field_pattern),
          commaSep1($._simple_pattern),
        ),
        optional(','),
      )),
      ')',
    ),

    // --- Literals ---

    literal: $ => choice(
      $.integer_literal,
      $.float_literal,
      $.char_literal,
      $.byte_literal,
      $.boolean_literal,
      $.string_literal,
      $.raw_string_literal,
      $.multiline_string_literal,
      $.raw_multiline_string_literal,
    ),

    integer_literal: $ => token(seq(
      choice(
        /[0-9][0-9_]*/,
        /0[xX][0-9a-fA-F][0-9a-fA-F_]*/,
        /0[bB][01][01_]*/,
        /0[oO][0-7][0-7_]*/,
      ),
      optional(choice('i32', 'i64', 'i128', 'u8', 'u16', 'u32', 'u64', 'u128', 'usize')),
    )),

    float_literal: $ => token(choice(
      seq(/[0-9][0-9_]*/, '.', /[0-9][0-9_]*/, optional(/[eE][+-]?[0-9][0-9_]*/), optional(choice('f32', 'f64'))),
      seq(/[0-9][0-9_]*/, /[eE][+-]?[0-9][0-9_]*/, optional(choice('f32', 'f64'))),
      seq(/[0-9][0-9_]*/, choice('f32', 'f64')),
    )),

    char_literal: $ => token(seq(
      "'",
      choice(
        /[^'\\]/,
        seq('\\', choice(
          /['"\\nrt0]/,
          /x[0-9a-fA-F]{2}/,
          /u\{[0-9a-fA-F_]+\}/,
        )),
      ),
      "'",
    )),

    byte_literal: $ => token(seq(
      'b',
      "'",
      choice(
        /[^'\\]/,
        seq('\\', choice(
          /['"\\nrt0]/,
          /x[0-9a-fA-F]{2}/,
        )),
      ),
      "'",
    )),

    boolean_literal: $ => choice('true', 'false'),

    string_literal: $ => seq(
      '"',
      repeat(choice(
        $.string_content,
        $.escape_sequence,
        $.interpolation,
      )),
      '"',
    ),

    string_content: $ => token.immediate(prec(1, /[^"\\{}]+/)),

    // Backslash escapes (`\{`, `\}`, ...) plus the brace escapes `{{` and `}}`.
    escape_sequence: $ => token.immediate(choice(
      seq(
        '\\',
        choice(
          /["'\\nrt0{}]/,
          /x[0-9a-fA-F]{2}/,
          /u\{[0-9a-fA-F_]+\}/,
        ),
      ),
      '{{',
      '}}',
    )),

    interpolation: $ => seq(
      token.immediate('{'),
      $._expression,
      '}',
    ),

    // Raw single-line strings: `r"..."` with no escapes or interpolation.
    raw_string_literal: $ => token(seq('r"', /[^"\r\n]*/, '"')),

    // Multiline strings (`"""..."""`), including embedded quotes and escapes.
    multiline_string_literal: $ => seq(
      '"""',
      repeat(choice(
        $.multiline_string_content,
        '"',
        $.escape_sequence,
        $.interpolation,
      )),
      '"""',
    ),

    multiline_string_content: $ => token.immediate(prec(1, /[^"\\{}]+/)),

    // Raw multiline strings (`r"""..."""`) with no escapes or interpolation.
    raw_multiline_string_literal: $ => seq(
      'r"""',
      repeat(choice(
        $.raw_multiline_string_content,
        '"',
      )),
      '"""',
    ),

    raw_multiline_string_content: $ => token.immediate(prec(1, /[^"]+/)),

    // --- Identifiers & Comments ---

    identifier: $ => /[a-z_][a-zA-Z0-9_]*/,

    type_identifier: $ => /[A-Z][a-zA-Z0-9_]*/,

    line_comment: $ => token(seq('//', /[^\n]*/)),

    block_comment: $ => token(seq(
      '/*',
      /[^*]*\*+([^/*][^*]*\*+)*/,
      '/',
    )),
  },
});
