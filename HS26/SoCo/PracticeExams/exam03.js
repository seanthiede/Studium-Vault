QUIZ.register({
  "kind": "exam",
  "title": "Practice Exam 3",
  "durationMinutes": 90,
  "questions": [
    {
      "type": "single",
      "points": 2,
      "prompt": "The book's spreading example (Sec. 2.3):\n```python\ndef show_spread(left, middle, right):\n    print(f\"left {left} middle {middle} right {right}\")\n\nall_in_dict = {\"right\": 30, \"left\": 10, \"middle\": 20}\nshow_spread(**all_in_dict)\n```\nWhat is printed?",
      "options": [
        "`left 30 middle 10 right 20`",
        "`left 10 middle 20 right 30`",
        "`left right middle left middle right`",
        "`TypeError`: `**` may only be used in a function definition, to collect keyword arguments.",
        "None of the others."
      ],
      "answer": 1,
      "explanation": "`**all_in_dict` **spreads** the dictionary into keyword arguments: `show_spread(right=30, left=10, middle=20)`. Values are matched to parameters **by key name**, not by the order of the dict *(Book, Sec. 2.3, pp. 11–12)*. Spreading is the complement of varargs: `*args`/`**kwargs` in a definition *collect* arguments, `*`/`**` at a call site *distribute* them. (a) would be the result of matching by insertion order. (c) is what a single `*` does with a dict: it spreads the **keys** positionally, so `left=\"right\"`, `middle=\"left\"`, `right=\"middle\"`. (d) `**` is allowed at the call site."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In the book's first dictionary-based version (Sec. 2.1), `square_new(name, side)` returns `{\"name\": name, \"side\": side, \"perimeter\": square_perimeter, \"area\": square_area}`, and `call(thing, method_name)` returns `thing[method_name](thing)`. Why does Sec. 2.2 move the methods into a shared class dictionary (`Square = {\"perimeter\": ..., \"area\": ..., \"_classname\": \"Square\"}`)?",
      "options": [
        "Because every object holds its own references to the methods, so objects of the same kind could end up behaving differently; a shared class dictionary keeps the behaviour in one place.",
        "Because Python dictionaries cannot store functions as values; only class dictionaries can.",
        "Because `call` cannot pass the object to the method, so the methods cannot access `side`.",
        "Because version 1 allows only one object per kind of shape.",
        "Because inheritance already works in version 1, but the lookup is too slow."
      ],
      "answer": 0,
      "explanation": "With the methods stored in each object, every object can behave slightly differently, because each holds its own method references; the class dictionary stores them once, and each object only refers to its class via `\"_class\"` *(Book, Sec. 2.1–2.2, pp. 9–11)*. (b) Functions are ordinary values and can be stored in any dict, which version 1 does. (c) `call` passes `thing` as the first argument. (d) Any number of objects can be created. (e) Version 1 has no inheritance at all; `_parent` and `find` come in Sec. 2.4."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "`func.py` (Week 02) defines `add`, `absolute_value` and `main`, and ends with `if __name__ == \"__main__\": main()`; `main` prints several results. `other_func.py` starts with `import func`, defines `subtract(x, y)` and `plus_one(x)` (which returns `func.add(x, 1)`), and then has the two top-level lines `print(subtract(10, 30))` and `print(plus_one(7))`. What does `python other_func.py` print?",
      "options": [
        "First the output of `func.main()`, then `-20` and `8`.",
        "Nothing, because the guard in `func.py` also stops the top-level code of `other_func.py`.",
        "`-20` and `8`, then the output of `func.main()`.",
        "Only `-20` and `8`.",
        "An `ImportError`, because `func.py` contains code that is executed on import."
      ],
      "answer": 3,
      "explanation": "`import func` executes `func.py` from top to bottom: the `def`s create the functions, but in the imported module `__name__` is `\"func\"`, not `\"__main__\"`, so `main()` is **not** called. `other_func.py` is the started script, so its own top-level `print`s run: `-20` and `8` (checked by running the Week 02 files). (a)/(c) The guard is false for an imported module. (b) The guard only affects the code inside it, in `func.py`. (e) Running code on import is normal; the guard exists exactly to control it."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Our **first** interpreter (Week 02 `interpreter.py`): `main` loads the JSON list, `do_function(func_name, args)` dispatches with `if`/`elif` on `\"add\"` and `\"abs\"`, `do_add(args)` asserts `len(args) == 2` and returns `func.add(args[0], args[1])`, and `do_abs(args)` returns `func.absolute_value(args[0])`. What happens with the program `[\"add\", [\"abs\", -3], 2]`?",
      "options": [
        "It prints `5`.",
        "`NotImplementedError: only add and abs are supported in our DSL`, because the nested list is not a supported operation name.",
        "`TypeError: can only concatenate list (not \"int\") to list`, because the arguments are not evaluated before `func.add` is called.",
        "`AssertionError`, because `do_add` checks that both arguments are integers.",
        "None of the others."
      ],
      "answer": 2,
      "explanation": "The Week 02 version uses the arguments **as they are**: `do_add([[\"abs\", -3], 2])` calls `func.add([\"abs\", -3], 2)`, i.e. `[\"abs\", -3] + 2` → `TypeError` (checked). Nested expressions need a **recursive** evaluator: the book's `do_add` calls `do(args[0])` and `do(args[1])` first, and \"integers evaluate to themselves\" *(Book, Sec. 7.1, pp. 52–53)*; our Week 03 version does the same with `do(env, ...)`. (a) would be the result of the recursive version. (b) `do_function` only looks at the outer name `\"add\"`. (d) `do_add` only checks the number of arguments."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Our Week 03 interpreter (recursive `do`, `do_add` and `do_abs` evaluate their arguments with `do(env, ...)`) evaluates `[\"abs\", [\"add\", 1, 2]]`. Which function calls are on the call stack while `do_add` is running, from oldest to newest (ignoring `main`)?",
      "options": [
        "`do` → `do_add`",
        "`do_abs` → `do_add`",
        "`do` → `do_add` → `do_abs`, because the inner expression is evaluated before `do_abs` is called.",
        "`do` → `do_abs` → `do` → `do_add`",
        "None of the others."
      ],
      "answer": 3,
      "explanation": "`do` sees `\"abs\"` and calls `do_abs`; `do_abs` evaluates its argument with `do(env, [\"add\", 1, 2])`; this second `do` calls `do_add`. None of them has returned yet, so all four frames are on the stack: \"`do` calls a function like `do_add`, which in turn calls `do`, which may then call `do_add` (or some other function) and so on\" *(Book, Sec. 7.1, Fig. 7.1, p. 53)*. (a)/(b) leave out frames that are still active. (c) `do_abs` is called **first**; it is `do_abs` that evaluates its argument (eagerly, but inside its own body)."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Our Week 04 interpreter (`env_get` searches `reversed(envs)`, `do_call` pushes a new frame with the parameters) runs:\n```json\n[\"seq\",\n  [\"set\", \"x\", 5],\n  [\"set\", \"addx\", [\"func\", [\"n\"], [\"add\", [\"get\", \"n\"], [\"get\", \"x\"]]]],\n  [\"set\", \"f\", [\"func\", [\"x\"], [\"call\", \"addx\", 1]]],\n  [\"call\", \"f\", 50]]\n```\nWhat is the result?",
      "options": [
        "`6`, because `addx` was defined at the top level, so its `x` is the global `5`.",
        "`AssertionError: Unknown name: x`, because `x` is neither a parameter nor a local variable of `addx`.",
        "`51`",
        "`TypeError`, because `x` is a parameter of `f` and therefore refers to a function.",
        "None of the others."
      ],
      "answer": 2,
      "explanation": "`call f 50` pushes `{x: 50}`; inside, `call addx 1` pushes `{n: 1}`. The stack is `[{x: 5, addx, f}, {x: 50}, {n: 1}]`. `get x` searches newest → oldest and finds `x = 50` in `f`'s frame → `1 + 50 = 51` (checked by running a copy). That is **dynamic scoping**: \"Searching through all active stack frames for a variable\" *(Book, Sec. 8.2, box \"Scoping Rules\", p. 61)*. (a) would be the result with **lexical** scoping, which Python uses. (b) `env_get` looks through all frames, not only the top one. (d) `x` holds the number 50."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Closures (Ch. 8; Week 04). Which statements are true?",
      "statements": [
        {
          "text": "After `has_secret = make_hidden(1 + 2)` (where `make_hidden(thing)` defines and returns `_inner`, which returns `thing`), the value `3` can only be reached by calling `has_secret()`.",
          "answer": true,
          "explanation": "\"The inner function still has access to the value of `thing`, but nothing else in the program does\": a way to make data private *(Book, Sec. 8.3, p. 63, Fig. 8.1)*."
        },
        {
          "text": "In the book's `make_object`, the `setter` needs `nonlocal private` to change the stored value.",
          "answer": false,
          "explanation": "`setter` does `private[\"value\"] = new_value`: it **mutates** the dictionary and never rebinds the name `private`, so no `nonlocal` is needed *(Book, Sec. 8.3, pp. 63–64)*."
        },
        {
          "text": "If an inner function executes `total += value` without `nonlocal total`, it updates the variable `total` of the enclosing function.",
          "answer": false,
          "explanation": "The assignment makes `total` a **local** variable of the inner function; reading it before the assignment raises `UnboundLocalError`. Rebinding an enclosing variable needs `nonlocal` (Week 04, Example 11; LEGB rule, Week 03)."
        },
        {
          "text": "`a = make_object(1)` and `b = make_object(2)` create two separate `private` dictionaries, so `a[\"set\"](5)` does not change `b[\"get\"]()`.",
          "answer": true,
          "explanation": "Every call of `make_object` runs its body again and creates a new `private` dict, shared only by that call's `getter` and `setter` *(Book, Sec. 8.3, pp. 63–64)*."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Week 04 `adder.py`:\n```python\nclass Adder:\n    def __init__(self, value):\n        self.value = value\n        self.num_of_calls = 0\n\n    def __call__(self, arg):\n        self.num_of_calls += 1\n        return arg + self.value\n\nadd_3 = Adder(3)\nadd_3(8)\nadd_3(10)\nprint(add_3.num_of_calls, add_3(1))\n```\nWhat is printed?",
      "options": [
        "`2 4`",
        "`3 4`",
        "`0 4`, because only calls of the form `add_3.__call__(...)` increment the counter.",
        "`TypeError: 'Adder' object is not callable`",
        "None of the others."
      ],
      "answer": 0,
      "explanation": "`add_3(x)` is turned into `add_3.__call__(x)` (the `__call__` protocol, *Book, Sec. 9.1, pp. 69–70*), so the two calls set `num_of_calls` to 2. `print` evaluates its arguments **from left to right**: first `add_3.num_of_calls` → `2`, then `add_3(1)` → `4` (and only now the counter becomes 3). Checked by running it. (b) would need the third call to happen before the attribute is read. (c) `obj(...)` and `obj.__call__(...)` are the same call. (d) The class defines `__call__`, so its instances are callable."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Week 04 `logging.py`: `process_dataset(data)` builds `invalid_data = [x for x in data if x < 0]`, calls `log_warning_function(\"Dataset contains invalid data\")` if `invalid_data` is not empty, and then prints `Processing the data`. The original `log_warning_function(message)` prints `\"Warning: \" + message`. The script then does:\n```python\ncounter = Counter()             # __call__ increments self.num_of_calls\nlog_warning_function = counter\nprocess_dataset([-1, -5, 20])\nprint(counter.num_of_calls)\n```\nWhat is printed?",
      "options": [
        "`Warning: Dataset contains invalid data`, `Processing the data`, `1`",
        "`Processing the data`, `2`, because there are two invalid values.",
        "`Processing the data`, `0`, because `process_dataset` still calls the function object it saw when it was defined.",
        "`Warning: Dataset contains invalid data`, `Processing the data`, `0`, because `Counter` only counts and forwards the call.",
        "None of the others."
      ],
      "answer": 4,
      "explanation": "Correct is `Processing the data`, then `1`, which none of the options shows. `log_warning_function = counter` rebinds the **global name**; `process_dataset` looks the name up when it runs and calls `counter(\"Dataset contains invalid data\")` → `counter.__call__(...)`. The original function, and so the `Warning:` line, is never called. The warning is issued once per dataset (one `if`), not per invalid value. \"functions are objects referred to by variable names just like other values. We can use this fact to change functions at runtime\" *(Book, Sec. 9.1, p. 69)*. (a)/(d) The original is not called; our `Counter` does not forward. (b) One call per dataset. (c) Global names are looked up at call time, not at definition time."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Protocols (Ch. 9; Week 06). Which statements are true?",
      "statements": [
        {
          "text": "In `with open(\"dinosaur.txt\", \"w\") as f:`, `f` is the file object itself, because the file's `__enter__` returns `self`; `__exit__` closes the file.",
          "answer": true,
          "explanation": "Files are context managers: the value after `as` is the return value of `__enter__`, here the file; `__exit__` closes it, also after an exception (Week 06 `files_example.py`; *Book, Sec. 9.2, pp. 72–73*)."
        },
        {
          "text": "Writing `@wrap` above `def original(...)` has the same effect as defining `original` and then executing `original = wrap(original)`.",
          "answer": true,
          "explanation": "\"we … use `@wrap` to apply it rather than `name = wrap(name)`\" *(Book, Sec. 9.3, p. 75)*."
        },
        {
          "text": "`BetterCursor` in `cursor.py` defines `__iter__` returning `self`, so `for c in iter(buffer):` also works.",
          "answer": false,
          "explanation": "`BetterCursor` has only `__init__`, `__next__` and `_advance`. It works in `for c in buffer` because `NaiveIterator.__iter__` returns it, but `for c in iter(buffer)` asks the cursor itself for an iterator → `TypeError: 'BetterCursor' object is not iterable` (Week 06 `cursor.py`)."
        },
        {
          "text": "A mock installed by plain assignment, such as `time.time = mock_time` inside a test, is undone automatically when the test function returns.",
          "answer": false,
          "explanation": "Nothing restores it: \"any test that doesn't replace `adder` will use whatever mock object was last put in place rather than the original\" *(Book, Sec. 9.2, p. 72)*. That is why the book introduces a context manager (`ContextFake`) for mocks."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Week 07 `our_fixture.py`:\n```python\n@pytest.fixture\ndef our_fs(fs):\n    fs.create_file(\"a.txt\", contents=\"aaa\")\n    fs.create_file(\"b.txt\", contents=\"bbb\")\n    fs.create_file(\"sub_dir/c.txt\", contents=\"ccc\")\n\ndef test_nested_example(our_fs):\n    assert Path(\"a.txt\").exists()\n    ...\n\ndef test_deletion_example(our_fs):\n    assert Path(\"a.txt\").exists()\n    Path(\"a.txt\").unlink()\n    assert not Path(\"a.txt\").exists()\n```\nSuppose pytest runs `test_deletion_example` **before** `test_nested_example`. What is the result?",
      "options": [
        "`test_nested_example` fails, because `a.txt` was deleted by the earlier test.",
        "Both pass: the fixture is set up anew for every test that requests it, so each test gets a fresh fake filesystem with all three files.",
        "Both pass, but only because pytest always runs tests in alphabetical order, so the order assumed in the question cannot happen.",
        "`test_deletion_example` fails, because files created with `fs.create_file` are read-only.",
        "Both tests report an error, because a fixture that returns nothing cannot be requested as a parameter."
      ],
      "answer": 1,
      "explanation": "pytest calls the fixture function again for each test that names it as a parameter, and `pyfakefs` gives each test a new in-memory filesystem, so the deletion does not leak into other tests (test independence, Ch. 6). Using a fake filesystem \"prevents our tests from accidentally disturbing the filesystem\" and avoids recreating real files after each test *(Book, Sec. 10.2, pp. 83–84)*. (a) would happen with shared real files. (c) pytest runs tests in definition order, not alphabetically, and the result does not depend on the order anyway. (d) `unlink` works on fake files. (e) A fixture may be used only for its side effects."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Week 04 `discount.py` does `from datetime import datetime`, and `give_discount(price)` checks whether `datetime.today()` is Christmas. In Week 07, `test_discount.py` replaces today's date with a `MagicMock`. Which target makes the replacement work?",
      "options": [
        "`patch(\"datetime.datetime.today\")`, because `today` is the method that must return Christmas.",
        "`patch(\"datetime.datetime\")`, because that is where the class is defined.",
        "`patch(\"test_discount.datetime\")`, because the test module is the one that runs the assertion.",
        "`patch(\"discount.datetime\")`, because `give_discount` looks up the name `datetime` in the module `discount`.",
        "None of the others."
      ],
      "answer": 3,
      "explanation": "`patch` replaces a **name** where the code under test looks it up. `from datetime import datetime` created a name `datetime` inside `discount`; `give_discount` uses that name, so the test patches `\"discount.datetime\"` and sets `mock_date.today.return_value = datetime.date(2026, 12, 25)`. On leaving the `with` block, `patch` restores the original (Week 07 `test_discount.py`; the book uses the same tool: `patch(\"backup.current_time\", return_value=1234)`, *Book, Sec. 10.3, p. 86*). (a) `datetime.datetime` is a built-in type whose attributes cannot be set: the Week 04 attempt failed with `TypeError`. (b) `discount` already holds its own reference to the class, so changing the name in the `datetime` module does not affect it. (c) The test module's `datetime` (the module) is not what `give_discount` uses."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Our Java `FileHasher` (Week 09) uses `org.apache.commons.codec.binary.Hex` from `java/lib/commons-codec-1.23.0.jar`. What is needed to compile and run the archiver?",
      "options": [
        "Nothing extra: the JDK has contained `org.apache.commons.codec` since Java 17.",
        "The jar on the classpath only when compiling; at runtime the JVM finds the class through the `import` statement.",
        "The jar on the classpath both when compiling (`javac -cp ...`) and when running (`java -cp \"out;...jar\" archiver.Main ...`).",
        "Nothing extra: `MessageDigest.digest` already returns a hex `String`, and `Hex` is only a formatting helper that can be left out.",
        "None of the others."
      ],
      "answer": 2,
      "explanation": "Commons Codec is an external library, so `javac` needs the jar to resolve `Hex`, and the JVM needs it again at runtime to load the class (classpath separator `;` on Windows, `:` on Linux/macOS). Python's `hashlib` gives the hex string directly with `hexdigest()` (Week 09). (a) The JDK has `java.util.HexFormat` since Java 17, but not Commons Codec. (b) `import` only abbreviates names for the compiler; it does not tell the JVM where classes are. (d) `digest` returns raw bytes (`byte[]`), which must be converted to hex."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Python vs. Java: compilation, typing, exceptions (Week 08). Which statements are true?",
      "statements": [
        {
          "text": "When a Python module is imported, Python compiles it to bytecode and caches it as a `.pyc` file in the `__pycache__` directory.",
          "answer": true,
          "explanation": "\"The bytecode is saved as `.pyc` files in the `__pycache__` directory for future runs\"; the Python Virtual Machine then interprets it (Week 08, slide 6)."
        },
        {
          "text": "The JVM compiles all bytecode to native machine code before the program starts.",
          "answer": false,
          "explanation": "The JVM first **interprets** the bytecode (quick startup) and compiles only frequently used code paths, the **hot spots**, to native code with the JIT compiler (Week 08, slide 7)."
        },
        {
          "text": "`NullPointerException` is unchecked, so a method that may cause one does not have to catch or declare it.",
          "answer": true,
          "explanation": "It is a subclass of `RuntimeException`. Only checked exceptions, such as the `IOException` of `Files.copy`, must be caught or declared (Week 08, slide 5)."
        },
        {
          "text": "In Java, `int x = 10; x = \"hello\";` is rejected at compile time, while the corresponding Python code runs.",
          "answer": true,
          "explanation": "Java is statically typed: the type of `x` is fixed at compile time. Python is dynamically typed: a variable can later refer to a value of another type (Week 08, slide 4; *Book, Glossary, pp. 310, 322*)."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "With `persistence_ocp.py` (Week 10):\n```python\nshared = [1, 2]\ndata = [shared, shared]\n# save data with SaveObject to a file, load it back with LoadObject into r\nr[0].append(3)\nprint(r)\n```\nWhat is printed?",
      "options": [
        "`[[1, 2, 3], [1, 2]]`",
        "`[[1, 2, 3], [1, 2, 3]]`",
        "`AssertionError: Unknown object type alias`",
        "`[[1, 2, 3]]`, because the second reference to `shared` is not saved again.",
        "None of the others."
      ],
      "answer": 0,
      "explanation": "Our `SaveObject` writes the shared list **twice** (`list:2`, `list:2`, `int:1`, `int:2`, `list:2`, `int:1`, `int:2`), and `LoadObject` creates two separate lists, so changing `r[0]` does not affect `r[1]` (checked by running a copy). The book: \"we will wind up with two copies of the list … if we modify the new copy of `fixture[0]`, we won't see that change reflected in `fixture[1]`\" *(Book, Sec. 16.3, p. 150)*. (b) would need alias handling (the book's `SaveAlias`/`LoadAlias`, or `pickle`). (c) Our files contain no `alias` lines. (d) Our framework does not track what it has already saved."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Persistence (Ch. 16; Weeks 09–10). Which statements are true?",
      "statements": [
        {
          "text": "In the book's format, the string `\"this is\\ntwo lines\"` is saved with the header `str:17` (its number of characters) followed by the text.",
          "answer": false,
          "explanation": "The header counts **lines**: `str:2`, then `this is` and `two lines`, each on its own line. The string is split at newline characters so that \"one value per line\" still works *(Book, Sec. 16.1, p. 147)*."
        },
        {
          "text": "Of the three ways to handle user-defined types, saving the class definitions together with the values is the most powerful, but also the hardest and the riskiest, because loading means running third-party code.",
          "answer": true,
          "explanation": "\"This choice is the most powerful, but it is also the hardest to implement … It is also the riskiest\" *(Book, Ch. 16 intro, p. 145)*. This is why one should never unpickle untrusted data."
        },
        {
          "text": "`pickle` files are opened in text mode (`\"w\"`/`\"r\"`), like JSON files.",
          "answer": false,
          "explanation": "`pickle` writes binary data: `open(..., \"wb\")` and `open(..., \"rb\")`; JSON is text (Week 09 `recipe.py`)."
        },
        {
          "text": "`getattr(product, \"get_size\")` calls the method and returns its result.",
          "answer": false,
          "explanation": "It returns the attribute, here a **bound method**, which still has to be called: `getattr(product, \"get_size\")()` *(Book, Sec. 16.2, p. 148; Week 10 `product.py`)*."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "`é` has the Unicode code point U+00E9 (decimal 233, binary `11101001`). Which bytes does `\"é\".encode(\"utf-8\")` produce?",
      "options": [
        "`b'\\xe9'`: code points up to 255 take one byte in UTF-8.",
        "`b'\\x00\\x00\\x00\\xe9'`",
        "`b'\\xe9\\xc3'`",
        "`b'\\xc3\\xa9'`",
        "None of the others."
      ],
      "answer": 3,
      "explanation": "UTF-8 uses one byte only for code points 0–127. 233 needs 8 bits, so it takes 2 bytes with 5 + 6 = 11 payload bits: pad to `00011 101001`; first byte `110` + `00011` = `11000011` = `0xC3`; continuation byte `10` + `101001` = `10101001` = `0xA9` *(Book, Sec. 17.3, p. 158)*; checked: `b'\\xc3\\xa9'`. (a) `0xE9` is the single-byte ANSI/Latin-1 encoding. (b) is UTF-32 (big-endian, without byte-order mark). (c) has the wrong byte order and wrong payload."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Binary data (Ch. 17; Week 10). Which statements are true?",
      "statements": [
        {
          "text": "`struct.pack(\"3i\", 31, 2, 3)` produces 12 bytes.",
          "answer": true,
          "explanation": "`\"3i\"` means three 32-bit integers, 4 bytes each (Week 10 `binary.py`; *Book, Sec. 17.4, Table 17.4, p. 161*)."
        },
        {
          "text": "ASCII uses the numbers 128 to 255 for accented characters such as `ç`.",
          "answer": false,
          "explanation": "ASCII uses 32–127 for printable characters (0–31 are control codes). The values 128–255 were standardised later by **ANSI**, which defined e.g. 231 as `ç` *(Book, Sec. 17.3, p. 157)*."
        },
        {
          "text": "Sign and magnitude representation has two zeros, a positive and a negative one.",
          "answer": true,
          "explanation": "\"it gives us two zeroes, one positive and one negative\"; two's complement avoids this and needs simpler hardware *(Book, Sec. 17.1, p. 155)*."
        },
        {
          "text": "Storing the number 10239472 as a 32-bit integer takes the same space as storing it as the text `\"10239472\"`: 8 bytes.",
          "answer": false,
          "explanation": "\"The string `\\\"10239472\\\"` is 8 bytes long, but the 32-bit integer it represents only needs 4 bytes\": size is one of the reasons for binary storage *(Book, Sec. 17.4, p. 159)*."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Week 11 `database.py`: `class Database(ABC)` stores `key_func` in `__init__`; its `add` and `get` only `raise NotImplementedError(\"add\")` / `raise NotImplementedError(\"get\")`; there is **no** `@abstractmethod`. What happens with\n```python\ndb = Database(BasicRec.key)\ndb.add(BasicRec(\"a\", [1]))\n```",
      "options": [
        "`TypeError: Can't instantiate abstract class Database`, raised by the first line.",
        "Both lines run without error; `add` simply does nothing.",
        "`AttributeError: 'Database' object has no attribute '_data'`, raised by `add`.",
        "The first line works; `add` raises `TypeError`, because `BasicRec.key` is a static method and cannot be stored as `key_func`.",
        "None of the others."
      ],
      "answer": 4,
      "explanation": "Correct: the first line works and `add` raises `NotImplementedError: add` (checked by running a copy). Inheriting from `ABC` alone does not make a class abstract: Python only refuses instantiation if there is at least one `@abstractmethod`. The error therefore appears only when the unimplemented method is called (compare `Archiver(ABC)` with `@abstractmethod` in Week 08, which fails at instantiation). (a) No abstract methods → instantiation allowed. (b) `add` raises. (c) `Database.add` never touches `_data`; that attribute belongs to `DictDatabase`. (d) A static method accessed through the class is a plain function and can be stored and called like any other (`DictDatabase` does exactly this)."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "The book stores `Experiment` records with a fixed size `RECORD_LEN`, padded with null bytes (Sec. 18.2). Our `FileBackedDatabase` (Week 11) stores each record as a 4-byte length header followed by a body of variable length. Which statement describes the trade-off correctly?",
      "options": [
        "Fixed-size records spend time to save space; variable-length records spend space to save time.",
        "Variable-length records allow direct access to the n-th record by computing `n * header_size`.",
        "Fixed-size records spend space to save time: record n starts at `n * RECORD_LEN`, so records can be split by slicing; variable-length records waste no space but must be read one after the other.",
        "Both store exactly the same number of bytes; the only difference is readability.",
        "Fixed-size records are needed because `struct` cannot pack strings of different lengths."
      ],
      "answer": 2,
      "explanation": "Box \"Tradeoffs\": we can \"either set a maximum size and always save that much data or make our implementation more complicated (and probably slower) by saving each record's size and then scanning records … The first choice spends space … to save time; the second spends time to save space\" *(Book, Sec. 18.2, p. 169)*. The book's `unpack_multi` slices every `size` characters; our `_load` must read header, then body, record by record. (a) reverses the trade-off. (b) Bodies have different lengths, so the position of record n is unknown without reading the earlier headers. (d) Padding uses extra bytes. (e) `pack_string` builds a format like `\"5s\"` for any length."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "The book's counting program (Sec. 25.3) runs on our virtual machine:\n```\nldc R0 0\nldc R1 3\nloop:\nprr R0\nldc R2 1\nadd R0 R2\ncpy R2 R1\nsub R2 R0\nbne R2 @loop\nhlt\n```\nWhat does it print?",
      "options": [
        "`0`, `1`, `2`, `3`",
        "`0`, `1`, `2`",
        "`1`, `2`, `3`",
        "`0`, `1`, `2`, and then it loops forever, because `bne` jumps back to the label line.",
        "None of the others."
      ],
      "answer": 1,
      "explanation": "`prr R0` prints **before** `R0` is incremented. After printing 0, 1 and 2, `R0` becomes 3; `R2 = R1 - R0 = 3 - 3 = 0`, so `bne R2 @loop` (branch if **not** zero) does not jump and `hlt` stops the program. The book's trace and output show exactly `0`, `1`, `2` *(Book, Sec. 25.3, pp. 247–248, 250; Fig. 25.4)*. (a) The check happens after the increment, so 3 is never printed. (c) The print comes before the increment. (d) `@loop` is the address 2 of `prr R0` (labels take no space), and the loop ends when `R2` is 0."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "The book's virtual machine and assembler (Ch. 25). Which statements are true?",
      "statements": [
        {
          "text": "Each instruction is 3 bytes long: one byte for the op code and up to two one-byte operands.",
          "answer": true,
          "explanation": "\"The instructions for our VM are 3 bytes long. The op code fits in one byte, and each instruction may include zero, one, or two single-byte operands\" *(Book, Sec. 25.1, p. 244)*."
        },
        {
          "text": "`add` can add two values that are both in memory, without going through registers.",
          "answer": false,
          "explanation": "\"There are no memory-to-memory operations in our VM: everything happens in or through registers\" *(Book, Sec. 25.1, p. 243)*. `add R0 R1` means `R0 = R0 + R1`."
        },
        {
          "text": "`_val(\"@loop\", labels)` converts the text after `@` with `int(...)`.",
          "answer": false,
          "explanation": "If the token starts with `@`, `_val` looks up `token[1:]` in the `labels` dictionary (and asserts it is there); only tokens without `@` are converted with `int(token)` *(Book, Sec. 25.3, p. 250)*."
        },
        {
          "text": "`beq R0 99` jumps to address 99 if `R0` contains the value 99.",
          "answer": false,
          "explanation": "`beq` jumps if the register is **zero**: \"`if (R0==0) IP = 99`\" *(Book, Table 25.1, p. 244)*."
        }
      ]
    },
    {
      "type": "parsons",
      "points": 16,
      "language": "python",
      "prompt": "Reconstruct `do_call(envs, args)` of our Week 04 interpreter (the two debug `pprint` blocks are left out). `envs` is the call stack, a list of dicts; `env_get(envs, name)` searches it from the newest frame to the oldest; a function value is a list `[\"func\", params, body]`; `args` is everything after `\"call\"`, e.g. `[\"double\", [\"get\", \"a\"]]`. Arrange the lines in the correct order with the correct indentation; leave out the lines that do not belong to the function.",
      "description": [
        "after checking that there is at least a function name, `do_call` first evaluates all argument expressions (eagerly, in the caller's environment) and only then looks up the function by name and checks that it is a function value with matching arity",
        "then it builds a new frame that maps parameter *i* to value *i*, pushes it, and runs the body",
        "finally it pops the frame and returns the body's result"
      ],
      "lines": [
        "assert len(params) == len(values)",
        "params = fun[1]",
        "local_env = dict()",
        "fun = env_get(envs, func_name)",
        "envs.pop()",
        "body = fun[2]",
        "local_env[index] = values[param_name]",
        "def do_call(envs, args):",
        "envs.append(local_env)",
        "for index, param_name in enumerate(params):",
        "params, body = fun[0], fun[1]",
        "func_name = args[0]",
        "local_env[param_name] = values[index]",
        "return do(envs, body)",
        "assert len(args) >= 1",
        "result = do(envs, body)",
        "values = [do(envs, a) for a in args]",
        "return result",
        "assert isinstance(fun, list) and (len(fun) == 3) and (fun[0] == \"func\")",
        "values = [do(envs, a) for a in args[1:]]"
      ],
      "solutions": [
        [[8, 0], [15, 1], [12, 1], [20, 1], [4, 1], [19, 1], [2, 1], [6, 1], [1, 1], [3, 1], [10, 1], [13, 2], [9, 1], [16, 1], [5, 1], [18, 1]],
        [[8, 0], [15, 1], [12, 1], [20, 1], [4, 1], [19, 1], [2, 1], [1, 1], [6, 1], [3, 1], [10, 1], [13, 2], [9, 1], [16, 1], [5, 1], [18, 1]],
        [[8, 0], [15, 1], [12, 1], [20, 1], [4, 1], [19, 1], [6, 1], [2, 1], [1, 1], [3, 1], [10, 1], [13, 2], [9, 1], [16, 1], [5, 1], [18, 1]],
        [[8, 0], [15, 1], [20, 1], [12, 1], [4, 1], [19, 1], [2, 1], [6, 1], [1, 1], [3, 1], [10, 1], [13, 2], [9, 1], [16, 1], [5, 1], [18, 1]],
        [[8, 0], [15, 1], [20, 1], [12, 1], [4, 1], [19, 1], [2, 1], [1, 1], [6, 1], [3, 1], [10, 1], [13, 2], [9, 1], [16, 1], [5, 1], [18, 1]],
        [[8, 0], [15, 1], [20, 1], [12, 1], [4, 1], [19, 1], [6, 1], [2, 1], [1, 1], [3, 1], [10, 1], [13, 2], [9, 1], [16, 1], [5, 1], [18, 1]]
      ],
      "explanation": "**Distractors:** Line 17 also evaluates `args[0]`, the function **name**: `do(envs, \"double\")` fails, because `do` accepts only ints and lists. Line 11 takes the wrong indices: `fun[0]` is the marker `\"func\"`; parameters and body are `fun[1]` and `fun[2]` (the book writes `params, body = func[1], func[2]`, *Book, Sec. 8.2, p. 61*). Line 7 swaps key and index: the frame must map the **parameter name** to the value. Line 14 returns before `envs.pop()`, so the frame would never be removed and frames would pile up on the stack. **Order:** the six steps of the book *(Sec. 8.2, p. 60)*: evaluate the arguments → look up the function (`func_name` before `env_get`) → check it (`assert isinstance` before indexing `fun[1]`/`fun[2]`; arity check after `params` and `values`) → create and push the frame (`local_env` before the loop that fills it, `append` after it) → run the body → pop → return. **Accepted alternatives:** `func_name` and `values` may be swapped; `body = fun[2]` may come before `params = fun[1]` or after the arity check. *(Week04/coding/interpreter.py; the book builds the frame with `env.append(dict(zip(params, values)))`.)*"
    },
    {
      "type": "parsons",
      "points": 15,
      "language": "java",
      "prompt": "Reconstruct our abstract Java base class `Archiver` (Week 09; the constructor is left out). Keep the members in the order of the lecture file: the field, `backup()`, `currentTime()`, then the two abstract methods (`writeManifest` before `copyFiles`). All imports are present. Braces are separate lines; indentation is shown but not graded. Leave out the lines that do not belong to the class.",
      "description": [
        "`Archiver` cannot be instantiated; subclasses such as `LocalArchiver` must implement `writeManifest` and `copyFiles`, which only the class itself, its subclasses and its package may call",
        "`backup()` is the template method: hash all files below `sourcePath`, get the timestamp, write the manifest, copy the files, and return the manifest",
        "`currentTime()` returns the current time in seconds as a `String`; only `Archiver` itself can call it"
      ],
      "lines": [
        "}",
        "List<FileEntry> manifest = FileHasher.hashAll(this.sourcePath);",
        "public abstract class Archiver {",
        "this.copyFiles(manifest);",
        "public class Archiver {",
        "private static String currentTime() {",
        "}",
        "public List<FileEntry> backup() {",
        "}",
        "return manifest;",
        "protected abstract void copyFiles(List<FileEntry> manifest);",
        "public void backup() {",
        "return String.valueOf(System.currentTimeMillis() * 1000).substring(0, 10);",
        "private abstract void writeManifest(String timestamp, List<FileEntry> manifest);",
        "String timestamp = Archiver.currentTime();",
        "protected void copyFiles(List<FileEntry> manifest);",
        "this.writeManifest(timestamp, manifest);",
        "protected abstract void writeManifest(String timestamp, List<FileEntry> manifest);",
        "protected Path sourcePath;"
      ],
      "solutions": [
        [[3, 0], [19, 1], [8, 1], [2, 2], [15, 2], [17, 2], [4, 2], [10, 2], [7, 1], [6, 1], [13, 2], [1, 1], [18, 1], [11, 1], [9, 0]],
        [[3, 0], [19, 1], [8, 1], [2, 2], [15, 2], [17, 2], [4, 2], [10, 2], [7, 1], [6, 1], [13, 2], [9, 1], [18, 1], [11, 1], [1, 0]],
        [[3, 0], [19, 1], [8, 1], [2, 2], [15, 2], [17, 2], [4, 2], [10, 2], [1, 1], [6, 1], [13, 2], [7, 1], [18, 1], [11, 1], [9, 0]],
        [[3, 0], [19, 1], [8, 1], [2, 2], [15, 2], [17, 2], [4, 2], [10, 2], [1, 1], [6, 1], [13, 2], [9, 1], [18, 1], [11, 1], [7, 0]],
        [[3, 0], [19, 1], [8, 1], [2, 2], [15, 2], [17, 2], [4, 2], [10, 2], [9, 1], [6, 1], [13, 2], [7, 1], [18, 1], [11, 1], [1, 0]],
        [[3, 0], [19, 1], [8, 1], [2, 2], [15, 2], [17, 2], [4, 2], [10, 2], [9, 1], [6, 1], [13, 2], [1, 1], [18, 1], [11, 1], [7, 0]],
        [[3, 0], [19, 1], [8, 1], [15, 2], [2, 2], [17, 2], [4, 2], [10, 2], [7, 1], [6, 1], [13, 2], [1, 1], [18, 1], [11, 1], [9, 0]],
        [[3, 0], [19, 1], [8, 1], [15, 2], [2, 2], [17, 2], [4, 2], [10, 2], [7, 1], [6, 1], [13, 2], [9, 1], [18, 1], [11, 1], [1, 0]],
        [[3, 0], [19, 1], [8, 1], [15, 2], [2, 2], [17, 2], [4, 2], [10, 2], [1, 1], [6, 1], [13, 2], [7, 1], [18, 1], [11, 1], [9, 0]],
        [[3, 0], [19, 1], [8, 1], [15, 2], [2, 2], [17, 2], [4, 2], [10, 2], [1, 1], [6, 1], [13, 2], [9, 1], [18, 1], [11, 1], [7, 0]],
        [[3, 0], [19, 1], [8, 1], [15, 2], [2, 2], [17, 2], [4, 2], [10, 2], [9, 1], [6, 1], [13, 2], [7, 1], [18, 1], [11, 1], [1, 0]],
        [[3, 0], [19, 1], [8, 1], [15, 2], [2, 2], [17, 2], [4, 2], [10, 2], [9, 1], [6, 1], [13, 2], [1, 1], [18, 1], [11, 1], [7, 0]]
      ],
      "explanation": "**Distractors:** Line 5 omits `abstract`: a class that declares abstract methods must itself be abstract, otherwise it does not compile. Line 12 declares `void`, but `backup()` ends with `return manifest;` and callers use the returned manifest. Line 14: `private abstract` is illegal, because a private method cannot be overridden, so it could never be implemented. Line 16 has no body and no `abstract` modifier → compile error \"missing method body, or declare abstract\". **Order:** the template method calls the steps in a fixed sequence: `manifest` and `timestamp` must exist before `writeManifest(timestamp, manifest)`, the manifest is written before the files are copied, and `return manifest;` ends the method. **Accepted alternatives:** the `manifest` and `timestamp` lines may be swapped; the three `}` lines are interchangeable. Indentation is not graded for Java. *(Week09/coding/java/archiver/Archiver.java; Template Method pattern, *Book, Glossary, p. 322*; base class with abstract steps, *Book, Sec. 10.4, pp. 86–87*.)*"
    },
    {
      "type": "parsons",
      "points": 15,
      "language": "java",
      "prompt": "Reconstruct the method `copyFiles` of our Java class `LocalArchiver extends Archiver` (Weeks 08–09), including its annotation. `sourcePath` is the `protected` field inherited from `Archiver`, `backupPath` is a private field of `LocalArchiver`; a `FileEntry` has the getters `getFilename()` and `getHashCode()`. All imports are present. Braces are separate lines; indentation is shown but not graded. Leave out the lines that do not belong to the method.",
      "description": [
        "for every manifest entry, the method first computes the path of the source file and the path of its backup copy, which is named after the file's hash with the extension `.bck`",
        "the file is copied only if no backup with that name exists yet, so identical contents are stored once",
        "an error while copying one file is printed, and the loop continues with the next entry"
      ],
      "lines": [
        "if (!Files.exists(backupFilePath)) {",
        "Path backupFilePath = this.backupPath.resolve(entry.getFilename() + \".bck\");",
        "e.printStackTrace();",
        "}",
        "}",
        "Path backupFilePath = this.backupPath.resolve(entry.getHashCode() + \".bck\");",
        "}",
        "if (Files.exists(backupFilePath)) {",
        "Path filePath = this.sourcePath.resolve(entry.getFilename());",
        "Files.copy(filePath, backupFilePath);",
        "} catch (IOException e) {",
        "}",
        "private void copyFiles(List<FileEntry> manifest) {",
        "try {",
        "protected void copyFiles(List<FileEntry> manifest) {",
        "@Override",
        "} catch (FileAlreadyExistsException e) {",
        "for (FileEntry entry: manifest) {"
      ],
      "solutions": [
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [4, 4], [7, 3], [12, 2], [5, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [4, 4], [7, 3], [5, 2], [12, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [4, 4], [12, 3], [7, 2], [5, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [4, 4], [12, 3], [5, 2], [7, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [4, 4], [5, 3], [7, 2], [12, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [4, 4], [5, 3], [12, 2], [7, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [7, 4], [4, 3], [12, 2], [5, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [7, 4], [4, 3], [5, 2], [12, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [7, 4], [12, 3], [4, 2], [5, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [7, 4], [12, 3], [5, 2], [4, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [7, 4], [5, 3], [4, 2], [12, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [7, 4], [5, 3], [12, 2], [4, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [12, 4], [4, 3], [7, 2], [5, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [12, 4], [4, 3], [5, 2], [7, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [12, 4], [7, 3], [4, 2], [5, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [12, 4], [7, 3], [5, 2], [4, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [12, 4], [5, 3], [4, 2], [7, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [12, 4], [5, 3], [7, 2], [4, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [5, 4], [4, 3], [7, 2], [12, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [5, 4], [4, 3], [12, 2], [7, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [5, 4], [7, 3], [4, 2], [12, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [5, 4], [7, 3], [12, 2], [4, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [5, 4], [12, 3], [4, 2], [7, 1]],
        [[16, 1], [15, 1], [18, 2], [9, 3], [6, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [5, 4], [12, 3], [7, 2], [4, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [4, 4], [7, 3], [12, 2], [5, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [4, 4], [7, 3], [5, 2], [12, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [4, 4], [12, 3], [7, 2], [5, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [4, 4], [12, 3], [5, 2], [7, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [4, 4], [5, 3], [7, 2], [12, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [4, 4], [5, 3], [12, 2], [7, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [7, 4], [4, 3], [12, 2], [5, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [7, 4], [4, 3], [5, 2], [12, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [7, 4], [12, 3], [4, 2], [5, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [7, 4], [12, 3], [5, 2], [4, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [7, 4], [5, 3], [4, 2], [12, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [7, 4], [5, 3], [12, 2], [4, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [12, 4], [4, 3], [7, 2], [5, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [12, 4], [4, 3], [5, 2], [7, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [12, 4], [7, 3], [4, 2], [5, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [12, 4], [7, 3], [5, 2], [4, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [12, 4], [5, 3], [4, 2], [7, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [12, 4], [5, 3], [7, 2], [4, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [5, 4], [4, 3], [7, 2], [12, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [5, 4], [4, 3], [12, 2], [7, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [5, 4], [7, 3], [4, 2], [12, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [5, 4], [7, 3], [12, 2], [4, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [5, 4], [12, 3], [4, 2], [7, 1]],
        [[16, 1], [15, 1], [18, 2], [6, 3], [9, 3], [1, 3], [14, 4], [10, 5], [11, 4], [3, 5], [5, 4], [12, 3], [7, 2], [4, 1]]
      ],
      "explanation": "**Distractors:** Line 13 reduces the visibility: an overriding method may not have weaker access than the `protected` method it overrides → compile error. Line 2 names the backup after the **file name** instead of the hash, which destroys deduplication (renamed or identical files would be copied again, and different versions of one file would overwrite each other). Line 8 inverts the check: it would copy only files that are already backed up, and `Files.copy` would then fail with `FileAlreadyExistsException`. Line 17 catches only a subclass of `IOException`; `Files.copy` declares the checked `IOException`, which would then be neither caught nor declared → compile error. **Order:** `@Override` stands directly before the method header; both paths are computed before the check, `backupFilePath` is needed by `Files.exists`, and the copy happens inside `try`; `e.printStackTrace();` is the `catch` block. The four `}` close the `catch`, the `if`, the `for` and the method. **Accepted alternatives:** the two `Path` lines may be swapped; the four `}` lines are interchangeable. Indentation is not graded for Java. *(Week09/coding/java/archiver/LocalArchiver.java; Python counterpart: `copy_files` in Week 07 `backup.py`.)*"
    }
  ]
});
