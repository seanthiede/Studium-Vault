QUIZ.register({
  "kind": "exam",
  "title": "Practice Exam 10",
  "durationMinutes": 90,
  "questions": [
    {
      "type": "single",
      "points": 2,
      "prompt": "According to the book, which two problems was object-oriented programming invented to solve?",
      "options": [
        "How to make programs run faster, and how to make them use less memory",
        "How to share code between programming languages, and how to save objects to files",
        "What a natural way is to represent real-world \"things\" in code, and how to organize code so that it is easier to understand, test and extend",
        "How to check types before a program runs, and how to avoid global variables",
        "None of the others"
      ],
      "answer": 2,
      "explanation": "**(c)**: \"Historically, object-oriented programming (OOP) was invented to solve two problems: 1. What is a natural way to represent real-world 'things' in code? 2. How can we organize code to make it easier to understand, test, and extend?\" *(Book, Ch. 2 introduction, p. 7)*. (a) is not mentioned; our dictionary-based objects are, if anything, slower than plain functions, because every call searches the class chain. (b) mixes in persistence (Ch. 16), where saving objects is a problem of its own. (d) describes static typing and scoping, not OOP. (e) is wrong because (c) is correct."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about objects and classes (Ch. 2, Week 01) and about testing (Ch. 6) are true?",
      "statements": [
        {
          "text": "In Week 01 `shapes_liskov.py`, `resize(square)` fails because `Square.set_width` also changes the height, so the check `some_rectangle.height == 100` fails.",
          "answer": true,
          "explanation": "`resize` calls `set_height(100)`, then `set_width(500)`, and asserts that the height is still 100. `Square.set_width` sets **both** sides, so the height becomes 500 and the assertion fails. A `Square` therefore cannot be used wherever a `Rectangle` is expected: it violates the Liskov Substitution Principle (Week 01)."
        },
        {
          "text": "A Ch. 2 exercise says that Python's `type` tells whether an object inherits from a type directly or indirectly, while `isinstance` reports its most specific type.",
          "answer": false,
          "explanation": "It is the other way round: \"Python `type` method reports the most specific type of an object, while `isinstance` determines whether an object inherits from a type either directly or indirectly.\" *(Book, Sec. 2.6, exercise \"Reporting Type\", p. 16)*."
        },
        {
          "text": "An assertion is a Boolean expression that must be true at a certain point in a program.",
          "answer": true,
          "explanation": "This is the book's definition: \"A Boolean expression that must be true at a certain point in a program. Assertions may be built into the language or provided as functions.\" *(Book, Glossary, p. 304)*. In our test runner, a failed assertion makes a test **fail** rather than produce an error *(Sec. 6.1, p. 45)*."
        },
        {
          "text": "In Week 01 `func_obj.py`, `alias = example` calls `example` and stores its result in `alias`.",
          "answer": false,
          "explanation": "Without parentheses nothing is called: `alias` becomes a second name for the **function object** `example`. Only `alias()` calls it and prints `in example` (Week 01 `func_obj.py`). Functions are objects that can be stored in variables and dictionaries *(Book, Sec. 6.1, p. 43)*."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "How does our interpreter (Weeks 02–04) read a program such as `example.mth`?",
      "options": [
        "With `json.load`: the file contains the program as nested JSON lists in prefix notation",
        "With a hand-written parser that reads the file character by character",
        "With Python's built-in `eval`, which runs each line as Python code",
        "With `pickle.load`, because the program was saved by our persistence framework",
        "None of the others"
      ],
      "answer": 0,
      "explanation": "**(a)**: `main` opens the file given on the command line and calls `program = json.load(f)`, then evaluates the result with `do` (Weeks 02–04 `interpreter.py`; *Book, Sec. 7.1, p. 53*). `example.mth` contains e.g. `[\"seq\", [\"set\", \"a\", [\"add\", 2, 4]], [\"get\", \"a\"], [\"set\", \"b\", 12]]` (Week 03). Using JSON means we need no parser of our own: the nested lists already are the program's tree. (b) is the part that real languages need (\"a parser that translates the source code into a data structure\", *p. 51*), but JSON does it for us. (c) is wrong: `eval` is Python's built-in, and the reason our evaluator is called `do`. (d) is wrong: `pickle` (Ch. 16) is a binary Python-specific format; `.mth` files are text. (e) is wrong because (a) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Our Week 04 interpreter uses dynamic scoping. What is a consequence of this?",
      "options": [
        "A function can only see its own parameters, never global variables",
        "Variables are looked up in the frame in which the function was defined",
        "Every variable must be declared with `global` or `nonlocal`",
        "A function can read the variables of the function that called it, because all active frames are searched",
        "None of the others"
      ],
      "answer": 3,
      "explanation": "**(d)**: \"Searching through all active stack frames for a variable is called dynamic scoping\" *(Book, Sec. 8.2, box \"Scoping Rules\", p. 61)*. `env_get` loops over `reversed(envs)`, so if no frame of the called function has the name, the caller's frame is searched next, then its caller's, and finally the global frame (Week 04 `interpreter.py`). (a) is wrong: the global frame `envs[0]` is searched as well. (b) describes **lexical scoping**, which \"figures out what a variable name refers to based on the structure of the program text\" *(same box)*, as Python does. (c) is Python's syntax for assigning to outer variables; our language has no declarations at all. (e) is wrong because (d) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "What is a decorator?",
      "options": [
        "An object with `__enter__` and `__exit__` that is used in a `with` statement",
        "A function that is applied to another function when that function is defined, to change its behavior",
        "An object that replaces a function during a test and records how it was called",
        "A function defined inside another function that keeps the variables of the outer function alive",
        "None of the others"
      ],
      "answer": 1,
      "explanation": "**(b)**: a decorator is \"a function A that can be applied to another function B when function B is being defined to change its behavior in some way\" *(Book, Glossary, p. 309)*. `@wrap` above `def original(...)` means `original = wrap(original)` *(Sec. 9.3, p. 75)*. (a) is a **context manager** *(Sec. 9.2, p. 72)*. (c) is a **mock object** *(Sec. 9.1, p. 69)*. (d) is a **closure** (Ch. 8); decorators usually *use* a closure for the wrapped function `_inner`, but a closure is not a decorator. (e) is wrong because (b) is correct."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about our interpreter and about closures (Ch. 7 and Ch. 8) are true?",
      "statements": [
        {
          "text": "Each call of the lecture's `cumulative_mean()` creates a new list `data`, so two functions created by two calls compute independent means.",
          "answer": true,
          "explanation": "`cumulative_mean()` creates `data = []` and the inner function `mean`, and returns `mean`, which captures this list. A second call runs the body again and creates a second list (Week 04, slide 6; closures: *Book, Sec. 8.3, p. 62*)."
        },
        {
          "text": "An exercise of Ch. 7 asks how many of the interpreter's assertions could be implemented as type hints instead.",
          "answer": true,
          "explanation": "Exercise \"Internal Checks\": defensive programming puts checks such as our `assert len(args) == 2` into the code. \"1. What other assertions could we add to this code? 2. How many of these checks can be implemented as type hints instead?\" *(Book, Sec. 7.5, p. 58)*."
        },
        {
          "text": "Our Week 04 interpreter keeps functions in a separate function table, apart from the stack frames that hold the variables.",
          "answer": false,
          "explanation": "A function value `[\"func\", params, body]` is stored with `set` in a stack frame like any other value, and `do_call` finds it with `env_get(envs, func_name)` (Week 04 `interpreter.py`). Functions and variables share one namespace: \"functions are just data\" *(Book, Ch. 8, p. 59)*."
        },
        {
          "text": "In `[\"call\", \"same\", 3]`, `do_call` evaluates the first argument `\"same\"` like any other argument.",
          "answer": false,
          "explanation": "`do_call` takes `func_name = args[0]` as a **name** and looks it up with `env_get`; only the remaining arguments are evaluated: `values = [do(envs, a) for a in args[1:]]` (Week 04 `interpreter.py`; *Book, Sec. 8.2, p. 61*)."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In Week 06 `args_kwargs.py`, the function is defined as `def add_from_dict(**vars_to_vals)`. What is `vars_to_vals` inside the function when it is called as `add_from_dict(a=1, b=2)`?",
      "options": [
        "A tuple `(1, 2)` with the values",
        "A list of the pairs `(\"a\", 1)` and `(\"b\", 2)`",
        "A dictionary `{\"a\": 1, \"b\": 2}` from the argument names to their values",
        "A set `{\"a\", \"b\"}` with the argument names",
        "None of the others"
      ],
      "answer": 2,
      "explanation": "**(c)**: `**name` in a parameter list collects all keyword arguments into a **dictionary** from names to values; the function sums `vars_to_vals.values()` (Week 06 `args_kwargs.py`). The book's `Fake.__call__(self, *args, **kwargs)` uses the same mechanism so that the mock accepts any arguments *(Book, Sec. 9.1, p. 70)*. (a) is what a `*numbers` parameter receives: a **tuple** of the positional arguments, as in `add(*numbers)` in the same file. (b) is what `vars_to_vals.items()` would give, not the parameter itself. (d) loses the values. (e) is wrong because (c) is correct."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about protocols, closures and mocks (Ch. 9, Week 06) are true?",
      "statements": [
        {
          "text": "In the book's `NaiveIterator`, a second `for` loop over the same object starts again from the beginning, because `__iter__` resets the row and column.",
          "answer": true,
          "explanation": "`__iter__` sets `self._row, self._col = 0, -1` and returns `self` *(Book, Sec. 9.4, p. 76)*. A new loop therefore restarts; what breaks is a **nested** loop over the same object, because both loops share this one position. `BetterCursor` fixes that with a separate cursor per loop."
        },
        {
          "text": "The book's `logging(func, label)` shows that a closure can pass extra arguments to a wrapper when the wrapped function is created.",
          "answer": true,
          "explanation": "\"Using a closure also gives us a way to pass extra arguments when we create the wrapped function\": `original = logging(original, \"call\")` returns `_inner`, which remembers `label` *(Book, Sec. 9.3, pp. 74–75)*."
        },
        {
          "text": "In Week 06 `logging.py`, after `log_warning_function = counter`, `process_dataset` still calls the original printing function, because it was defined before the replacement.",
          "answer": false,
          "explanation": "`process_dataset` looks up the global name `log_warning_function` each time it runs, so after the assignment it calls the `Counter` object: for the bad dataset `counter.num_of_calls` goes from 0 to 1 (Week 06 `logging.py`). \"Python looks up the function associated with that name at the time of call\" *(Book, Sec. 9.3, p. 73)*."
        },
        {
          "text": "A `StopIteration` raised by `__next__` is reported to the user as an error by the `for` loop.",
          "answer": false,
          "explanation": "`StopIteration` is the iterator protocol's normal signal that \"there are no more values to return\"; the `for` loop catches it and simply ends *(Book, Sec. 9.4, p. 76)*. This is why `Stack.__next__` translates the `IndexError` of an empty list into `StopIteration` (Week 06 `stack.py`)."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "An exercise of Ch. 10 numbers the manifests `00000001.csv`, `00000002.csv`, … instead of timestamping them. Why does this not solve the time of check/time of use problem?",
      "options": [
        "Because sequence numbers overflow after 99,999,999 backups",
        "Because two users can both check which number is free before either of them creates the file, and then both use the same number",
        "Because numbered files cannot be sorted",
        "Because the numbers do not say when a backup was made, so a snapshot can no longer be restored",
        "None of the others"
      ],
      "answer": 1,
      "explanation": "**(b)**: the exercise \"Sequencing Backups\" asks exactly this question *(Book, Sec. 10.6, p. 88)*. The book's description of the race applies unchanged: \"If two users run the backup tool at the same time, they will both see that there isn't a file (yet) with the current timestamp, so they will both try to create the first one\" *(Sec. 10.3, box \"Time of Check/Time of Use\", p. 85)*. The check (which number is next?) and the use (create that file) are still two separate steps; only atomic operations, e.g. with file locking, fix that. (The book leaves the answer to the reader; this explanation applies its TOCTOU argument.) (a) is a capacity limit, not a race. (c) is wrong: zero-padded numbers sort correctly. (d) is wrong: restoring needs the manifest's file names and hashes, not the time. (e) is wrong because (b) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "How does `_write_manifest` of the Week 08 Python `LocalArchiver` write the manifest file?",
      "options": [
        "It saves the list of tuples with `json.dump`",
        "It prints one f-string `f\"{filename},{hashcode}\"` per entry and no header",
        "It writes the header row `[\"filename\", \"hashcode\"]` with `csv.writer(...).writerow` and then all entries at once with `writerows(manifest)`",
        "It saves the manifest with `pickle.dump` so that the tuples can be restored exactly",
        "None of the others"
      ],
      "answer": 2,
      "explanation": "**(c)**: `with open(manifest_path, \"w\") as raw:`, `writer = csv.writer(raw)`, `writer.writerow([\"filename\", \"hashcode\"])`, `writer.writerows(manifest)`; every `(filename, hashcode)` tuple becomes one CSV line (Week 08 `local_backup.py`). The file is `<timestamp>.csv` in the backup directory. The book does the same with the header `[\"filename\", \"hash\"]` *(Book, Sec. 10.3, p. 85)*. (a) and (d) are formats from Ch. 16; the manifest is CSV. (b) is roughly what the **Java** `writeManifest` does (one `writer.write(...)` per entry), but Java also writes the header line `filename,hashcode`. (e) is wrong because (c) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Why can `Archiver.backup()` in our Java archiver call `FileHasher.hashAll(this.sourcePath)` without creating a `FileHasher` object first?",
      "options": [
        "Java creates a `FileHasher` object automatically the first time the class is used",
        "`FileHasher` is an abstract class",
        "`Archiver` is a child class of `FileHasher`",
        "`hashAll` is declared `private`, so it belongs to the class",
        "None of the others"
      ],
      "answer": 4,
      "explanation": "**(e)**: `hashAll` (like `hashFile`) is declared `public static List<FileEntry> hashAll(Path root)` (Week 09 `FileHasher.java`). A **static** method belongs to the class, not to an object, so it is called with the class name. Python's counterpart is a plain module function `hash_all` or a `@staticmethod`. (a) is made up: Java never creates objects implicitly. (b) is wrong: `FileHasher` is an ordinary class, and an abstract class could not be instantiated anyway. (c) is wrong: `Archiver` has no parent class besides `Object`; `LocalArchiver extends Archiver`. (d) is wrong twice: `hashAll` is `public`, and `private` controls visibility, not whether a method needs an object."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about the Java version of our archiver (Weeks 08–09) are true?",
      "statements": [
        {
          "text": "`MessageDigest.getInstance(\"SHA-256\")` can throw the checked `NoSuchAlgorithmException`, so `hashFile` must catch it or declare it with `throws`.",
          "answer": true,
          "explanation": "`hashFile` catches it together with the `IOException` of `Files.readAllBytes` in one multi-catch: `catch (IOException | NoSuchAlgorithmException e)`, prints the stack trace and returns `null` (Week 09 `FileHasher.java`)."
        },
        {
          "text": "`Files.copy(source, target)` overwrites an existing target file by default.",
          "answer": false,
          "explanation": "Without the option `StandardCopyOption.REPLACE_EXISTING`, `Files.copy` throws a `FileAlreadyExistsException` (an `IOException`) if the target exists (Java API). `copyFiles` avoids this with `if (!Files.exists(backupFilePath))`; it would not want to copy anyway, because a `<hash>.bck` that exists already holds this content (Week 09 `LocalArchiver.java`)."
        },
        {
          "text": "Two `FileEntry` objects with the same file name and the same hash are equal according to `==`.",
          "answer": false,
          "explanation": "For objects, `==` compares **references**: it is true only for the same object. `FileEntry` has only private fields and two getters and does not override `equals` (Week 09 `FileEntry.java`), so not even `equals` would compare the contents."
        },
        {
          "text": "`Hex.encodeHexString(hashBytes).substring(0, HASH_LEN)` in Java gives the same result as `sha256(data).hexdigest()[:HASH_LEN]` in Python.",
          "answer": true,
          "explanation": "Both turn the SHA-256 digest into lowercase hex digits and keep the first `HASH_LEN = 16` of them (Week 09 `FileHasher.java`, Week 07 `hash_one.py`; *Book, Sec. 10.1, p. 82*). `substring(0, n)` corresponds to the slice `[:n]`."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "When `SaveAlias` meets an object for the second time, it writes a line like `alias:12345678:` with a trailing colon. Why is the colon there?",
      "options": [
        "It marks the end of the line for `readline`",
        "So that the line has three fields (type, ID and an empty value) like every other line, which `LoadAlias.load` checks after `split(\":\", maxsplit=2)`",
        "It tells the loader that another alias follows on the next line",
        "It is required by the CSV format",
        "None of the others"
      ],
      "answer": 1,
      "explanation": "**(b)**: since aliasing was added, every line has the form `type:id:value`, e.g. `list:4484025600:1`. `LoadAlias.load` splits with `line.split(\":\", maxsplit=2)` and asserts `len(fields) == 3`; for `alias:12345678:` this gives `[\"alias\", \"12345678\", \"\"]`. Without the colon there would only be two fields and the assertion would fail *(Book, Sec. 16.3, p. 151)*. The book asks this as the exercise \"Dangling Colon\" *(Sec. 16.5, p. 154)*; the answer follows from the code. (a) is wrong: `readline` stops at the newline character. (c) is made up: aliases are not chained. (d) is wrong: the format uses `:` and is not CSV (CSV is the manifest format of Ch. 10). (e) is wrong because (b) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In Week 09 `recipe.py`, the pickle file is opened with mode `\"wb\"`, but the JSON file with mode `\"w\"`. Why?",
      "options": [
        "JSON files need no mode, so `\"w\"` is ignored",
        "`\"wb\"` appends to the file, which pickle requires",
        "Pickle files are compressed and must be decompressed with `\"b\"`",
        "`pickle.dump` writes bytes (a binary, Python-specific format), while `json.dump` writes text",
        "None of the others"
      ],
      "answer": 3,
      "explanation": "**(d)**: `pickle` saves objects \"in a Python-specific way\", as bytes, so the file must be opened in binary mode (`\"wb\"` / `\"rb\"`). `json` saves data \"as text formatted like JavaScript objects\", so text mode is right (Week 09 `recipe.py`; *Book, Ch. 16 introduction, p. 145*). Text mode would encode and translate line endings, which binary data must not undergo *(Sec. 17.4, p. 159)*. (a) is wrong: every `open` has a mode; `\"w\"` truncates and writes text. (b) confuses `b` (binary) with `a` (append). (c) is made up: `b` has nothing to do with compression. (e) is wrong because (d) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "How do you set one particular bit of a value to 1 without changing any of the other bits?",
      "options": [
        "Combine the value with `|` and a mask in which only that bit is 1",
        "Combine the value with `&` and a mask in which only that bit is 0",
        "Combine the value with `^` and a mask in which all bits are 1",
        "Shift the value left by the position of the bit",
        "None of the others"
      ],
      "answer": 0,
      "explanation": "**(a)**: \"To set a particular bit to 1, create a value in which that bit is 1 and the rest are 0. When this is or'd with a value, the bit we set is guaranteed to come out 1; the other bits will be left as they are.\" *(Book, Sec. 17.2, pp. 156–157)*. (b) is the recipe for setting a bit to **0** (e.g. `val & ~0x0100`) *(p. 157)*. (c) flips **every** bit, because `^` gives 1 where the bits differ. (d) moves all bits and multiplies the value by a power of 2 *(p. 157)*. (e) is wrong because (a) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "While debugging a loop that runs 10,000 times, you only want the debugger to pause when `i == 9876`. Which tool do you use?",
      "options": [
        "A profiler",
        "A temporary breakpoint that is removed after it has been hit once",
        "An `assert i != 9876` statement",
        "A conditional breakpoint",
        "None of the others"
      ],
      "answer": 3,
      "explanation": "**(d)**: a conditional breakpoint pauses execution only when its condition (here `i == 9876`) is true, so the debugger skips the other 9,875 iterations; when it pauses, you can inspect the variables and the call stack. (a) measures where time and memory go; it does not pause the program. (b) pauses at the **first** hit, i.e. at `i == 0`. (c) does not pause: it raises an `AssertionError` and ends the program. (e) is wrong because (d) is correct. *Note: the material of the Week 05 guest lecture on debugging and profiling is not in the vault, and the book has no chapter on it. This question tests general debugging knowledge of the kind the 2025 exam asked about.*"
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about our persistence framework (Week 10) and about binary data (Ch. 17) are true?",
      "statements": [
        {
          "text": "The lecture's `LoadObject.load` finds the method for a line by building the name `\"load_\" + typename` and fetching it with `getattr`.",
          "answer": true,
          "explanation": "`method_name = \"load_\" + typename`, `assert hasattr(self, method_name)`, `load_method = getattr(self, method_name)`, `return load_method(value)` (Week 10 `persistence_ocp.py`; *Book, Sec. 16.2, pp. 149–150*). A new type only needs a new `load_<type>` method (Open-Closed Principle)."
        },
        {
          "text": "With the format `\"3i\"`, `struct` packs three integers of 3 bytes each.",
          "answer": false,
          "explanation": "A count in front of a format repeats it: \"the format `3i` means 'three integers'\", each 32 bits = 4 bytes, so 12 bytes in total *(Book, Sec. 17.4, p. 161)*."
        },
        {
          "text": "`0xF7` and `0b11110111` are the same number, 247.",
          "answer": true,
          "explanation": "\"`0xF7` is (15 × 16) + 7 or 247 base 10 … for example, `0xF7` is `0b11110111`\": each hex digit stands for four bits, so two hex digits are exactly one byte *(Book, Sec. 17.1, p. 156)*."
        },
        {
          "text": "The lecture's `LoadObject.load_dict` reads the value of each pair first and then its key.",
          "answer": false,
          "explanation": "`save_dict` writes `dict:N` and then, for each pair, the key and then the value; `load_dict` reads them in the same order: `dict_key = self.load()`, `dict_value = self.load()`, `output[dict_key] = dict_value` (Week 10 `persistence_ocp.py`)."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Why does the book pack the `Experiment` records as strings with null bytes between the fields instead of using the binary techniques of Ch. 17?",
      "options": [
        "Because strings are packed faster than integers",
        "Because `struct` cannot pack timestamps",
        "To make the tests and the sample output a little more readable",
        "Because null bytes take no space on disk",
        "None of the others"
      ],
      "answer": 2,
      "explanation": "**(c)**: \"We could have used the techniques of Chapter 17, but to make our test and sample output a little more readable, we will pack numbers as strings with a null byte `\\0` between each string\" *(Book, Sec. 18.2, p. 168)*. (a) is wrong: Ch. 17 says the opposite, binary is faster because no conversion from text is needed *(p. 159)*. (b) is wrong: a timestamp is just a number, which `struct` packs easily. (d) is wrong: a null byte is a whole byte; the book even pads records with them up to `RECORD_LEN`. The lecture's `BasicRec` does use Ch. 17: a 4-byte length header plus UTF-8 bytes (Week 11 `record.py`). (e) is wrong because (c) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In Week 11 `test_dict_database.py`, where do the arguments of `test_add_get(db, exp1)` come from?",
      "options": [
        "pytest calls the fixture functions whose names match the parameters (`db`, `exp1`) and passes their return values",
        "The test reads them from global variables named `db` and `exp1`",
        "pytest creates one database at the start and passes the same object to every test in the file",
        "pyfakefs creates them as files in memory",
        "None of the others"
      ],
      "answer": 0,
      "explanation": "**(a)**: `db` and `exp1` are functions decorated with `@pytest.fixture` that return `DictDatabase(BasicRec.key)` and `BasicRec(\"exp1\", [1, 2])`. pytest matches the test's parameter names to the fixtures, calls them and passes the results (Week 11 `test_dict_database.py`); the book's `fs` fixture of pyfakefs is used the same way *(Book, Sec. 10.2, p. 83)*. (b) is wrong: the fixtures are functions, not global data. (c) is wrong: by default a fixture is called again for every test, so each test gets a fresh, empty database; otherwise `test_empty_db` could depend on the order of the tests. (d) is wrong: pyfakefs fakes the filesystem; `DictDatabase` keeps everything in memory anyway. (e) is wrong because (a) is correct."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about the Week 11 tests (Ch. 18) and about the book's assembler (Ch. 25) are true?",
      "statements": [
        {
          "text": "`test_add_get` passes although `BasicRec` defines no `__eq__`, because `DictDatabase` returns the very object that was added.",
          "answer": true,
          "explanation": "Without `__eq__`, `==` falls back to identity. `add` stores the record object itself in `self._data`, and `get` returns that same object, so `db.get(\"exp1\") == exp1` is true (Week 11 `dict_database.py`, `record.py`). A database that unpacks records from a file would return a **new** object, and the same test would fail."
        },
        {
          "text": "In the book's assembler, arrays are declared after a line `.data` as `label: number`, and their storage is allocated directly after the program's instructions.",
          "answer": true,
          "explanation": "\"We will allocate storage for arrays at the end of the program by using `.data` on a line of its own to mark the start of the data section and then `label: number` to give a region a name and allocate some storage space\"; `base_of_data = len(instructions)` *(Book, Sec. 25.4, pp. 251–252)*. The lecture's assembler has no `.data` (Week 12)."
        },
        {
          "text": "To compile `ldc R2 @array`, the book's assembler replaces `@array` with the address that `_add_allocations` stored for this label.",
          "answer": true,
          "explanation": "`_add_allocations` puts each array label into the same `labels` dictionary as the code labels (`labels[lbl] = base_of_data`), and `_val` looks up a token starting with `@` in it *(Book, Sec. 25.3, p. 250; Sec. 25.4, p. 252)*. \"no other changes are needed to either compilation or execution\"; the VM does not know about arrays at all *(pp. 250, 252)*."
        },
        {
          "text": "In our assemblers, a line is a label definition if it starts with `@`.",
          "answer": false,
          "explanation": "A label **definition** ends with a colon: `_is_label` returns `line.endswith(\":\")` *(Book, Sec. 25.3, p. 249; Week 12 `assembler.py`)*. `@` marks a label **reference** in an operand in the book (`bne R2 @loop`); the lecture's assembler writes references without `@` (`bne R2 loop`)."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "What does `final` mean in `private final int COLUMNS = 4;` of the Week 13 Java `VirtualMachine`?",
      "options": [
        "The field is shared by all `VirtualMachine` objects",
        "Subclasses cannot override the field",
        "The field can only be read inside the method `show`",
        "The value is fixed when the program is compiled and cannot be printed",
        "None of the others"
      ],
      "answer": 4,
      "explanation": "**(e)**: a `final` field can be assigned only once; after `COLUMNS = 4` it can never be changed. Together with `private` it is a constant of the class that only `show` uses (Week 13 `VirtualMachine.java`). Python has no such keyword: `COLUMNS = 4` in `vm.py` is a constant only by convention (and `mypy` can check `Final`). (a) is what `static` means; `Architecture` uses `public static final` for the shared constants `NUM_REG`, `RAM_LEN`, `OP_MASK`, … (b) is wrong: fields are never overridden in Java; `final` on a **method** forbids overriding, on a **class** subclassing. (c) is wrong: `private` makes the field visible in the whole class; Java has no method-level visibility for fields. (d) is made up."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "How does `_combine` in our assembler put the op code and the operands into one instruction?",
      "options": [
        "It adds them: `result = code + arg0 + arg1`",
        "It packs them with `struct.pack(\"3B\", ...)`",
        "For each value, it shifts the result left by one byte and ORs the value in; `_compile` passes the operands in reverse order and the op code last, so the op code ends up in the lowest byte",
        "It writes the op code and the operands into three separate words of memory",
        "None of the others"
      ],
      "answer": 2,
      "explanation": "**(c)**: `result = 0`, then `for a in args: result <<= OP_SHIFT; result |= a` (Week 12 `assembler.py`; *Book, Sec. 25.3, p. 250*). For `ldc R0 99` `_compile` calls `self._combine(self._val(args[1], labels), self._reg(args[0]), code)`: the value lands in the highest byte, the op code in the lowest. \"Combining op codes and operands into a single value is the reverse of the unpacking done by the virtual machine\" *(p. 250)*: `fetch` takes the op code first with `& OP_MASK`, then shifts right. (a) would mix the three numbers up (e.g. 2 + 0 + 99 = 101). (b) is the Ch. 17 tool, but our instructions are integers, not `bytes`. (d) is wrong: an instruction is **one** word of 3 bytes *(Sec. 25.1, p. 244)*. (e) is wrong because (c) is correct."
    },
    {
      "type": "parsons",
      "points": 16,
      "language": "python",
      "prompt": "Reconstruct the abstract base class `Archiver` of the Week 08 Python archiver (`local_backup.py`). All imports (`ABC`, `abstractmethod`, `Path`, `List`, `Tuple`, `time`, `hash_all`) are given; the assertion in the constructor is left out. Keep the order of the lecture file: constructor, `backup`, `current_time`, `_write_manifest`, `_copy_files`. Arrange the lines with the correct indentation; leave out the lines that do not belong to the class.",
      "description": [
        "`Archiver` is an abstract base class: it cannot be instantiated as long as its two abstract steps `_write_manifest` and `_copy_files` are not implemented by a child class",
        "the constructor stores the source directory as a `Path`; `backup` hashes all files of the source directory, gets the current time, writes the manifest and then copies the files (template method)",
        "`current_time` belongs to the class and needs no object: it returns the current time in whole seconds as a string"
      ],
      "lines": [
        "time_str: str = time.time()",
        "def backup(self) -> None:",
        "pass",
        "pass",
        "class Archiver:",
        "def __init__(self, source_dir: str):",
        "def _write_manifest(self, timestamp: str, manifest: List[Tuple[str, str]]) -> None:",
        "def current_time(self) -> str:",
        "def _copy_files(self, manifest: List[Tuple[str, str]]) -> None:",
        "class Archiver(ABC):",
        "def current_time() -> str:",
        "@abstractmethod",
        "manifest: List[Tuple[str, str]] = hash_all(self._source_path)",
        "self._write_manifest(timestamp, manifest)",
        "self._source_path: Path = Path(source_dir)",
        "@abstractmethod",
        "self._copy_files(manifest)",
        "@staticmethod",
        "return f\"{time_str}\".split(\".\")[0]",
        "timestamp: str = Archiver.current_time()"
      ],
      "solutions": [
        [
          [10, 0],
          [6, 1],
          [15, 2],
          [2, 1],
          [13, 2],
          [20, 2],
          [14, 2],
          [17, 2],
          [18, 1],
          [11, 1],
          [1, 2],
          [19, 2],
          [12, 1],
          [7, 1],
          [3, 2],
          [16, 1],
          [9, 1],
          [4, 2]
        ],
        [
          [10, 0],
          [6, 1],
          [15, 2],
          [2, 1],
          [13, 2],
          [20, 2],
          [14, 2],
          [17, 2],
          [18, 1],
          [11, 1],
          [1, 2],
          [19, 2],
          [12, 1],
          [7, 1],
          [4, 2],
          [16, 1],
          [9, 1],
          [3, 2]
        ],
        [
          [10, 0],
          [6, 1],
          [15, 2],
          [2, 1],
          [13, 2],
          [20, 2],
          [14, 2],
          [17, 2],
          [18, 1],
          [11, 1],
          [1, 2],
          [19, 2],
          [16, 1],
          [7, 1],
          [3, 2],
          [12, 1],
          [9, 1],
          [4, 2]
        ],
        [
          [10, 0],
          [6, 1],
          [15, 2],
          [2, 1],
          [13, 2],
          [20, 2],
          [14, 2],
          [17, 2],
          [18, 1],
          [11, 1],
          [1, 2],
          [19, 2],
          [16, 1],
          [7, 1],
          [4, 2],
          [12, 1],
          [9, 1],
          [3, 2]
        ],
        [
          [10, 0],
          [6, 1],
          [15, 2],
          [2, 1],
          [20, 2],
          [13, 2],
          [14, 2],
          [17, 2],
          [18, 1],
          [11, 1],
          [1, 2],
          [19, 2],
          [12, 1],
          [7, 1],
          [3, 2],
          [16, 1],
          [9, 1],
          [4, 2]
        ],
        [
          [10, 0],
          [6, 1],
          [15, 2],
          [2, 1],
          [20, 2],
          [13, 2],
          [14, 2],
          [17, 2],
          [18, 1],
          [11, 1],
          [1, 2],
          [19, 2],
          [12, 1],
          [7, 1],
          [4, 2],
          [16, 1],
          [9, 1],
          [3, 2]
        ],
        [
          [10, 0],
          [6, 1],
          [15, 2],
          [2, 1],
          [20, 2],
          [13, 2],
          [14, 2],
          [17, 2],
          [18, 1],
          [11, 1],
          [1, 2],
          [19, 2],
          [16, 1],
          [7, 1],
          [3, 2],
          [12, 1],
          [9, 1],
          [4, 2]
        ],
        [
          [10, 0],
          [6, 1],
          [15, 2],
          [2, 1],
          [20, 2],
          [13, 2],
          [14, 2],
          [17, 2],
          [18, 1],
          [11, 1],
          [1, 2],
          [19, 2],
          [16, 1],
          [7, 1],
          [4, 2],
          [12, 1],
          [9, 1],
          [3, 2]
        ]
      ],
      "explanation": "**Distractors.** `class Archiver:` does not inherit from `ABC`; then `@abstractmethod` is not enforced and `Archiver(...)` could be instantiated, contrary to the description. `def current_time(self) -> str:` cannot be combined with `@staticmethod`: a static method gets no `self`, and `Archiver.current_time()` passes no argument, so the call would fail with a `TypeError`. **Order.** The class header comes first; the methods follow in the order of the lecture file. Each decorator stands directly above its `def`. In `backup`, `manifest` and `timestamp` must exist before `_write_manifest` uses them, and the manifest is written before the files are copied (as in the book's `backup`, *Sec. 10.3, p. 85*). The abstract methods have the body `pass`: they only define the steps that child classes such as `LocalArchiver` must fill in *(template method, Sec. 10.4, pp. 86–87)*. **Note:** `time_str: str = time.time()` is in the lecture code although `time.time()` returns a `float`; Python does not check type hints at runtime, only a tool like `mypy` would report it. **Accepted alternatives:** the lines `manifest: … = hash_all(...)` and `timestamp: str = …` may be swapped; the two `@abstractmethod` lines and the two `pass` lines are interchangeable. *(Week08/coding/python/local_backup.py, lines 13–37, without line 17.)*"
    },
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "Reconstruct part of the class `LoadObject` of our extensible persistence framework (Week 10 `persistence_ocp.py`): the constructor, `load` and `load_dict`. The assertions in `load` are left out, and so are the other load methods (`load_bool`, `load_int`, `load_float`, `load_list`), which exist in the class. Keep the order of the lecture file: constructor, `load`, `load_dict`. Arrange the lines with the correct indentation; leave out the lines that do not belong to the class.",
      "description": [
        "a `LoadObject` reads from a text file (`reader`) that was written by `SaveObject`, in which every line has the form `type:value`",
        "`load` reads one line without its newline, splits it into the type name and the value, and calls the method `load_<type name>` of the object with the value (dynamic dispatch)",
        "`load_dict` gets the number of pairs as its value and builds a dictionary: for each pair it loads the key and then the value, each with a recursive call of `load`"
      ],
      "lines": [
        "value = fields[1]",
        "fields = line.split(\":\")",
        "method_name = \"load_\" + typename",
        "dict_value = self.load()",
        "output = {}",
        "def load_dict(self, value):",
        "class LoadObject:",
        "method_name = \"load_\" + value",
        "self.reader = reader",
        "for elements in range(int(value)):",
        "dict_key = self.load()",
        "typename = fields[0]",
        "def load(self):",
        "def __init__(self, reader):",
        "for elements in range(value):",
        "return output",
        "output[dict_key] = dict_value",
        "line = self.reader.readline()[:-1]",
        "return load_method(value)",
        "load_method = getattr(self, method_name)"
      ],
      "solutions": [
        [
          [7, 0],
          [14, 1],
          [9, 2],
          [13, 1],
          [18, 2],
          [2, 2],
          [1, 2],
          [12, 2],
          [3, 2],
          [20, 2],
          [19, 2],
          [6, 1],
          [5, 2],
          [10, 2],
          [11, 3],
          [4, 3],
          [17, 3],
          [16, 2]
        ],
        [
          [7, 0],
          [14, 1],
          [9, 2],
          [13, 1],
          [18, 2],
          [2, 2],
          [12, 2],
          [1, 2],
          [3, 2],
          [20, 2],
          [19, 2],
          [6, 1],
          [5, 2],
          [10, 2],
          [11, 3],
          [4, 3],
          [17, 3],
          [16, 2]
        ],
        [
          [7, 0],
          [14, 1],
          [9, 2],
          [13, 1],
          [18, 2],
          [2, 2],
          [12, 2],
          [3, 2],
          [1, 2],
          [20, 2],
          [19, 2],
          [6, 1],
          [5, 2],
          [10, 2],
          [11, 3],
          [4, 3],
          [17, 3],
          [16, 2]
        ],
        [
          [7, 0],
          [14, 1],
          [9, 2],
          [13, 1],
          [18, 2],
          [2, 2],
          [12, 2],
          [3, 2],
          [20, 2],
          [1, 2],
          [19, 2],
          [6, 1],
          [5, 2],
          [10, 2],
          [11, 3],
          [4, 3],
          [17, 3],
          [16, 2]
        ]
      ],
      "explanation": "**Distractors.** `method_name = \"load_\" + value` builds the method name from the **value** (e.g. `load_3`) instead of the type name (`load_int`). `for elements in range(value):` passes the string from the file (e.g. `\"2\"`) to `range`, which raises a `TypeError`; the count must be converted with `int(value)`. **Order.** `load` must read the line before splitting it, and split it before taking `fields[0]` and `fields[1]`. The method name needs `typename`, `getattr` needs the method name, and the call `load_method(value)` comes last. In `load_dict`, the empty dictionary is created before the loop; inside the loop the **key is loaded before the value**, because `save_dict` wrote them in that order, and both are needed before `output[dict_key] = dict_value`. `return output` comes after the loop. Adding a new type only needs a new `load_<type>` method: the Open-Closed Principle *(Book, Sec. 16.2, pp. 148–150)*. **Accepted alternatives:** `value = fields[1]` may stand anywhere after `fields = …` and before `return load_method(value)`. *(Week10/coding/persistence_ocp.py, lines 36–51 and 71–77, without the assertions in lines 43, 45 and 49.)*"
    },
    {
      "type": "parsons",
      "points": 15,
      "language": "java",
      "prompt": "Reconstruct the first part of the method `main` of our Java class `VirtualMachine` (Week 13, Example 35), up to and including `scanner.close();`. The rest of `main` (choosing the writer, copying the list into an `int[]`, running the VM and showing it) is left out, so the closing brace of the method is **not** part of the task. All imports are given. The assertion comes first, and the declarations come in the order of the lecture file: reader, scanner, list. Braces are separate lines, `} else {` is one line; indentation is shown but not graded. Leave out the lines that do not belong to the method.",
      "description": [
        "`main` checks that it got exactly two command-line arguments (input file and output file, where `-` means standard input/output)",
        "it reads the program from standard input if the first argument is `-`, otherwise from the file with that name",
        "it reads the input line by line, skips empty lines, and stores every other line, a **hexadecimal** number, as an integer in a list"
      ],
      "lines": [
        "}",
        "if (!line.isEmpty()) {",
        "} else {",
        "Scanner scanner = new Scanner(reader);",
        "if (line.isEmpty()) {",
        "reader = new FileReader(args[0]);",
        "scanner.close();",
        "String line = scanner.nextLine().trim();",
        "while (scanner.hasNextLine()) {",
        "Reader reader;",
        "}",
        "List<Integer> programList = new ArrayList<Integer>();",
        "}",
        "if (args[0] == \"-\") {",
        "reader = new InputStreamReader(System.in);",
        "programList.add(Integer.parseInt(line));",
        "if (args[0].equals(\"-\")) {",
        "assert args.length == 2 : \"Usage: java VirtualMachine input|- output|-\";",
        "public static void main(String[] args) throws IOException {",
        "programList.add(Integer.parseInt(line, 16));"
      ],
      "solutions": [
        [
          [19, 0],
          [18, 1],
          [10, 1],
          [17, 1],
          [15, 2],
          [3, 1],
          [6, 2],
          [1, 1],
          [4, 1],
          [12, 1],
          [9, 1],
          [8, 2],
          [2, 2],
          [20, 3],
          [11, 2],
          [13, 1],
          [7, 1]
        ],
        [
          [19, 0],
          [18, 1],
          [10, 1],
          [17, 1],
          [15, 2],
          [3, 1],
          [6, 2],
          [1, 1],
          [4, 1],
          [12, 1],
          [9, 1],
          [8, 2],
          [2, 2],
          [20, 3],
          [13, 2],
          [11, 1],
          [7, 1]
        ],
        [
          [19, 0],
          [18, 1],
          [10, 1],
          [17, 1],
          [15, 2],
          [3, 1],
          [6, 2],
          [11, 1],
          [4, 1],
          [12, 1],
          [9, 1],
          [8, 2],
          [2, 2],
          [20, 3],
          [1, 2],
          [13, 1],
          [7, 1]
        ],
        [
          [19, 0],
          [18, 1],
          [10, 1],
          [17, 1],
          [15, 2],
          [3, 1],
          [6, 2],
          [11, 1],
          [4, 1],
          [12, 1],
          [9, 1],
          [8, 2],
          [2, 2],
          [20, 3],
          [13, 2],
          [1, 1],
          [7, 1]
        ],
        [
          [19, 0],
          [18, 1],
          [10, 1],
          [17, 1],
          [15, 2],
          [3, 1],
          [6, 2],
          [13, 1],
          [4, 1],
          [12, 1],
          [9, 1],
          [8, 2],
          [2, 2],
          [20, 3],
          [1, 2],
          [11, 1],
          [7, 1]
        ],
        [
          [19, 0],
          [18, 1],
          [10, 1],
          [17, 1],
          [15, 2],
          [3, 1],
          [6, 2],
          [13, 1],
          [4, 1],
          [12, 1],
          [9, 1],
          [8, 2],
          [2, 2],
          [20, 3],
          [11, 2],
          [1, 1],
          [7, 1]
        ]
      ],
      "explanation": "**Distractors.** `if (args[0] == \"-\")` compares **references**, not the characters of the strings; a string from the command line is a different object than the literal `\"-\"`, so the test would be false even for `-`. Strings are compared with `equals`. `Integer.parseInt(line)` parses **decimal**; the assembler writes one 6-digit **hex** number per line (e.g. `030102`), so the radix 16 is needed, like `int(ln, 16)` in Python's `vm.py`. `if (line.isEmpty())` is the inverted condition: it would store only the empty lines (and `parseInt(\"\", 16)` throws a `NumberFormatException`). **Order.** The assertion checks the arguments before `args[0]` is used. `reader` is declared before the `if`/`else` that assigns it in both branches; the `}` after the `else` branch closes it. The `Scanner` needs the reader. Inside the `while` loop, the line is read and trimmed, then tested; only non-empty lines are added. `scanner.close();` comes after the loop. **Accepted alternatives:** the three `}` lines are interchangeable. *(Week13/coding/java/vm/VirtualMachine.java, lines 118–144, without the writer part in lines 128–133.)*"
    }
  ]
});
