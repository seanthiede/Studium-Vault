QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 6: run_tests() (Python)",
  "chapter": "6",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "In the following, you have scrambled lines of Python code that:",
      "description": [
        "define a test runner `run_tests` that finds all test functions in the module's global namespace",
        "run each test and count it as pass, fail or error",
        "print the counters for pass, fail and error"
      ],
      "lines": [
        "print(\"fail: \" + str(results[\"fail\"]))",
        "def run_tests():",
        "results = {\"pass\": 0, \"fail\": 0, \"error\": 0}",
        "test()",
        "if not name.startswith(\"test_\"):",
        "continue",
        "print(\"error: \" + str(results[\"error\"]))",
        "break",
        "results[\"error\"] += 1",
        "results[\"fail\"] += 1",
        "for (name, test) in globals().items():",
        "print(\"pass: \" + str(results[\"pass\"]))",
        "for (name, test) in globals():",
        "except Exception:",
        "if name.startswith(\"test_\"):",
        "except AssertionError:",
        "results[\"pass\"] += 1",
        "try:",
        "test"
      ],
      "solution": [
        [
          2,
          0
        ],
        [
          3,
          1
        ],
        [
          11,
          1
        ],
        [
          5,
          2
        ],
        [
          6,
          3
        ],
        [
          18,
          2
        ],
        [
          4,
          3
        ],
        [
          17,
          3
        ],
        [
          16,
          2
        ],
        [
          10,
          3
        ],
        [
          14,
          2
        ],
        [
          9,
          3
        ],
        [
          12,
          1
        ],
        [
          1,
          1
        ],
        [
          7,
          1
        ]
      ],
      "explanation": "**Distractors:** Line 13 (`for (name, test) in globals():`) iterates over a dictionary directly, which yields only the **keys** (strings); unpacking a string into `(name, test)` fails. `.items()` is needed to get name–value pairs. Line 15 (`if name.startswith(\"test_\"):`) lacks the `not`: together with `continue` it would skip exactly the test functions and run everything else. Line 8 (`break`) would end the whole loop at the first global that is not a test (e.g. `__name__`), so most or all tests would never run; `continue` skips only the current name. Line 19 (`test`) only evaluates the function object without calling it, so no test runs and every test would count as passed. **Order and indentation:** `results` is initialised before the loop. `results[\"pass\"] += 1` must come after `test()` inside the `try` block, so it is only reached when the test raised nothing. `except AssertionError:` must come **before** `except Exception:`: `AssertionError` is a subclass of `Exception`, and Python takes the first matching `except`, so the other order would count every failure as an error. The three `print` lines are at level 1 (after the loop), in the order given by the description. *(Week02/coding/test_func_manual.py, lines 32–51, per-test prints removed; Book, Ch. 6, p. 47)*"
    }
  ]
});
