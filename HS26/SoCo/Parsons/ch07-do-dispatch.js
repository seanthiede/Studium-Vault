QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 7: do() and the OPS table (Python)",
  "chapter": "7",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "In the following, you have scrambled lines of code for a Python program that:",
      "description": [
        "defines `do`, which evaluates an expression of our interpreter",
        "defines `get_ops`, which builds the table of operations by introspection, and stores the table in `OPS`"
      ],
      "lines": [
        "OPS = get_ops",
        "func = OPS[expr[0]]",
        "for (name, fun) in globals().items():",
        "return func(expr[1:])",
        "ops[name.replace(\"do_\", \"\")] = fun",
        "ops = dict()",
        "def get_ops():",
        "if name.startswith(\"do_\"):",
        "if isinstance(expr, int):",
        "return ops",
        "def do(env, expr):",
        "assert expr[0] in OPS, f\"Unknown operation {expr[0]}\"",
        "return func(env, expr[0:])",
        "return func(env, expr[1:])",
        "return expr",
        "assert isinstance(expr, list)",
        "ops[name] = fun",
        "OPS = get_ops()"
      ],
      "solutions": [
        [
          [
            11,
            0
          ],
          [
            9,
            1
          ],
          [
            15,
            2
          ],
          [
            16,
            1
          ],
          [
            12,
            1
          ],
          [
            2,
            1
          ],
          [
            14,
            1
          ],
          [
            7,
            0
          ],
          [
            6,
            1
          ],
          [
            3,
            1
          ],
          [
            8,
            2
          ],
          [
            5,
            3
          ],
          [
            10,
            1
          ],
          [
            18,
            0
          ]
        ],
        [
          [
            7,
            0
          ],
          [
            6,
            1
          ],
          [
            3,
            1
          ],
          [
            8,
            2
          ],
          [
            5,
            3
          ],
          [
            10,
            1
          ],
          [
            11,
            0
          ],
          [
            9,
            1
          ],
          [
            15,
            2
          ],
          [
            16,
            1
          ],
          [
            12,
            1
          ],
          [
            2,
            1
          ],
          [
            14,
            1
          ],
          [
            18,
            0
          ]
        ],
        [
          [
            7,
            0
          ],
          [
            6,
            1
          ],
          [
            3,
            1
          ],
          [
            8,
            2
          ],
          [
            5,
            3
          ],
          [
            10,
            1
          ],
          [
            18,
            0
          ],
          [
            11,
            0
          ],
          [
            9,
            1
          ],
          [
            15,
            2
          ],
          [
            16,
            1
          ],
          [
            12,
            1
          ],
          [
            2,
            1
          ],
          [
            14,
            1
          ]
        ]
      ],
      "explanation": "**Distractors:** Line 4 (`return func(expr[1:])`) forgets the environment; all `do_*` functions share the signature `(env, args)` so that `do` can call any of them without knowing which one it is. Line 13 (`return func(env, expr[0:])`) is off by one: `expr[0:]` still contains the operation name, so e.g. `do_add` would get `[\"add\", 1, 2]` as its arguments. Line 17 (`ops[name] = fun`) registers the full name, so the table would contain `\"do_add\"` instead of `\"add\"`, and the program `[\"add\", 1, 2]` would not be found. Line 1 (`OPS = get_ops`) stores the function itself instead of calling it, so `expr[0] in OPS` would fail. **Order and indentation:** in `do`, the integer case returns early (level 2); the `assert`s check the list and the operation name before `OPS[expr[0]]` is used. In `get_ops`, the `if` is inside the `for` and `return ops` is at level 1, after the loop. `OPS = get_ops()` must come after `def get_ops` and after all `do_*` functions, because `globals()` only contains what has been defined when it runs. `do` itself does not start with `do_`, so it is not registered and may stand before or after `OPS = get_ops()`: all three orders are accepted. *(do: Book, Ch. 7, p. 56; get_ops: Week03/coding/interpreter.py, lines 60–67. The lecture's `do` stores `func_name = expr[0]` and `args = expr[1:]` in variables first; the book version is used here because it has a unique line order.)*"
    }
  ]
});
