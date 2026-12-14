QUIZ.register({
  "kind": "exam",
  "title": "Practice Exam 7",
  "durationMinutes": 90,
  "questions": [
    {
      "type": "single",
      "points": 2,
      "prompt": "In Ch. 2, the book writes `square_larger` and `circle_larger` for the dictionary-based shapes and then introduces inheritance. Why?",
      "options": [
        "Because `call` cannot pass extra arguments such as `size` without inheritance",
        "Because Python requires every class dictionary to have a parent class",
        "Because the two functions have different signatures and cannot be called in the same way",
        "Because the two functions do exactly the same thing, and code that is duplicated in several places will eventually be wrong in at least one",
        "None of the others"
      ],
      "answer": 3,
      "explanation": "**(d)**: \"we now have two functions that do exactly the same thing--the only difference between them is their names. Anything in a program that is duplicated in several places will eventually be wrong in at least one, so we need to find some way to share this code.\" The next section introduces inheritance *(Book, Sec. 2.3–2.4, p. 12)*. (a) is wrong: `call(thing, method_name, *args)` already passes the extra argument, before there is any inheritance *(p. 12)*. (b) is wrong: the root class has `\"_parent\": None`. (c) is wrong: both functions have the same signature `(thing, size)`. (e) is wrong because (d) is correct."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about Ch. 2 (objects and classes) and Ch. 6 (running tests) are true?",
      "statements": [
        {
          "text": "In our dictionary-based object system, `same_class` decides whether two shapes have the same class by comparing what their `\"_class\"` keys refer to.",
          "answer": true,
          "explanation": "`same_class(shape1, shape2)` tests `shape1[\"_class\"] == shape2[\"_class\"]` (Week 01/02 `shapes_dict*.py`). The book: \"As a bonus, we can now reliably identify objects' classes and ask whether two objects are of the same class or not by checking what their `\"_class\"` keys refer to.\" *(Book, Sec. 2.2, p. 11)*"
        },
        {
          "text": "According to the book, inheritance can be implemented in several ways that differ in the order in which objects and classes are searched for methods.",
          "answer": true,
          "explanation": "This is one of the key points of Ch. 2 *(Book, Ch. 2, p. 7)*. Our `find` searches the object's class first and then follows the `_parent` chain."
        },
        {
          "text": "The lecture's `find_tests` only prints the test functions it finds and returns nothing.",
          "answer": false,
          "explanation": "That is the **book's** `find_tests(prefix)`, which prints `name, func` *(Book, Sec. 6.2, p. 47)*. The lecture's `find_tests(prefix = \"test_\")` has a default prefix and **returns** a list of the function objects (Week 02 `test_func_manual.py`)."
        },
        {
          "text": "`locals()` returns all the variables of the module's global scope.",
          "answer": false,
          "explanation": "\"Python has a function called `locals` that returns all the variables defined in the current local scope\" *(Book, Sec. 6.4, p. 50)*. The module's global variables are returned by `globals()`, which our test runner uses."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Our interpreter writes `[\"add\", 1, 2]` and `[\"abs\", -3]` in the same way, although Python uses an operator (`+`) for one and a function (`abs`) for the other. What does the book say about this?",
      "options": [
        "The list representation does not need to distinguish them; deciding what a CPU can do directly is the compiler's job",
        "Operators must be written in infix notation, so `[\"add\", 1, 2]` is a mistake in the representation",
        "`add` is evaluated lazily and `abs` eagerly, which is why they look alike",
        "Only functions can be registered in `OPS`; operators need a separate table",
        "None of the others"
      ],
      "answer": 0,
      "explanation": "**(a)**: \"our list representation doesn't distinguish between things like `+` and `abs` because it doesn't need to. If our program is being compiled into low-level instructions for a particular CPU, it's the compiler's job to decide what can be done directly and what needs multiple instructions.\" *(Book, Sec. 7.1, box \"Notation\", p. 52)*. Key point of the chapter: basic arithmetic operations are just functions that have special notation *(p. 51)*. (b) is wrong: our programs use prefix notation for every operation. (c) is wrong: `do_add` and `do_abs` both evaluate their arguments first (eager). (d) is wrong: `OPS` maps `\"add\"` to `do_add` and `\"abs\"` to `do_abs`, both ordinary functions. (e) is wrong because (a) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "One of the book's exercises shows a `make_counter` closure with `value = 0` in the outer function and `value += 1` in `_inner`. Why does it not work?",
      "options": [
        "Closures can only capture lists, not integers",
        "`_inner` is called before `make_counter` has returned, so `value` does not exist yet",
        "`value += 1` assigns to `value`, which makes `value` a local variable of `_inner`; reading it before that assignment raises `UnboundLocalError`",
        "The integer is copied into the closure, so every call starts again at 0",
        "None of the others"
      ],
      "answer": 2,
      "explanation": "**(c)**: the book asks this in the exercise \"What Can Change?\" and contrasts it with a version that uses `value = [0]` and `value[0] += 1`, which works *(Book, Sec. 8.5, p. 66)*. Additional explanation (not from slides or book): Python decides when it compiles `_inner` that every name **assigned** in a function is local to it (LEGB, Week 03). `value += 1` reads the local `value` before it has a value, which raises `UnboundLocalError`. The list version only **mutates** the captured list and never rebinds the name, like `cumulative_mean` (Week 04, Example 11); `nonlocal value` would also fix it. (a) is wrong: a closure can capture any variable; the problem is the assignment. (b) is wrong: `c()` is called after `make_counter()` has returned `_inner`. (d) is wrong: closures capture variables, not copies (variable capture, *Glossary, p. 324*), and the code fails at the very first call. (e) is wrong because (c) is correct."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about our interpreter and about scoping (Ch. 7 and Ch. 8) are true?",
      "statements": [
        {
          "text": "`OPS = get_ops()` builds the table once, when the module is loaded; a `do_*` function defined below that line would not be in the table.",
          "answer": true,
          "explanation": "`get_ops` reads `globals()` at the moment it is called, and the module-level line `OPS = get_ops()` runs while the module is being loaded, after the `do_*` definitions above it (Week 03 `interpreter.py`). The book builds the same table with a dictionary comprehension at module level *(Book, Sec. 7.3, pp. 55–56)*."
        },
        {
          "text": "`do_get` evaluates its argument with `do` before it looks up the variable.",
          "answer": false,
          "explanation": "`do_get` checks that `args[0]` is a string and that it is in `env`, then returns `env[name]`; it never calls `do`. The name must be a literal string (Week 03 `interpreter.py`; *Book, Sec. 7.2, p. 54*). Only `do_set` evaluates something, namely its **value** argument."
        },
        {
          "text": "Variable capture is the process by which a closure \"remembers\" the variables that were in scope when it was created.",
          "answer": true,
          "explanation": "This is the book's definition *(Book, Glossary, p. 324)*. Example: `make_hidden(thing)` returns `_inner`, which can still use `thing` *(Sec. 8.3, p. 63)*."
        },
        {
          "text": "Dynamic scoping looks a name up according to where the function was written in the program text.",
          "answer": false,
          "explanation": "That is lexical scoping. Dynamic scoping searches \"through all active stack frames\" at the moment of the lookup; our interpreter uses it because it is easier to implement *(Book, Sec. 8.2, box \"Scoping Rules\", p. 61)*."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In `BetterCursor` (Week 06 `cursor.py`), why does `__init__` set `self._col = -1`?",
      "options": [
        "To mark the cursor as not started, so that `__iter__` can reset it later",
        "Because `__next__` calls `_advance` before it returns a character, so the first `_advance` moves to column 0",
        "Because negative indices count from the end, so the cursor starts with the last character",
        "To raise `StopIteration` immediately if the buffer is empty",
        "None of the others"
      ],
      "answer": 1,
      "explanation": "**(b)**: `__next__` first calls `self._advance()`, then checks `self._row == len(self._text)`, then returns `self._text[self._row][self._col]`. `_advance` increments `_col`, so starting at `-1` makes the first character returned the one at column 0 (Week 06 `cursor.py`; same in the book, *Sec. 9.4, pp. 76–77*). (a) is wrong: each loop gets a **new** cursor from `__iter__`; a cursor is never reset. (c) is wrong: `_advance` runs before the first access, so index `-1` is never used. (d) is wrong: `StopIteration` is raised when `_row` reaches the number of rows. (e) is wrong because (b) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "How does the book's test `test_naive_buffer_empty_string` record that the naive iterator fails on a buffer that contains an empty string?",
      "options": [
        "It marks the test with `@pytest.mark.skip`, so the bug does not show up",
        "It catches the error with `try`/`except` and then calls `assert False`",
        "It asserts that `gather(buffer)` returns an empty string",
        "It runs `gather(buffer)` inside `with pytest.raises(IndexError):`, so the test passes only if that exception is raised",
        "None of the others"
      ],
      "answer": 3,
      "explanation": "**(d)**: `buffer = NaiveIterator([\"a\", \"\"])`, then `with pytest.raises(IndexError): assert gather(buffer) == \"a\"` *(Book, Sec. 9.4, p. 77)*. The test documents the bug: it passes as long as the iterator raises `IndexError`. `pytest.raises` is itself a context manager; one of the chapter's exercises asks you to write one that works like it *(Sec. 9.6, p. 78)*. (a) would hide the problem instead of recording it. (b) would make the test fail whenever the error happens. (c) is wrong: `gather` never returns, it raises `IndexError`. (e) is wrong because (d) is correct."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about protocols (Ch. 9) are true?",
      "statements": [
        {
          "text": "In the book's concept map, protocols include operator overloading, context managers, iterators and decorators.",
          "answer": true,
          "explanation": "Figure 9.4 lists exactly these four *(Book, Sec. 9.5, p. 78)*. Operator overloading means \"defining or redefining the implementation of built-in operators like +\" *(Glossary, p. 317)*."
        },
        {
          "text": "A `for` loop calls `__iter__` to get an iterator object and then calls that object's `__next__` for every value, until `__next__` raises `StopIteration`.",
          "answer": true,
          "explanation": "\"If an object has an `__iter__` method, that method is called to create an iterator object. That iterator object must have a `__next__` method, which must return a value each time it's called\" and raise `StopIteration` when there are no more values *(Book, Sec. 9.4, p. 76)*."
        },
        {
          "text": "`*args` only works with the name `args`; a parameter `*numbers` would not collect the extra arguments.",
          "answer": false,
          "explanation": "The names are only a convention. `args_kwargs.py` (Week 06) uses `def add(*numbers)` and `def add_from_dict(**vars_to_vals)`; the `*` and `**` do the collecting."
        },
        {
          "text": "The lecture's `Fake` records the result of every call in its list `results`.",
          "answer": true,
          "explanation": "`Fake.__call__` appends either `self.func(*args)` or `self.value` to `self.results` before returning it; `self.calls` records the positional arguments (Week 06 `log_warning.py`). The book's `Fake` has `calls` but no `results` *(Sec. 9.1, p. 70)*."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Our `hash_all` collects the files with `glob(\"**/*.*\", recursive=True)`. Which files does it miss?",
      "options": [
        "Files in subdirectories of the root directory",
        "Files larger than one page (4 KB)",
        "Binary files, because they cannot be hashed",
        "Files that have not changed since the last backup",
        "None of the others"
      ],
      "answer": 4,
      "explanation": "**(e)**: the pattern `*.*` matches only names that contain a dot, and `glob` does not match names that start with a dot. So it misses files **without a dot** in the name (e.g. `Makefile`, `README`) and **hidden files** such as `.gitignore` (L07 note). (a) is wrong: `**` with `recursive=True` descends into subdirectories; the book's sample finds `sub_dir/c.txt` *(Book, Sec. 10.1, p. 82)*. (b) is made up; pages belong to the database of Ch. 18. (c) is wrong: `hash_file` opens files with `\"rb\"` and hashes the bytes, so every file can be hashed. (d) is wrong: `hash_all` hashes every file at every backup; only `copy_files` skips files whose `<hash>.bck` already exists."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "According to the book, how could we build an archiver that compresses the files it archives?",
      "options": [
        "Derive a new class from the local archiver and write a new `_copy_files` method",
        "Add an `if compress:` branch to `backup` in the base class",
        "Override `backup()` so that it returns a compressed archive object, as our `ZIPArchiver` does",
        "Compress the manifest instead of the files",
        "None of the others"
      ],
      "answer": 0,
      "explanation": "**(a)**: \"we could create an archiver that compresses the files it archives by deriving a new class from `ArchiveLocal` and writing a new `_copy_files` method\" *(Book, Sec. 10.4, p. 87)*. The template `backup()` stays unchanged, so code like `analyze_and_save` can use the new archiver without knowing about it. **Compression (of file):** reducing the size needed to store a file by replacing patterns with shorter sequences *(Glossary, p. 307)*. (b) would change the base class for every new feature (against the Open-Closed Principle of Ch. 16). (c) is the lecture's `ZIPArchiver` route, which changes the return type of `backup()` and breaks the contract (Liskov Substitution Principle, Week 09). (d) does not compress the archived files. (e) is wrong because (a) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Our Python file `zip_backup.py` (Week 09) overrides `backup()` in `ZIPArchiver` so that it returns a `ZIPArchive`, like the Java version. What happens in Python?",
      "options": [
        "Python reports an error when the class is defined, like the Java compiler",
        "The type hint `-> List[Tuple[str, str]]` of the parent converts the result into a list",
        "Python accepts the class; the program fails only at runtime, when the main block calls `len(manifest)` on the `ZIPArchive` (`TypeError`)",
        "Python calls the parent's `backup()` instead, because the return types differ",
        "None of the others"
      ],
      "answer": 2,
      "explanation": "**(c)**: Python is dynamically typed and its type hints are not checked when the program runs, so the override with `-> ZIPArchive` is accepted. The main block uses the variable `archiver: Archiver = ZIPArchiver(source_folder)`, calls `backup()` and uses the result as a manifest: `len(manifest)` raises `TypeError: object of type 'ZIPArchive' has no len()` (Week 09, L09 note). In Java the compiler rejects the same override. (a) is the Java behaviour. (b) is wrong: type hints never convert values. (d) is wrong: Python always calls the method of the object's class, whatever it returns. (e) is wrong because (c) is correct."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about the file archiver (Ch. 10, Python and Java) are true?",
      "statements": [
        {
          "text": "File locking means restricting updates to a file, or its deletion, so that operations on it appear atomic.",
          "answer": true,
          "explanation": "This is the book's definition *(Book, Glossary, p. 311)*. The book names it as a common approach against race conditions such as time of check/time of use *(Sec. 10.3, p. 85)*."
        },
        {
          "text": "The book's `test_hashing` compares the file names returned by `hash_all` with a list in a fixed order.",
          "answer": false,
          "explanation": "It compares a **set**: `assert {r[0] for r in result} == expected`, with `expected = {\"a.txt\", \"b.txt\", \"sub_dir/c.txt\"}` *(Book, Sec. 10.2, p. 84)*. That makes the test independent of the order, which matters because `glob` does not sort (the sample output starts with `b.txt`, *p. 82*)."
        },
        {
          "text": "The book's base class `Archive` inherits from `ABC` and marks `_write_manifest` and `_copy_files` with `@abstractmethod`.",
          "answer": false,
          "explanation": "The book's `Archive` is a plain class with a constructor and `backup()` *(Book, Sec. 10.4, pp. 86–87)*. The abstract base class with `ABC` and `@abstractmethod` is the lecture's `Archiver` in `local_backup.py` (Week 08)."
        },
        {
          "text": "`javac` translates Java source code directly into native machine code for the CPU.",
          "answer": false,
          "explanation": "`javac` produces bytecode in `.class` files, which the JVM interprets; only the frequently used parts are later compiled to native code by the JIT compiler (Week 08, slides 6–7). **Bytecode:** \"A set of instructions designed to be executed efficiently by an interpreter\" *(Book, Glossary, p. 306)*."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In our persistence framework, why does `load` read each line with `reader.readline()[:-1]`?",
      "options": [
        "To drop the type name in front of the colon",
        "To remove the newline at the end of the line, which `print` added when the value was saved",
        "To skip the last line of the file, which is always empty",
        "To remove the last character of the value, which is a check digit",
        "None of the others"
      ],
      "answer": 1,
      "explanation": "**(b)**: `load` \"starts by reading a single line, stripping off the newline at the end (which is added automatically by the `print` statement in `save`), and then splitting the line on colons\" *(Book, Sec. 16.1, p. 146; Week 09 `persistence.py`)*. Without the slice, `int:7\\n` would give the value `7\\n`, and `bool:True\\n` would not be found in the lookup table. (a) is done afterwards by splitting on `:`. (c) is wrong: `readline` returns one line, not the file. (d) is made up: the format has no check digit. (e) is wrong because (b) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "What does the book mean by persistence?",
      "options": [
        "Keeping objects in memory as long as there are references to them",
        "Storing every value together with metadata about its type, as a boxed value",
        "Only ever appending new records to a file instead of overwriting old ones",
        "Converting objects to JSON so that programs in other languages can read them",
        "None of the others"
      ],
      "answer": 4,
      "explanation": "**(e)**: **Persistence** is \"the act of saving and restoring data, particularly heterogeneous data with irregular structure\" *(Book, Glossary, p. 318)*; key point: \"A persistence framework saves and restores objects\" *(Ch. 16, p. 145)*. (a) describes how memory is kept alive until garbage collection recycles it *(Glossary, p. 312)*. (b) is a boxed value, Ch. 17 *(Glossary, p. 305)*. (c) describes a log-structured database, Ch. 18 *(Glossary, p. 316)*. (d) is one possible format, not the concept; JSON handles only basic types and loses aliasing, which is why the chapter builds its own format."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "How do you clear a single bit (set it to 0) without changing the other bits?",
      "options": [
        "`or` the value with a mask in which only that bit is 1",
        "`xor` the value with itself",
        "`and` the value with a mask in which only that bit is 0",
        "Shift the value right by the position of the bit",
        "None of the others"
      ],
      "answer": 2,
      "explanation": "**(c)**: a **bit mask** is \"a pattern of bits used to set or clear bits in a byte or word in memory\" *(Book, Glossary, p. 305)*. To clear a bit, `and` the value with a mask in which only that bit is 0: every other bit is `and`ed with 1 and stays as it is. The book's example is `mask = ~0x0100` and `val = val & mask` *(Sec. 17.2, pp. 156–157)*. (a) **sets** the bit to 1. (b) gives 0 for **all** bits, because `x ^ x` is always 0. (d) moves all bits. (e) is wrong because (c) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "UTF-8 stores characters with a variable number of bytes. How can Python still jump to any character of a string in constant time?",
      "options": [
        "When Python loads text into memory, it converts it to a fixed-length encoding with the same number of bytes per character",
        "It scans the UTF-8 bytes from the beginning, which takes constant time",
        "It stores an extra table with the position of every continuation byte",
        "It only allows ASCII characters in strings",
        "None of the others"
      ],
      "answer": 0,
      "explanation": "**(a)**: \"when Python loads text into memory, it converts the variable-length encoding to a fixed-length encoding, with the same number of bytes per character. This allows it to jump directly to any character in the string in constant time, which a computer scientist would say is O(1).\" *(Book, Sec. 17.3, box \"Internal vs. External\", p. 158)*. (b) is wrong: scanning from the beginning is O(N), which is exactly the problem of UTF-8. (c) is made up. (d) is wrong: Python strings hold any Unicode character. (e) is wrong because (a) is correct."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about persistence and binary data (Ch. 16 and Ch. 17) are true?",
      "statements": [
        {
          "text": "Sets are saved in the same way as lists; only the keyword in the first line is `set` instead of `list`.",
          "answer": true,
          "explanation": "Sets are handled \"in exactly the same way as lists; the only difference is using the keyword `set` instead of the keyword `list` in the opening line\" *(Book, Sec. 16.1, p. 147)*."
        },
        {
          "text": "`pack(\"5s\", bytes(\"a longer string\", \"utf-8\"))` raises an error because the string is longer than five bytes.",
          "answer": false,
          "explanation": "It silently packs only the first five bytes, `b'a lon'`: \"We get the wrong answer in the last call because we only told Python to pack five characters.\" *(Book, Sec. 17.4, p. 162)*"
        },
        {
          "text": "UTF-32 stores every character in 4 bytes: easy to process, but four times as large as necessary for Western European text.",
          "answer": true,
          "explanation": "UTF-32 \"stores every character as a 32-bit number. This scheme wastes a lot of memory if the text is written in a Western European language, since it uses four times as much storage as is absolutely necessary, but it's easy to process.\" *(Book, Sec. 17.3, p. 158)*"
        },
        {
          "text": "`struct.calcsize(format)` returns the number of values that the format describes.",
          "answer": false,
          "explanation": "It returns the size **in bytes**: `calcsize(\"3i4s5d\")` is 56, i.e. 3·4 + 4 + 5·8 *(Book, Sec. 17.4, p. 163)*."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "How does the book's `Experiment.pack` make every packed record exactly `RECORD_LEN` characters long?",
      "options": [
        "It puts a 4-byte length header in front of each record",
        "It cuts every reading to two digits",
        "It compresses the record",
        "It separates the fields with null bytes and pads the rest with null bytes (`\\0`)",
        "None of the others"
      ],
      "answer": 3,
      "explanation": "**(d)**: `pack` joins name, timestamp and readings with `\\0` and, if the result is shorter than `RECORD_LEN`, appends `\"\\0\" * (Experiment.RECORD_LEN - len(result))` *(Book, Sec. 18.2, p. 168)*. **Null byte:** a byte with the value zero, \"sometimes used to fill unused space in fixed-size binary records\" *(Glossary, p. 317)*. Because all records have the same length, `unpack_multi` can cut the data into records by slicing every `size` characters, without any headers. (a) is the variable-length format of our lecture's `BasicRec` (Week 11). (b) is made up: the maximum lengths are constants used to compute `RECORD_LEN`, nothing is cut. (c) does not give a fixed length. (e) is wrong because (d) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "The book considers saving the index of its block-based database to a separate file whenever a record is added or changed. What does it warn about?",
      "options": [
        "Python cannot keep two files open at the same time",
        "The change should be profiled first, since many small writes may cost more than one large read, and updating two files could lead to a race condition",
        "The index file would always be larger than all the blocks together",
        "Saving the index would make garbage collection of old blocks impossible",
        "None of the others"
      ],
      "answer": 1,
      "explanation": "**(b)**: \"we should profile this change before putting it into production to see if it actually improves performance (Chapter 15), since many small writes might cost more than one large multi-file read. We would also have to do something to avoid creating a race condition; as in Chapter 10, operating on two files (one for the index and one for the block) could lead to harmful inconsistencies.\" *(Book, Sec. 18.5, p. 174)*. Without it, `_build_index` rebuilds the index from all block files when the database restarts. (a) is made up. (c) is wrong: the index maps each key to one sequence ID. (d) is wrong: `_cleanup` computes a new index anyway *(Sec. 18.6, pp. 174–175)*. (e) is wrong because (b) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In our virtual machine, what does the instruction `str R0 R1` do?",
      "options": [
        "It copies the value of R1 into R0",
        "It stores the value of R0 at the memory address given by the constant 1",
        "It stores the value of R0 in memory, at the address held in R1",
        "It loads the word at the address held in R1 into R0",
        "None of the others"
      ],
      "answer": 2,
      "explanation": "**(c)**: `str R0 R1` means `memory[R1] = R0` *(Book, Table 25.1, p. 244)*; `run` executes `self.ram[self.reg[arg1]] = self.reg[arg0]` (Week 12 `vm.py`; the Java VM does the same, Week 13). \"The first, `str`, stores the value of one register in the address held by another register\" *(Sec. 25.2, p. 246)*. (a) is what `cpy R0 R1` does (`R0 = R1`). (b) is wrong: `str` has the format `rr`, so both operands are registers. (d) is `ldr R0 R1`. (e) is wrong because (c) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In Week 13, `architecture.py` gets type hints such as `OPS: Dict[str, Dict[str, int | str]]`. How are these hints checked?",
      "options": [
        "Python checks them every time a value is assigned to the variable",
        "The Java compiler checks them when the Java VM is compiled",
        "Python checks them once, when the module is imported",
        "Not by Python when it runs the program; an external type checker such as `mypy --strict` checks them",
        "None of the others"
      ],
      "answer": 3,
      "explanation": "**(d)**: slide 5 of Week 13 says \"Add type hints\" and \"mypy --strict\": `mypy` is a separate tool that reads the code and reports type errors without running it. Python itself does not check type annotations; they are \"optional and unchecked\" (Week 08, slide 4). A **type hint** is \"a compromise between static typing and dynamic typing\" *(Book, Glossary, p. 324)*. (a) and (c) are wrong: Python ignores the hints at runtime. (b) is wrong: `architecture.py` is not Java code; the Java VM has its own `Architecture.java`. (e) is wrong because (d) is correct."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about our assembler and the Java virtual machine (Ch. 25, Weeks 12–13) are true?",
      "statements": [
        {
          "text": "The Java `show` finds the last non-zero word with a `for` loop over the whole memory that remembers the last index whose word is not 0.",
          "answer": true,
          "explanation": "`int top = 0; for (int i = 0; i < ram.length; i++) { if (ram[i] != 0) { top = i; } }` (Week 13 `VirtualMachine.java`). The Python version uses `top = max(i for (i, m) in enumerate(self.ram) if m != 0)` (Week 12 `vm.py`)."
        },
        {
          "text": "The Java VM reads the program with a `Scanner` and converts every non-empty line with `Integer.parseInt(line, 16)`.",
          "answer": true,
          "explanation": "`main` collects the values in a `List<Integer>` and then copies them into an `int[] program` (Week 13 `VirtualMachine.java`). Base 16 because the assembler writes every instruction as six hexadecimal digits; Python uses `int(ln, 16)`."
        },
        {
          "text": "If a label is defined twice, `_find_labels` silently keeps the address of the second definition.",
          "answer": false,
          "explanation": "`_find_labels` checks `assert label not in result, f\"Duplicated {label}\"` before storing the address *(Book, Sec. 25.3, p. 249; Week 12 `assembler.py`)*."
        },
        {
          "text": "The Java VM stores memory and registers in `ArrayList<Integer>` objects.",
          "answer": false,
          "explanation": "It uses plain arrays: `private int[] ram;` and `private int[] registers;`, created in the constructor with `new int[Architecture.RAM_LEN]` and `new int[Architecture.NUM_REG]` (Week 13 `VirtualMachine.java`)."
        }
      ]
    },
    {
      "type": "parsons",
      "points": 16,
      "language": "python",
      "prompt": "Reconstruct the evaluator `do` and the lookup table of our Week 03 interpreter (`interpreter.py`). The functions `do_add`, `do_sub`, `do_abs`, `do_set`, `do_get` and `do_seq` are defined above; `main` is defined below and calls `do(env, program)`. Arrange the lines in the correct order with the correct indentation; leave out the lines that do not belong to the program.",
      "description": [
        "`do(env, expr)` evaluates an expression: an integer evaluates to itself; anything else must be a list whose first item is the operation name and whose other items are the (unevaluated) arguments",
        "after checking that the operation is known, `do` looks up its function in the table `OPS` and calls it with the environment and the arguments",
        "`get_ops()` builds that table by introspection: every global whose name starts with `do_` is registered under its name without the prefix; the table is built once, when the module is loaded"
      ],
      "lines": [
        "func_name = expr[0]",
        "OPS = get_ops()",
        "fun = OPS[func_name]",
        "assert func_name in OPS, \"only add, abs, sub, set, get, seq are supported in our DSL\"",
        "if name.startswith(\"do\"):",
        "def get_ops():",
        "if name.startswith(\"do_\"):",
        "return expr",
        "return ops",
        "return fun(env, args)",
        "ops[name.replace(\"do_\", \"\")] = fun",
        "if isinstance(expr, int):",
        "assert isinstance(expr, list)",
        "OPS = get_ops",
        "def do(env, expr):",
        "args = expr[1]",
        "ops = dict()",
        "for (name, fun) in globals().items():",
        "args = expr[1:]",
        "return fun(args)"
      ],
      "solutions": [
        [
          [
            15,
            0
          ],
          [
            12,
            1
          ],
          [
            8,
            2
          ],
          [
            13,
            1
          ],
          [
            1,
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
            3,
            1
          ],
          [
            10,
            1
          ],
          [
            6,
            0
          ],
          [
            17,
            1
          ],
          [
            18,
            1
          ],
          [
            7,
            2
          ],
          [
            11,
            3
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
            6,
            0
          ],
          [
            17,
            1
          ],
          [
            18,
            1
          ],
          [
            7,
            2
          ],
          [
            11,
            3
          ],
          [
            9,
            1
          ],
          [
            15,
            0
          ],
          [
            12,
            1
          ],
          [
            8,
            2
          ],
          [
            13,
            1
          ],
          [
            1,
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
            3,
            1
          ],
          [
            10,
            1
          ],
          [
            2,
            0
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
            18,
            1
          ],
          [
            7,
            2
          ],
          [
            11,
            3
          ],
          [
            9,
            1
          ],
          [
            2,
            0
          ],
          [
            15,
            0
          ],
          [
            12,
            1
          ],
          [
            8,
            2
          ],
          [
            13,
            1
          ],
          [
            1,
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
            3,
            1
          ],
          [
            10,
            1
          ]
        ],
        [
          [
            15,
            0
          ],
          [
            12,
            1
          ],
          [
            8,
            2
          ],
          [
            13,
            1
          ],
          [
            19,
            1
          ],
          [
            1,
            1
          ],
          [
            4,
            1
          ],
          [
            3,
            1
          ],
          [
            10,
            1
          ],
          [
            6,
            0
          ],
          [
            17,
            1
          ],
          [
            18,
            1
          ],
          [
            7,
            2
          ],
          [
            11,
            3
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
            6,
            0
          ],
          [
            17,
            1
          ],
          [
            18,
            1
          ],
          [
            7,
            2
          ],
          [
            11,
            3
          ],
          [
            9,
            1
          ],
          [
            15,
            0
          ],
          [
            12,
            1
          ],
          [
            8,
            2
          ],
          [
            13,
            1
          ],
          [
            19,
            1
          ],
          [
            1,
            1
          ],
          [
            4,
            1
          ],
          [
            3,
            1
          ],
          [
            10,
            1
          ],
          [
            2,
            0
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
            18,
            1
          ],
          [
            7,
            2
          ],
          [
            11,
            3
          ],
          [
            9,
            1
          ],
          [
            2,
            0
          ],
          [
            15,
            0
          ],
          [
            12,
            1
          ],
          [
            8,
            2
          ],
          [
            13,
            1
          ],
          [
            19,
            1
          ],
          [
            1,
            1
          ],
          [
            4,
            1
          ],
          [
            3,
            1
          ],
          [
            10,
            1
          ]
        ]
      ],
      "explanation": "**Distractors.** `args = expr[1]` takes only the **first** argument, not the list of all arguments; `do_add` would then get e.g. the integer `1` instead of `[1, 2]`. `expr[1:]` is a new list without the operation name. `return fun(args)`: every `do_*` function has the signature `(env, args)`, so the environment must be passed too (otherwise `TypeError`, and `set`/`get` would have no environment). `if name.startswith(\"do\"):` would also register `do` itself (as `\"do\"`, because `\"do\".replace(\"do_\", \"\")` changes nothing); the book's Figure 7.2 shows that `do` and `main` are deliberately **not** in the table *(Book, Sec. 7.3, p. 56)*. `OPS = get_ops` (without parentheses) binds the **function**, not the dictionary it returns; `func_name in OPS` would then raise `TypeError`. **Order.** `OPS = get_ops()` must come after the definition of `get_ops` (and after all `do_*` functions, which are above). In `do`, the base case `isinstance(expr, int)` comes first, then the list check, then the split into name and arguments, the check, the lookup and the call. **Accepted alternatives:** `func_name = expr[0]` and `args = expr[1:]` may be swapped; `do` may stand before `get_ops`, between `get_ops` and `OPS = get_ops()`, or after it, because `do` is not registered in the table and looks up `OPS` only when it is called (names are looked up at call time, *Book, Sec. 7.1, p. 52*). *(Week03/coding/interpreter.py, lines 50–68; the book builds the table with a dictionary comprehension, Sec. 7.3, pp. 55–56.)*"
    },
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "Reconstruct the constructor part of our dictionary-based object system with `_new` and `make` (Week 02 `shapes_dict_constructor.py`). Given above: `shape_new`, the class dictionary `Shape` (with `\"_new\": shape_new`), `square_perimeter` and `square_area`. Given below: the main program, which creates shapes with `make(Square, \"square1\", 25)`. Keep the keys of `Square` in the order of the lecture file: `perimeter`, `area`, `_classname`, `_parent`, `_new`. A closing `}` is indented like the line that opens its dictionary. Leave out the lines that do not belong to the program.",
      "description": [
        "`square_new(name, side)` creates a square by upcalling the parent constructor through `make` and merging the square's own values into the result with `|`, so that the new object belongs to the class `Square`",
        "the class dictionary `Square` holds the square's methods, its name, its parent class and its constructor",
        "`make(cls, *args)` creates an object of any class by calling the constructor stored in the class, with all the arguments it was given"
      ],
      "lines": [
        "return cls[\"_new\"](*args)",
        "\"_class\": Square",
        "return make(Square, name) | {",
        "}",
        "def make(cls, args):",
        "return make(Shape, name) | {",
        "\"_new\": square_new",
        "}",
        "\"_classname\": \"Square\",",
        "def make(cls, *args):",
        "\"_parent\": Shape,",
        "def square_new(name, side):",
        "\"perimeter\": square_perimeter,",
        "\"_parent\": \"Shape\",",
        "Square = {",
        "return cls[\"_new\"](args)",
        "\"area\": square_area,",
        "\"side\": side,"
      ],
      "solutions": [
        [
          [
            12,
            0
          ],
          [
            6,
            1
          ],
          [
            18,
            2
          ],
          [
            2,
            2
          ],
          [
            4,
            1
          ],
          [
            15,
            0
          ],
          [
            13,
            1
          ],
          [
            17,
            1
          ],
          [
            9,
            1
          ],
          [
            11,
            1
          ],
          [
            7,
            1
          ],
          [
            8,
            0
          ],
          [
            10,
            0
          ],
          [
            1,
            1
          ]
        ],
        [
          [
            12,
            0
          ],
          [
            6,
            1
          ],
          [
            18,
            2
          ],
          [
            2,
            2
          ],
          [
            8,
            1
          ],
          [
            15,
            0
          ],
          [
            13,
            1
          ],
          [
            17,
            1
          ],
          [
            9,
            1
          ],
          [
            11,
            1
          ],
          [
            7,
            1
          ],
          [
            4,
            0
          ],
          [
            10,
            0
          ],
          [
            1,
            1
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            1,
            1
          ],
          [
            12,
            0
          ],
          [
            6,
            1
          ],
          [
            18,
            2
          ],
          [
            2,
            2
          ],
          [
            4,
            1
          ],
          [
            15,
            0
          ],
          [
            13,
            1
          ],
          [
            17,
            1
          ],
          [
            9,
            1
          ],
          [
            11,
            1
          ],
          [
            7,
            1
          ],
          [
            8,
            0
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            1,
            1
          ],
          [
            12,
            0
          ],
          [
            6,
            1
          ],
          [
            18,
            2
          ],
          [
            2,
            2
          ],
          [
            8,
            1
          ],
          [
            15,
            0
          ],
          [
            13,
            1
          ],
          [
            17,
            1
          ],
          [
            9,
            1
          ],
          [
            11,
            1
          ],
          [
            7,
            1
          ],
          [
            4,
            0
          ]
        ],
        [
          [
            12,
            0
          ],
          [
            6,
            1
          ],
          [
            18,
            2
          ],
          [
            2,
            2
          ],
          [
            4,
            1
          ],
          [
            10,
            0
          ],
          [
            1,
            1
          ],
          [
            15,
            0
          ],
          [
            13,
            1
          ],
          [
            17,
            1
          ],
          [
            9,
            1
          ],
          [
            11,
            1
          ],
          [
            7,
            1
          ],
          [
            8,
            0
          ]
        ],
        [
          [
            12,
            0
          ],
          [
            6,
            1
          ],
          [
            18,
            2
          ],
          [
            2,
            2
          ],
          [
            8,
            1
          ],
          [
            10,
            0
          ],
          [
            1,
            1
          ],
          [
            15,
            0
          ],
          [
            13,
            1
          ],
          [
            17,
            1
          ],
          [
            9,
            1
          ],
          [
            11,
            1
          ],
          [
            7,
            1
          ],
          [
            4,
            0
          ]
        ]
      ],
      "explanation": "**Distractors.** `def make(cls, args):` accepts exactly one argument after the class, so `make(Square, \"square1\", 25)` raises `TypeError`; `*args` collects any number of extra arguments into a tuple (varargs). `return cls[\"_new\"](args)` would pass that tuple as **one** argument; `*args` in the call spreads it again into `name` and `side` *(Book, Sec. 2.3, pp. 11–12)*. `return make(Square, name) | {` calls `square_new` again from inside `square_new` (with the wrong arguments): the child constructor must upcall the **parent's** constructor, `make(Shape, name)` *(Book, Sec. 2.4, p. 14)*. `\"_parent\": \"Shape\",` stores a string instead of the class dictionary; `find` would then continue its search in a string and fail. **Order.** `Square` contains `\"_new\": square_new`, and Python evaluates that name when it builds the dictionary, so `square_new` must be defined before `Square`. Inside `square_new`, `\"side\": side,` comes before `\"_class\": Square` (the last entry has no comma). With `a | b`, keys from the right operand win, so `\"_class\": Square` overwrites the `\"_class\": Shape` from `shape_new`. **Accepted alternatives:** `make` may stand before `square_new`, between `square_new` and `Square`, or after `Square` (lecture), because it is only called later by the main program; the two `}` lines are interchangeable as long as each one has the indentation of its dictionary. *(Week02/coding/shapes_dict_constructor.py, lines 25–40; Book, Sec. 2.4, pp. 14–15.)*"
    },
    {
      "type": "parsons",
      "points": 15,
      "language": "java",
      "prompt": "Reconstruct the method `fetch()` of our Java class `VirtualMachine` (Week 13, Example 35). The fields `private int[] ram;` and `private int instructionPointer;` and the class `Architecture` with `OP_MASK = 0xFF` and `OP_SHIFT = 8` are given. Braces are separate lines; indentation is shown but not graded. Leave out the lines that do not belong to the method.",
      "description": [
        "`fetch` reads the instruction that the instruction pointer refers to and moves the instruction pointer on by one",
        "it unpacks the instruction with bitwise operations: the op code is in the lowest byte, then the first operand, then the second operand",
        "it returns the op code and the two operands as an array, in this order, so that `run` can read them as `result[0]`, `result[1]` and `result[2]`"
      ],
      "lines": [
        "int arg1 = instruction & Architecture.OP_MASK;",
        "this.instructionPointer++;",
        "instruction <<= Architecture.OP_SHIFT;",
        "return new int[] { op, arg0, arg1 };",
        "public int[] fetch() {",
        "int instruction = this.ram[this.instructionPointer];",
        "int arg0 = instruction & Architecture.OP_MASK;",
        "instruction >>= Architecture.OP_SHIFT;",
        "public int fetch() {",
        "}",
        "instruction >>= Architecture.OP_SHIFT;",
        "int op = instruction >> Architecture.OP_MASK;",
        "int op = instruction & Architecture.OP_MASK;",
        "return new int[] { arg1, arg0, op };"
      ],
      "solutions": [
        [
          [
            5,
            0
          ],
          [
            6,
            1
          ],
          [
            2,
            1
          ],
          [
            13,
            1
          ],
          [
            8,
            1
          ],
          [
            7,
            1
          ],
          [
            11,
            1
          ],
          [
            1,
            1
          ],
          [
            4,
            1
          ],
          [
            10,
            0
          ]
        ],
        [
          [
            5,
            0
          ],
          [
            6,
            1
          ],
          [
            2,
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
            7,
            1
          ],
          [
            8,
            1
          ],
          [
            1,
            1
          ],
          [
            4,
            1
          ],
          [
            10,
            0
          ]
        ],
        [
          [
            5,
            0
          ],
          [
            6,
            1
          ],
          [
            13,
            1
          ],
          [
            2,
            1
          ],
          [
            8,
            1
          ],
          [
            7,
            1
          ],
          [
            11,
            1
          ],
          [
            1,
            1
          ],
          [
            4,
            1
          ],
          [
            10,
            0
          ]
        ],
        [
          [
            5,
            0
          ],
          [
            6,
            1
          ],
          [
            13,
            1
          ],
          [
            2,
            1
          ],
          [
            11,
            1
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
            1,
            1
          ],
          [
            4,
            1
          ],
          [
            10,
            0
          ]
        ],
        [
          [
            5,
            0
          ],
          [
            6,
            1
          ],
          [
            13,
            1
          ],
          [
            8,
            1
          ],
          [
            2,
            1
          ],
          [
            7,
            1
          ],
          [
            11,
            1
          ],
          [
            1,
            1
          ],
          [
            4,
            1
          ],
          [
            10,
            0
          ]
        ],
        [
          [
            5,
            0
          ],
          [
            6,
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
            2,
            1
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
            1,
            1
          ],
          [
            4,
            1
          ],
          [
            10,
            0
          ]
        ],
        [
          [
            5,
            0
          ],
          [
            6,
            1
          ],
          [
            13,
            1
          ],
          [
            8,
            1
          ],
          [
            7,
            1
          ],
          [
            2,
            1
          ],
          [
            11,
            1
          ],
          [
            1,
            1
          ],
          [
            4,
            1
          ],
          [
            10,
            0
          ]
        ],
        [
          [
            5,
            0
          ],
          [
            6,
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
            7,
            1
          ],
          [
            2,
            1
          ],
          [
            8,
            1
          ],
          [
            1,
            1
          ],
          [
            4,
            1
          ],
          [
            10,
            0
          ]
        ],
        [
          [
            5,
            0
          ],
          [
            6,
            1
          ],
          [
            13,
            1
          ],
          [
            8,
            1
          ],
          [
            7,
            1
          ],
          [
            11,
            1
          ],
          [
            2,
            1
          ],
          [
            1,
            1
          ],
          [
            4,
            1
          ],
          [
            10,
            0
          ]
        ],
        [
          [
            5,
            0
          ],
          [
            6,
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
            7,
            1
          ],
          [
            8,
            1
          ],
          [
            2,
            1
          ],
          [
            1,
            1
          ],
          [
            4,
            1
          ],
          [
            10,
            0
          ]
        ],
        [
          [
            5,
            0
          ],
          [
            6,
            1
          ],
          [
            13,
            1
          ],
          [
            8,
            1
          ],
          [
            7,
            1
          ],
          [
            11,
            1
          ],
          [
            1,
            1
          ],
          [
            2,
            1
          ],
          [
            4,
            1
          ],
          [
            10,
            0
          ]
        ],
        [
          [
            5,
            0
          ],
          [
            6,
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
            7,
            1
          ],
          [
            8,
            1
          ],
          [
            1,
            1
          ],
          [
            2,
            1
          ],
          [
            4,
            1
          ],
          [
            10,
            0
          ]
        ]
      ],
      "explanation": "**Distractors.** `public int fetch() {` cannot return the array `new int[] { ... }`; the method must return `int[]`. `int op = instruction >> Architecture.OP_MASK;` **shifts** by 255 positions instead of **selecting** the lowest byte; `& OP_MASK` (and with `0xFF`) keeps exactly the lowest 8 bits *(bit mask, Book, Glossary, p. 305)*. `instruction <<= Architecture.OP_SHIFT;` shifts in the wrong direction; to bring the next byte down into the lowest position, the instruction is shifted **right** by one byte *(Book, Sec. 25.2, p. 245, Fig. 25.2)*. `return new int[] { arg1, arg0, op };` reverses the order, but `run` reads `result[0]` as the op code. **Order.** The instruction must be read before anything is unpacked. Each operand is masked out of the lowest byte **after** the preceding shift: op code, shift, `arg0`, shift, `arg1` (the reverse of the assembler's `_combine`, which shifts the operands in and puts the op code in last). \"We always unpack two operands regardless of whether the instructions have them or not, since this is what most hardware implementations would do.\" *(Book, Sec. 25.2, p. 246)* **Accepted alternatives:** `this.instructionPointer++;` may stand anywhere after the instruction has been read and before the `return` (the lecture and the book put it directly after the read); the two `instruction >>= Architecture.OP_SHIFT;` lines are interchangeable. *(Week13/coding/java/vm/VirtualMachine.java, lines 81–90; Python version identical to the book, Sec. 25.2, p. 245.)*"
    }
  ]
});
