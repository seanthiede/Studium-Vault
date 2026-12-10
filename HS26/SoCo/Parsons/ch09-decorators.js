QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 9: Decorator with an argument, wrap(label) (Python)",
  "chapter": "9",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "Reconstruct the book's decorator that takes an argument: `wrap(label)` creates a decorator that wraps a function so that a labelled line is printed before and after every call. Then apply it to a function `original` and call that function.",
      "description": [
        "`wrap(label)` is not itself the decorator: it returns `_decorate`, the one-argument function that Python applies to the decorated function",
        "`_decorate(func)` returns `_inner`, which accepts any number of positional arguments, prints `++ <label>`, calls `func` with the same arguments and prints `-- <label>`",
        "`original(message)` is decorated with the label `\"wrapping\"` using the `@` syntax; `original(\"example\")` prints `++ wrapping`, `original: example`, `-- wrapping`"
      ],
      "lines": [
        "func(args)",
        "original(\"example\")",
        "print(f\"original: {message}\")",
        "return _decorate",
        "def wrap(label):",
        "print(f\"-- {label}\")",
        "def _decorate(func, label):",
        "print(f\"++ {label}\")",
        "def original(message):",
        "func(*args)",
        "return _inner()",
        "def _decorate(func):",
        "return _inner",
        "@wrap(\"wrapping\")",
        "def _inner(*args):",
        "original = wrap(original)"
      ],
      "solution": [
        [
          5,
          0
        ],
        [
          12,
          1
        ],
        [
          15,
          2
        ],
        [
          8,
          3
        ],
        [
          10,
          3
        ],
        [
          6,
          3
        ],
        [
          13,
          2
        ],
        [
          4,
          1
        ],
        [
          14,
          0
        ],
        [
          9,
          0
        ],
        [
          3,
          1
        ],
        [
          2,
          0
        ]
      ],
      "explanation": "**Distractors:** Line 7 gives the decorator a second parameter, but Python calls a decorator with exactly one argument, the function being decorated. The label must therefore come from the enclosing call `wrap(label)` and is captured in the closure *(Book, Sec. 9.3, p. 75)*. Line 1 passes the tuple of arguments as one single argument, so the output would be `original: ('example',)`; `*args` in the call spreads the tuple again. Line 11 calls `_inner` with no arguments while decorating, instead of returning the wrapper; `func()` then fails because `original` needs `message`. Line 16 is the manual form `name = wrap(name)` from p. 74, which only works for a decorator without arguments: here `label` would become the function and `original` would become `_decorate`, so `original(\"example\")` would print nothing. **Order and indentation:** `wrap` must be defined before `@wrap(\"wrapping\")`, because the decorator expression is evaluated when `def original` runs: Python first calls `wrap(\"wrapping\")`, then applies the returned `_decorate` to `original`. The `@` line stands directly above `def original`. Three nesting levels: `_inner`'s body at level 3, `return _inner` at level 2 (inside `_decorate`), `return _decorate` at level 1 (inside `wrap`). The three lines of `_inner` are ordered by the output. *(Book, Sec. 9.3, p. 74–75.)*"
    }
  ]
});
