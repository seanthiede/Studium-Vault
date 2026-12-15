QUIZ.register({
  "kind": "parsons",
  "title": "W02: test_func_manual.py (Python, 48 lines)",
  "chapter": "6",
  "questions": [
    {
      "type": "parsons",
      "points": 48,
      "language": "python",
      "prompt": "Rebuild the **whole file** `Week02/coding/test_func_manual.py`: our own simplified version of pytest from Ch. 6. Five tests, a runner that finds them through `globals()`, and a function that lists them. Lines with the same text are interchangeable.",
      "description": [
        "order of the tests: `test_add` (1 + 2) → `test_add_zero` (1 + 0) → `test_absolute_value_zero` (0) → `test_absolute_value_positive` (3) → `test_absolute_value_negative` (-30); each test: actual result, expected result, `assert`",
        "`run_tests()` counts pass/fail/error in a dict, skips every global whose name does not start with `test_`, prints the name, runs the test and, for each outcome, first increases the counter, then prints `pass`/`fail`/`error`; at the end it prints the three totals in the order pass, fail, error",
        "`find_tests(prefix = \"test_\")` returns a list of all global **values** whose names start with the prefix",
        "at the end of the file: print the result of `find_tests()`, then call `run_tests()`"
      ],
      "lines": [
        "found_tests.append(name)",
        "def test_add():",
        "assert actual_result == expected_result",
        "print(\"fail: \" + str(results[\"fail\"]))",
        "print(\"error\")",
        "results[\"pass\"] += 1",
        "continue",
        "assert actual_result == expected_result",
        "import func",
        "for (name, value) in globals().items():",
        "results[\"fail\"] += 1",
        "return found_tests",
        "for (name, test) in globals().items():",
        "for (name, test) in globals():",
        "print(name)",
        "if name.startswith(prefix):",
        "def test_absolute_value_positive():",
        "expected_result = 30",
        "print(\"fail\")",
        "def run_tests():",
        "assert actual_result == expected_result",
        "def find_tests(prefix):",
        "def test_add_zero():",
        "test()",
        "results = {\"pass\": 0, \"fail\": 0, \"error\": 0}",
        "def find_tests(prefix = \"test_\"):",
        "expected_result = 3",
        "print(\"pass: \" + results[\"pass\"])",
        "assert actual_result == expected_result",
        "actual_result = func.absolute_value(0)",
        "print(find_tests())",
        "try:",
        "assert actual_result == expected_result",
        "print(\"error: \" + str(results[\"error\"]))",
        "if not name.startswith(\"test_\"):",
        "def test_absolute_value_zero():",
        "if name.startswith(\"test_\"):",
        "expected_result = 0",
        "actual_result = func.absolute_value(-30)",
        "actual_result = func.add(1, 2)",
        "found_tests = []",
        "found_tests.append(value)",
        "print(\"pass\")",
        "actual_result = func.absolute_value(3)",
        "except Exception:",
        "expected_result = 3",
        "print(\"pass: \" + str(results[\"pass\"]))",
        "results[\"error\"] += 1",
        "expected_result = 1",
        "actual_result = func.add(1, 0)",
        "except AssertionError:",
        "def test_absolute_value_negative():",
        "run_tests()"
      ],
      "solution": [
        [
          9,
          0
        ],
        [
          2,
          0
        ],
        [
          40,
          1
        ],
        [
          27,
          1
        ],
        [
          3,
          1
        ],
        [
          23,
          0
        ],
        [
          50,
          1
        ],
        [
          49,
          1
        ],
        [
          29,
          1
        ],
        [
          36,
          0
        ],
        [
          30,
          1
        ],
        [
          38,
          1
        ],
        [
          8,
          1
        ],
        [
          17,
          0
        ],
        [
          44,
          1
        ],
        [
          46,
          1
        ],
        [
          21,
          1
        ],
        [
          52,
          0
        ],
        [
          39,
          1
        ],
        [
          18,
          1
        ],
        [
          33,
          1
        ],
        [
          20,
          0
        ],
        [
          25,
          1
        ],
        [
          13,
          1
        ],
        [
          35,
          2
        ],
        [
          7,
          3
        ],
        [
          15,
          2
        ],
        [
          32,
          2
        ],
        [
          24,
          3
        ],
        [
          6,
          3
        ],
        [
          43,
          3
        ],
        [
          51,
          2
        ],
        [
          11,
          3
        ],
        [
          19,
          3
        ],
        [
          45,
          2
        ],
        [
          48,
          3
        ],
        [
          5,
          3
        ],
        [
          47,
          1
        ],
        [
          4,
          1
        ],
        [
          34,
          1
        ],
        [
          26,
          0
        ],
        [
          41,
          1
        ],
        [
          10,
          1
        ],
        [
          16,
          2
        ],
        [
          42,
          3
        ],
        [
          12,
          1
        ],
        [
          31,
          0
        ],
        [
          53,
          0
        ]
      ],
      "explanation": "**Distractors:** `if name.startswith(\"test_\"):` without `not` would skip exactly the tests, because the next line is `continue`. `for (name, test) in globals():` iterates over the dict's **keys** only (strings), so unpacking a name into two variables fails; `.items()` yields the `(name, value)` pairs. `found_tests.append(name)` would collect the names (strings) instead of the function objects; the file appends `value`, so the list contains functions that could be called. `def find_tests(prefix):` has no default value, but the file calls `find_tests()` without an argument (`TypeError`); the real signature is `def find_tests(prefix = \"test_\"):`. `print(\"pass: \" + results[\"pass\"])` adds a string and an int (`TypeError`), hence `str(...)`. **Order and indentation:** `except AssertionError:` must come **before** `except Exception:`: `AssertionError` is a subclass of `Exception`, and Python takes the first matching `except`, so the other order would count every failure as an error. `continue` is at level 3 inside the `if`; `print(name)` and `try:` at level 2 run for every test. The three total `print`s are at level 1: after the loop, not inside it. In `find_tests`, `return found_tests` is at level 1, after the loop. The tests must be defined before `run_tests()` is **called** (the last line), because `globals()` only contains what exists at that moment. **Design:** the runner uses **introspection**: functions are objects stored in the module's global dictionary, so `globals()` lets the program find its own tests by name *(Book, Sec. 6.2, pp. 46–47)*. Three outcomes: pass (no exception), fail (`AssertionError`: the code under test is wrong), error (any other exception: the test itself is broken) *(Book, Sec. 6.1, p. 45)*. \"almost every modern test runner uses this design\" *(Book, Sec. 6.2, p. 47)*. Output: `test_absolute_value_zero` fails (`None == 0`), the other four pass."
    }
  ]
});
