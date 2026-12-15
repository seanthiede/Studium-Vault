QUIZ.register({
  "kind": "parsons",
  "title": "W02: func.py (Python, 22 lines)",
  "chapter": "6",
  "questions": [
    {
      "type": "parsons",
      "points": 22,
      "language": "python",
      "prompt": "Rebuild the **whole file** `Week02/coding/func.py` (Week02, Ch. 6 Running Tests): the functions under test, and a `main` that checks them \"by hand\". Comments are left out.",
      "description": [
        "Order: `add` → `absolute_value` → `main` → the `__main__` guard that calls `main()`",
        "`add(x, y)` returns the sum; `absolute_value(x)` handles positive and negative numbers with two separate `if`s (the file contains a deliberate bug for 0)",
        "`main` first prints `add(1, 2)`, `absolute_value(3)`, `absolute_value(-3)`, `absolute_value(0)`, then compares `add(1, 2)` with the expected value 3, then `absolute_value(0)` with 0, printing an error message if a result differs"
      ],
      "lines": [
        "print(add(1, 2))",
        "return -x",
        "if x > 0:",
        "return x",
        "return x + y",
        "def absolute_value(x):",
        "if actual_add_result == expected_add_result:",
        "if actual_abs_result_zero != expected_abs_result_zero:",
        "actual_add_result = add(1, 2)",
        "def add(x, y):",
        "if actual_add_result != expected_add_result:",
        "if x >= 0:",
        "expected_add_result = 3",
        "print(\"Error in add\")",
        "expected_abs_result_zero = 0",
        "if x < 0:",
        "main()",
        "actual_abs_result_zero = absolute_value(0)",
        "print(\"Error in absolute value for zero\")",
        "print(absolute_value(-3))",
        "def main():",
        "print(absolute_value(0))",
        "if __name__ == \"func\":",
        "print(absolute_value(3))",
        "if __name__ == \"__main__\":"
      ],
      "solution": [
        [
          10,
          0
        ],
        [
          5,
          1
        ],
        [
          6,
          0
        ],
        [
          3,
          1
        ],
        [
          4,
          2
        ],
        [
          16,
          1
        ],
        [
          2,
          2
        ],
        [
          21,
          0
        ],
        [
          1,
          1
        ],
        [
          24,
          1
        ],
        [
          20,
          1
        ],
        [
          22,
          1
        ],
        [
          9,
          1
        ],
        [
          13,
          1
        ],
        [
          11,
          1
        ],
        [
          14,
          2
        ],
        [
          18,
          1
        ],
        [
          15,
          1
        ],
        [
          8,
          1
        ],
        [
          19,
          2
        ],
        [
          25,
          0
        ],
        [
          17,
          1
        ]
      ],
      "explanation": "**Distractors:** `if x >= 0:` would *fix* the bug. The file only has `if x > 0:` and `if x < 0:`, so for `x == 0` neither branch runs and the function returns `None`. This bug is what the manual check, the tests and the interpreter of this week reveal. `if actual_add_result == expected_add_result:` inverts the check: the error message must be printed when actual and expected **differ** (`!=`). `if __name__ == \"func\":` would run `main()` exactly when the file is **imported** (in an imported module, `__name__` is the module name). The guard must compare with `\"__main__\"`, the value of `__name__` in the script that was started *(Book, Sec. 6.2, p. 46; Sec. 7.1, p. 53)*. **Order and indentation:** the two `if`s of `absolute_value` are both at level 1 (not `if`/`elif`, and not nested). In `main`, each check consists of actual result → expected result → `if` (level 1) → `print` (level 2). The guard is at module level and `main()` at level 1. **Design:** checking printed output by eye does not scale; the step from `main` to test functions with `assert` is the start of Ch. 6: a test states the expected result in code, so a program can run it again and again *(Book, Sec. 6.1, pp. 44–45)*. The guard makes `func.py` safe to import from `test_func.py`, `test_func_manual.py` and `interpreter.py` without running `main`."
    }
  ]
});
