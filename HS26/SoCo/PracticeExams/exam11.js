QUIZ.register({
  "kind": "exam",
  "title": "Practice Exam 11",
  "durationMinutes": 90,
  "questions": [
    {
      "type": "single",
      "points": 2,
      "prompt": "How does the book's class-based `Shape` (Sec. 2.1, Week 01 `shapes.py`) make sure that every shape provides `area` and `perimeter`?",
      "options": [
        "It inherits from `ABC` and marks both methods with `@abstractmethod`",
        "Python checks when a child class is created that it defines all methods of its parent",
        "Its methods raise `NotImplementedError`, so a child class that does not override them fails as soon as one of them is called",
        "It declares `Shape` as an interface with the keyword `interface`",
        "None of the others"
      ],
      "answer": 2,
      "explanation": "**(c)**: `Shape.area` and `Shape.perimeter` only contain `raise NotImplementedError(\"area\")` and `raise NotImplementedError(\"perimeter\")`. This specification is a **contract**: \"an object must satisfy it in order to be considered a shape\" *(Book, Sec. 2.1, p. 7; Week 01 `shapes.py`)*. The check happens only when the missing method is **called**. (a) is the Ch. 10 design (`Archiver(ABC)` with `@abstractmethod`, Week 08), which already refuses to **create** an object of an incomplete class. (b) is made up: Python checks nothing when a class is defined. (d) is Java syntax (and Java interfaces are a different construct); Python has no `interface` keyword. (e) is wrong because (c) is correct."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about our dictionary-based object system (Ch. 2) and the Ch. 6 exercises are true?",
      "statements": [
        {
          "text": "`call(obj, method_name, *args)` spreads `args` in the call, so `call(s1, \"color\", \"green\")` runs `shape_color(s1, \"green\")`.",
          "answer": true,
          "explanation": "`call` finds the method in the object's class and returns `method(obj, *args)`: the object becomes the first argument and `*args` spreads the remaining arguments *(Book, Sec. 2.3, p. 11; Week 01 `shapes_dict.py`)*."
        },
        {
          "text": "At module level, `for name in globals(): print(name)` stops with a `RuntimeError`, because the loop creates the new global `name` while it iterates over the dictionary of globals.",
          "answer": true,
          "explanation": "This is the Ch. 6 exercise \"Looping Over globals\" *(Book, Sec. 6.4, p. 48)*. The first iteration assigns to `name`, which adds a key to `globals()`, and Python refuses to continue: `RuntimeError: dictionary changed size during iteration` (checked). With `name = None` before the loop the key already exists, so the size does not change."
        },
        {
          "text": "Inside a function, the loop variable `i` of `for i in range(low, high):` disappears from `locals()` when the loop ends.",
          "answer": false,
          "explanation": "Python has no block scope: `i` stays a local variable of the function after the loop, with its last value; `show_locals(1, 3)` ends with `{'low': 1, 'high': 3, 'i': 2}` (checked; exercise \"Local Variables\", *Book, Sec. 6.4, p. 50*)."
        },
        {
          "text": "Our `find` is recursive: when the method is not in a class, it calls itself with the class's parent.",
          "answer": false,
          "explanation": "`find` uses a `while cls is not None:` loop and moves up with `cls = cls[\"_parent\"]` (Week 01 `shapes_dict.py`; *Book, Sec. 2.4, p. 13*). Rewriting it recursively is the exercise \"Using Recursion\" *(Sec. 2.6, p. 16)*. Recursion means \"the act of a function invoking itself (directly or indirectly)\" *(Glossary, p. 319)*."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Why does the book replace the chain of `if` statements in `do` with the lookup table `OPS`?",
      "options": [
        "Because `if` statements are slower than a dictionary lookup",
        "Because Python does not allow more than a few `elif` branches in one function",
        "Because an `if` chain cannot evaluate nested expressions",
        "Because the chain becomes unwieldy as operations are added (it is hard even to see whether a name is duplicated), while the table is built automatically from the `do_` functions",
        "None of the others"
      ],
      "answer": 3,
      "explanation": "**(d)**: \"The sequence of `if` statements that decide what function to call is becoming unwieldy. (Quick: can you see if any of the instruction names are accidentally duplicated?) We can replace this by using introspection to create a lookup table that stores every function whose name starts with `do_`\" *(Book, Sec. 7.3, p. 55)*. Adding an operation then only needs a new `do_` function. The Week 02 interpreter still had such a chain in `do_function` (`if func_name == \"add\": … elif func_name == \"abs\": …`); Week 03 introduced `get_ops()`. (a) is not the book's argument; the point is readability and extensibility. (b) is made up. (c) is wrong: nesting is handled by `do` calling itself recursively, with or without the table. (e) is wrong because (d) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In the Ch. 8 exercise \"How Private Are Closures?\", `first = wrap(odds)` is created with `odds = [1, 3, 5]`, where `wrap(extra)` returns `_inner(f)`, which computes `[f(x) for x in extra]`. Then the program runs `odds = [7, 9, 11]`, but `first` still uses 1, 3 and 5. Why?",
      "options": [
        "`_inner` captured the parameter `extra` of `wrap`, which still refers to the first list; assigning a new list to the global name `odds` does not change `extra`",
        "Python copies all lists into a closure when the closure is created",
        "Closures use dynamic scoping, so `first` looks `odds` up in the caller's frame",
        "A lambda expression cannot read global variables",
        "None of the others"
      ],
      "answer": 0,
      "explanation": "**(a)**: a closure keeps the **variables** of the enclosing scope (variable capture), here the parameter `extra`. `extra` was bound to the list `[1, 3, 5]` when `wrap(odds)` was called; `odds = [7, 9, 11]` rebinds only the global name `odds` to a **new** list *(Book, Sec. 8.5, exercise \"How Private Are Closures?\", p. 66; closures: Sec. 8.3, p. 62)*. (b) is wrong: nothing is copied; if the program changed the **same** list in place (e.g. `odds.append(13)`), `first` would see the change. (c) is wrong: Python is lexically scoped, and `first` never mentions `odds`. (d) is wrong: lambdas can read globals; here the lambda only uses its parameter `x`. (e) is wrong because (a) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In Week 06 `context_manager.py`, `__enter__` only prints a message and has no `return` statement. What is `manager` inside `with ContextManager() as manager:`?",
      "options": [
        "The `ContextManager` object",
        "`None`",
        "The `with` block as a function",
        "The exception that was raised in the block",
        "None of the others"
      ],
      "answer": 1,
      "explanation": "**(b)**: the name after `as` is bound to the value that `__enter__` **returns**; a function without `return` returns `None` (Week 06 `context_manager.py`). To get the object itself, `__enter__` has to `return self`, as the book's `ContextFake.__enter__` does *(Book, Sec. 9.2, p. 72)*. (a) would only be true with `return self`; `ContextManager()` creates the object, but `as` does not bind it. (c) is made up. (d) describes the arguments of `__exit__(self, exc_type, exc_val, exc_tb)`, which receives the exception, if there is one. (e) is wrong because (b) is correct."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about functions and closures (Ch. 7 and Ch. 8) are true?",
      "statements": [
        {
          "text": "According to the book, closures are another way to implement objects.",
          "answer": true,
          "explanation": "\"Closures are also another way to implement objects\": `make_object` returns a getter and a setter that share the private dictionary of the enclosing call *(Book, Sec. 8.3, p. 63)*. The lecture contrasted this with callable objects such as `Adder` (Week 04)."
        },
        {
          "text": "A Ch. 8 exercise suggests managing the environments with Python's `ChainMap` class instead of our list of dictionaries.",
          "answer": true,
          "explanation": "Exercise \"Chained Maps\": \"Look at the documentation for the `ChainMap` class and modify the interpreter to use that to manage environments.\" *(Book, Sec. 8.5, p. 65)*. A `ChainMap` searches several dictionaries in order, much like `env_get` searches the frames of `envs`."
        },
        {
          "text": "Our interpreter's `do_abs` returns the absolute value of its argument without evaluating it first.",
          "answer": false,
          "explanation": "`do_abs` first evaluates the argument with `value = do(envs, args[0])` (Week 04; `do(env, args[0])` in Week 03), so `[\"abs\", [\"add\", -1, -2]]` works. Our interpreter is eager: arguments are evaluated before the operation runs *(Book, Sec. 7.1, p. 52; Sec. 8.2, p. 60)*. Only the first interpreter of Week 02 used `args[0]` directly."
        },
        {
          "text": "A Ch. 8 exercise lets `do_func` take the function's name as an extra first argument, so that no separate `set` is needed.",
          "answer": true,
          "explanation": "Exercise \"Defining Named Functions\": \"Modify `do_func` so that if it is given three arguments instead of two, it uses the first one as the function's name without requiring a separate `\\\"set\\\"` instruction.\" *(Book, Sec. 8.5, p. 65)*. In our language, creating a function (`func`) and naming it (`set`) are normally two steps."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In the lecture's `cursor.py`, `NaiveIterator.__iter__` returns `BetterCursor(self._text)`. What problem does this design solve?",
      "options": [
        "It makes iteration faster, because the text is copied only once",
        "Each loop gets its own cursor with its own position, so two nested loops over the same object no longer disturb each other",
        "It lets the object be used in a `with` statement",
        "It makes `StopIteration` unnecessary",
        "None of the others"
      ],
      "answer": 1,
      "explanation": "**(b)**: if an object is its own iterator (`__iter__` returns `self`), all loops share one position, so an inner loop over the same object consumes the elements of the outer loop. A new `BetterCursor` per call of `__iter__` keeps the position (`_row`, `_col`) separate for every loop; the lecture's `test_nested_loop` expects `\"abab\"` for `[\"a\", \"b\"]` (Week 06 `cursor.py`; *Book, Sec. 9.4, pp. 77–78*). (a) is not the point; the cursor even refers to the same text, it does not copy it. (c) is the context manager protocol (`__enter__`/`__exit__`). (d) is wrong: `BetterCursor.__next__` still raises `StopIteration` at the end. (e) is wrong because (b) is correct."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about the Week 07 tests (`test_discount.py`, `our_fixture.py`) are true?",
      "statements": [
        {
          "text": "`patch(...)` used in a `with` statement puts the original object back when the block ends.",
          "answer": true,
          "explanation": "`patch` is a context manager: inside the block the name refers to a mock, afterwards to the original again. This is what the book's own `ContextFake` does by hand in `__exit__` *(Book, Sec. 9.2, p. 72)*; the book uses `with patch(\"backup.current_time\", return_value=1234):` *(Sec. 10.3, p. 86)*."
        },
        {
          "text": "Week 07 `test_discount.py` replaces `datetime.today` by plain assignment, like the Week 04 version.",
          "answer": false,
          "explanation": "The Week 07 version uses `with patch('discount.datetime') as mock_date:` and `mock_date.today.return_value = datetime.date(2026, 12, 25)`, so `give_discount(10)` returns 5. The Week 04 version, `datetime.today = mock_christmas_day()`, ended with a `TypeError`."
        },
        {
          "text": "The fixture `our_fs` returns the files it created, and the tests work with this return value.",
          "answer": false,
          "explanation": "`our_fs` returns nothing (`None`). It only creates `a.txt`, `b.txt` and `sub_dir/c.txt` in the fake filesystem of `fs`; the tests reach the files through their paths, e.g. `Path(\"a.txt\").exists()` (Week 07 `our_fixture.py`; *Book, Sec. 10.2, p. 84*). Naming `our_fs` as a parameter only makes pytest run it first."
        },
        {
          "text": "Because `test_deletion_example` deletes `a.txt`, `test_nested_example` fails if it runs afterwards.",
          "answer": false,
          "explanation": "Every test gets a fresh fake filesystem, and `our_fs` runs again for every test that requests it, so `a.txt` exists again in each test. This is why the book uses a mock filesystem: \"To make sure early tests don't contaminate later ones\" *(Book, Sec. 10.2, p. 83)*."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Week 07 `test_hashall` expects the third entry of `hash_all(\".\")` to have the name `os.fspath(Path(\"sub_dir\", \"c.txt\"))` instead of the literal `\"sub_dir/c.txt\"`. Why?",
      "options": [
        "Because `hash_all` returns `Path` objects, not strings",
        "Because `os.fspath` sorts the entries in the order in which `glob` returns them",
        "Because the separator in the names that `glob` returns depends on the operating system (`\\` on Windows, `/` elsewhere), so the expected name is built the same way",
        "Because pyfakefs only accepts paths created with `os.fspath`",
        "None of the others"
      ],
      "answer": 2,
      "explanation": "**(c)**: `hash_all` stores the names that `glob(\"**/*.*\", root_dir=root, recursive=True)` returns, and these use the operating system's path separator. `os.fspath(Path(\"sub_dir\", \"c.txt\"))` produces `sub_dir\\c.txt` on Windows and `sub_dir/c.txt` on macOS and Linux, so the test passes on every system (Week 07 `test_backup.py`, `hash_all.py`). The book's test avoids the problem differently: it compares a **set** of names that it builds itself *(Book, Sec. 10.2, p. 84)*. (a) is wrong: `hash_all` returns a list of `(name, hash)` tuples of strings. (b) is made up: `os.fspath` converts one path to a string. (d) is wrong: pyfakefs accepts strings and `Path` objects; the fixture itself uses `\"sub_dir/c.txt\"`. (e) is wrong because (c) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Week 07 `test_hashall_constants` expects fixed hash codes such as `\"9834876dcfb05cb1\"` for the file `a.txt` with the content `aaa`. Why can a test hard-code these values?",
      "options": [
        "Because pyfakefs replaces SHA-256 with a predictable fake hash function",
        "Because `HASH_LEN = 16` removes the random part of the hash code",
        "Because the fixture `our_fs` returns the expected hash codes",
        "Because `hash_all` sorts the files by their hash codes",
        "None of the others"
      ],
      "answer": 4,
      "explanation": "**(e)**: a hash function is deterministic: it \"turns arbitrary data into a bit array, or a key, of a fixed size\" *(Book, Glossary, p. 312)*, and the same content always gives the same hash code, on every machine. That is the basis of the whole archiver: each unique file is stored as `<hash>.bck` *(Sec. 10.1, p. 81)*. So the first 16 hex digits of SHA-256 of `aaa` are always the same. (a) is wrong: pyfakefs only fakes the filesystem; `hash_file` still uses the real `sha256`. Replacing the hash function with a predictable one is a separate exercise, \"Mock Hashes\" *(Sec. 10.6, p. 88)*. (b) is wrong: SHA-256 has no random part; `HASH_LEN` only truncates. (c) is wrong: `our_fs` returns nothing. (d) is wrong: `hash_all` keeps the order of `glob`; the test relies on that order, which is why it is fragile."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In our Java `FileHasher.hashAll`, what is `path -> Files.isRegularFile(path)` in `paths.filter(path -> Files.isRegularFile(path))`?",
      "options": [
        "A type cast of `path` to a regular file",
        "A generic type parameter of `filter`",
        "A lambda expression: an anonymous function that `filter` calls for every path to decide whether to keep it",
        "A comparison that is evaluated once, before `filter` runs",
        "None of the others"
      ],
      "answer": 2,
      "explanation": "**(c)**: `parameter -> expression` is Java's syntax for a lambda expression, the same idea as Python's `lambda path: os.path.isfile(path)`. \"A function without a name is called an anonymous function\"; Python writes it as a lambda expression *(Book, Sec. 8.1, box \"Anonymity\", p. 60)*: `filter` calls it for every `Path` of the stream from `Files.walk(root)` and keeps the paths for which it returns `true`, i.e. regular files and not directories (Week 09 `FileHasher.java`). (a) is wrong: a cast is written `(Type) value`. (b) is wrong: type parameters are written in angle brackets, e.g. `List<Path>`. (d) is wrong: the function is called once **per element**. (e) is wrong because (c) is correct."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about `FileHasher` in our Java archiver (Week 09) are true?",
      "statements": [
        {
          "text": "`hashAll` calls `paths.close()` because the stream returned by `Files.walk` keeps directory resources open until it is closed.",
          "answer": true,
          "explanation": "`Files.walk` opens the directories lazily while the stream is consumed, and its documentation asks callers to close the stream (usually with try-with-resources). `hashAll` does it explicitly with `paths.close()` after the loop (Week 09 `FileHasher.java`)."
        },
        {
          "text": "`e.printStackTrace()` prints the exception together with the chain of method calls that were active when it was thrown.",
          "answer": true,
          "explanation": "A stack trace lists the frames of the call stack at the moment of the exception, innermost first, e.g. `hashFile` called from `hashAll` called from `backup`. It is the Java view of the call stack of Ch. 8, in which every call gets its own stack frame *(Book, Glossary \"stack frame\", p. 321)*."
        },
        {
          "text": "If `hashFile` cannot read a file, it returns an empty string.",
          "answer": false,
          "explanation": "The `catch (IOException | NoSuchAlgorithmException e)` block prints the stack trace and returns **`null`** (Week 09 `FileHasher.java`). `hashAll` then stores a `FileEntry` with the hash `null`."
        },
        {
          "text": "`Files.walk(root)` returns only the entries directly inside `root`, not those in subdirectories.",
          "answer": false,
          "explanation": "`Files.walk` visits the whole tree below `root`, directories included; that is why `hashAll` filters with `Files.isRegularFile` and stores names relative to `root` with `relativize`. It corresponds to Python's `glob(\"**/*.*\", recursive=True)` *(Book, Sec. 10.1, p. 82)*. Listing only one level would be `Files.list`."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "How does the book's test `test_aliasing_shared_child` check that `SaveAlias` and `LoadAlias` preserve aliasing?",
      "options": [
        "It compares the saved text with a hard-coded expected file",
        "It checks that the reloaded data equals the original with `==`, which is enough",
        "It counts the lines that start with `alias:`",
        "It checks `id(result[0]) == id(result[1])` and that a change made through `result[0]` is visible through `result[1]`",
        "None of the others"
      ],
      "answer": 3,
      "explanation": "**(d)**: for `shared = [\"content\"]` and `fixture = [shared, shared]`, the test asserts `result == fixture`, `id(result[0]) == id(result[1])`, then sets `result[0][0] = \"changed\"` and asserts `result[1][0] == \"changed\"`. \"It checks that the aliased sub-list is actually aliased after the data is restored, then checks that changes to the sub-list through one alias show up through the other\" *(Book, Sec. 16.3, p. 152)*. (a) is wrong: the test uses the `roundtrip` helper with `StringIO` and never looks at the text. (b) is wrong: `==` compares **values**, so two separate copies of `[\"content\"]` would also be equal; this is exactly why the `id` check is needed. (c) is made up; IDs change from run to run anyway. (e) is wrong because (d) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "The book's `LoadObjects.load` splits each line with `line.split(\":\", maxsplit=1)`, the lecture's `LoadObject.load` with `line.split(\":\")`. What is the consequence for the lecture's version?",
      "options": [
        "Nothing, the two calls always give the same result",
        "If a value itself contained a colon, the line would split into more than two fields and the assertion `len(fields) == 2` would fail",
        "The lecture's version cannot read integers",
        "The lecture's version keeps the newline at the end of the value",
        "None of the others"
      ],
      "answer": 1,
      "explanation": "**(b)**: with `maxsplit=1`, only the **first** colon separates the type name from the value; everything after it stays in the value *(Book, Sec. 16.2, pp. 149–150)*. Without it, `\"x:a:b\"` becomes `[\"x\", \"a\", \"b\"]`, and the lecture's `assert len(fields) == 2, f\"Badly formatted line {line}\"` fails (Week 10 `persistence_ocp.py`). For the types the lecture supports (`bool`, `int`, `float`, `list`, `dict`) no value contains a colon, so the difference does not show yet. (a) is wrong for lines with more than one colon. (c) is wrong: `int:7` splits fine. (d) is wrong: both versions remove the newline with `readline()[:-1]` before splitting. (e) is wrong because (b) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "According to the book, what does Python store in a boxed value besides the value itself?",
      "options": [
        "Its type and some extra administrative information (Fig. 17.1 shows a count), which allows introspection at runtime",
        "Only the number of bytes the value needs",
        "The name of the variable that refers to it",
        "A copy of the value in UTF-32",
        "None of the others"
      ],
      "answer": 0,
      "explanation": "**(a)**: \"Python and other dynamic languages … put each value in a data structure that keeps track of its type along with a bit of extra administrative information (Figure 17.1). Something stored this way is called a boxed value, and this extra information is what allows the interpreter to do introspection at runtime.\" Figure 17.1 shows the fields count, type and value; C stores only the \"naked\" value *(Book, Sec. 17.4, pp. 159–160)*. (b) is not what the figure shows. (c) is wrong: several names can refer to the same value (aliasing), so the value cannot store \"its\" name. (d) mixes in the text encodings of Sec. 17.3. (e) is wrong because (a) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "The debugger is paused at the line `area = call(s, \"area\")`. What is the difference between *step into* and *step over*?",
      "options": [
        "Step into runs the program until the next breakpoint; step over runs it to the end",
        "Step into continues in the first line of the called function `call` (and from there into `find`); step over executes the whole call as one step and pauses at the next line",
        "Step into shows the call stack; step over hides it",
        "There is no difference for functions that return a value",
        "None of the others"
      ],
      "answer": 1,
      "explanation": "**(b)**: *step into* follows the call, so you can watch `call`, `find` and the method run, with a new stack frame for each; *step over* runs the call completely and stops at the next line of the current function, e.g. `perimeter = call(s, \"perimeter\")`. A third command, *step out*, runs until the current function returns. (a) describes *continue* (resume until the next breakpoint). (c) is wrong: the call stack is visible whenever the program is paused. (d) is made up. (e) is wrong because (b) is correct. *Note: the material of the Week 05 guest lecture on debugging and profiling is not in the vault, and the book has no chapter on it. This question tests general debugging knowledge of the kind the 2025 exam asked about.*"
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about persistence (Ch. 16) and binary data (Ch. 17) are true?",
      "statements": [
        {
          "text": "The `struct` format `\"c\"` packs a single character, i.e. a string of length 1.",
          "answer": true,
          "explanation": "Table 17.4 lists `\"c\"` as \"Single character (i.e., string of length 1)\", next to `\"B\"` (8 bit), `\"h\"` (16 bit), `\"i\"` (32 bit) and `\"d\"` (64-bit float) *(Book, Sec. 17.4, p. 161)*."
        },
        {
          "text": "In UTF-8, every code point from 0 to 127 is stored in a single byte whose highest bit is 0, exactly as in ASCII.",
          "answer": true,
          "explanation": "\"Every code point from 0 to 127 is stored in a single byte whose high bit is 0, just as it was in the original ASCII standard.\" *(Book, Sec. 17.3, p. 158)*. So every ASCII file is also a valid UTF-8 file."
        },
        {
          "text": "The book's test `test_aliasing_no_aliasing` deliberately contains no aliasing, to make sure that the new code still handles what worked before.",
          "answer": true,
          "explanation": "\"There isn't any aliasing in the test case, but that's deliberate: we want to make sure we haven't broken code that was working before we move on.\" *(Book, Sec. 16.3, p. 152)*."
        },
        {
          "text": "The lecture's `SaveObject.save` raises an `AttributeError` when it is asked to save a string.",
          "answer": false,
          "explanation": "The lecture's `SaveObject` has no `save_str`. `save` builds `method_name = \"save_str\"` and checks `assert hasattr(self, method_name), f\"Unknown object type {typename}\"`, so it raises an **`AssertionError`** before `getattr` could raise an `AttributeError` (Week 10 `persistence_ocp.py`). The book's `SaveObjects` has `save_str` *(Sec. 16.2, p. 149)*."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "What does the book's `BlockedFile` write to disk when a record is added?",
      "options": [
        "The whole database, in one file",
        "Only the new record, appended to a single log file",
        "The block that contains the record: all records of that block are packed and written to the block's own file",
        "Only the in-memory index",
        "None of the others"
      ],
      "answer": 2,
      "explanation": "**(c)**: `BlockedFile.add` calls `super().add(record)` and then `self._save(record)`. `_save` finds the record's block (`seq_id` → `_get_block_id` → `_get_block`), packs `block.values()` with `pack_multi` and writes the result to `self._get_filename(block_id)` *(Book, Sec. 18.5, p. 173)*. \"When we add a record, we only write its block to disk\" *(Sec. 18.4, p. 171)*. (a) is `FileBacked` (Sec. 18.3) and the lecture's `FileBackedDatabase`, which rewrite the whole file on every `add`. (b) is wrong: records are grouped into blocks of the size of a page, one file per block. (d) is wrong: the index is only kept in memory and rebuilt by `_build_index`; saving it is an exercise *(p. 174)*. (e) is wrong because (c) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "The Week 11 `FileBackedDatabase._load` only reads the file `if os.path.getsize(self._filename) > 0`. What would happen with an empty file if this check were removed?",
      "options": [
        "`unpack` would raise a `struct.error` for the missing header",
        "The `while` loop would never end",
        "The assertion `self._filename.exists()` would fail",
        "An `IndexError` would be raised",
        "None of the others"
      ],
      "answer": 4,
      "explanation": "**(e)**: nothing bad happens. `while header := reader.read(header_size):` reads from an empty file, `read` returns the empty bytes `b\"\"`, which counts as false, so the loop body is never executed and no record is loaded (Week 11 `file_backed_database.py`). The check only skips opening the file. (a) is wrong: `get_record_length` (`unpack(\"i\", header)`) is called only inside the loop. (b) is wrong: at the end of the file `read` keeps returning `b\"\"`. (c) is wrong: the constructor creates the file with `touch()` before it calls `_load`, so it exists. (d) is made up."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about our database (Week 11) and our virtual machine (Weeks 12–13) are true?",
      "statements": [
        {
          "text": "The Week 11 `FileBackedDatabase` is a child class of `DictDatabase` and keeps all records in memory in `self._data`.",
          "answer": true,
          "explanation": "`class FileBackedDatabase(DictDatabase)` inherits `get` and the dictionary `self._data`; it only adds the file: `add` calls `super().add(record)` and then `self._save()`, and `_load` fills the dictionary when the database is created (Week 11 `file_backed_database.py`)."
        },
        {
          "text": "If `initialize` did not fill the rest of memory with zeros, loading a shorter program after a longer one would leave parts of the old program in memory.",
          "answer": true,
          "explanation": "`initialize` copies the program to the start of `ram` and sets every other word to 0 (Python: list comprehension with `program[i] if (i < len(program)) else 0`; Java: `System.arraycopy` plus `Arrays.fill(this.ram, program.length, this.ram.length, 0)`). Since the same VM object can be initialized several times, old words would otherwise stay behind *(Book, Sec. 25.2, p. 245; Week 13 `VirtualMachine.java`)*."
        },
        {
          "text": "`cpy R0 R1` copies the value of R0 into R1.",
          "answer": false,
          "explanation": "It is the other way round: `cpy R0 R1` means `R0 = R1`, i.e. the first operand is the target *(Book, Table 25.1, p. 244)*. Java: `this.registers[arg0] = this.registers[arg1];` (Week 13)."
        },
        {
          "text": "In Java, `Architecture.OPS` can only be used after an object has been created with `new Architecture()`.",
          "answer": false,
          "explanation": "`OPS`, `NUM_REG`, `RAM_LEN`, `OP_MASK`, … are `public static final` members: they belong to the class and are used as `Architecture.OPS.get(\"hlt\")` without any object. The `static { … }` block fills `OPS` when the class is loaded (Week 13 `Architecture.java`)."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Why does the book put all constants of the virtual machine (`NUM_REG`, `RAM_LEN`, `OPS`, `OP_MASK`, …) into one file, `architecture.py`?",
      "options": [
        "Because Python can only import constants from a single file",
        "Because the assembler would otherwise compile the constants into the program",
        "Because constants in one file are easier to find and stay consistent between the assembler and the VM",
        "Because it is the Template Method pattern",
        "None of the others"
      ],
      "answer": 2,
      "explanation": "**(c)**: \"There isn't a name for this design pattern, but putting all the constants that define a system in one file instead of scattering them across multiple files makes them easier to find as well as ensuring consistency.\" *(Book, Sec. 25.1, p. 245)*. Both `assembler.py` and `vm.py` import from it (Week 12), and the Java version keeps them in the class `Architecture` (Week 13). (a) is made up. (b) is wrong: the assembler uses `OPS` to look up op codes and formats; constants are not part of the program. (d) is wrong: the Template Method pattern is the design of `Archiver.backup()` (Ch. 10), and the book says this practice has no name. (e) is wrong because (c) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Why does `show` in our VM (Python `show(self, writer)`, Java `show(Writer writer)`) take the output as a parameter instead of printing directly?",
      "options": [
        "So that the same method can write either to standard output or to a file: `main` passes an `OutputStreamWriter(System.out)` or a `FileWriter`, and both are `Writer`s",
        "Because Java does not allow `System.out.println` inside a method",
        "So that the output is written in binary",
        "Because `show` is static and has no access to `System.out`",
        "None of the others"
      ],
      "answer": 0,
      "explanation": "**(a)**: `main` chooses the target from the second command-line argument: `-` gives `new OutputStreamWriter(System.out)`, anything else `new FileWriter(args[1])`. Both are subclasses of `Writer`, so `show` works with either of them without knowing which one it got: polymorphism (Week 13 `VirtualMachine.java`; Python: `sys.stdout` or a file opened with `\"w\"`, Week 12 `vm.py`). (b) is wrong: `run` itself prints `prr`/`prm` output with `System.out.println`. (c) is wrong: a `Writer` writes characters (text); `show` writes hex numbers as text. (d) is wrong: `show` is an instance method, and every method can use `System.out`. (e) is wrong because (a) is correct."
    },
    {
      "type": "parsons",
      "points": 16,
      "language": "python",
      "prompt": "Reconstruct the method lookup of our dictionary-based object system and its use (Week 01 `shapes_dict.py`). The class dictionaries `Shape` (with `color` and `\"_parent\": None`), `Square` and `Circle` (with `perimeter`, `area` and `\"_parent\": Shape`) are given above, and so are the three objects `s1`, `s2` (squares) and `c1` (a circle), created with `square_new` and `circle_new`. Keep the order of the lecture file: `find`, `call`, then the main program. Arrange the lines with the correct indentation; leave out the lines that do not belong to the program.",
      "description": [
        "`find(cls, method_name)` looks for the method first in the given class and then in its parent classes, one after the other; if no class has it, it raises an exception that names the method",
        "`call(obj, method_name, *args)` looks up the method in the object's class and calls it with the object as the first argument, followed by any further arguments",
        "the main program puts the three shapes into a list; for each shape it gets its name, area and perimeter and prints them in one line, then prints the result of calling the method `color` with the argument `\"green\"`"
      ],
      "lines": [
        "method = find(obj, method_name)",
        "def call(obj, method_name, args):",
        "cls = cls[\"_class\"]",
        "while cls is not None:",
        "return method(obj, *args)",
        "if method_name in cls:",
        "print(n + \" has area \" + str(area) + \" and perimeter \" + str(perimeter))",
        "method = find(obj[\"_class\"], method_name)",
        "area = call(s, \"area\")",
        "def call(obj, method_name, *args):",
        "def find(cls, method_name):",
        "return cls[method_name]",
        "raise NotImplementedError(method_name)",
        "cls = cls[\"_parent\"]",
        "print(call(s, \"color\", \"green\"))",
        "shapes = [s1, s2, c1]",
        "for s in shapes:",
        "perimeter = call(s, \"perimeter\")",
        "n = s[\"name\"]",
        "return method(*args)"
      ],
      "solutions": [
        [
          [11, 0],
          [4, 1],
          [6, 2],
          [12, 3],
          [14, 2],
          [13, 1],
          [10, 0],
          [8, 1],
          [5, 1],
          [16, 0],
          [17, 0],
          [9, 1],
          [18, 1],
          [19, 1],
          [7, 1],
          [15, 1]
        ],
        [
          [11, 0],
          [4, 1],
          [6, 2],
          [12, 3],
          [14, 2],
          [13, 1],
          [10, 0],
          [8, 1],
          [5, 1],
          [16, 0],
          [17, 0],
          [9, 1],
          [19, 1],
          [18, 1],
          [7, 1],
          [15, 1]
        ],
        [
          [11, 0],
          [4, 1],
          [6, 2],
          [12, 3],
          [14, 2],
          [13, 1],
          [10, 0],
          [8, 1],
          [5, 1],
          [16, 0],
          [17, 0],
          [18, 1],
          [9, 1],
          [19, 1],
          [7, 1],
          [15, 1]
        ],
        [
          [11, 0],
          [4, 1],
          [6, 2],
          [12, 3],
          [14, 2],
          [13, 1],
          [10, 0],
          [8, 1],
          [5, 1],
          [16, 0],
          [17, 0],
          [18, 1],
          [19, 1],
          [9, 1],
          [7, 1],
          [15, 1]
        ],
        [
          [11, 0],
          [4, 1],
          [6, 2],
          [12, 3],
          [14, 2],
          [13, 1],
          [10, 0],
          [8, 1],
          [5, 1],
          [16, 0],
          [17, 0],
          [19, 1],
          [9, 1],
          [18, 1],
          [7, 1],
          [15, 1]
        ],
        [
          [11, 0],
          [4, 1],
          [6, 2],
          [12, 3],
          [14, 2],
          [13, 1],
          [10, 0],
          [8, 1],
          [5, 1],
          [16, 0],
          [17, 0],
          [19, 1],
          [18, 1],
          [9, 1],
          [7, 1],
          [15, 1]
        ]
      ],
      "explanation": "**Distractors.** `def call(obj, method_name, args):` without `*` takes exactly one extra argument; `call(s, \"area\")` would fail because `args` is missing (and with `*args` in the body, a single string would be spread into characters). `method = find(obj, method_name)` searches the **object**, which only holds data and `_class`; methods live in the class, so `find` starts at `obj[\"_class\"]`. `return method(*args)` forgets to pass the object: the method functions such as `square_area(obj)` need it as their first parameter (this is what makes them methods, *Book, Sec. 2.2, pp. 9–10*). `cls = cls[\"_class\"]` follows the wrong key: classes have `_parent`, objects have `_class`. **Order.** `find` loops while there is a class left; inside the loop it returns the method if this class has it, otherwise it moves up to the parent. The `raise` stands **after** the loop (indentation 1): it is reached only when the chain ends with `None` *(Book, Sec. 2.4, p. 13)*. `call` first finds the method, then calls it. In the main program the list must exist before the loop; the first `print` needs `n`, `area` and `perimeter`; the `color` line comes last, as described. **Accepted alternatives:** the three lines `n = …`, `area = …` and `perimeter = …` may stand in any order before the first `print`. *(Week01/coding/shapes_dict.py, lines 52–61 and 66–72.)*"
    },
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "Reconstruct the class `BetterCursor` of the lecture's `cursor.py` (Week 06). The class `NaiveIterator` is given above it: its `__init__` stores a copy of a list of strings in `self._text`, and its `__iter__` returns `BetterCursor(self._text)`. Keep the order of the lecture file: `__init__`, `__next__`, `_advance`. Arrange the lines with the correct indentation; leave out the lines that do not belong to the class.",
      "description": [
        "a `BetterCursor` returns the characters of all strings in the list, one after the other; it stores the text and its position as a row (the string) and a column (the character), starting **just before** the first character",
        "`__next__` first moves the position forward; if all rows are used up, it signals the end of the iteration as the iterator protocol requires, otherwise it returns the character at the current position",
        "`_advance` moves the column one step to the right as long as there are rows left; when the column reaches the end of the current string, it moves to the start of the next row"
      ],
      "lines": [
        "self._col += 1",
        "return StopIteration",
        "if self._row == len(self._text):",
        "return self._text[self._col][self._row]",
        "if self._row < len(self._text):",
        "self._advance()",
        "self._col = -1",
        "def __init__(self, text):",
        "def __next__(self):",
        "class BetterCursor:",
        "def _advance(self):",
        "self._row = 0",
        "raise StopIteration",
        "if self._row <= len(self._text):",
        "self._text = text",
        "self._col = 0",
        "self._row += 1",
        "return self._text[self._row][self._col]",
        "if self._col == len(self._text[self._row]):"
      ],
      "solutions": [
        [
          [10, 0],
          [8, 1],
          [7, 2],
          [12, 2],
          [15, 2],
          [9, 1],
          [6, 2],
          [3, 2],
          [13, 3],
          [18, 2],
          [11, 1],
          [5, 2],
          [1, 3],
          [19, 3],
          [16, 4],
          [17, 4]
        ],
        [
          [10, 0],
          [8, 1],
          [7, 2],
          [12, 2],
          [15, 2],
          [9, 1],
          [6, 2],
          [3, 2],
          [13, 3],
          [18, 2],
          [11, 1],
          [5, 2],
          [1, 3],
          [19, 3],
          [17, 4],
          [16, 4]
        ],
        [
          [10, 0],
          [8, 1],
          [7, 2],
          [15, 2],
          [12, 2],
          [9, 1],
          [6, 2],
          [3, 2],
          [13, 3],
          [18, 2],
          [11, 1],
          [5, 2],
          [1, 3],
          [19, 3],
          [16, 4],
          [17, 4]
        ],
        [
          [10, 0],
          [8, 1],
          [7, 2],
          [15, 2],
          [12, 2],
          [9, 1],
          [6, 2],
          [3, 2],
          [13, 3],
          [18, 2],
          [11, 1],
          [5, 2],
          [1, 3],
          [19, 3],
          [17, 4],
          [16, 4]
        ],
        [
          [10, 0],
          [8, 1],
          [12, 2],
          [7, 2],
          [15, 2],
          [9, 1],
          [6, 2],
          [3, 2],
          [13, 3],
          [18, 2],
          [11, 1],
          [5, 2],
          [1, 3],
          [19, 3],
          [16, 4],
          [17, 4]
        ],
        [
          [10, 0],
          [8, 1],
          [12, 2],
          [7, 2],
          [15, 2],
          [9, 1],
          [6, 2],
          [3, 2],
          [13, 3],
          [18, 2],
          [11, 1],
          [5, 2],
          [1, 3],
          [19, 3],
          [17, 4],
          [16, 4]
        ],
        [
          [10, 0],
          [8, 1],
          [12, 2],
          [15, 2],
          [7, 2],
          [9, 1],
          [6, 2],
          [3, 2],
          [13, 3],
          [18, 2],
          [11, 1],
          [5, 2],
          [1, 3],
          [19, 3],
          [16, 4],
          [17, 4]
        ],
        [
          [10, 0],
          [8, 1],
          [12, 2],
          [15, 2],
          [7, 2],
          [9, 1],
          [6, 2],
          [3, 2],
          [13, 3],
          [18, 2],
          [11, 1],
          [5, 2],
          [1, 3],
          [19, 3],
          [17, 4],
          [16, 4]
        ],
        [
          [10, 0],
          [8, 1],
          [15, 2],
          [7, 2],
          [12, 2],
          [9, 1],
          [6, 2],
          [3, 2],
          [13, 3],
          [18, 2],
          [11, 1],
          [5, 2],
          [1, 3],
          [19, 3],
          [16, 4],
          [17, 4]
        ],
        [
          [10, 0],
          [8, 1],
          [15, 2],
          [7, 2],
          [12, 2],
          [9, 1],
          [6, 2],
          [3, 2],
          [13, 3],
          [18, 2],
          [11, 1],
          [5, 2],
          [1, 3],
          [19, 3],
          [17, 4],
          [16, 4]
        ],
        [
          [10, 0],
          [8, 1],
          [15, 2],
          [12, 2],
          [7, 2],
          [9, 1],
          [6, 2],
          [3, 2],
          [13, 3],
          [18, 2],
          [11, 1],
          [5, 2],
          [1, 3],
          [19, 3],
          [16, 4],
          [17, 4]
        ],
        [
          [10, 0],
          [8, 1],
          [15, 2],
          [12, 2],
          [7, 2],
          [9, 1],
          [6, 2],
          [3, 2],
          [13, 3],
          [18, 2],
          [11, 1],
          [5, 2],
          [1, 3],
          [19, 3],
          [17, 4],
          [16, 4]
        ]
      ],
      "explanation": "**Distractors.** `return StopIteration` **returns** the exception class as if it were a character, so the `for` loop would never end; the protocol requires `raise StopIteration` *(Book, Sec. 9.4, p. 76)*. `return self._text[self._col][self._row]` swaps the indices: the row selects the string, the column the character in it. `if self._row <= len(self._text):` would also advance when the row is already past the last string, and then `self._text[self._row]` raises an `IndexError`. **Order.** `__next__` calls `_advance()` **first**: this is why the cursor starts at column `-1`, so that the first step reaches character 0 (the design of the book's exercise \"An Even Better Cursor\", *Sec. 9.6, p. 79*). After advancing it checks for the end, and only then returns a character. In `_advance`, the column is increased before it is compared with the length of the current string; the reset of the row and column happens inside the inner `if`. **Accepted alternatives:** the three assignments in `__init__` may stand in any order; `self._row += 1` and `self._col = 0` may be swapped. *(Week06/coding/cursor.py, lines 9–27.)*"
    },
    {
      "type": "parsons",
      "points": 15,
      "language": "java",
      "prompt": "Reconstruct the rest of the method `main` of our Java class `VirtualMachine` (Week 13, Example 35). Given: the method header, the assertion, the choice of `reader`, and the reading loop, which has filled `List<Integer> programList` with the program and closed the scanner. In the lecture file, the reading loop stands between the writer part and the array part; here it is left out, so the writer part comes first. Keep the order of the lecture file: writer, array, virtual machine. Braces are separate lines, `} else {` is one line; indentation is shown but not graded. Leave out the lines that do not belong to the method.",
      "description": [
        "`main` writes the result to standard output if the second command-line argument is `-`, otherwise to the file with that name",
        "it copies the program from the list into an array of exactly the right size",
        "it creates a virtual machine, loads the program, runs it, shows the registers and memory in the chosen output, and finally closes the output"
      ],
      "lines": [
        "writer = new OutputStreamWriter(System.in);",
        "Writer writer;",
        "}",
        "writer = new OutputStreamWriter(System.out);",
        "if (args[1].equals(\"-\")) {",
        "int[] program;",
        "}",
        "} else {",
        "for (int i = 0; i < programList.size(); i++) {",
        "VirtualMachine vm = new VirtualMachine();",
        "writer = new FileWriter(args[1]);",
        "vm.show(writer);",
        "program[i] = programList.get(i);",
        "}",
        "vm.initialize(program);",
        "vm.run();",
        "writer.close();",
        "VirtualMachine.run();",
        "program = new int[programList.size()];",
        "for (int i = 0; i <= programList.size(); i++) {"
      ],
      "solutions": [
        [
          [2, 1],
          [5, 1],
          [4, 2],
          [8, 1],
          [11, 2],
          [3, 1],
          [6, 1],
          [19, 1],
          [9, 1],
          [13, 2],
          [7, 1],
          [10, 1],
          [15, 1],
          [16, 1],
          [12, 1],
          [17, 1],
          [14, 0]
        ],
        [
          [2, 1],
          [5, 1],
          [4, 2],
          [8, 1],
          [11, 2],
          [3, 1],
          [6, 1],
          [19, 1],
          [9, 1],
          [13, 2],
          [14, 1],
          [10, 1],
          [15, 1],
          [16, 1],
          [12, 1],
          [17, 1],
          [7, 0]
        ],
        [
          [2, 1],
          [5, 1],
          [4, 2],
          [8, 1],
          [11, 2],
          [7, 1],
          [6, 1],
          [19, 1],
          [9, 1],
          [13, 2],
          [3, 1],
          [10, 1],
          [15, 1],
          [16, 1],
          [12, 1],
          [17, 1],
          [14, 0]
        ],
        [
          [2, 1],
          [5, 1],
          [4, 2],
          [8, 1],
          [11, 2],
          [7, 1],
          [6, 1],
          [19, 1],
          [9, 1],
          [13, 2],
          [14, 1],
          [10, 1],
          [15, 1],
          [16, 1],
          [12, 1],
          [17, 1],
          [3, 0]
        ],
        [
          [2, 1],
          [5, 1],
          [4, 2],
          [8, 1],
          [11, 2],
          [14, 1],
          [6, 1],
          [19, 1],
          [9, 1],
          [13, 2],
          [3, 1],
          [10, 1],
          [15, 1],
          [16, 1],
          [12, 1],
          [17, 1],
          [7, 0]
        ],
        [
          [2, 1],
          [5, 1],
          [4, 2],
          [8, 1],
          [11, 2],
          [14, 1],
          [6, 1],
          [19, 1],
          [9, 1],
          [13, 2],
          [7, 1],
          [10, 1],
          [15, 1],
          [16, 1],
          [12, 1],
          [17, 1],
          [3, 0]
        ]
      ],
      "explanation": "**Distractors.** `new OutputStreamWriter(System.in)` does not compile: `System.in` is an `InputStream`, but an `OutputStreamWriter` needs an `OutputStream` such as `System.out`. `i <= programList.size()` runs one step too far: `programList.get(size)` throws an `IndexOutOfBoundsException` (indices go from 0 to size − 1). `VirtualMachine.run();` calls `run` on the **class**, but `run` is an instance method that uses the fields of one VM (`ram`, `registers`, `instructionPointer`); it must be called on the object `vm`. **Order.** `writer` is declared before the `if`/`else` that assigns it in both branches. The array is declared, created with the list's size, and then filled in the `for` loop. The VM must be created before it is initialized; `initialize` needs the filled array; `run` executes the program; `show` prints the final state into `writer`; `writer.close()` comes last, because it flushes the buffered output and releases the file. The last `}` closes the method. **Accepted alternatives:** the three `}` lines are interchangeable. *(Week13/coding/java/vm/VirtualMachine.java, lines 128–133 and 146–157.)*"
    }
  ]
});
