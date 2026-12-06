QUIZ.register({
  "kind": "exam",
  "title": "Practice Exam 2",
  "durationMinutes": 90,
  "questions": [
    {
      "type": "single",
      "points": 2,
      "prompt": "In `shapes_liskov.py` (Week 01), `Square(Rectangle)` calls `super().__init__(name, side, side)` and overrides `set_width` and `set_height` so that each of them sets **both** `width` and `height`. A client function written for rectangles is:\n```python\ndef double_width(r):\n    r.set_width(2 * r.width)\n    return r.area()\n```\nWhat does `double_width(Square(\"sq\", 4))` return, and what does it show?",
      "options": [
        "`32`: `Square` inherits `set_width` unchanged from `Rectangle`, so only the width changes.",
        "`64`: both sides become 8, so the area quadruples instead of doubling. A `Square` cannot keep the `Rectangle` promise that `set_width` leaves the height alone, which violates the Liskov Substitution Principle.",
        "`64`, and this does **not** violate LSP, because `Square.area()` still returns the mathematically correct area of the square.",
        "`AttributeError`, because a `Square` stores only `side`, not `width`.",
        "`16`: `Square.set_width` ignores the new value so that the object stays a valid square."
      ],
      "answer": 1,
      "explanation": "`Square.set_width(8)` sets `self.width = 8` **and** `self.height = 8`, so `area()` returns `8 ** 2 = 64`. For a `Rectangle(\"r\", 4, 4)` the same call gives `8 * 4 = 32`. The client relies on the `Rectangle` contract (changing the width leaves the height alone); substituting a `Square` breaks it. LSP: \"it should be possible to replace objects in a program with objects of derived classes without breaking the program\" *(Book, Glossary, p. 315)*. (a) `Square` overrides both setters. (c) LSP is about the behaviour that clients of the parent class rely on, not about whether the subclass is correct in isolation. (d) `super().__init__(name, side, side)` sets `width` and `height`. (e) The override uses the new value for both sides."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In the book's dictionary-based object system with inheritance (Sec. 2.4), `Shape = {\"density\": shape_density, \"_classname\": \"Shape\", \"_parent\": None}` and `Square = {\"perimeter\": square_perimeter, \"area\": square_area, \"_classname\": \"Square\", \"_parent\": Shape}`. `shape_density(thing, weight)` returns `weight / call(thing, \"area\")`, and `call(thing, method_name, *args)` uses `find`, which starts at `thing[\"_class\"]` and follows `\"_parent\"`. For `sq = square_new(\"sq\", 3)`, what happens in `call(sq, \"density\", 5)`?",
      "options": [
        "`find` raises `NotImplementedError`, because `Square` has no key `\"density\"` and `find` only looks at the object's own class.",
        "`find` locates `shape_density` in `Shape`; inside it, the lookup of `\"area\"` starts at `Shape` (where the method was found), finds no `\"area\"` there and raises `NotImplementedError`.",
        "`call` passes the class dictionary `Shape` instead of `sq` as the first argument, because the method was found in `Shape`; `shape_density` then fails with a `KeyError`.",
        "`find` locates `shape_density` in `Shape`; inside it, `call(thing, \"area\")` starts the lookup again at `Square`, the class of the object, finds `square_area`, and the result is `5 / 9` (about 0.56).",
        "None of the others."
      ],
      "answer": 3,
      "explanation": "`find(Square, \"density\")`: not in `Square` → follow `\"_parent\"` → found in `Shape`. `call` then calls `shape_density(sq, 5)`: the **object** is passed, not the class. Inside, `call(sq, \"area\")` starts at `sq[\"_class\"]`, i.e. `Square`, and finds `square_area` → `3 ** 2 = 9`, so the result is `5 / 9`. The book prints `sq: 0.56` *(Book, Sec. 2.4, pp. 13–14)*. A method defined in the parent can use a method that only the child implements: dynamic dispatch, like `self.area()` in real Python. (a) `find` follows the parent chain. (b) Each `call` starts at the object's class, not where the previous method was found. (c) `call` always passes `thing` itself."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Our test runner `run_tests` (Week 02 `test_func_manual.py`) calls every global whose name starts with `test_` inside `try` and has `except AssertionError` before `except Exception`. `func.absolute_value(x)` has only the two branches `if x > 0: return x` and `if x < 0: return -x`. The module contains exactly these four tests:\n```python\ndef test_abs_zero():\n    assert func.absolute_value(0) == 0\n\ndef test_abs_negative():\n    func.absolute_value(-3) == 3\n\ndef test_add():\n    assert func.add(2, \"2\") == 4\n\ndef test_abs_positive():\n    assert func.absolute_value(5) == 5\n```\nWhat does the runner report?",
      "options": [
        "pass 1, fail 2, error 1",
        "pass 2, fail 2, error 0",
        "pass 1, fail 1, error 2",
        "pass 2, fail 1, error 1",
        "pass 1, fail 3, error 0"
      ],
      "answer": 3,
      "explanation": "`test_abs_zero`: `absolute_value(0)` falls through both `if`s and returns `None`; `None == 0` is false → `AssertionError` → **fail**. `test_abs_negative`: the comparison is computed but there is no `assert`, so nothing is raised → **pass** (a test that cannot fail). `test_add`: `2 + \"2\"` raises `TypeError` before anything is compared → caught by `except Exception` → **error**. `test_abs_positive` → **pass**. Total: pass 2, fail 1, error 1. Fail means \"something is wrong with the test subject\", error means \"something is wrong in the test itself\" *(Book, Sec. 6.1, p. 45)*. (a) counts the missing `assert` as a failure, but only a raised `AssertionError` is a failure. (b) treats the `TypeError` as a failure. (e) makes both mistakes. (c) has no basis: only one test raises a non-assertion exception."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "A student extends our Week 03 interpreter (`interpreter.py`) with\n```python\ndef do_mul(env, args):\n    assert len(args) == 2\n    return do(env, args[0]) * do(env, args[1])\n```\nand puts it at the **end of the file**: after the line `OPS = get_ops()` and after `main`, but before the `if __name__ == \"__main__\":` guard. What happens when the program `[\"mul\", 2, 3]` is run?",
      "options": [
        "`AssertionError: only add, abs, sub, set, get, seq are supported in our DSL`, because `OPS` was filled before `do_mul` was defined.",
        "It prints `6`: `get_ops` is called lazily the first time `do` looks up an operation.",
        "It prints `6`: `globals()` is a live view, so `OPS` gains the key `\"mul\"` as soon as `do_mul` is defined.",
        "`NameError: name 'do_mul' is not defined`, raised by `get_ops` while it builds the table.",
        "`KeyError: 'mul'`, raised by the lookup `OPS[func_name]`."
      ],
      "answer": 0,
      "explanation": "The module runs top to bottom. `OPS = get_ops()` executes once, at import time, and copies every `do_*` entry that exists **at that moment** into a new dict. `do_mul` is defined later, so it is in `globals()` but not in `OPS`. When `main` runs (the guard is at the very end), `do` checks `assert func_name in OPS, \"only add, abs, sub, set, get, seq are supported in our DSL\"` and fails (checked by running a copy). (b) `OPS` is a module-level variable computed once, not on demand. (c) `globals()` is live, but `OPS` is a separate dict filled by a loop, not a view. (d) `get_ops` only iterates over existing names; it never refers to `do_mul`. (e) The `assert` comes before the lookup. The book makes the same point: register an operation by naming it `do_…` *before* the table is built *(Book, Sec. 7.3, pp. 55–56)*."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Our Week 03 interpreter (single dict `env`, `OPS` built by `get_ops`). Which statements are true?",
      "statements": [
        {
          "text": "`do_get` evaluates its argument with `do(env, args[0])` before the lookup, so `[\"get\", [\"get\", \"a\"]]` is a valid expression.",
          "answer": false,
          "explanation": "`do_get` does **not** call `do`: it asserts `isinstance(args[0], str)`, so the name must be a literal string; a nested list fails that assertion *(Week03 `interpreter.py`; Book, Sec. 7.2, p. 54)*."
        },
        {
          "text": "`[\"seq\"]` (a `seq` without items) fails with an `AssertionError` raised inside `do_seq`.",
          "answer": true,
          "explanation": "`do_seq` starts with `assert len(args) > 0`. Without it, the loop body would never run and `return result` would raise `UnboundLocalError` *(Week03 `interpreter.py`; Book, Sec. 7.2, p. 54)*."
        },
        {
          "text": "The function `do` itself is not a key of `OPS`, because `\"do\"` does not start with `\"do_\"`.",
          "answer": true,
          "explanation": "`get_ops` registers only names with the prefix `\"do_\"`; `do`, `get_ops` and `main` are in `globals()` but not in the table *(Book, Sec. 7.3, Fig. 7.2, p. 56)*."
        },
        {
          "text": "Because `do_set` stores the value in `env` and returns `None`, `set` is a statement rather than an expression in our language.",
          "answer": false,
          "explanation": "`do_set` ends with `return value`, so `[\"set\", \"a\", 5]` evaluates to `5`. In our little language everything is an expression, unlike Python *(Book, Sec. 7.2, box \"Everything Is An Expression\", p. 55)*."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Our Week 04 interpreter (`envs` is a list of dicts; `do_func`, `do_call`, `env_get`, `env_set`) runs this program:\n```json\n[\"seq\",\n  [\"set\", \"f\", [\"func\", [\"n\"], [\"get\", \"n\"]]],\n  [\"get\", \"f\"]]\n```\nWhat is the result of the whole program?",
      "options": [
        "`AssertionError: Unknown name: n`, because `do_func` evaluates the body `[\"get\", \"n\"]` when the function is defined.",
        "`None`, because `set` returns `None` for function values.",
        "The Python list `[\"func\", [\"n\"], [\"get\", \"n\"]]`.",
        "A Python closure object that remembers the `envs` list in which the function was defined.",
        "`AssertionError`, because a function value may only be used by `call`, never by `get`."
      ],
      "answer": 2,
      "explanation": "`do_func` evaluates nothing: it returns `[\"func\", params, body]`, a plain 3-element list *(Book, Sec. 8.2, p. 61)*. `do_set` stores this list under `\"f\"` in the top frame, and `do_get` returns it like any other value; `do_seq` returns the last result (checked by running a copy). Functions and variables share one namespace. (a) The body is only evaluated inside `do_call`. (b) `do_set` returns the stored value. (d) `do_func` does not use `envs` at all: our language has no closures. (e) There is no such check in `do_get`; only `do_call` asserts that the value is a `\"func\"` list."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Using `cumulative_mean` from Week 04 (Example 11):\n```python\ndef cumulative_mean():\n    data = []\n    def mean(value):\n        data.append(value)\n        return sum(data)/len(data)\n    return mean\n\nm1 = cumulative_mean()\nm2 = cumulative_mean()\nm1(4.0)\nm1(6.0)\nprint(m2(10.0), m1(8.0))\n```\nWhat is printed?",
      "options": [
        "`6.666666666666667 7.0`",
        "`10.0 6.0`",
        "`10.0 8.0`",
        "`UnboundLocalError`, because `mean` changes `data` without declaring it `nonlocal`.",
        "None of the others."
      ],
      "answer": 1,
      "explanation": "Each call of `cumulative_mean()` runs the body again and creates a **new** list `data`; the returned `mean` captures that list in its closure *(Book, Sec. 8.3, pp. 62–63)*. `m2` has its own empty list → `[10.0]` → `10.0`. `m1` already holds `[4.0, 6.0]` → `[4.0, 6.0, 8.0]` → `6.0`. (a) would be the result if both closures shared one list. (c) ignores the captured history. (d) `nonlocal` is only needed to **rebind** the name; `data.append(...)` mutates the list object, so reading `data` from the enclosing scope is enough."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "The book's first attempt at wrapping a function (Sec. 9.3):\n```python\ndef original(value):\n    print(f\"original: {value}\")\n\ndef logging(value):\n    print(\"before call\")\n    original(value)\n    print(\"after call\")\n\noriginal = logging\noriginal(\"example\")\n```\nWhat happens?",
      "options": [
        "It prints `before call`, `original: example`, `after call`.",
        "It prints `before call` and `after call` only, because the old `original` has been deleted.",
        "`NameError`, because `logging` refers to `original` before the assignment `original = logging`.",
        "`TypeError`, because a function cannot be assigned to the name of another function.",
        "It prints `before call` over and over until Python stops with a `RecursionError`: inside `logging`, the name `original` is looked up when it is called and now refers to `logging` itself."
      ],
      "answer": 4,
      "explanation": "\"Python looks up the function associated with that name at the time of call, which means it finds our wrapper function instead of the original function\" → infinite recursion *(Book, Sec. 9.3, p. 73, Fig. 9.3)*; in Python this ends with `RecursionError`. The fix is to capture the original in a closure: `def logging(func): def _inner(value): ... func(value) ...` *(pp. 73–74)*. (a) would be the output of the closure version. (b) The old function object still exists, but nothing refers to it by the name `original` any more, and the loop never reaches `after call`. (c) Names inside a function body are resolved at call time, so defining `logging` first is fine. (d) Functions are ordinary objects and names can be rebound freely."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Week 06 `cursor.py`: `NaiveIterator(text)` copies the list of strings, and its `__iter__` returns a new `BetterCursor`. The cursor starts at `_row = 0`, `_col = -1`. `__next__` calls `_advance()`, raises `StopIteration` if `_row == len(_text)`, and otherwise returns `_text[_row][_col]`. `_advance` (only while `_row < len(_text)`) increments `_col` and, when `_col == len(_text[_row])`, sets `_row += 1` and `_col = 0`. What does `gather(NaiveIterator([\"hi\", \"\", \"x\"]))` (which concatenates all characters) do?",
      "options": [
        "It raises `IndexError`: after `\"i\"`, `_advance` moves to row 1, column 0, and `__next__` evaluates `\"\"[0]`.",
        "It returns `\"hix\"`: `_advance` skips empty rows.",
        "It returns `\"hi\"`: the empty row is treated as the end of the data.",
        "It loops forever, because `_col` can never become equal to `len(\"\")`.",
        "None of the others."
      ],
      "answer": 0,
      "explanation": "After returning `h` (row 0, col 0) and `i` (row 0, col 1), the next `_advance` sets `_col = 2 == len(\"hi\")` → `_row = 1`, `_col = 0`. `_row` (1) is not `len(_text)` (3), so `__next__` returns `_text[1][0]`, which is `\"\"[0]` → `IndexError: string index out of range` (checked by running a copy). The book says the cursor \"has the same bug with empty strings\" *(Book, Sec. 9.4, p. 77)*; fixing it is the exercise \"Handling Empty Strings\". (b) `_advance` moves at most one row and never checks whether the new row is empty. (c) `StopIteration` is raised only when `_row == len(_text)`. (d) The error happens before any loop could start. (Note: a **leading** empty string happens to work, e.g. `[\"\", \"ab\"]`.)"
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Protocols in Ch. 9 (context managers, iterators, decorators). Which statements are true?",
      "statements": [
        {
          "text": "If the body of a `with` block raises an exception, `__exit__` is still called; the exception then continues to propagate unless `__exit__` returns a true value.",
          "answer": true,
          "explanation": "`__exit__` \"will always be called with three values that tell it whether an exception occurred\" *(Book, Sec. 9.2, p. 73)*. Week 06 `context_manager.py` shows it: `Exiting the with body` is printed, then the `AssertionError` traceback, because `__exit__` returns `None`."
        },
        {
          "text": "`__enter__` receives the arguments written in the `with` statement: in `with ContextFake(\"f\", value=1) as fake:`, the values `\"f\"` and `value=1` are passed to `__enter__`.",
          "answer": false,
          "explanation": "Those arguments go to the **constructor**. \"`__enter__` doesn't take any extra parameters: anything it needs must be provided via the object's constructor\" *(Book, Sec. 9.2, p. 73)*. `fake` is bound to the return value of `__enter__`."
        },
        {
          "text": "In the iterator protocol, `__next__` signals that there are no more values by returning `None`.",
          "answer": false,
          "explanation": "It must **raise** `StopIteration` *(Book, Sec. 9.4, p. 76)*. Using an exception means that `None` can be a normal element of a collection."
        },
        {
          "text": "The book's decorator `wrap`, whose inner function is `def _inner(*args): print(\"before call\"); func(*args); print(\"after call\")`, makes a decorated function that returns a value return `None` instead.",
          "answer": true,
          "explanation": "`_inner` calls `func(*args)` but does not `return` its result, so `_inner` returns `None` *(Book, Sec. 9.3, p. 75)*. A general decorator would write `return func(*args, **kwargs)`."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Our Python archiver (`backup.py`, Week 07) has already backed up a directory containing `a.txt`, `b.txt` and `notes.txt` (three different contents). Then the user renames `notes.txt` to `todo.txt`, changes the content of `a.txt`, and adds `copy.txt` with exactly the same content as `b.txt`. A second backup into the same backup directory is started a few seconds later. What does it add to the backup directory?",
      "options": [
        "A new manifest that lists only the changed files (`a.txt`, `todo.txt`, `copy.txt`), and one new `.bck` file.",
        "A new manifest `<timestamp>.csv` with 4 file rows, and three new `.bck` files (`a.txt`, `todo.txt`, `copy.txt`), because new names need new backup files.",
        "A new manifest `<timestamp>.csv` with 4 file rows, and exactly one new `.bck` file (for the new content of `a.txt`).",
        "A new manifest `<timestamp>.csv` with 4 file rows, and two new `.bck` files (`a.txt` and `todo.txt`), because the hash depends on the file name.",
        "Only the new manifest: `copy_files` copies a file only if its **name** does not appear in an earlier manifest."
      ],
      "answer": 2,
      "explanation": "`hash_all` hashes every file's **content**, and the manifest always lists **all** current files (`filename,hashcode` header plus 4 rows: `a.txt`, `b.txt`, `todo.txt`, `copy.txt`). `copy_files` copies a file to `<hashcode>.bck` only `if not backup_file_path.exists()`. `todo.txt` has the old hash of `notes.txt`, and `copy.txt` has the hash of `b.txt`: both `.bck` files exist already. Only the changed `a.txt` has a new hash → one new copy *(Week07 `backup.py`; Book, Sec. 10.1, p. 82: \"file renaming is not going to add waste\")*. (a) Every manifest is a complete snapshot. (b)/(d) Backup files are named after the hash of the content; the name is irrelevant. (e) The check is on `<hash>.bck`, not on file names."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In the Week 09 Java archiver, all classes are in the package `archiver`. `Archiver` declares `protected abstract void writeManifest(String timestamp, List<FileEntry> manifest);`, and `LocalArchiver` implements it. A student adds one line to `Main.main`, after the existing `Archiver archiver = new LocalArchiver(sourceFolder, backupFolder);`:\n```java\narchiver.writeManifest(\"0\", new ArrayList<FileEntry>());\n```\n(with `import java.util.ArrayList;`). What happens when the program is compiled and run with two valid folders?",
      "options": [
        "Compile error: `writeManifest` is `protected`, and `Main` is not a subclass of `Archiver`.",
        "Compile error: `writeManifest` is abstract in `Archiver`, the declared type of the variable `archiver`.",
        "It compiles, but at runtime an `AbstractMethodError` is thrown, because the call is bound to `Archiver` at compile time.",
        "It compiles; at runtime `LocalArchiver.writeManifest` runs and writes `0.csv` into the backup folder, containing only the header line `filename,hashcode`.",
        "None of the others."
      ],
      "answer": 3,
      "explanation": "In Java, `protected` means visible to subclasses **and to all classes in the same package**. `Main` is in `archiver`, so the call compiles (checked with `javac`; the same line in a class of another package gives \"writeManifest(...) has protected access in Archiver\"). The compiler checks the call against the declared type `Archiver`, where the method exists (abstract is fine). At runtime, dynamic dispatch runs the override of the object's class, `LocalArchiver`, which writes `backupPath/0.csv` with the header and no rows (checked). (a) ignores package access. (b) Calling an abstract method through a base-type variable is exactly how `backup()` calls `this.writeManifest(...)`. (c) Overridden methods are selected at runtime by the object's class."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Our manifests are named after the backup time in seconds (`ssssssssss.csv`). The book considers a fix for two backups in the same second: name them `ssssssssss-a.csv`, `ssssssssss-b.csv`, … and use the first name that does not exist yet. Why does the book say this is still not safe?",
      "options": [
        "Because the 16-digit truncated hashes can collide, so two manifests could get the same letter.",
        "Because of a race condition called time of check/time of use: if two users back up at the same time, both can check that `ssssssssss-a.csv` does not exist yet, and then both try to create it.",
        "Because CSV file names may not contain a hyphen on most operating systems.",
        "Because `current_time()` returns a float, so the names would contain a decimal point.",
        "Because the letters run out after 26 backups in one second, which the book names as the main problem."
      ],
      "answer": 1,
      "explanation": "Box \"Time of Check/Time of Use\": the two-part naming scheme \"leads to a race condition called time of check/time of use. If two users run the backup tool at the same time, they will both see that there isn't a file (yet) with the current timestamp, so they will both try to create the first one\" *(Book, Sec. 10.3, p. 85)*. Making such updates atomic needs e.g. file locking. (a) Hash collisions concern `.bck` files, not manifest names. (c) Hyphens are allowed. (d) `current_time` cuts off the fractional part and returns whole seconds. (e) The book does not discuss running out of letters; the problem is the gap between the check and the use."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Our Java archiver (Weeks 08–09) compared with the Python version. Which statements are true?",
      "statements": [
        {
          "text": "In the constructor of `LocalArchiver`, `super(sourceDir);` must be the first statement; Python's `super().__init__(source_dir)` has no such rule.",
          "answer": true,
          "explanation": "A Java constructor that calls the superclass constructor must do so in its first statement (`LocalArchiver.java`). In Python, `super().__init__` is an ordinary call and could appear anywhere in `__init__`."
        },
        {
          "text": "`LocalArchiver.writeManifest` writes the manifest with a CSV library, so a file name that contains a comma is quoted correctly.",
          "answer": false,
          "explanation": "It writes by hand: `writer.write(entry.getFilename() + \",\" + entry.getHashCode() + \"\\n\")`. A comma in a file name would break the format; Python's `csv.writer` would quote it (Week 08/09 `LocalArchiver.java`)."
        },
        {
          "text": "In the Week 09 version, `Archiver.currentTime()` returns the seconds since 1970 as a `String`, by taking the first 10 characters of `System.currentTimeMillis() * 1000`.",
          "answer": true,
          "explanation": "`String.valueOf(System.currentTimeMillis() * 1000).substring(0, 10)`: the first 10 of the 16 digits are the seconds, so the manifest gets the same kind of name as in Python, e.g. `1795725541.csv` (Week 09 `Archiver.java`; Week 08 still returned the 16-digit number)."
        },
        {
          "text": "`FileEntry.getHashCode()` overrides `Object.hashCode()` and therefore returns an `int`.",
          "answer": false,
          "explanation": "`getHashCode()` is a different method (different name) that returns the `String` field `hashCode`, the truncated SHA-256 of the file. `Object.hashCode()` is not overridden (Week 09 `FileEntry.java`)."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Given `class Celsius(int): pass` and `t = Celsius(21)`. What happens when `t` is saved (a) with the Week 09 function `save(writer, thing)` (an `if`/`elif` chain of `isinstance` checks for `bool`, `int`, `float`, `list`) and (b) with `SaveObject(writer).save(t)` from Week 10 `persistence_ocp.py`?",
      "options": [
        "(a) writes nothing, because no branch matches a subclass; (b) raises `AssertionError: Unknown object type Celsius`.",
        "(a) writes `int:21`; (b) also writes `int:21`, because `getattr` follows the inheritance chain to `save_int`.",
        "(a) writes `int:21`; (b) raises `AssertionError: Unknown object type Celsius`.",
        "(a) writes `Celsius:21`; (b) writes `Celsius:21`.",
        "(a) raises `ValueError`; (b) writes `int:21`."
      ],
      "answer": 2,
      "explanation": "(a) `isinstance(t, bool)` is false, `isinstance(t, int)` is true for a subclass of `int` → `int:21`. (b) `save` dispatches on the **exact** type name: `type(t).__name__` is `\"Celsius\"`, so it looks for `save_Celsius`, which does not exist → `assert hasattr(self, method_name), f\"Unknown object type {typename}\"` fails (both checked by running copies). The method *name* is built from the type name; inheritance between `Celsius` and `int` plays no role in that lookup *(Book, Sec. 16.2, pp. 148–149)*. Exact-type dispatch is what removes the `bool`-before-`int` ordering problem, but it is stricter for subclasses. To support `Celsius`, a subclass of `SaveObject` would add `save_Celsius` (Open-Closed Principle). (a) `isinstance` accepts subclasses, so the `int` branch matches. (b) `getattr(self, \"save_Celsius\")` searches the *saver's* class hierarchy, not that of `int`. (d) Neither version writes the class name. (e) The Week 09 `save` has no `else` and never raises `ValueError`."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Which lines does `SaveObject(writer).save({True: [1.5], 2: False})` (Week 10 `persistence_ocp.py`) write?",
      "options": [
        "`dict:2`, `bool:True`, `list:1`, `float:1.5`, `int:2`, `bool:False`",
        "`dict:2`, `bool:True`, `int:2`, `list:1`, `float:1.5`, `bool:False`",
        "`dict:4`, `bool:True`, `list:1`, `float:1.5`, `int:2`, `bool:False`",
        "`dict:2`, `int:True`, `list:1`, `float:1.5`, `int:2`, `int:False`",
        "None of the others."
      ],
      "answer": 0,
      "explanation": "`save_dict` writes `dict:<number of entries>` and then, **for each entry**, `self.save(key)` followed by `self.save(value)`, so keys and values alternate; the value `[1.5]` is saved recursively as `list:1`, `float:1.5` (checked by running a copy; slide 3 of Week 10; *Book, Sec. 16.1, p. 147*). (b) writes all keys before all values. (c) counts keys and values, but the header counts entries (`len(thing)`). (d) would require `int` to be checked before `bool` in an `isinstance` chain; dispatch on `type(thing).__name__` gives `\"bool\"` for `True`."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Week 10 `binary.py`: `pack_string(s)` returns a 4-byte `\"i\"` header with the length of `s` in UTF-8 bytes, followed by those bytes. `unpack_string(buffer)` does `header, body = buffer[:4], buffer[4:]`, gets `length = unpack(\"i\", header)[0]`, and returns `str(unpack(f\"{length}s\", body)[0], \"utf-8\")`. What does `unpack_string(pack_string(\"hi\") + pack_string(\"yo\"))` do?",
      "options": [
        "It returns `\"hi\"`: `unpack` reads the first 2 bytes of the body and ignores the rest.",
        "It returns `\"hiyo\"`: the second header is recognised and skipped.",
        "It returns `\"hi\\x02\\x00\\x00\\x00yo\"`, the whole body decoded as one string.",
        "It raises `UnicodeDecodeError`, because the second header contains null bytes.",
        "None of the others."
      ],
      "answer": 4,
      "explanation": "The body is `b'hi\\x02\\x00\\x00\\x00yo'` (8 bytes), but the format is `\"2s\"`. `struct.unpack` requires a buffer of **exactly** `calcsize(format)` bytes, so it raises `struct.error: unpack requires a buffer of 2 bytes` (checked by running a copy). None of the options says this. A reader of several length-prefixed records must cut the buffer itself: read the 4-byte header, then exactly `length` bytes, which is what `FileBackedDatabase._load` does in Week 11 *(Book, Sec. 17.4, pp. 160–162)*. (a) `unpack` does not ignore extra bytes. (b) `unpack_string` handles one string only. (c) The format `\"2s\"` never covers 8 bytes. (d) Null bytes are valid UTF-8, and decoding is never reached."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Binary data (Ch. 17). Which statements are true?",
      "statements": [
        {
          "text": "`12 ^ 6` is `10`, because xor gives 1 exactly where the bits of `1100` and `0110` differ.",
          "answer": true,
          "explanation": "`1100 ^ 0110 = 1010` = 10 *(Book, Sec. 17.2, Table 17.3, p. 157)*."
        },
        {
          "text": "`17 >> 3` is `2`: shifting right by 3 bits divides by 8 and discards the remainder.",
          "answer": true,
          "explanation": "`10001 >> 3 = 10` = 2 *(Book, Sec. 17.2, p. 157)*."
        },
        {
          "text": "To clear one bit of `val`, the book combines `val` with a mask in which only that bit is 0, using `val = val | mask`.",
          "answer": false,
          "explanation": "Clearing needs **and**: `mask = ~0x0100; val = val & mask`. With `|`, the mask's many 1-bits would *set* almost every bit *(Book, Sec. 17.2, pp. 156–157)*."
        },
        {
          "text": "A Python list of four integers can be written to a file by copying the bytes of its memory block from address L to L + 4B − 1, as in Fortran.",
          "answer": false,
          "explanation": "That works for Fortran arrays, which store values side by side. \"A Python list, on the other hand, stores references to values rather than the values themselves\", and the values are boxed; that is why we pack them with `struct` *(Book, Sec. 17.4, p. 160, Fig. 17.2)*."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Our `FileBackedDatabase` (Week 11) stores `BasicRec` records. `BasicRec.pack_to_file` packs `str(record)` (format `name:[m1, m2, ...]`) as a length-prefixed string; `unpack_from_file` splits the string at `\":\"`, strips `\"[]\"`, splits at `\",\"` and converts every part with `int`. A program creates a database on a new file `db.bin`, calls `db.add(BasicRec(\"empty\", []))` and then `print(db.get(\"empty\"))`. Later, a second run of the program creates `FileBackedDatabase(BasicRec.key, BasicRec, \"db.bin\")` again. What happens?",
      "options": [
        "`add` already fails with a `ValueError`, because `str(record)` cannot format an empty list.",
        "The first run prints `empty:[]`; the second run fails while constructing the database with `ValueError: invalid literal for int() with base 10: ''`.",
        "The first run prints `None`, because `get` reads from the file and the record cannot be parsed.",
        "Both runs work; the second run loads the record with `measurements == []`.",
        "The second run silently skips the broken record, because `_load` stops at the first record it cannot parse."
      ],
      "answer": 1,
      "explanation": "Saving works: `str(record)` is `\"empty:[]\"`, packed as `b'\\x08\\x00\\x00\\x00empty:[]'`. `get` reads from the in-memory dictionary (`DictDatabase.get`), so the first run prints `empty:[]`. The constructor of the second run calls `_load`, which unpacks the record: `\"[]\".strip(\"[]\")` is `\"\"`, `\"\".split(\",\")` is `[\"\"]`, and `int(\"\")` raises `ValueError` (all checked by running a copy). The format has no way to represent an empty list. (a) Formatting an empty list is fine. (c) `get` never touches the file. (d) see above. (e) `_load` has no error handling; the exception escapes from the constructor. The book has a similar \"accident of implementation\" with null bytes in its records *(Book, Sec. 18.2, p. 168)*."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "The book's block-based databases `Blocked` and `BlockedFile` (Sec. 18.4–18.5). Which statements are true?",
      "statements": [
        {
          "text": "In `Blocked`, adding a record whose key already exists overwrites the old record in place, under its old sequence ID.",
          "answer": false,
          "explanation": "`add` always takes a **new** sequence ID (`_next_seq_id`), appends the record to the current block and points the index at the new ID. The old version stays in its block, no longer referenced (log-structured design) *(Book, Sec. 18.4, pp. 171–172)*."
        },
        {
          "text": "`num_records()` returns `len(self._index)`, i.e. the number of distinct keys, not the number of stored record versions.",
          "answer": true,
          "explanation": "`num_records` counts the index (one entry per key), so outdated versions in the blocks are not counted *(Book, Sec. 18.4, p. 172)*."
        },
        {
          "text": "`BlockedFile.get` first reads all block files from disk, so that it can find the newest version of the record.",
          "answer": false,
          "explanation": "`get` checks the in-memory index, then `_load(key)` reads only the **one** block file that contains the record's sequence ID. \"When we need a record whose block isn't already in memory, we only read that block\" *(Book, Sec. 18.4, p. 171; Sec. 18.5, p. 173)*. All block files are read only once, by `_build_index` when the database starts."
        },
        {
          "text": "`_build_index` may read the block files in any order, because each record stores its sequence ID in the file.",
          "answer": false,
          "explanation": "Sequence IDs are **not** stored in the files; `_build_index` assigns them by counting while it reads `sorted(self._db_dir.iterdir())`. The sorted order makes later (newer) versions overwrite older index entries with the same key *(Book, Sec. 18.5, pp. 173–174)*."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "The book's assembler with `.data` support (Sec. 25.4) assembles this program (comments removed):\n```\nldc R0 0\nldc R1 3\nldc R2 @array\nloop:\nstr R0 R2\nldc R3 1\nadd R0 R3\nadd R2 R3\ncpy R3 R1\nsub R3 R0\nbne R3 @loop\nhlt\n.data\narray: 10\n```\nWhich memory address does the label `array` get?",
      "options": [
        "10",
        "12",
        "13",
        "246, because arrays are allocated at the end of the 256-word memory.",
        "None of the others."
      ],
      "answer": 4,
      "explanation": "The answer is **11**. `assemble` splits the lines at `.data`; the instructions are the non-label lines before it: 11 instructions (addresses 0–10, `hlt` is at 10). `base_of_data = len(instructions)` = 11, and `_add_allocations` gives `array` the address 11 and reserves 10 words (11–20) *(Book, Sec. 25.4, pp. 251–252, Fig. 25.5)*. The book's output confirms it: the third instruction is `0b0202`, i.e. `ldc R2 11` (also checked by running the book's code). (a) 10 is the address of `hlt`. (b) counts the label `loop:` as an instruction, but \"labels don't take up space\" *(p. 249)*. (c) also counts `.data`. (d) Data is placed directly after the program, not at the end of memory."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "The book's virtual machine and assembler (Ch. 25). Which statements are true?",
      "statements": [
        {
          "text": "A label line such as `loop:` occupies one word of memory, so that jump instructions have something to land on.",
          "answer": false,
          "explanation": "\"The label `loop` doesn't take up any space; instead, it tells the assembler to give the address of the next instruction a name\" *(Book, Sec. 25.3, p. 247)*. `_find_labels` increments `loc` only for non-label lines *(p. 249)*."
        },
        {
          "text": "`fetch` always extracts an op code and two operands, even for instructions like `hlt` that have no operands.",
          "answer": true,
          "explanation": "\"We always unpack two operands regardless of whether the instructions have them or not, since this is what most hardware implementations would do\" *(Book, Sec. 25.2, p. 246)*."
        },
        {
          "text": "`_combine` shifts the result left by one byte before or-ing in each argument; because `_compile` passes the op code as the last argument, the op code ends up in the lowest byte.",
          "answer": true,
          "explanation": "`for a in args: result <<= OP_SHIFT; result |= a`. For `rv` instructions `_compile` calls `_combine(value, register, code)`, so e.g. `ldc R1 3` becomes `030102`: value, register, op code from high to low *(Book, Sec. 25.3, pp. 249–250)*."
        },
        {
          "text": "The `VirtualMachine` constructor calls `initialize` with an empty program, so the code that sets up memory, instruction pointer and registers exists only once.",
          "answer": true,
          "explanation": "The constructor calls `self.initialize([])`. \"If an object has a method to reset or reinitialize itself, having its constructor use that method is a way to avoid duplicating code\" *(Book, Sec. 25.2, p. 245)*."
        }
      ]
    },
    {
      "type": "parsons",
      "points": 16,
      "language": "python",
      "prompt": "Reconstruct the function `load(reader)` of our first persistence framework (Week 09 `persistence.py`). It reads what `save(writer, thing)` wrote: one `type:value` per line, and for a list a line `list:N` followed by the N elements. Simplified: the two `assert`s and the `float` branch of the lecture version are left out. Arrange the lines in the correct order with the correct indentation; leave out the lines that do not belong to the function.",
      "description": [
        "`load` reads **one** line from `reader`, removes the trailing newline, and splits it at `:` into the type name `key` and the text `value`",
        "`int` is converted with `int(...)`; `bool` is looked up in a dictionary that maps `\"True\"`/`\"False\"` to the Boolean values",
        "for `list`, `value` is the number of elements; each element is loaded with a recursive call, and the list is returned"
      ],
      "lines": [
        "return names[key]",
        "output.append(load(reader))",
        "if key == \"list\":",
        "for element in range(value):",
        "names = {\"True\":True, \"False\":False}",
        "output = []",
        "output.append(load(line))",
        "value = fields[1]",
        "return output",
        "line = reader.readline()[1:]",
        "for element in range(length):",
        "return names[value]",
        "def load(reader):",
        "key = fields[0]",
        "if key == \"bool\":",
        "line = reader.readline()[:-1]",
        "fields = line.split(\":\")",
        "length = int(value)",
        "return int(value)",
        "if key == \"int\":"
      ],
      "solutions": [
        [[13, 0], [16, 1], [17, 1], [14, 1], [8, 1], [20, 1], [19, 2], [15, 1], [5, 2], [12, 2], [3, 1], [18, 2], [6, 2], [11, 2], [2, 3], [9, 2]],
        [[13, 0], [16, 1], [17, 1], [14, 1], [8, 1], [20, 1], [19, 2], [3, 1], [18, 2], [6, 2], [11, 2], [2, 3], [9, 2], [15, 1], [5, 2], [12, 2]],
        [[13, 0], [16, 1], [17, 1], [14, 1], [8, 1], [15, 1], [5, 2], [12, 2], [20, 1], [19, 2], [3, 1], [18, 2], [6, 2], [11, 2], [2, 3], [9, 2]],
        [[13, 0], [16, 1], [17, 1], [14, 1], [8, 1], [15, 1], [5, 2], [12, 2], [3, 1], [18, 2], [6, 2], [11, 2], [2, 3], [9, 2], [20, 1], [19, 2]],
        [[13, 0], [16, 1], [17, 1], [14, 1], [8, 1], [3, 1], [18, 2], [6, 2], [11, 2], [2, 3], [9, 2], [20, 1], [19, 2], [15, 1], [5, 2], [12, 2]],
        [[13, 0], [16, 1], [17, 1], [14, 1], [8, 1], [3, 1], [18, 2], [6, 2], [11, 2], [2, 3], [9, 2], [15, 1], [5, 2], [12, 2], [20, 1], [19, 2]],
        [[13, 0], [16, 1], [17, 1], [14, 1], [8, 1], [20, 1], [19, 2], [15, 1], [5, 2], [12, 2], [3, 1], [6, 2], [18, 2], [11, 2], [2, 3], [9, 2]],
        [[13, 0], [16, 1], [17, 1], [14, 1], [8, 1], [20, 1], [19, 2], [3, 1], [6, 2], [18, 2], [11, 2], [2, 3], [9, 2], [15, 1], [5, 2], [12, 2]],
        [[13, 0], [16, 1], [17, 1], [14, 1], [8, 1], [15, 1], [5, 2], [12, 2], [20, 1], [19, 2], [3, 1], [6, 2], [18, 2], [11, 2], [2, 3], [9, 2]],
        [[13, 0], [16, 1], [17, 1], [14, 1], [8, 1], [15, 1], [5, 2], [12, 2], [3, 1], [6, 2], [18, 2], [11, 2], [2, 3], [9, 2], [20, 1], [19, 2]],
        [[13, 0], [16, 1], [17, 1], [14, 1], [8, 1], [3, 1], [6, 2], [18, 2], [11, 2], [2, 3], [9, 2], [20, 1], [19, 2], [15, 1], [5, 2], [12, 2]],
        [[13, 0], [16, 1], [17, 1], [14, 1], [8, 1], [3, 1], [6, 2], [18, 2], [11, 2], [2, 3], [9, 2], [15, 1], [5, 2], [12, 2], [20, 1], [19, 2]],
        [[13, 0], [16, 1], [17, 1], [8, 1], [14, 1], [20, 1], [19, 2], [15, 1], [5, 2], [12, 2], [3, 1], [18, 2], [6, 2], [11, 2], [2, 3], [9, 2]],
        [[13, 0], [16, 1], [17, 1], [8, 1], [14, 1], [20, 1], [19, 2], [3, 1], [18, 2], [6, 2], [11, 2], [2, 3], [9, 2], [15, 1], [5, 2], [12, 2]],
        [[13, 0], [16, 1], [17, 1], [8, 1], [14, 1], [15, 1], [5, 2], [12, 2], [20, 1], [19, 2], [3, 1], [18, 2], [6, 2], [11, 2], [2, 3], [9, 2]],
        [[13, 0], [16, 1], [17, 1], [8, 1], [14, 1], [15, 1], [5, 2], [12, 2], [3, 1], [18, 2], [6, 2], [11, 2], [2, 3], [9, 2], [20, 1], [19, 2]],
        [[13, 0], [16, 1], [17, 1], [8, 1], [14, 1], [3, 1], [18, 2], [6, 2], [11, 2], [2, 3], [9, 2], [20, 1], [19, 2], [15, 1], [5, 2], [12, 2]],
        [[13, 0], [16, 1], [17, 1], [8, 1], [14, 1], [3, 1], [18, 2], [6, 2], [11, 2], [2, 3], [9, 2], [15, 1], [5, 2], [12, 2], [20, 1], [19, 2]],
        [[13, 0], [16, 1], [17, 1], [8, 1], [14, 1], [20, 1], [19, 2], [15, 1], [5, 2], [12, 2], [3, 1], [6, 2], [18, 2], [11, 2], [2, 3], [9, 2]],
        [[13, 0], [16, 1], [17, 1], [8, 1], [14, 1], [20, 1], [19, 2], [3, 1], [6, 2], [18, 2], [11, 2], [2, 3], [9, 2], [15, 1], [5, 2], [12, 2]],
        [[13, 0], [16, 1], [17, 1], [8, 1], [14, 1], [15, 1], [5, 2], [12, 2], [20, 1], [19, 2], [3, 1], [6, 2], [18, 2], [11, 2], [2, 3], [9, 2]],
        [[13, 0], [16, 1], [17, 1], [8, 1], [14, 1], [15, 1], [5, 2], [12, 2], [3, 1], [6, 2], [18, 2], [11, 2], [2, 3], [9, 2], [20, 1], [19, 2]],
        [[13, 0], [16, 1], [17, 1], [8, 1], [14, 1], [3, 1], [6, 2], [18, 2], [11, 2], [2, 3], [9, 2], [20, 1], [19, 2], [15, 1], [5, 2], [12, 2]],
        [[13, 0], [16, 1], [17, 1], [8, 1], [14, 1], [3, 1], [6, 2], [18, 2], [11, 2], [2, 3], [9, 2], [15, 1], [5, 2], [12, 2], [20, 1], [19, 2]]
      ],
      "explanation": "**Distractors:** Line 10 cuts off the **first** character (`[1:]` turns `int:7\\n` into `nt:7\\n`); `[:-1]` removes the trailing newline. Line 4 passes the **string** `value` to `range`, which raises `TypeError`; the count must first be converted (`length = int(value)`). Line 1 looks up the type name `\"bool\"` instead of the value `\"True\"`/`\"False\"` → `KeyError`. Line 7 passes the already-read `line` (a `str`) instead of the file object; the recursive call must continue reading from the **same** `reader`, so that \"each recursive call advances the input … stream by precisely as many lines as it needs\" *(Book, Sec. 16.1, p. 147)*. **Order:** `line` → `fields` → `key`/`value` (each depends on the previous); `names` must be defined inside the `bool` branch before it is used; `output` must exist before the loop appends to it. **Accepted alternatives:** the three `if` blocks are independent (each ends with `return`), so they may appear in any order; `key` and `value` may be swapped, and so may `length` and `output`. *(Week09/coding/persistence.py; Book, Sec. 16.1, pp. 146–147, where the book's `load` raises `ValueError` for unknown types.)*"
    },
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "Reconstruct the method `run` of the book's `VirtualMachine` (Ch. 25), reduced to five instructions. `self.fetch()` returns `[op, arg0, arg1]` and advances the instruction pointer `self.ip`; `self.reg` is the list of the four registers R0–R3, `self.ram` the list of 256 memory words; `OPS[name][\"code\"]` gives an instruction's op code. Arrange the lines in the correct order with the correct indentation; leave out the lines that do not belong to the method.",
      "description": [
        "`run` fetches and executes one instruction after the other until `hlt` stops the loop; an unknown op code stops the VM with an assertion",
        "`ldc R c` loads the constant `c` into a register; `ldr R1 R2` loads into `R1` the memory word whose **address is in `R2`**; `str R1 R2` stores the value of `R1` at the **address held in `R2`**",
        "`beq R a` jumps to address `a` if the register contains zero"
      ],
      "lines": [
        "assert False, f\"Unknown op {op:06x}\"",
        "elif op == OPS[\"ldc\"][\"code\"]:",
        "running = False",
        "if self.reg[arg0] == 0:",
        "running = True",
        "else:",
        "def run(self):",
        "elif op == OPS[\"beq\"][\"code\"]:",
        "self.reg[arg0] = self.ram[self.reg[arg1]]",
        "elif op == OPS[\"str\"][\"code\"]:",
        "if self.reg[arg0] != 0:",
        "op, arg0, arg1 = self.fetch()",
        "self.reg[arg0] = self.ram[arg1]",
        "self.reg[arg0] = arg1",
        "self.ip = arg1",
        "self.ram[self.reg[arg0]] = self.reg[arg1]",
        "self.ram[self.reg[arg1]] = self.reg[arg0]",
        "elif op == OPS[\"ldr\"][\"code\"]:",
        "while running:",
        "if op == OPS[\"hlt\"][\"code\"]:"
      ],
      "solutions": [
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [2, 2], [14, 3], [18, 2], [9, 3], [10, 2], [17, 3], [8, 2], [4, 3], [15, 4], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [2, 2], [14, 3], [18, 2], [9, 3], [8, 2], [4, 3], [15, 4], [10, 2], [17, 3], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [2, 2], [14, 3], [10, 2], [17, 3], [18, 2], [9, 3], [8, 2], [4, 3], [15, 4], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [2, 2], [14, 3], [10, 2], [17, 3], [8, 2], [4, 3], [15, 4], [18, 2], [9, 3], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [2, 2], [14, 3], [8, 2], [4, 3], [15, 4], [18, 2], [9, 3], [10, 2], [17, 3], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [2, 2], [14, 3], [8, 2], [4, 3], [15, 4], [10, 2], [17, 3], [18, 2], [9, 3], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [18, 2], [9, 3], [2, 2], [14, 3], [10, 2], [17, 3], [8, 2], [4, 3], [15, 4], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [18, 2], [9, 3], [2, 2], [14, 3], [8, 2], [4, 3], [15, 4], [10, 2], [17, 3], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [18, 2], [9, 3], [10, 2], [17, 3], [2, 2], [14, 3], [8, 2], [4, 3], [15, 4], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [18, 2], [9, 3], [10, 2], [17, 3], [8, 2], [4, 3], [15, 4], [2, 2], [14, 3], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [18, 2], [9, 3], [8, 2], [4, 3], [15, 4], [2, 2], [14, 3], [10, 2], [17, 3], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [18, 2], [9, 3], [8, 2], [4, 3], [15, 4], [10, 2], [17, 3], [2, 2], [14, 3], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [10, 2], [17, 3], [2, 2], [14, 3], [18, 2], [9, 3], [8, 2], [4, 3], [15, 4], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [10, 2], [17, 3], [2, 2], [14, 3], [8, 2], [4, 3], [15, 4], [18, 2], [9, 3], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [10, 2], [17, 3], [18, 2], [9, 3], [2, 2], [14, 3], [8, 2], [4, 3], [15, 4], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [10, 2], [17, 3], [18, 2], [9, 3], [8, 2], [4, 3], [15, 4], [2, 2], [14, 3], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [10, 2], [17, 3], [8, 2], [4, 3], [15, 4], [2, 2], [14, 3], [18, 2], [9, 3], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [10, 2], [17, 3], [8, 2], [4, 3], [15, 4], [18, 2], [9, 3], [2, 2], [14, 3], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [8, 2], [4, 3], [15, 4], [2, 2], [14, 3], [18, 2], [9, 3], [10, 2], [17, 3], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [8, 2], [4, 3], [15, 4], [2, 2], [14, 3], [10, 2], [17, 3], [18, 2], [9, 3], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [8, 2], [4, 3], [15, 4], [18, 2], [9, 3], [2, 2], [14, 3], [10, 2], [17, 3], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [8, 2], [4, 3], [15, 4], [18, 2], [9, 3], [10, 2], [17, 3], [2, 2], [14, 3], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [8, 2], [4, 3], [15, 4], [10, 2], [17, 3], [2, 2], [14, 3], [18, 2], [9, 3], [6, 2], [1, 3]],
        [[7, 0], [5, 1], [19, 1], [12, 2], [20, 2], [3, 3], [8, 2], [4, 3], [15, 4], [10, 2], [17, 3], [18, 2], [9, 3], [2, 2], [14, 3], [6, 2], [1, 3]]
      ],
      "explanation": "**Distractors:** Line 13 uses `arg1` itself as the memory address; but `ldr` is an `rr` instruction (\"`ldr R0 R1` … `R0 = memory[R1]`\"), so the address is the **content** of register `arg1`: `self.ram[self.reg[arg1]]`. Line 16 swaps the roles: `str R0 R1` means `memory[R1] = R0`, i.e. `self.ram[self.reg[arg1]] = self.reg[arg0]` *(Book, Table 25.1, p. 244; Sec. 25.2, p. 246)*. Line 11 is the condition of `bne` (branch if **not** equal to zero); `beq` jumps if the register is zero. **Order:** `running` must be set before the `while` loop; `fetch` is the first statement in the loop, because every branch needs `op`, `arg0`, `arg1`; the only `if` line on the branch level is the `hlt` branch, so it comes first, and `else` with the assertion comes last. `self.ip = arg1` is nested one level deeper, inside `if self.reg[arg0] == 0:`. **Accepted alternatives:** the four `elif` branches (`ldc`, `ldr`, `str`, `beq`) test different op codes and may appear in any order. *(Book, Sec. 25.2, p. 246: the book shows `run` with `hlt`, `ldc`, `ldr`, `cpy` and adds `str`, `add`, `beq` as separate snippets.)*"
    },
    {
      "type": "parsons",
      "points": 15,
      "language": "java",
      "prompt": "Reconstruct our Java class `FileHasher` (Week 09) with its constant `HASH_LEN` and the method `hashFile`; the method `hashAll` is left out. All imports are present (`java.nio.file.*`, `java.security.*`, `java.io.IOException`, `org.apache.commons.codec.binary.Hex`). Braces are separate lines; indentation is shown but not graded. Leave out the lines that do not belong to the class.",
      "description": [
        "`hashFile` asserts that the file exists, reads all its bytes, computes their SHA-256 digest and returns the **first** `HASH_LEN` = 16 characters of the digest in hexadecimal",
        "`hashAll` calls it as `FileHasher.hashFile(file)`, without creating a `FileHasher` object",
        "if the file cannot be read or the hash algorithm is unknown, the stack trace is printed and `null` is returned"
      ],
      "lines": [
        "e.printStackTrace();",
        "private static final int HASH_LEN;",
        "}",
        "}",
        "private static final int HASH_LEN = 16;",
        "MessageDigest digest = MessageDigest.getInstance(\"SHA-256\");",
        "return Hex.encodeHexString(hashBytes).substring(HASH_LEN);",
        "try {",
        "} catch (IOException | NoSuchAlgorithmException e) {",
        "assert Files.exists(file): \"File not found \" + file.toString();",
        "}",
        "} catch (IOException e) {",
        "byte[] hashBytes = digest.digest(data);",
        "return Hex.encodeHexString(hashBytes).substring(0, HASH_LEN);",
        "return null;",
        "public static String hashFile(Path file) {",
        "public String hashFile(Path file) {",
        "public class FileHasher {",
        "byte[] data = Files.readAllBytes(file);"
      ],
      "solutions": [
        [[18, 0], [5, 1], [16, 1], [10, 2], [8, 2], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [4, 2], [11, 1], [3, 0]],
        [[18, 0], [5, 1], [16, 1], [10, 2], [8, 2], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [4, 2], [3, 1], [11, 0]],
        [[18, 0], [5, 1], [16, 1], [10, 2], [8, 2], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [11, 2], [4, 1], [3, 0]],
        [[18, 0], [5, 1], [16, 1], [10, 2], [8, 2], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [11, 2], [3, 1], [4, 0]],
        [[18, 0], [5, 1], [16, 1], [10, 2], [8, 2], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [3, 2], [4, 1], [11, 0]],
        [[18, 0], [5, 1], [16, 1], [10, 2], [8, 2], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [3, 2], [11, 1], [4, 0]],
        [[18, 0], [5, 1], [16, 1], [10, 2], [8, 2], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [4, 2], [11, 1], [3, 0]],
        [[18, 0], [5, 1], [16, 1], [10, 2], [8, 2], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [4, 2], [3, 1], [11, 0]],
        [[18, 0], [5, 1], [16, 1], [10, 2], [8, 2], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [11, 2], [4, 1], [3, 0]],
        [[18, 0], [5, 1], [16, 1], [10, 2], [8, 2], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [11, 2], [3, 1], [4, 0]],
        [[18, 0], [5, 1], [16, 1], [10, 2], [8, 2], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [3, 2], [4, 1], [11, 0]],
        [[18, 0], [5, 1], [16, 1], [10, 2], [8, 2], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [3, 2], [11, 1], [4, 0]],
        [[18, 0], [5, 1], [16, 1], [8, 2], [10, 3], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [4, 2], [11, 1], [3, 0]],
        [[18, 0], [5, 1], [16, 1], [8, 2], [10, 3], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [4, 2], [3, 1], [11, 0]],
        [[18, 0], [5, 1], [16, 1], [8, 2], [10, 3], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [11, 2], [4, 1], [3, 0]],
        [[18, 0], [5, 1], [16, 1], [8, 2], [10, 3], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [11, 2], [3, 1], [4, 0]],
        [[18, 0], [5, 1], [16, 1], [8, 2], [10, 3], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [3, 2], [4, 1], [11, 0]],
        [[18, 0], [5, 1], [16, 1], [8, 2], [10, 3], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [3, 2], [11, 1], [4, 0]],
        [[18, 0], [5, 1], [16, 1], [8, 2], [10, 3], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [4, 2], [11, 1], [3, 0]],
        [[18, 0], [5, 1], [16, 1], [8, 2], [10, 3], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [4, 2], [3, 1], [11, 0]],
        [[18, 0], [5, 1], [16, 1], [8, 2], [10, 3], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [11, 2], [4, 1], [3, 0]],
        [[18, 0], [5, 1], [16, 1], [8, 2], [10, 3], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [11, 2], [3, 1], [4, 0]],
        [[18, 0], [5, 1], [16, 1], [8, 2], [10, 3], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [3, 2], [4, 1], [11, 0]],
        [[18, 0], [5, 1], [16, 1], [8, 2], [10, 3], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [3, 2], [11, 1], [4, 0]],
        [[18, 0], [16, 1], [10, 2], [8, 2], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [4, 2], [11, 1], [5, 1], [3, 0]],
        [[18, 0], [16, 1], [10, 2], [8, 2], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [4, 2], [3, 1], [5, 1], [11, 0]],
        [[18, 0], [16, 1], [10, 2], [8, 2], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [11, 2], [4, 1], [5, 1], [3, 0]],
        [[18, 0], [16, 1], [10, 2], [8, 2], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [11, 2], [3, 1], [5, 1], [4, 0]],
        [[18, 0], [16, 1], [10, 2], [8, 2], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [3, 2], [4, 1], [5, 1], [11, 0]],
        [[18, 0], [16, 1], [10, 2], [8, 2], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [3, 2], [11, 1], [5, 1], [4, 0]],
        [[18, 0], [16, 1], [10, 2], [8, 2], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [4, 2], [11, 1], [5, 1], [3, 0]],
        [[18, 0], [16, 1], [10, 2], [8, 2], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [4, 2], [3, 1], [5, 1], [11, 0]],
        [[18, 0], [16, 1], [10, 2], [8, 2], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [11, 2], [4, 1], [5, 1], [3, 0]],
        [[18, 0], [16, 1], [10, 2], [8, 2], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [11, 2], [3, 1], [5, 1], [4, 0]],
        [[18, 0], [16, 1], [10, 2], [8, 2], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [3, 2], [4, 1], [5, 1], [11, 0]],
        [[18, 0], [16, 1], [10, 2], [8, 2], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [3, 2], [11, 1], [5, 1], [4, 0]],
        [[18, 0], [16, 1], [8, 2], [10, 3], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [4, 2], [11, 1], [5, 1], [3, 0]],
        [[18, 0], [16, 1], [8, 2], [10, 3], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [4, 2], [3, 1], [5, 1], [11, 0]],
        [[18, 0], [16, 1], [8, 2], [10, 3], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [11, 2], [4, 1], [5, 1], [3, 0]],
        [[18, 0], [16, 1], [8, 2], [10, 3], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [11, 2], [3, 1], [5, 1], [4, 0]],
        [[18, 0], [16, 1], [8, 2], [10, 3], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [3, 2], [4, 1], [5, 1], [11, 0]],
        [[18, 0], [16, 1], [8, 2], [10, 3], [19, 3], [6, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [3, 2], [11, 1], [5, 1], [4, 0]],
        [[18, 0], [16, 1], [8, 2], [10, 3], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [4, 2], [11, 1], [5, 1], [3, 0]],
        [[18, 0], [16, 1], [8, 2], [10, 3], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [4, 2], [3, 1], [5, 1], [11, 0]],
        [[18, 0], [16, 1], [8, 2], [10, 3], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [11, 2], [4, 1], [5, 1], [3, 0]],
        [[18, 0], [16, 1], [8, 2], [10, 3], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [11, 2], [3, 1], [5, 1], [4, 0]],
        [[18, 0], [16, 1], [8, 2], [10, 3], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [3, 2], [4, 1], [5, 1], [11, 0]],
        [[18, 0], [16, 1], [8, 2], [10, 3], [6, 3], [19, 3], [13, 3], [14, 3], [9, 2], [1, 3], [15, 3], [3, 2], [11, 1], [5, 1], [4, 0]]
      ],
      "explanation": "**Distractors:** Line 17 lacks `static`: `hashAll` (itself `static`) calls `FileHasher.hashFile(file)` through the class, which does not compile for an instance method. Line 12 catches only `IOException`, but `MessageDigest.getInstance` throws the **checked** `NoSuchAlgorithmException`, which would then be neither caught nor declared → compile error; the lecture uses the multi-catch `IOException | NoSuchAlgorithmException`. Line 7 uses `substring(HASH_LEN)`, which **drops** the first 16 hex digits and returns the remaining 48; `substring(0, HASH_LEN)` keeps the first 16, like Python's `[:HASH_LEN]`. Line 2 declares a `static final` field without a value, which does not compile (a blank static final must be assigned exactly once, e.g. in a static initializer). **Order:** `data` and `digest` must exist before `hashBytes = digest.digest(data)`, and `hashBytes` before the `return`; everything that may throw a checked exception is inside `try`; `e.printStackTrace();` and `return null;` form the `catch` block, so the method returns a value on every path. The last three `}` close the `catch` block, the method and the class. **Accepted alternatives:** the `data` and `digest` lines may be swapped; the `assert` may also be the first statement inside `try`; the field may also be declared after the method (fields can be used before their declaration in a method body); the three `}` lines are interchangeable. Indentation is not graded for Java. *(Week09/coding/java/archiver/FileHasher.java.)*"
    }
  ]
});
