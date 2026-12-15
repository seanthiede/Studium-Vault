QUIZ.register({
  "kind": "parsons",
  "title": "W02: test_func.py (Python, 21 lines)",
  "chapter": "6",
  "questions": [
    {
      "type": "parsons",
      "points": 21,
      "language": "python",
      "prompt": "Rebuild the **whole file** `Week02/coding/test_func.py`: five unit tests for `func.py` written for real **pytest** (there is no runner code in this file). Lines with the same text are interchangeable.",
      "description": [
        "the file imports the module `func` and calls the functions through it",
        "order of the tests: `test_add` (1 + 2) → `test_absolute_value_zero` (0) → `test_absolute_value_positive` (3) → `test_absolute_value_negative` (-30) → `test_add_zero` (1 + 0)",
        "every test has the same three steps: compute the actual result, set the expected result, `assert` that they are equal"
      ],
      "lines": [
        "assert actual_result == expected_result",
        "actual_result = func.add(1, 2)",
        "actual_result = add(1, 2)",
        "assert actual_result == expected_result",
        "expected_result = 1",
        "expected_result = -30",
        "actual_result = func.absolute_value(3)",
        "expected_result = 3",
        "assert actual_result == expected_result",
        "def test_absolute_value_positive():",
        "expected_result = 0",
        "def test_absolute_value_zero():",
        "assert actual_result == expected_result",
        "def test_absolute_value_negative():",
        "import func",
        "expected_result = 30",
        "assert actual_result == expected_result",
        "actual_result = func.absolute_value(-30)",
        "expected_result = 3",
        "def test_add():",
        "def test_add_zero():",
        "actual_result = func.add(1, 0)",
        "assert actual_result = expected_result",
        "actual_result = func.absolute_value(0)"
      ],
      "solution": [
        [
          15,
          0
        ],
        [
          20,
          0
        ],
        [
          2,
          1
        ],
        [
          19,
          1
        ],
        [
          4,
          1
        ],
        [
          12,
          0
        ],
        [
          24,
          1
        ],
        [
          11,
          1
        ],
        [
          9,
          1
        ],
        [
          10,
          0
        ],
        [
          7,
          1
        ],
        [
          8,
          1
        ],
        [
          17,
          1
        ],
        [
          14,
          0
        ],
        [
          18,
          1
        ],
        [
          16,
          1
        ],
        [
          1,
          1
        ],
        [
          21,
          0
        ],
        [
          22,
          1
        ],
        [
          5,
          1
        ],
        [
          13,
          1
        ]
      ],
      "explanation": "**Distractors:** `assert actual_result = expected_result` is a `SyntaxError`: `=` is assignment, the comparison is `==`. `actual_result = add(1, 2)` ignores how the module was imported: `import func` binds only the name `func`, so the function is `func.add` (a bare `add` would need `from func import add`). `expected_result = -30` is wrong for `absolute_value(-30)`: the absolute value is `30`. **Order and indentation:** every test is `def` (level 0) + three lines at level 1; the expected value must match the call in the same test. **Design:** each test follows the pattern actual → expected → `assert`. If the check is false, `assert` raises `AssertionError`, which a runner counts as **fail**; any other exception counts as **error** *(Book, Sec. 6.1, p. 45)*. There is no `run_tests` here: `pytest` finds the functions whose names start with `test` by itself, just like our own runner in `test_func_manual.py` does with `globals()` *(Book, Sec. 6.2, pp. 46–47)*. Expected outcome: 4 pass, 1 fail (`test_absolute_value_zero`, because `absolute_value(0)` returns `None` and `None == 0` is `False`). Tests must not depend on their order: \"every unit test should work independently\" *(Book, Sec. 6.1 box \"Independence\", p. 46)*."
    }
  ]
});
