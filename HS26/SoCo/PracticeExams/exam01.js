QUIZ.register({
  "kind": "exam",
  "title": "Practice Exam 1",
  "durationMinutes": 90,
  "questions": [
    {
      "type": "single",
      "points": 2,
      "prompt": "In our dictionary-based object system (`shapes_dict.py`), `c1` was created with `circle_new(\"circle1\", 20)`. Neither the class dictionary `Circle` nor `Shape` has a key `\"volume\"`. What happens when `call(c1, \"volume\")` is executed?",
      "options": [
        "`find` indexes `cls[\"volume\"]` directly and raises a `KeyError`.",
        "`find` returns `None` when the parent chain ends, and `call` then fails with `TypeError: 'NoneType' object is not callable`.",
        "`find` moves to `Shape[\"_parent\"]`, which is `None`, and raises a `TypeError` when it evaluates `\"volume\" in None`.",
        "`call` falls back to Python's normal attribute lookup and raises `AttributeError: 'dict' object has no attribute 'volume'`.",
        "None of the others."
      ],
      "answer": 4,
      "explanation": "**None of the others** is correct. `find` loops `while cls is not None`: `\"volume\" in Circle` is false → `cls = Circle[\"_parent\"]` = `Shape`; `\"volume\" in Shape` is false → `cls = Shape[\"_parent\"]` = `None`; the loop condition is now false, so the loop ends **before** anything is done with `None`, and `find` raises `NotImplementedError(\"volume\")` (Week01 `shapes_dict.py`; Book, Sec. 2.4, p. 13, where the message is literally `\"method_name\"`). (a) is wrong: `find` checks `method_name in cls` before indexing. (b) is wrong: `find` never returns `None`, it raises. (c) is wrong: the `while` condition stops before `in` is applied to `None`. (d) is wrong: `call` only uses `find` on the dictionaries; there is no fallback to Python attributes."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In the extended object system with constructors (Book Sec. 2.4; Week02 `shapes_dict_constructor.py`), `square_new` is written as `return make(Shape, name) | {\"side\": side, \"_class\": Square}`. Why does the new object end up with `\"_class\"` referring to `Square` and not to `Shape`?",
      "options": [
        "`make` always overwrites `\"_class\"` with the class dictionary that was passed to it last.",
        "With the dictionary union operator `|`, a key that appears in both operands takes the value of the **right** operand.",
        "`shape_new` does not set `\"_class\"` at all; only the child constructor sets it.",
        "`find` corrects the `\"_class\"` entry the first time a method is called on the object.",
        "`|` collects both values in a list `[Shape, Square]`, and `call` always uses the last element."
      ],
      "answer": 1,
      "explanation": "`make(Shape, name)` calls `shape_new(name)`, which returns `{\"name\": name, \"_class\": Shape}` (the **upcall** to the parent constructor). The union `a | b` builds a new dict in which keys of the right operand win, so `\"_class\": Square` replaces `\"_class\": Shape` *(Book, Sec. 2.4, pp. 14–15)*. (a) `make` only does `cls[\"_new\"](*args)`, it changes nothing. (c) `shape_new` does set `\"_class\": Shape`. (d) `find` only reads class dictionaries. (e) `|` on dicts never builds lists."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Our test runner `run_tests` (Week02 `test_func_manual.py`) loops over `globals().items()`, skips names that do not start with `\"test_\"`, calls `test()` inside `try`, and has `except AssertionError` before `except Exception`. The module also contains the global variable `test_data = [1, 2, 3]`. What does the runner do with `test_data`?",
      "options": [
        "It counts it as **pass**, because no assertion fails.",
        "It counts it as **fail**, because calling a list raises an `AssertionError`.",
        "It counts it as **error**, because calling a list raises a `TypeError`, which is caught by `except Exception`.",
        "It skips it, because `run_tests` only calls objects for which `callable()` is true.",
        "It crashes, because a `TypeError` is not caught by either `except` clause."
      ],
      "answer": 2,
      "explanation": "The runner selects by **name only**, so `test_data` is \"called\": `[1, 2, 3]()` raises `TypeError: 'list' object is not callable`. That is not an `AssertionError`, so it reaches `except Exception` → `results[\"error\"] += 1`. This is the book's exercise \"Finding Functions\": it is safer to check `callable` *(Book, Sec. 6.4, pp. 49–50)*. (a) `results[\"pass\"] += 1` is never reached because `test()` raises. (b) Only `assert` raises `AssertionError`. (d) Our runner has no `callable` check. (e) `TypeError` is a subclass of `Exception`, so it is caught."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Our interpreter of Week 03 (with `env`, `OPS` built by `get_ops`, and `do_abs` delegating to `func.absolute_value`) runs the program `[\"seq\", [\"set\", \"a\", 0], [\"abs\", [\"get\", \"a\"]]]`. What does `main` print as the result?",
      "options": [
        "`0`",
        "`AssertionError: Unknown variable: a`, because the `set` inside `seq` writes into a separate environment.",
        "`None`",
        "`NotImplementedError`, because `abs` is only supported for non-zero values in our DSL.",
        "`TypeError`, because `do_abs` passes the unevaluated list `[\"get\", \"a\"]` to `absolute_value`."
      ],
      "answer": 2,
      "explanation": "`do_seq` evaluates both items with the **same** `env`, so `set` stores `a = 0` and `get` finds it. `do_abs` evaluates its argument with `do(env, args[0])` → `0` and calls `func.absolute_value(0)`. That function only has `if x > 0` and `if x < 0` branches, so for `0` it ends without `return` and gives **`None`** (the deliberate bug from Week 02, still present in Week 03). `do_seq` returns the last value, and `main` prints `None`. (b) There is only one environment in Week 03. (d) No such check exists. (e) Since Week 03, every argument is evaluated with `do` first (that is what makes nesting work)."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Ch. 7 replaces the growing `if` chain in `do` with a lookup table that is built by introspection (every global name starting with `do_`). How does the book judge this design compared with a hand-written table such as `{\"abs\": do_abs, \"add\": do_add, ...}`?",
      "options": [
        "Introspection is faster, because `globals()` is cached while a dictionary literal is rebuilt on every lookup.",
        "The hand-written table is more reliable, because Python reports a duplicated key in a dictionary literal as an error.",
        "Introspection only works if every `do_*` function has a **different** signature, so that `do` can tell them apart.",
        "Introspection is more reliable than a hand-written table, but harder to understand: to see which operations exist, one has to search the source file(s).",
        "None of the others."
      ],
      "answer": 3,
      "explanation": "The book: \"introspection is more reliable than a hand-written lookup table but is harder to understand\"; an explicit table shows exactly which operations exist, while with introspection \"we have to search through the source file (or possibly several files) to find all the available operations, but we can write `do` once and never worry about it again\" *(Book, Sec. 7.3, p. 56)*. (a) Speed is not the argument, and `OPS` is built once in both cases. (b) Python silently keeps the last value for a duplicated key; that is exactly why the book asks \"can you see if any of the instruction names are accidentally duplicated?\" (p. 55). (c) The opposite: all `do_*` functions must have **the same** signature `(env, args)` so that `do` can call any of them (p. 56)."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In our interpreter with user-defined functions (Week 04: `envs` is a list of dicts, helpers `env_set` and `env_get`), the program first executes `[\"set\", \"a\", 1]` at top level and then calls a function whose body is `[\"set\", \"a\", 99]`. Where is the value `99` stored?",
      "options": [
        "In the newest frame `envs[-1]`, i.e. the called function's own frame; it is discarded by `envs.pop()`, so `[\"get\", \"a\"]` after the call still gives `1`.",
        "In the global frame `envs[0]`, because `env_set` first searches all frames from newest to oldest for an existing `a` (dynamic scoping).",
        "In the dictionary `local_env`, which `do_call` keeps outside of `envs` so that the caller's variables cannot be changed.",
        "Nowhere: `do_set` raises an `AssertionError`, because a variable that already exists may not be redefined inside a function body.",
        "None of the others."
      ],
      "answer": 0,
      "explanation": "`env_set(envs, name, value)` simply does `envs[-1][name] = value`: it always writes into the **top** frame. Inside a function body that is the frame `do_call` pushed, so `a = 99` is a local variable that disappears with `envs.pop()` (checked in the L04 note: the program ends with `1`). (b) mixes up the two helpers: only `env_get` searches all frames (newest → oldest). (c) `local_env` **is** the frame that `do_call` appends to `envs`. (d) There is no such check; `set` overwrites freely. *(Lecture code Week04 `interpreter.py`; Book, Sec. 8.2, pp. 60–61)*"
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about scoping and function calls in our Week 04 interpreter and in Python are true?",
      "statements": [
        {
          "text": "In our interpreter, `env_get` looks up a name by searching all frames in `envs` from the newest to the oldest, i.e. our interpreter uses dynamic scoping.",
          "answer": true,
          "explanation": "`for env in reversed(envs): if name in env: return env[name]`. \"Searching through all active stack frames for a variable is called dynamic scoping\" *(Book, Sec. 8.2 box \"Scoping Rules\", p. 61)*."
        },
        {
          "text": "In our interpreter, the value created by `do_func` also stores the environment in which the function was defined, so functions in our little language are closures.",
          "answer": false,
          "explanation": "`do_func` returns only `[\"func\", params, body]` and ignores `envs`. Nothing about the defining environment is kept, so our language has no closures; with dynamic scoping a body sees the **caller's** frames instead *(Book, Sec. 8.2, p. 61)*."
        },
        {
          "text": "In `do_call`, all argument expressions are evaluated in the caller's environment before the new frame is pushed (eager evaluation).",
          "answer": true,
          "explanation": "`values = [do(envs, a) for a in args[1:]]` runs before `envs.append(local_env)`. \"Evaluating a function's arguments before we run it is called eager evaluation\" *(Book, Sec. 8.2 box \"Eager and Lazy\", p. 60)*."
        },
        {
          "text": "Like our interpreter, Python uses dynamic scoping: a nested function looks up a free variable in the frame of the function that **called** it before looking at the global scope.",
          "answer": false,
          "explanation": "Python uses **lexical** scoping (LEGB): the enclosing scope is the function the code is **written** in, not the caller. \"Most programming languages use lexical scoping instead of dynamic scoping because the latter is less predictable\" *(Book, Glossary, p. 315; Sec. 8.2, p. 61)*. This is what makes closures possible *(Book, Sec. 8.3, pp. 62–63)*."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "`context_manager.py` (Week 06) defines a class whose `__enter__` method only prints `\"Entering the with body\"` and has no `return` statement. What is bound to `manager` in `with ContextManager() as manager:`?",
      "options": [
        "The `ContextManager` object, because `as` always binds the object that was created in the `with` line.",
        "The return value of `__init__`.",
        "The tuple `(exc_type, exc_val, exc_tb)` that will later be passed to `__exit__`.",
        "`None`, because `as` binds the return value of `__enter__`.",
        "None of the others."
      ],
      "answer": 3,
      "explanation": "Python calls the constructor, then calls `__enter__` \"and assign[s] the result to the variable\" after `as` *(Book, Sec. 9.2, p. 72)*. A method without `return` returns `None`. That is why `ContextFake.__enter__` and file objects end with `return self`. (a) is the common misconception. (b) `__init__` always returns `None` and its result is not used by `with`. (c) The three exception values are passed to `__exit__` only."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "`Collection` in `iterator.py` (Week 06) is its own iterator: `__iter__` sets `self._position = 0` and returns `self`; `__next__` returns `self.elements[self._position]` and advances, or raises `StopIteration` at the end. `c` contains `\"alice\"`, `\"bob\"`, `\"john\"`. What does this code print?\n```python\nfor a in c:\n    for b in c:\n        print(a, b)\n```",
      "options": [
        "All 9 pairs, from `alice alice` to `john john`.",
        "3 lines: `alice alice`, `alice bob`, `alice john`.",
        "3 lines: `alice alice`, `bob bob`, `john john`.",
        "Nothing; a `StopIteration` exception ends the program.",
        "It never ends, because the inner loop resets the position for the outer loop again and again."
      ],
      "answer": 1,
      "explanation": "Both loops use the **same** object and therefore one shared `_position`. Outer `__next__` → `alice` (position 1). The inner loop's `__iter__` resets the position to 0 and runs it to the end (`alice`, `bob`, `john`). The outer loop's next `__next__` finds position 3 and raises `StopIteration`, which simply ends the loop. This is the book's argument for a separate cursor object per loop: \"we only have one pair of variables … to store the current location, but two loops trying to use them\" *(Book, Sec. 9.4, p. 77)*. (d) `StopIteration` is the normal end signal that `for` handles. (e) The outer loop does not restart; it just sees the exhausted position."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about mock objects, iterators and decorators (Ch. 9 and the Week 04/06 code) are true?",
      "statements": [
        {
          "text": "Our lecture `Fake.__call__(self, *args, **kwargs)` records the positional and the keyword arguments of every call in `self.calls`.",
          "answer": false,
          "explanation": "The lecture version only does `self.calls.append(args)`; `kwargs` is accepted but neither recorded nor forwarded (`self.func(*args)`). The **book's** `Fake` records `[args, kwargs]` and forwards `**kwargs` *(Book, Sec. 9.1, p. 70)*."
        },
        {
          "text": "In `stack.py`, `__next__` catches the `IndexError` that `list.pop()` raises on an empty list and raises `StopIteration` instead, so that a `for` loop over the stack ends normally.",
          "answer": true,
          "explanation": "The iterator protocol requires `__next__` to raise `StopIteration` when there are no more values *(Book, Sec. 9.4, p. 76)*; `Stack.__next__` translates the `IndexError` into exactly that."
        },
        {
          "text": "A decorator that takes parameters, such as `@wrap(\"label\")`, needs a function inside a function inside a function, because Python calls a decorator with exactly one argument: the function being decorated.",
          "answer": true,
          "explanation": "\"a Python decorator must take exactly one argument, which must be the function we want to decorate. The solution is to define a function inside a function inside yet another function\" *(Book, Sec. 9.3, p. 75)*."
        },
        {
          "text": "After a test has called `fake_it(\"log_warning_function\", value=22)`, the original function is put back automatically when the test function returns.",
          "answer": false,
          "explanation": "`fake_it` overwrites `globals()[name]` and keeps no reference to the original. Later tests see the last fake (\"any test that doesn't replace `adder` will use whatever mock object was last put in place\", *Book, Sec. 9.2, p. 72*); only `ContextFake` restores the original in `__exit__`."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In our Python archiver (`backup.py`, Week 07), where and under which name is the backup copy of a source file stored?",
      "options": [
        "Directly in the backup directory as `<hash>.bck`, where `<hash>` is the first 16 hex digits of the SHA-256 of the file's bytes; the file is only copied if a file with this name does not exist yet.",
        "In a subfolder of the backup directory named after the timestamp of the backup, under its original relative path.",
        "Directly in the backup directory as `<timestamp>-<filename>.bck`, so that every backup has its own copy of every file.",
        "Directly in the backup directory as `<hash>.bck`, where `<hash>` is the full 64-digit SHA-256; an existing file with this name is overwritten so that it always holds the newest version.",
        "None of the others."
      ],
      "answer": 0,
      "explanation": "`copy_files` builds `Path(backup_dir, f\"{hashcode}.bck\")` and copies only `if not backup_file_path.exists()`; `hash_file` uses `sha256(data).hexdigest()[:HASH_LEN]` with `HASH_LEN = 16`. Same content ⇒ same name ⇒ stored once, and renaming a file costs nothing *(Book, Sec. 10.1, p. 82; slide 7)*. (b) is the wasteful snapshot approach of slides 3–4. (c) would store unchanged files again and again. (d) is almost right but has two wrong details: the hash is truncated to 16 digits (the book warns that this raises the odds of collision), and existing files are skipped, not overwritten (same hash = same content anyway)."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In Week 08, our Java `FileHasher.hashAll` was still a stub that returned `null`. `LocalArchiver.writeManifest` creates a `FileWriter`, writes the header line, loops over the manifest with an enhanced `for` loop, and calls `writer.close()` as the last statement of a `try` block that has `catch (IOException e)`. What happened when `Main` was run with an existing source directory and a new backup directory?",
      "options": [
        "The `catch (IOException e)` block caught the exception and printed its stack trace; the program then went on and called `copyFiles`.",
        "A `NullPointerException` stopped the program; the manifest file `<timestamp>.csv` existed but was empty, because the header was still in the writer's buffer and `close()` was never reached.",
        "The enhanced `for` loop over `null` ran zero times, so the manifest file contained exactly the header line `filename,hashcode`.",
        "The compiler rejected `writeManifest`, because the parameter `manifest` might be `null`.",
        "None of the others."
      ],
      "answer": 1,
      "explanation": "An enhanced `for` over `null` throws a `NullPointerException`. It is **unchecked** and not an `IOException`, so the `catch` does not handle it and the program ends. `new FileWriter(...)` had already created the file, but the written header was only in the buffer; since the exception skipped `writer.close()`, nothing was flushed and the file stayed empty (checked in the L08 note). Try-with-resources (`try (FileWriter writer = ...)`) would have closed the writer in any case, like Python's `with`. (a) `NullPointerException` is not a subclass of `IOException`. (c) Java does not treat `null` as an empty collection. (d) The Java compiler does not check for possible `null` values."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Our Java `Main` begins with `assert args.length == 2 : \"Usage: ...\";` followed by `String sourceFolder = args[0];`. What happens when it is started as `java archiver.Main` without any arguments and without further options?",
      "options": [
        "An `ArrayIndexOutOfBoundsException` at `args[0]`, because Java assertions are disabled unless the JVM is started with `-ea`.",
        "An `AssertionError` with the message `Usage: ...`, because Java, like Python, checks assertions by default.",
        "A `NullPointerException`, because `args` is `null` when no arguments are given.",
        "The program does not compile, because an `assert` statement must be placed inside a `try` block.",
        "None of the others."
      ],
      "answer": 0,
      "explanation": "Java skips all `assert` statements unless they are enabled with `java -ea`; Python's `assert` is on by default (only `python -O` removes it). So the check is skipped and `args[0]` on an empty array throws `ArrayIndexOutOfBoundsException: Index 0 out of bounds for length 0` (checked in the L08 note; with `-ea` the `AssertionError` with the usage message appears). (c) `args` is an empty array, never `null`. (d) `assert` can stand anywhere; `AssertionError` is unchecked."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about the Python and Java versions of our file archiver (Weeks 08–09) are true?",
      "statements": [
        {
          "text": "`new Archiver(\"src\")` is rejected by the Java compiler, while for the Python class `Archiver(ABC)` with `@abstractmethod` methods the error only appears at runtime, as a `TypeError` when an object is created.",
          "answer": true,
          "explanation": "An `abstract class` cannot be instantiated (compile-time error). Python's `ABC` checks when the object is created: `TypeError: Can't instantiate abstract class Archiver ...` (Week 08 `local_backup.py`). The book's own base class `Archive` is not abstract at all *(Book, Sec. 10.4, p. 86)*."
        },
        {
          "text": "In Java, `ZIPArchiver.backup()` with the return type `ZIPArchive` compiles; just as in Python, the program fails only at runtime, when the caller uses the result as a manifest.",
          "answer": false,
          "explanation": "Java rejects the override at **compile time**: an overriding method must return the same type or a subtype of `List<FileEntry>`, and `@Override` reports a second error. Only Python (`zip_backup.py`) runs and fails later with `TypeError: object of type 'ZIPArchive' has no len()`. The override breaks the Liskov Substitution Principle *(Book, Glossary, p. 315)*."
        },
        {
          "text": "`Files.createDirectories` in `LocalArchiver` also creates missing parent directories, whereas `Path.mkdir()` without arguments in the Python version creates only one level.",
          "answer": true,
          "explanation": "`createDirectories` creates the whole path; `mkdir()` raises `FileNotFoundError` if a parent is missing (Week 07/08 code)."
        },
        {
          "text": "In Week 08's `local_backup.py`, the type hint `time_str: str = time.time()` makes the program stop with a `TypeError`, because `time.time()` returns a `float`.",
          "answer": false,
          "explanation": "Type hints are not checked when the program runs (slide 4: \"optional and unchecked\"); the program runs normally. A type hint is \"a compromise between static typing and dynamic typing\" *(Book, Glossary, p. 324)*. Week 09 corrected the hint to `float`."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Week 09's `persistence.py` must check `isinstance(thing, bool)` **before** `isinstance(thing, int)`. Why is this order no longer an issue in Week 10's `persistence_ocp.py`, whose `save` builds the method name from `type(thing).__name__`?",
      "options": [
        "`persistence_ocp.py` no longer supports Booleans; `True` is saved as `int:1`.",
        "`hasattr` searches the methods in alphabetical order, so `save_bool` is always found before `save_int`.",
        "`type(True).__name__` is exactly `\"bool\"`, so `save_bool` is called, whereas `isinstance(True, int)` is also true because `bool` is a subclass of `int`.",
        "Since Python 3.10, `bool` is no longer a subclass of `int`, so the order of the checks does not matter any more.",
        "None of the others."
      ],
      "answer": 2,
      "explanation": "`type(x)` gives the **exact** class, `isinstance` also accepts subclasses. In the `isinstance` chain, `True` would match `int` first and be written as `int:True`, which `load` cannot read back (`int(\"True\")` → `ValueError`) *(Book, Sec. 16.1, p. 146)*. With `\"save_\" + type(thing).__name__`, `True` goes to `save_bool` (dynamic dispatch, *Book, Sec. 16.2, p. 148*). (a) `save_bool`/`load_bool` exist. (b) `hasattr` checks one given name; there is no search order. (d) `bool` is still a subclass of `int`."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about object persistence (Ch. 16) are true?",
      "statements": [
        {
          "text": "If the dict `{1: \"a\"}` is saved with `json` and loaded again, the result is `{\"1\": \"a\"}`; our own framework (`persistence_ocp.py`) gives back the integer key `1`.",
          "answer": true,
          "explanation": "JSON object keys are always strings. Our framework writes the key with its own type line (`int:1`) and `load_dict` restores it as an `int` (Week 09 `recipe.py` experiments; Week 10 `persistence_ocp.py`)."
        },
        {
          "text": "In `persistence_ocp.py`, saving the string `\"hi\"` silently writes nothing, exactly as in Week 09's `persistence.py`.",
          "answer": false,
          "explanation": "Week 09's `if`/`elif` chain had no `else` and skipped unknown types silently. In Week 10, `save` asserts `hasattr(self, method_name)`, so `\"hi\"` fails loudly with `AssertionError: Unknown object type str` (there is no `save_str`; the book has one, *Book, Sec. 16.1, p. 147*)."
        },
        {
          "text": "The book's `SaveAlias` keeps the `id` of every object it has saved in a set and writes an `alias` line when it meets the same object a second time.",
          "answer": true,
          "explanation": "\"we store the IDs of all saved objects in a set and write a special entry with the keyword `alias` and its unique ID when we see an object for the second time\" *(Book, Sec. 16.3, p. 150)*."
        },
        {
          "text": "The book's first `LoadAlias` fails for a list that contains itself, because the new list is registered in `seen` only after all of its elements have been loaded.",
          "answer": true,
          "explanation": "The alias line is read while `load_list` is still building the list, so its ID is not in `seen` yet. The fix registers the list (`self.seen[ident] = result`) **before** loading the elements, with a loop instead of a list comprehension *(Book, Sec. 16.3, pp. 152–153)*."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "`pack_string` from `binary.py` (Week 10) encodes the string as UTF-8, packs `len(as_bytes)` with the format `\"i\"` as a header, and appends the body packed with `f\"{len(as_bytes)}s\"`. How many bytes does `pack_string(\"grüezi\")` return?",
      "options": [
        "7 bytes",
        "10 bytes",
        "28 bytes",
        "11 bytes",
        "None of the others."
      ],
      "answer": 3,
      "explanation": "`\"grüezi\"` has 6 characters, but `ü` (code point 252) needs 2 bytes in UTF-8 (`0xC3 0xBC`), so the body has 7 bytes; the `\"i\"` header adds 4 → **11** *(Book, Sec. 17.3, p. 158; Sec. 17.4, p. 162)*. 7 is the body alone; 10 would be the result if the header and format used the number of **characters**, which is exactly why the code uses `len(as_bytes)`; 28 is the size of `\"grüezi\".encode(\"utf-32\")` (6 × 4 bytes + 4-byte byte-order mark)."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about character encodings and binary data (Ch. 17) are true?",
      "statements": [
        {
          "text": "In UTF-8, every continuation byte begins with the bits `10`, so for any byte one can tell whether it starts a character or continues one.",
          "answer": true,
          "explanation": "\"if we look at any byte in a string we can immediately tell if it starts a character or continues a character\" *(Book, Sec. 17.3, p. 158)*."
        },
        {
          "text": "UTF-32 stores every character in 4 bytes, so text in a Western European language needs about four times as much storage as necessary, but it is easy to process.",
          "answer": true,
          "explanation": "\"This scheme wastes a lot of memory if the text is written in a Western European language, since it uses four times as much storage as is absolutely necessary, but it's easy to process\" *(Book, Sec. 17.3, p. 158)*."
        },
        {
          "text": "`struct.unpack(\"i\", data)` returns the integer itself, so `unpack(\"i\", header) + 1` works without indexing.",
          "answer": false,
          "explanation": "`unpack` always returns a **tuple**, even for a single value; that is why `unpack_string` writes `unpack(\"i\", header)[0]` *(Book, Sec. 17.4, pp. 160, 162)*."
        },
        {
          "text": "In two's complement, even if `x` can be represented with a given number of bits, `-x` may not be representable.",
          "answer": true,
          "explanation": "Two's complement is asymmetric: with 4 bits the range is −8 to 7, so −8 is representable but 8 is not. \"even if x is a valid number, −x may not be\" *(Book, Sec. 17.1, p. 155)*."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "How is one `BasicRec` stored in the file of our `FileBackedDatabase` (Week 11)?",
      "options": [
        "As a 4-byte integer header with the length of the body in bytes, followed by the UTF-8 bytes of `str(record)`, e.g. `exp1:[1, 2]`; the records follow each other without separators.",
        "As a fixed-size record of 21 characters: name, timestamp and readings, separated and padded with null bytes.",
        "As one line per value in the format `type:value`, as in our persistence framework, starting with a line `BasicRec:2`.",
        "As a 4-byte header with the number of **characters** of the name, followed by the record serialized with `pickle.dumps`.",
        "None of the others."
      ],
      "answer": 0,
      "explanation": "`pack_to_file` turns the record into its text form with `str(record)` (`name:[m1, m2, ...]`) and passes it to `pack_string`: header `pack(\"i\", len(as_bytes))` + body. For `exp1:[1, 2]` this is `0b 00 00 00` + 11 bytes. (b) is the **book's** `Experiment` format (`RECORD_LEN` = 21, null-byte padding) *(Book, Sec. 18.2, pp. 168–169)*. (c) is the Ch. 16 text format, which the database does not use. (d) mixes in `pickle`, which is not used, and the length is counted in bytes, not characters. The lecture chose variable-length records (spend time to save space), the book fixed-length records (spend space to save time) *(Book, Sec. 18.2 box \"Tradeoffs\", p. 169)*."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about our database (Week 11) and the book's block-based database (Ch. 18) are true?",
      "statements": [
        {
          "text": "Our `FileBackedDatabase.get` opens the file and reads the requested record from it.",
          "answer": false,
          "explanation": "`get` is not overridden: the inherited `DictDatabase.get` returns `self._data.get(key, None)` from the in-memory dictionary. The file is only read once, in `_load` during construction (same in the book: \"When we get a record, we simply get it from the in-memory dictionary\", *Book, Sec. 18.3, p. 170*)."
        },
        {
          "text": "The book's `_cleanup` compacts storage: live records from partly outdated blocks are moved together so that no stale record remains on disk.",
          "answer": false,
          "explanation": "\"This method doesn't compact storage, i.e., it doesn't move records around to get rid of stale blocks within records. Production-quality databases do this periodically\" *(Book, Sec. 18.6, p. 175)*. It only deletes blocks whose records are **all** outdated and renames the rest."
        },
        {
          "text": "In the book's `Blocked` database, the block that holds a record is computed from its sequence ID as `seq_id // RECORDS_PER_BLOCK`.",
          "answer": true,
          "explanation": "`_get_block_id` returns `seq_id // Blocked.RECORDS_PER_BLOCK`: \"Since we know how many records there are in a block, we can quickly calculate which block contains the record with a particular sequence ID\" *(Book, Sec. 18.4, pp. 171–172)*."
        },
        {
          "text": "Adding a record to our `DictDatabase` whose key already exists raises an `AssertionError`, so that existing records cannot be lost.",
          "answer": false,
          "explanation": "`add` simply does `self._data[key] = record`, which **overwrites** the old record (checked in the L11 note). The book even tests this behaviour with `test_add_then_overwrite` *(Book, Sec. 18.1, p. 167)*."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In the book's virtual machine (Ch. 25), the op codes include `ldc` = 2, `str` = 5 and `add` = 6. Which assembly instruction does the VM execute for the instruction word `0x020006`?",
      "options": [
        "`ldc R0 6`",
        "`add R2 R0`",
        "`add R0 R2`",
        "`add R0 2` (add the constant 2 to R0)",
        "None of the others."
      ],
      "answer": 2,
      "explanation": "`fetch` takes the op code from the **lowest** byte (`instruction & OP_MASK`), then shifts right by 8 bits for `arg0` and again for `arg1` *(Book, Sec. 25.2, p. 245)*. For `0x020006`: op = `0x06` = `add`, arg0 = `0x00` = R0, arg1 = `0x02` = R2 → `add R0 R2`, i.e. `R0 = R0 + R2`. The book's assembled counting program contains exactly this word for `add R0 R2` (p. 247). (a) reads the bytes from left to right. (b) swaps the operands. (d) `add` has the format `rr` (two registers); only `ldc`, `beq`, `bne` take a constant (Table 25.1, p. 244)."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Which description matches the architecture of the book's virtual machine (Ch. 25)?",
      "options": [
        "An instruction pointer, 8 registers R0–R7, and 256 words of memory that hold only the data; the program is kept in a separate instruction memory.",
        "An instruction pointer, 4 registers R0–R3, and 64K words of memory, so that every address needs two bytes.",
        "A stack pointer instead of registers, and 256 words of memory shared by the program and its data.",
        "An instruction pointer, 4 registers R1–R4, and 255 words of memory, because address 0 is reserved for the `hlt` instruction.",
        "None of the others."
      ],
      "answer": 4,
      "explanation": "**None of the others** is correct. The VM has (1) an instruction pointer, initialised to address 0, \"so that is where every program must start\" (part of the VM's ABI), (2) **four registers R0 to R3** (\"everything happens in or through registers\"), and (3) **256 words** of memory, holding program **and** data, so that every address fits into one byte *(Book, Sec. 25.1, p. 243)*. (a) wrong register count and separate program memory. (b) 16-bit addresses and 64K words are the book's exercise \"Using Long Addresses\" (p. 253). (c) A stack pointer only appears in the exercise \"Call and Return\" (p. 254). (d) Registers start at R0, and address 0 holds the program's **first** instruction."
    },
    {
      "type": "parsons",
      "points": 16,
      "language": "python",
      "prompt": "Reconstruct the two private methods of our `FileBackedDatabase` (Week 11) that write all records to the file and read them back. The class inherits from `DictDatabase`. The constructor (not shown) sets `self._data` (via `super().__init__`), `self._record_cls` (the record class, e.g. `BasicRec`) and `self._filename` (a `Path`). `os` is imported. The lines are given without indentation.",
      "description": [
        "`_save` rewrites the whole file in binary mode: every record of the in-memory dictionary is packed by the record class and written to the file",
        "`_load` first asserts that the file exists; only for a non-empty file does it ask the record class for the header size and open the file for binary reading",
        "it then reads one header at a time until the end of the file, reads the body whose length the header gives, lets the record class unpack header and body together, and stores the record in the dictionary only (without saving the file again)"
      ],
      "lines": [
        "packed = self._record_cls.pack_to_file(record)",
        "while header := reader.read(record_length):",
        "record_length = self._record_cls.get_record_length(header)",
        "body = reader.read(record_length)",
        "super().add(record)",
        "class FileBackedDatabase(DictDatabase):",
        "def _load(self):",
        "for record in self._data.values():",
        "with open(self._filename, \"wb\") as writer:",
        "record = self._record_cls.unpack_from_file(header + body)",
        "header_size = self._record_cls.get_header_size()",
        "while header := reader.read(header_size):",
        "with open(self._filename, \"w\") as writer:",
        "with open(self._filename, \"rb\") as reader:",
        "if os.path.getsize(self._filename) > 0:",
        "writer.write(packed)",
        "def _save(self):",
        "self.add(record)",
        "record = self._record_cls.unpack_from_file(body)",
        "assert self._filename.exists()"
      ],
      "solutions": [
        [
          [
            6,
            0
          ],
          [
            17,
            1
          ],
          [
            9,
            2
          ],
          [
            8,
            3
          ],
          [
            1,
            4
          ],
          [
            16,
            4
          ],
          [
            7,
            1
          ],
          [
            20,
            2
          ],
          [
            15,
            2
          ],
          [
            11,
            3
          ],
          [
            14,
            3
          ],
          [
            12,
            4
          ],
          [
            3,
            5
          ],
          [
            4,
            5
          ],
          [
            10,
            5
          ],
          [
            5,
            5
          ]
        ],
        [
          [
            6,
            0
          ],
          [
            7,
            1
          ],
          [
            20,
            2
          ],
          [
            15,
            2
          ],
          [
            11,
            3
          ],
          [
            14,
            3
          ],
          [
            12,
            4
          ],
          [
            3,
            5
          ],
          [
            4,
            5
          ],
          [
            10,
            5
          ],
          [
            5,
            5
          ],
          [
            17,
            1
          ],
          [
            9,
            2
          ],
          [
            8,
            3
          ],
          [
            1,
            4
          ],
          [
            16,
            4
          ]
        ],
        [
          [
            6,
            0
          ],
          [
            17,
            1
          ],
          [
            9,
            2
          ],
          [
            8,
            3
          ],
          [
            1,
            4
          ],
          [
            16,
            4
          ],
          [
            7,
            1
          ],
          [
            20,
            2
          ],
          [
            15,
            2
          ],
          [
            14,
            3
          ],
          [
            11,
            4
          ],
          [
            12,
            4
          ],
          [
            3,
            5
          ],
          [
            4,
            5
          ],
          [
            10,
            5
          ],
          [
            5,
            5
          ]
        ],
        [
          [
            6,
            0
          ],
          [
            7,
            1
          ],
          [
            20,
            2
          ],
          [
            15,
            2
          ],
          [
            14,
            3
          ],
          [
            11,
            4
          ],
          [
            12,
            4
          ],
          [
            3,
            5
          ],
          [
            4,
            5
          ],
          [
            10,
            5
          ],
          [
            5,
            5
          ],
          [
            17,
            1
          ],
          [
            9,
            2
          ],
          [
            8,
            3
          ],
          [
            1,
            4
          ],
          [
            16,
            4
          ]
        ]
      ],
      "explanation": "**Distractors:** Line 13 opens the file in **text** mode `\"w\"`, but `pack_to_file` returns `bytes` (a `pack` header + the UTF-8 body), and a text file only accepts `str` → `TypeError`; the lecture uses `\"wb\"`/`\"rb\"`. Line 18 (`self.add(record)`) would call `FileBackedDatabase.add`, which also calls `_save()`: during loading this rewrites the file once per record and, worse, reopens it with `\"wb\"` (truncating it) while it is still being read; with many records this loses data. `super().add(record)` only puts the record into the dictionary. Line 19 passes only the body, but `unpack_from_file` → `unpack_string` splits off the first 4 bytes as the header itself, so the header must be passed again (`header + body`). Line 2 uses `record_length` before it exists: the length is only known after the first header has been read. **Order:** in `_load`, the header size is needed by the `while`; each iteration reads the header, unpacks the length from it, reads exactly that many bytes, unpacks the record and stores it. The walrus loop `while header := reader.read(header_size):` stops when `read` returns the empty (falsy) `b''` at the end of the file. In `_save`, every record is packed **by the record class** (the database never knows the format) and written; the whole file is rewritten on every `add`. **Accepted alternatives:** the two methods may appear in either order, and `header_size = ...` may stand either before the `with` (level 3) or as the first line inside it (level 4). *(Week11/coding/file_backed_database.py; the book's version reads the whole file at once and slices fixed-size records, Book, Sec. 18.3, pp. 169–170.)*"
    },
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "Reconstruct `ContextFake` from our mock-object code (Week 06, `log_warning.py`). The class `Fake` (with `calls`, `results`, `func`, `value` and `__call__(self, *args, **kwargs)`) is defined above and its constructor is `Fake.__init__(self, func=None, value=None)`. The lines are given without indentation.",
      "description": [
        "`ContextFake` is a `Fake` (it inherits `calls`, `results` and `__call__`) that can be used in a `with` statement to replace a global function temporarily",
        "the constructor first calls the parent constructor with `func` and `value`, then remembers the name of the function to replace and prepares an empty slot for the original",
        "entering the block checks that the name exists, saves the original function, installs the fake under that name and hands the fake to the `as` variable; leaving the block puts the original function back"
      ],
      "lines": [
        "super().__init__(func, value)",
        "def __init__(self, name, func=None, value=None):",
        "return self",
        "self.original = globals()[self.name]",
        "globals()[self.name] = self",
        "def __exit__(self):",
        "def __enter__(self):",
        "super().__init__(name, func, value)",
        "self.original = None",
        "class ContextFake(Fake):",
        "globals()[self.name] = self.original",
        "self.name = name",
        "return self.original",
        "class ContextFake:",
        "def __exit__(self, exc_type, exc_val, exc_tb):",
        "assert self.name in globals()"
      ],
      "solutions": [
        [
          [
            10,
            0
          ],
          [
            2,
            1
          ],
          [
            1,
            2
          ],
          [
            12,
            2
          ],
          [
            9,
            2
          ],
          [
            7,
            1
          ],
          [
            16,
            2
          ],
          [
            4,
            2
          ],
          [
            5,
            2
          ],
          [
            3,
            2
          ],
          [
            15,
            1
          ],
          [
            11,
            2
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            2,
            1
          ],
          [
            1,
            2
          ],
          [
            12,
            2
          ],
          [
            9,
            2
          ],
          [
            15,
            1
          ],
          [
            11,
            2
          ],
          [
            7,
            1
          ],
          [
            16,
            2
          ],
          [
            4,
            2
          ],
          [
            5,
            2
          ],
          [
            3,
            2
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            7,
            1
          ],
          [
            16,
            2
          ],
          [
            4,
            2
          ],
          [
            5,
            2
          ],
          [
            3,
            2
          ],
          [
            2,
            1
          ],
          [
            1,
            2
          ],
          [
            12,
            2
          ],
          [
            9,
            2
          ],
          [
            15,
            1
          ],
          [
            11,
            2
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            7,
            1
          ],
          [
            16,
            2
          ],
          [
            4,
            2
          ],
          [
            5,
            2
          ],
          [
            3,
            2
          ],
          [
            15,
            1
          ],
          [
            11,
            2
          ],
          [
            2,
            1
          ],
          [
            1,
            2
          ],
          [
            12,
            2
          ],
          [
            9,
            2
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            15,
            1
          ],
          [
            11,
            2
          ],
          [
            2,
            1
          ],
          [
            1,
            2
          ],
          [
            12,
            2
          ],
          [
            9,
            2
          ],
          [
            7,
            1
          ],
          [
            16,
            2
          ],
          [
            4,
            2
          ],
          [
            5,
            2
          ],
          [
            3,
            2
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            15,
            1
          ],
          [
            11,
            2
          ],
          [
            7,
            1
          ],
          [
            16,
            2
          ],
          [
            4,
            2
          ],
          [
            5,
            2
          ],
          [
            3,
            2
          ],
          [
            2,
            1
          ],
          [
            1,
            2
          ],
          [
            12,
            2
          ],
          [
            9,
            2
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            2,
            1
          ],
          [
            1,
            2
          ],
          [
            9,
            2
          ],
          [
            12,
            2
          ],
          [
            7,
            1
          ],
          [
            16,
            2
          ],
          [
            4,
            2
          ],
          [
            5,
            2
          ],
          [
            3,
            2
          ],
          [
            15,
            1
          ],
          [
            11,
            2
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            2,
            1
          ],
          [
            1,
            2
          ],
          [
            9,
            2
          ],
          [
            12,
            2
          ],
          [
            15,
            1
          ],
          [
            11,
            2
          ],
          [
            7,
            1
          ],
          [
            16,
            2
          ],
          [
            4,
            2
          ],
          [
            5,
            2
          ],
          [
            3,
            2
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            7,
            1
          ],
          [
            16,
            2
          ],
          [
            4,
            2
          ],
          [
            5,
            2
          ],
          [
            3,
            2
          ],
          [
            2,
            1
          ],
          [
            1,
            2
          ],
          [
            9,
            2
          ],
          [
            12,
            2
          ],
          [
            15,
            1
          ],
          [
            11,
            2
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            7,
            1
          ],
          [
            16,
            2
          ],
          [
            4,
            2
          ],
          [
            5,
            2
          ],
          [
            3,
            2
          ],
          [
            15,
            1
          ],
          [
            11,
            2
          ],
          [
            2,
            1
          ],
          [
            1,
            2
          ],
          [
            9,
            2
          ],
          [
            12,
            2
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            15,
            1
          ],
          [
            11,
            2
          ],
          [
            2,
            1
          ],
          [
            1,
            2
          ],
          [
            9,
            2
          ],
          [
            12,
            2
          ],
          [
            7,
            1
          ],
          [
            16,
            2
          ],
          [
            4,
            2
          ],
          [
            5,
            2
          ],
          [
            3,
            2
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            15,
            1
          ],
          [
            11,
            2
          ],
          [
            7,
            1
          ],
          [
            16,
            2
          ],
          [
            4,
            2
          ],
          [
            5,
            2
          ],
          [
            3,
            2
          ],
          [
            2,
            1
          ],
          [
            1,
            2
          ],
          [
            9,
            2
          ],
          [
            12,
            2
          ]
        ]
      ],
      "explanation": "**Distractors:** Line 6 (`def __exit__(self):`) has the wrong signature: \"`__exit__` will always be called with three values that tell it whether an exception occurred\" *(Book, Sec. 9.2, p. 73)*, so leaving the block would raise a `TypeError`. Line 8 passes the name to `Fake.__init__`, which only takes `func` and `value` → `TypeError`; the name belongs to `ContextFake`. Line 13 would bind the **original** function to the `as` variable, so the test could not inspect `fake.calls`/`fake.results`; `as` receives the return value of `__enter__`, which must be the fake itself. Line 14 drops the inheritance: without `Fake` there is no `__call__`, `calls` or `results`, and `super().__init__(func, value)` would call `object.__init__` with arguments (`TypeError`). **Order:** the constructor upcalls first (as the description says). In `__enter__`, the `assert` must come before `globals()[self.name]` is read, and the original must be **saved before** the fake is installed: in the other order `self.original` would be the fake itself and `__exit__` could never restore the real function. `return self` is last. `__exit__` puts the saved function back; it runs even if an assertion in the `with` block fails. **Accepted alternatives:** `self.name = name` and `self.original = None` may be swapped, and the three methods may appear in any order. *(Week06/coding/log_warning.py; Book, Sec. 9.2, pp. 72–73, where the parameters are called `exc_value, exc_traceback`.)*"
    },
    {
      "type": "parsons",
      "points": 15,
      "language": "java",
      "prompt": "Reconstruct the static method `hashAll` of our Java class `FileHasher` (Week 09). It builds the manifest of a directory. The class also has `private static final int HASH_LEN = 16;` and `public static String hashFile(Path file)`, which returns the truncated SHA-256 of a file as a hex string. All imports are present. Braces are separate lines; indentation is shown but not graded.",
      "description": [
        "`hashAll` walks the directory tree below `root` and keeps only regular files",
        "for every file it creates a `FileEntry` with the file's path relative to `root` and its hash (computed by `hashFile`) and adds it to the manifest",
        "an `IOException` is printed with its stack trace; the stream of paths is closed, and the (possibly partial) manifest is returned"
      ],
      "lines": [
        "String relativePath = file.relativize(root).toString();",
        "}",
        "} catch (IOException e) {",
        "} catch (NoSuchAlgorithmException e) {",
        "String hashCode = FileHasher.hashFile(file);",
        "String relativePath = root.relativize(file).toString();",
        "return manifest;",
        "Stream<Path> paths = Files.walk(root);",
        "return result;",
        "public static List<FileEntry> hashAll(Path root){",
        "}",
        "for (Path file: files) {",
        "List<Path> files = paths.filter(path -> Files.isDirectory(path)).toList();",
        "result.add(new FileEntry(relativePath, hashCode));",
        "}",
        "try {",
        "List<FileEntry> result = new ArrayList<FileEntry>();",
        "e.printStackTrace();",
        "List<Path> files = paths.filter(path -> Files.isRegularFile(path)).toList();",
        "paths.close();"
      ],
      "solutions": [
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            12,
            2
          ],
          [
            6,
            3
          ],
          [
            5,
            3
          ],
          [
            14,
            3
          ],
          [
            11,
            2
          ],
          [
            20,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
          ],
          [
            15,
            1
          ],
          [
            9,
            1
          ],
          [
            2,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            12,
            2
          ],
          [
            6,
            3
          ],
          [
            5,
            3
          ],
          [
            14,
            3
          ],
          [
            11,
            2
          ],
          [
            20,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
          ],
          [
            2,
            1
          ],
          [
            9,
            1
          ],
          [
            15,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            12,
            2
          ],
          [
            6,
            3
          ],
          [
            5,
            3
          ],
          [
            14,
            3
          ],
          [
            15,
            2
          ],
          [
            20,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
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
            2,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            12,
            2
          ],
          [
            6,
            3
          ],
          [
            5,
            3
          ],
          [
            14,
            3
          ],
          [
            15,
            2
          ],
          [
            20,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
          ],
          [
            2,
            1
          ],
          [
            9,
            1
          ],
          [
            11,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            12,
            2
          ],
          [
            6,
            3
          ],
          [
            5,
            3
          ],
          [
            14,
            3
          ],
          [
            2,
            2
          ],
          [
            20,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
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
            15,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            12,
            2
          ],
          [
            6,
            3
          ],
          [
            5,
            3
          ],
          [
            14,
            3
          ],
          [
            2,
            2
          ],
          [
            20,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
          ],
          [
            15,
            1
          ],
          [
            9,
            1
          ],
          [
            11,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            12,
            2
          ],
          [
            5,
            3
          ],
          [
            6,
            3
          ],
          [
            14,
            3
          ],
          [
            11,
            2
          ],
          [
            20,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
          ],
          [
            15,
            1
          ],
          [
            9,
            1
          ],
          [
            2,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            12,
            2
          ],
          [
            5,
            3
          ],
          [
            6,
            3
          ],
          [
            14,
            3
          ],
          [
            11,
            2
          ],
          [
            20,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
          ],
          [
            2,
            1
          ],
          [
            9,
            1
          ],
          [
            15,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            12,
            2
          ],
          [
            5,
            3
          ],
          [
            6,
            3
          ],
          [
            14,
            3
          ],
          [
            15,
            2
          ],
          [
            20,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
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
            2,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            12,
            2
          ],
          [
            5,
            3
          ],
          [
            6,
            3
          ],
          [
            14,
            3
          ],
          [
            15,
            2
          ],
          [
            20,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
          ],
          [
            2,
            1
          ],
          [
            9,
            1
          ],
          [
            11,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            12,
            2
          ],
          [
            5,
            3
          ],
          [
            6,
            3
          ],
          [
            14,
            3
          ],
          [
            2,
            2
          ],
          [
            20,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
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
            15,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            12,
            2
          ],
          [
            5,
            3
          ],
          [
            6,
            3
          ],
          [
            14,
            3
          ],
          [
            2,
            2
          ],
          [
            20,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
          ],
          [
            15,
            1
          ],
          [
            9,
            1
          ],
          [
            11,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            20,
            2
          ],
          [
            12,
            2
          ],
          [
            6,
            3
          ],
          [
            5,
            3
          ],
          [
            14,
            3
          ],
          [
            11,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
          ],
          [
            15,
            1
          ],
          [
            9,
            1
          ],
          [
            2,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            20,
            2
          ],
          [
            12,
            2
          ],
          [
            6,
            3
          ],
          [
            5,
            3
          ],
          [
            14,
            3
          ],
          [
            11,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
          ],
          [
            2,
            1
          ],
          [
            9,
            1
          ],
          [
            15,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            20,
            2
          ],
          [
            12,
            2
          ],
          [
            6,
            3
          ],
          [
            5,
            3
          ],
          [
            14,
            3
          ],
          [
            15,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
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
            2,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            20,
            2
          ],
          [
            12,
            2
          ],
          [
            6,
            3
          ],
          [
            5,
            3
          ],
          [
            14,
            3
          ],
          [
            15,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
          ],
          [
            2,
            1
          ],
          [
            9,
            1
          ],
          [
            11,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            20,
            2
          ],
          [
            12,
            2
          ],
          [
            6,
            3
          ],
          [
            5,
            3
          ],
          [
            14,
            3
          ],
          [
            2,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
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
            15,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            20,
            2
          ],
          [
            12,
            2
          ],
          [
            6,
            3
          ],
          [
            5,
            3
          ],
          [
            14,
            3
          ],
          [
            2,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
          ],
          [
            15,
            1
          ],
          [
            9,
            1
          ],
          [
            11,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            20,
            2
          ],
          [
            12,
            2
          ],
          [
            5,
            3
          ],
          [
            6,
            3
          ],
          [
            14,
            3
          ],
          [
            11,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
          ],
          [
            15,
            1
          ],
          [
            9,
            1
          ],
          [
            2,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            20,
            2
          ],
          [
            12,
            2
          ],
          [
            5,
            3
          ],
          [
            6,
            3
          ],
          [
            14,
            3
          ],
          [
            11,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
          ],
          [
            2,
            1
          ],
          [
            9,
            1
          ],
          [
            15,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            20,
            2
          ],
          [
            12,
            2
          ],
          [
            5,
            3
          ],
          [
            6,
            3
          ],
          [
            14,
            3
          ],
          [
            15,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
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
            2,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            20,
            2
          ],
          [
            12,
            2
          ],
          [
            5,
            3
          ],
          [
            6,
            3
          ],
          [
            14,
            3
          ],
          [
            15,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
          ],
          [
            2,
            1
          ],
          [
            9,
            1
          ],
          [
            11,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            20,
            2
          ],
          [
            12,
            2
          ],
          [
            5,
            3
          ],
          [
            6,
            3
          ],
          [
            14,
            3
          ],
          [
            2,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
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
            15,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            17,
            1
          ],
          [
            16,
            1
          ],
          [
            8,
            2
          ],
          [
            19,
            2
          ],
          [
            20,
            2
          ],
          [
            12,
            2
          ],
          [
            5,
            3
          ],
          [
            6,
            3
          ],
          [
            14,
            3
          ],
          [
            2,
            2
          ],
          [
            3,
            1
          ],
          [
            18,
            2
          ],
          [
            15,
            1
          ],
          [
            9,
            1
          ],
          [
            11,
            0
          ]
        ]
      ],
      "explanation": "**Distractors:** Line 13 keeps only **directories** (including `root` itself), so the manifest would list folders instead of files, and `hashFile` cannot read a directory's bytes. Line 1 reverses `relativize`: `root.relativize(file)` turns `example_dir/data/report.csv` into `data/report.csv`; `file.relativize(root)` gives the way back up (`../..`). Line 4 catches the wrong checked exception: `Files.walk` throws `IOException`, which would then be unhandled, and `NoSuchAlgorithmException` is never thrown in this `try` (it is handled inside `hashFile`), so both make the code fail to compile. Line 7: there is no variable `manifest` in this method; the list is called `result` (compile error). **Order:** `result` must be declared **before** the `try`, because it is returned after the `try`/`catch` (a variable declared inside the `try` block would not be visible there). `paths` is needed by the `filter(...).toList()` line, `files` by the `for` loop, `relativePath` and `hashCode` by `new FileEntry(...)`. `e.printStackTrace();` belongs to the `catch` block. **Accepted alternatives:** the `relativePath` and `hashCode` lines may be swapped; `paths.close();` may stand directly after the `toList()` line (the stream has already been consumed) or after the loop as in the lecture; the three `}` lines are interchangeable. Indentation is not graded for Java. *(Week09/coding/java/archiver/FileHasher.java. Better style would be try-with-resources, `try (Stream<Path> paths = Files.walk(root)) { ... }`, which closes the stream even after an exception.)*"
    }
  ]
});
