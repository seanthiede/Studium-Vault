QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 6: find_tests and test functions (Python)",
  "chapter": "6",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "Reconstruct part of the Week 02 lecture module `test_func_manual.py`: two test functions for the module `func` (which provides `add(a, b)` and `absolute_value(x)`) and the function `find_tests`, which collects test functions by introspection. The other three tests and `run_tests` are left out.",
      "description": [
        "the module imports `func` and defines `test_add` (checks that adding 1 and 2 gives 3), then `test_absolute_value_negative` (checks that the absolute value of -30 is 30); each test first stores the actual result, then the expected result, and then compares the two",
        "`find_tests` has a parameter `prefix` with the default value `\"test_\"`; it goes through all global names of the module and collects the **function objects** whose names start with the prefix into a list, which it returns",
        "the module ends by printing the list that `find_tests` returns for the default prefix"
      ],
      "lines": [
        "found_tests = []",
        "found_tests.append(name)",
        "expected_result = 3",
        "print(find_tests())",
        "assert actual_result == expected_result",
        "assert actual_result == expected_result",
        "assert actual_result = expected_result",
        "return found_tests",
        "actual_result = func.absolute_value(-30)",
        "def test_add():",
        "def find_tests(prefix = \"test_\"):",
        "found_tests.append(value)",
        "def test_absolute_value_negative():",
        "expected_result = 30",
        "for (name, value) in globals().items():",
        "actual_result = func.add(1, 2)",
        "import func",
        "def find_tests(prefix = test_):",
        "if name.startswith(prefix):"
      ],
      "solutions": [
        [
          [17, 0],
          [10, 0],
          [16, 1],
          [3, 1],
          [5, 1],
          [13, 0],
          [9, 1],
          [14, 1],
          [6, 1],
          [11, 0],
          [1, 1],
          [15, 1],
          [19, 2],
          [12, 3],
          [8, 1],
          [4, 0]
        ],
        [
          [17, 0],
          [10, 0],
          [16, 1],
          [3, 1],
          [6, 1],
          [13, 0],
          [9, 1],
          [14, 1],
          [5, 1],
          [11, 0],
          [1, 1],
          [15, 1],
          [19, 2],
          [12, 3],
          [8, 1],
          [4, 0]
        ]
      ],
      "explanation": "**Distractors:** `found_tests.append(name)` collects the names (strings) instead of the function objects. A runner could not call them (`\"test_add\"()` gives `TypeError: 'str' object is not callable`), and the description asks for the functions. `def find_tests(prefix = test_):` lacks the quotes: a default value is evaluated once, when the `def` statement runs, and `test_` is not a defined name, so the module fails with `NameError: name 'test_' is not defined`. `assert actual_result = expected_result` is a `SyntaxError`: `=` is assignment, not comparison, and cannot appear inside the `assert` expression. **Order and indentation:** `print(find_tests())` must be the last line. `globals()` returns the module's namespace **at the moment of the call**, so the tests are only found if their `def` statements have already run. Before that, the names do not exist yet. `return found_tests` is at level 1, after the loop; at level 2 or 3 the function would return after the first global name or the first match. The two `assert actual_result == expected_result` lines are identical, so either copy may go into either test. **Output:** a list such as `[<function test_add at 0x...>, <function test_absolute_value_negative at 0x...>]`. `find_tests` does not find itself, because its name does not start with `test_`. **Concept:** \"Having a running program find things in itself like this is called introspection\" *(Book, Sec. 6.2, p. 47)*. It only works because function names are just variables and a module's variables are stored in a dictionary. The book's `find_tests(prefix)` only prints each name and function; the lecture version has a default prefix and returns the list, so that a runner such as `run_tests` could use it. *(Week02/coding/test_func_manual.py, lines 1–6, 27–30, 53–60)*"
    }
  ]
});
