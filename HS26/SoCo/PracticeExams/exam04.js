QUIZ.register({
  "kind": "exam",
  "title": "Practice Exam 4",
  "durationMinutes": 90,
  "questions": [
    {
      "type": "single",
      "points": 2,
      "prompt": "In the final version of our dictionary-based object system, `square_new` returns `make(Shape, name) | {\"side\": side, \"_class\": Square}`, although `shape_new` sets `\"_class\": Shape`. Why does the new object end up with `\"_class\": Square`?",
      "options": [
        "Because `make` always sets `_class` to the class it was called with",
        "Because in a dict union `a | b`, a key that is in both dicts gets the value from the right operand",
        "Because in a dict union `a | b`, a key that is in both dicts gets the value from the left operand",
        "Because `find` corrects `_class` the first time a method is called",
        "None of the others"
      ],
      "answer": 1,
      "explanation": "**(b)**: `|` merges two dictionaries, and for duplicate keys the right operand wins, so `\"_class\": Square` overwrites the `\"_class\": Shape` from `shape_new`. `make(Shape, name)` is the **upcall** to the parent constructor, and `|` adds the square-specific values *(Book, Sec. 2.4, pp. 14–15)*. (a) is wrong: `make(cls, *args)` only calls `cls[\"_new\"](*args)`, and here it is called with `Shape`. (c) states the opposite rule. (d) is wrong: `find` only reads `_class`; it never changes the object. (e) is wrong because (b) is correct."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about design and testing concepts from Ch. 2 and Ch. 6 are true?",
      "statements": [
        {
          "text": "With design by contract, a function can be replaced by one with weaker pre-conditions and stronger post-conditions without breaking the program.",
          "answer": true,
          "explanation": "The new function accepts at least the same inputs and promises at least as much about its result *(Book, Glossary, p. 309)*. \"Design by contract is intended to enforce\" the Liskov Substitution Principle *(Glossary, p. 315)*."
        },
        {
          "text": "Multiple inheritance means that a class inherits from a class which itself inherits from another class.",
          "answer": false,
          "explanation": "That is just a chain of single inheritance (e.g. `Square` → `Rectangle` → `Shape` in `shapes_liskov.py`). Multiple inheritance means inheriting **directly** from two or more classes *(Book, Glossary, p. 316)*."
        },
        {
          "text": "A unit test compares the actual result, produced by running the code, with the expected result.",
          "answer": true,
          "explanation": "\"Each test does something to a fixture … and uses assertions to compare the actual result against the expected result\" *(Book, Sec. 6.1, p. 44)*."
        },
        {
          "text": "An exception can only be caught in the same function that raised it.",
          "answer": false,
          "explanation": "\"One part of a program will create and raise an exception to signal that something unexpected has happened; another part will catch it\" *(Book, Glossary, p. 311)*. Our test runner, for example, catches exceptions raised inside the test functions it calls."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "According to Ch. 7, which two parts do most real programming languages have?",
      "options": [
        "A compiler that produces machine code and a linker that combines the files",
        "A test runner and a debugger",
        "An assembler and a disassembler",
        "A parser that translates the source code into a data structure, and a runtime that executes the instructions in that data structure",
        "None of the others"
      ],
      "answer": 3,
      "explanation": "**(d)**: \"Most real programming languages have two parts: a parser that translates the source code into a data structure, and a runtime that executes the instructions in that data structure\" *(Book, Ch. 7, p. 51)*. Our interpreter skips the parser: `json.load` reads the program, which is already a nested list, and `do` with the `do_*` functions is the runtime. (a) describes how C-like languages are built, not the book's two parts. (c) belongs to the virtual machine of Ch. 25. (b) are development tools, not parts of a language. (e) is wrong because (d) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Why does the book's database group its records into blocks that are the size of a page?",
      "options": [
        "Because Python cannot write files larger than one page",
        "Because each block must hold exactly one record",
        "Because the operating system reads and writes files in whole pages of typically 2 or 4 KB, so reading or writing one block costs about as much as one record",
        "Because blocks make it possible to sort the records by key",
        "None of the others"
      ],
      "answer": 2,
      "explanation": "**(c)**: \"computers do file I/O in pages that are typically 2 or 4 kilobytes in size. Even when we want to read a single byte, the operating system always reads a full page\" *(Book, Sec. 18.4, p. 171)*. So \"a more efficient strategy is to group records together in blocks of memory, each of which is the same size as a page\": `add` writes only the current block, and `get` reads only the block it needs *(p. 171)*. This also explains why one file per record would not help much. (a) is made up. (b) is wrong: a block holds `RECORDS_PER_BLOCK` records. (d) is wrong: records are found through the in-memory index, not by sorting. (e) is wrong because (c) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In which order does `do_call` in our interpreter perform the steps of a function call?",
      "options": [
        "Look up the function, push a new frame, evaluate the arguments in that frame, run the body, pop the frame, return the result",
        "Evaluate the arguments, look up the function, push a new frame with the parameters, run the body, pop the frame, return the result",
        "Push a new frame, look up the function, run the body, evaluate the arguments when the body needs them, pop the frame, return the result",
        "Evaluate the arguments, push a new frame, run the body, return the result, and keep the frame for the next call",
        "None of the others"
      ],
      "answer": 1,
      "explanation": "**(b)**: these are the book's six steps: evaluate the arguments, look up the function, create a new environment from the parameters and values, run the body with `do`, discard the environment, return the result *(Book, Sec. 8.2, pp. 60–62)*. In `do_call`, `values = [do(envs, a) for a in args[1:]]` comes before `fun = env_get(envs, func_name)`, and the frame is pushed only afterwards (Week 04 `interpreter.py`). (a) evaluates the arguments in the **new** frame, so a parameter could hide a caller's variable of the same name. (c) is lazy evaluation; our interpreter is eager. (d) keeps the frame, but it is popped after every call. (e) is wrong because (b) is correct."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about functions and the call stack are true?",
      "statements": [
        {
          "text": "A lambda expression is Python's limited form of anonymous function.",
          "answer": true,
          "explanation": "\"Languages like JavaScript make frequent use of anonymous functions; Python provides a limited form called a lambda expression\" *(Book, Glossary, p. 303)*, e.g. `lambda x: 2 * x`."
        },
        {
          "text": "In our language, a function is given a name with `[\"set\", name, [\"func\", ...]]`, just like a variable.",
          "answer": true,
          "explanation": "`func` creates an anonymous function value, and `set` stores it in the environment like any other value; `call` later finds it with `env_get` *(Book, Sec. 8.1, pp. 59–60; Week 04)*."
        },
        {
          "text": "A stack works FIFO: the element that was pushed first is popped first.",
          "answer": false,
          "explanation": "A stack is **LIFO**, last in, first out: the last element pushed is the first one popped (Week 03, slide 17). The call stack works the same way: the most recent call returns first."
        },
        {
          "text": "When the call stack gets too deep, Python raises `StackOverflowError`.",
          "answer": false,
          "explanation": "Python raises **`RecursionError`** (maximum recursion depth exceeded). `StackOverflowError`, which the Week 03 slide names, is the **Java** error."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "What is a context manager?",
      "options": [
        "An object that returns the elements of a collection one at a time",
        "A function that is applied to another function when it is defined, to change its behaviour",
        "An object that automatically executes some operations at the start of a code block and some other operations at the end of it",
        "A simplified replacement for part of a program that is used in tests",
        "A rule that specifies how programs can tell Python to do specific things at specific moments"
      ],
      "answer": 2,
      "explanation": "**(c)**: \"An object that automatically executes some operations at the start of a code block and some other operations at the end of the block\" *(Book, Glossary, p. 308)*, i.e. `__enter__` and `__exit__` in a `with` statement. \"Use the context manager protocol to ensure cleanup operations always execute\" *(Book, Ch. 9, p. 69)*, like `ContextFake` restoring the original function. The other options are the other terms of Ch. 9: (a) an **iterator**, (b) a **decorator**, (d) a **mock object**, and (e) a **protocol** in general, of which the context manager protocol is one example."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "The lecture's `Fake` was created with a function `func`. What does `fake(2, 3)` do?",
      "options": [
        "It calls `func(2, 3)` and returns the result, without recording anything.",
        "It appends `(2, 3)` to `calls`, calls `func(2, 3)`, appends the result to `results` and returns it.",
        "It appends `(2, 3)` to `calls` and returns `value`, ignoring `func`.",
        "It appends `[(2, 3), {}]` to `calls`, calls `func(2, 3)` and returns the result.",
        "None of the others"
      ],
      "answer": 1,
      "explanation": "**(b)**: `__call__(self, *args, **kwargs)` first runs `self.calls.append(args)`; if `self.func is not None` it computes `result = self.func(*args)`, appends it to `self.results` and returns it. Only without `func` does it record and return `self.value` (Week 06 `log_warning.py`). Recording the calls is what makes it a useful mock. (a) forgets the recording. (c) is what happens when `func` is `None`. (d) is the **book's** format, `[args, kwargs]` *(Book, Sec. 9.1, p. 70)*; the lecture stores only `args`. (e) is wrong because (b) is correct."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about protocols and mocks are true?",
      "statements": [
        {
          "text": "Python calls `__exit__` with three arguments besides `self`: the exception type, the exception value and the traceback.",
          "answer": true,
          "explanation": "\"`__exit__` will always be called with three values that tell it whether an exception occurred, and if so, what the exception was\" *(Book, Sec. 9.2, p. 73)*. All three are `None` if no exception occurred."
        },
        {
          "text": "A decorator can only be applied to functions that take exactly one parameter.",
          "answer": false,
          "explanation": "The inner function of the book's decorator is `_inner(*args)`, which accepts any number of arguments and spreads them into the original function *(Book, Sec. 9.3, pp. 74–75)*. Only the **decorator itself** takes exactly one argument, the function."
        },
        {
          "text": "A mock object can record how it was called, e.g. how often or with which arguments.",
          "answer": true,
          "explanation": "Mocks can record their calls and return variable results *(Book, Ch. 9 key points, p. 69)*. Examples: `num_of_calls` in the lecture's `Adder` and `Counter`, and `calls` in `Fake` (Weeks 04 and 06)."
        },
        {
          "text": "`__iter__` must return a list with all elements of the collection.",
          "answer": false,
          "explanation": "`__iter__` returns an **iterator object**, which has a `__next__` method that returns one value at a time and raises `StopIteration` at the end *(Book, Sec. 9.4, p. 76)*. That object can be the collection itself (`Stack`) or a separate cursor (`BetterCursor`)."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "What does `current_time()` in our Python archiver (`backup.py`) return?",
      "options": [
        "The result of `time.time()` as a float, e.g. `1795724968.123`",
        "A `datetime` object with the current date and time",
        "The current time in milliseconds multiplied by 1000, as a string",
        "The current date and time as an ISO string, e.g. `\"2026-12-08T10:15:00\"`",
        "None of the others"
      ],
      "answer": 4,
      "explanation": "**None of the others** is correct: it returns the number of **whole seconds** since 1970 **as a string**, e.g. `\"1795724968\"`. The code takes `time.time()`, formats it and cuts it at the decimal point: `f\"{time_str}\".split(\".\")[0]` (Week 07 `backup.py`). The string becomes the name of the manifest, `<timestamp>.csv`. It is a separate function so that tests can replace it with a mock: \"wrapping it up like this makes it easier to replace with a mock for testing\" *(Book, Sec. 10.3, p. 86)*. (a) is the raw input before formatting. (c) is the Week 08 **Java** version (`currentTimeMillis() * 1000`). (b) and (d) are made up."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about our Python archiver and its tests are true?",
      "statements": [
        {
          "text": "With pyfakefs, a test gets the fake filesystem by declaring a parameter named `fs`.",
          "answer": true,
          "explanation": "pytest sees the parameter name `fs` and passes in the pyfakefs fixture; all file functions then work on an in-memory filesystem (Week 07 `example_pyfakefs.py`; *Book, Sec. 10.2, p. 83*)."
        },
        {
          "text": "`hash_all(root)` returns a dictionary that maps each hash to its file name.",
          "answer": false,
          "explanation": "It returns a **list of tuples** `(relative file name, hash)`, which `write_manifest` writes as CSV rows (Week 07 `hash_all.py`). A dict keyed by hash would lose files that have the same content."
        },
        {
          "text": "The snapshot approach copies every file at every backup, even files that have not changed.",
          "answer": true,
          "explanation": "\"Wasteful to store the same file repeatedly!\" (Week 07, slide 4). Naming the copies after their hash avoids this."
        },
        {
          "text": "An atomic operation may be interrupted part-way through, but it is then undone automatically.",
          "answer": false,
          "explanation": "An atomic operation \"cannot be interrupted\"; it always appears as one indivisible step. The book notes that making multi-file updates atomic \"is a hard problem; file locking is a common approach\" *(Book, Sec. 10.3 box, p. 85)*."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "How does `FileHasher.hashAll` (Week 09) find all files below the source directory?",
      "options": [
        "With `glob(\"**/*.*\")`, like the Python version",
        "With `Files.list(root)`, which returns only the files directly in `root`",
        "With `Files.walk(root)`, filtered with `Files.isRegularFile` and collected with `.toList()`",
        "With a recursive helper method that calls `File.listFiles()` for every folder",
        "None of the others"
      ],
      "answer": 2,
      "explanation": "**(c)**: `Stream<Path> paths = Files.walk(root);` then `paths.filter(path -> Files.isRegularFile(path)).toList()`. `Files.walk` visits all subdirectories, and the filter drops the directories themselves. Each file is then named with `root.relativize(file)` and hashed with `hashFile` (Week 09 `FileHasher.java`). Unlike the Python `glob(\"**/*.*\")`, this also finds files without a dot in their name. (a) is the Python version. (b) would miss subdirectories. (d) would work, but it is not our code. (e) is wrong because (c) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In our Java `Archiver`, `writeManifest` and `copyFiles` are declared `protected abstract`. Who can access a `protected` method in Java?",
      "options": [
        "Only the class itself",
        "Only subclasses",
        "Subclasses and all classes in the same package",
        "Every class",
        "Only classes in the same package"
      ],
      "answer": 2,
      "explanation": "**(c)**: `protected` means subclasses **and** the same package (Week 08). So `LocalArchiver` can implement the steps, and `backup()` can call them. (a) is `private`. (b) is the common trap: subclasses yes, but the package is included too. (d) is `public`. (e) is package-private, i.e. no modifier at all. Python has none of these; the underscore in `_write_manifest` is only a convention."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about the Java archiver and its design are true?",
      "statements": [
        {
          "text": "Refactoring means rewriting code to make it simpler or better structured without changing its functionality.",
          "answer": true,
          "explanation": "This is the book's definition *(Book, Glossary, p. 319)*. Turning the `backup` function into the base class `Archiver` with `LocalArchiver` as a child is such a refactoring *(Book, Sec. 10.4, p. 86)*."
        },
        {
          "text": "`analyze_and_save(options, archiver)` has to be changed every time a new archiver subclass is added.",
          "answer": false,
          "explanation": "It only calls `archiver.backup()` and \"doesn't know whether the archive is compressing files or whether they're being saved locally or remotely … it allows old code to use new code without any changes\" *(Book, Sec. 10.4, p. 87)*."
        },
        {
          "text": "`FileHasher` turns the hash bytes into a hex string with `Hex.encodeHexString` from the Apache Commons Codec library.",
          "answer": true,
          "explanation": "The JDK's `MessageDigest` returns only raw bytes; `org.apache.commons.codec.binary.Hex` turns them into hex digits (Week 09, `java/lib/commons-codec-*.jar`)."
        },
        {
          "text": "In Java, as in Python, the indentation decides which statements belong to a block.",
          "answer": false,
          "explanation": "Java marks blocks with **braces** `{ }`; indentation is only for readers (Week 08, slide 4). In Python, indentation is the syntax."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "A persistence framework can handle user-defined types by converting them to built-in types (e.g. dictionaries) before saving. What is the drawback the book names for this option?",
      "options": [
        "It can lead to some information being lost.",
        "It is the riskiest option, because loading data may run third-party code.",
        "It only works for data that is shared between Python and JavaScript.",
        "It makes aliasing impossible to detect.",
        "None of the others"
      ],
      "answer": 0,
      "explanation": "**(a)**: option 2, \"Provide a way for programs to convert from user-defined types to built-in types and then save those. This option is less restrictive than the first but can lead to some information being lost\" *(Book, Ch. 16, p. 145)*. For example, a `User` object comes back as a plain dictionary. (b) describes option 3, saving class definitions. (c) mixes in option 1, which restricts itself to types common across languages. (d) is wrong: aliasing is handled separately through object ids (Sec. 16.3). (e) is wrong because (a) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Why did the first version of `LoadAlias` fail on a list that contains itself?",
      "options": [
        "Because `id()` returns a different number when the file is loaded again",
        "Because the alias line has an empty value, which `split(\":\")` cannot handle",
        "Because `seen` was a set, which cannot map ids to objects",
        "Because the list was registered in `seen` only after its elements had been loaded, so the alias line inside the list referred to an id that was not known yet",
        "None of the others"
      ],
      "answer": 3,
      "explanation": "**(d)**: `load` calls `load_list`, which loads the elements recursively, and only then runs `self.seen[ident] = result`. The element `alias:<id>:` of a self-containing list is read while the list is still being loaded, so `assert ident in self.seen` fails. The fix registers the new, still empty list **before** loading its elements *(Book, Sec. 16.3, pp. 151–153)*. (a) is wrong: the saved ids from the file are used as keys, not new `id()` values. (c) is wrong: in `LoadAlias`, `seen` is a dict (only `SaveAlias` uses a set). (b) is wrong: `split(\":\", maxsplit=2)` gives an empty third field, which is fine. (e) is wrong because (d) is correct."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about saving and loading data are true?",
      "statements": [
        {
          "text": "`json` keeps integer dictionary keys as integers.",
          "answer": false,
          "explanation": "JSON object keys are always strings, so `{1: \"a\"}` comes back as `{\"1\": \"a\"}` (checked in the Week 09 note; lecture example `recipe.py`)."
        },
        {
          "text": "`pickle` keeps aliasing: two references to the same list are loaded as two references to one list again.",
          "answer": true,
          "explanation": "Checked in the Week 09 note with `r[0] is r[1]` after loading. `json` would create two separate copies."
        },
        {
          "text": "With `SaveAlias`, every line has the form `type:id:value`, where `id` is the `id()` of the saved object.",
          "answer": true,
          "explanation": "E.g. `list:4484025600:1`, and a repeated object is written as `alias:4484025600:` with an empty value *(Book, Sec. 16.3, pp. 150–151)*."
        },
        {
          "text": "The lecture's Week 09 `load` raises `ValueError` for an unknown type name such as `str:hello`.",
          "answer": false,
          "explanation": "No `if` branch matches, so it returns `None` without an error. The **book's** `load` raises `ValueError` *(Book, Sec. 16.1, p. 147)*."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Which range of integers can be represented with n bits in two's complement?",
      "options": [
        "$0$ to $2^n - 1$",
        "$-2^{n-1}$ to $2^{n-1} - 1$",
        "$-(2^{n-1} - 1)$ to $2^{n-1} - 1$, with two representations of zero",
        "$-2^{n-1}$ to $2^{n-1}$",
        "None of the others"
      ],
      "answer": 1,
      "explanation": "**(b)**: two's complement is asymmetric, \"since 0 counts as a positive number, numbers go from −4 to 3, or −16 to 15, and so on. As a result, even if x is a valid number, −x may not be\" *(Book, Sec. 17.1, p. 155)*. With 3 bits that is −4 to 3. (a) is the range of **unsigned** integers. (c) is **sign and magnitude**, which has +0 and −0. (d) contains one value too many: n bits give only $2^n$ patterns. (e) is wrong because (b) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "How can you tell that a byte in a UTF-8 encoded text is a continuation byte?",
      "options": [
        "It starts with the bit `0`.",
        "It starts with the bits `11`.",
        "It starts with the bits `10`.",
        "It is always the byte `0xFF`.",
        "It cannot be recognised without decoding the text from the beginning."
      ],
      "answer": 2,
      "explanation": "**(c)**: a continuation byte is \"the second or subsequent byte in a multi-byte character encoding\" *(Book, Glossary, p. 308)*. In UTF-8 it always has the form `10xxxxxx` with 6 payload bits. This rule \"means that if we look at any byte in a string we can immediately tell if it starts a character or continues a character\" *(Book, Sec. 17.3, p. 158)*. (a) marks a one-byte (ASCII) character. (b) marks the **first** byte of a multi-byte character (`110…`, `1110…`, `11110…`). (d) is made up. (e) is wrong for the reason just quoted."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In `BasicRec`, `key` and `pack_to_file` are static methods. Why must `unpack_from_file` be static as well?",
      "options": [
        "Because it must create a record from bytes, so there is no record object yet to call it on",
        "Because static methods are faster than instance methods",
        "Because Python does not allow instance methods to use `struct.unpack`",
        "Because `FileBackedDatabase` may only call methods of the database itself",
        "None of the others"
      ],
      "answer": 0,
      "explanation": "**(a)**: `unpack_from_file(data)` turns bytes into a **new** `BasicRec`, so it cannot be called on an existing record. Static methods need \"neither the class itself nor an instance\" *(Book, Glossary, p. 322)*. Because all three are static, `FileBackedDatabase` can call them through the record class it stores, `self._record_cls.unpack_from_file(...)`, and never needs to know the format (Week 11). (b) is made up. (c) is wrong: any method can use `struct`. (d) is wrong: the database calls the record class's methods all the time. (e) is wrong because (a) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Why does our virtual machine have exactly 256 words of memory?",
      "options": [
        "Because there are 256 different op codes",
        "Because each instruction is 256 bits long",
        "Because a Python list cannot hold more than 256 elements",
        "Because each of the four registers addresses 64 words",
        "None of the others"
      ],
      "answer": 4,
      "explanation": "**None of the others** is correct: \"we chose the size 256 so that the address of each word will fit in a single byte\" *(Book, Sec. 25.1, p. 243)*. An address is an operand, and every operand is one byte of the 3-byte instruction (`RAM_LEN = 256` in `architecture.py`). (a) is wrong: there are only 11 op codes (`hlt` to `prm`). (b) is wrong: an instruction is 3 bytes. (c) is made up. (d) is wrong: any register can hold any address from 0 to 255."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "How does `_val` in our assembler (Week 12) turn the operand of an instruction such as `bne R2 loop` into a number?",
      "options": [
        "It looks up every operand in the label table first and converts it with `int` only if it is not a label.",
        "It replaces the label by its line number in the source file, comments and empty lines included.",
        "It requires labels to be written with `@`, as in `@loop`, and raises an error otherwise.",
        "It tries `int(token)`; if that raises `ValueError`, it checks that the token is a known label and returns the label's address.",
        "None of the others"
      ],
      "answer": 3,
      "explanation": "**(d)**: `try: return int(token)` / `except ValueError:` then `assert lbl in labels, f\"Unknown label {token}\"` and `return labels[lbl]` (Week 12 `assembler.py`). The address comes from `_find_labels`, which counts only instructions. (a) has the order reversed. (c) is the **book's** syntax: there `_val` checks for a leading `@` *(Book, Sec. 25.3, p. 250)*; the lecture code uses plain names. (b) is wrong: comments, empty lines and the label lines themselves take no space, so the address is the index of the next instruction. (e) is wrong because (d) is correct."
    },
    {
      "type": "parsons",
      "points": 16,
      "language": "python",
      "prompt": "Reconstruct two methods of the lecture's `Assembler` class (Week 12 `assembler.py`). `_is_label(line)` returns `line.endswith(\":\")`; `NUM_REG` is imported from `architecture.py`. Keep the source order: `_find_labels` first, then `_reg`. Arrange the lines in the correct order with the correct indentation; leave out the lines that do not belong to the class.",
      "description": [
        "`_find_labels(lines)` goes through the cleaned lines (no empty lines, no comments) and returns a dictionary from label name to address: a label line ends with `:`, its name is the text before the colon without surrounding spaces, and a label defined twice is an error",
        "labels take no space: only instruction lines advance the current address",
        "`_reg(token)` turns a register token such as `R2` into its number, after checking that it starts with `R`, and checks that the number is a valid register (R0 to R3)"
      ],
      "lines": [
        "result[label] = loc",
        "for ln in lines:",
        "r_number = int(token[1:])",
        "assert label not in result, f\"Duplicated {label}\"",
        "loc = 0",
        "assert token[0] == \"R\", f\"Register {token} does not start with R\"",
        "return result",
        "label = ln[1:].strip()",
        "result[label] = loc + 1",
        "label = ln[:-1].strip()",
        "assert 0 <= r_number < NUM_REG, f\"Illegal register {token}\"",
        "if self._is_label(ln):",
        "def _find_labels(self, lines):",
        "else:",
        "loc += 1",
        "assert 0 <= r_number <= NUM_REG, f\"Illegal register {token}\"",
        "return r_number",
        "class Assembler:",
        "def _reg(self, token):",
        "result = {}"
      ],
      "solutions": [
        [
          [
            18,
            0
          ],
          [
            13,
            1
          ],
          [
            20,
            2
          ],
          [
            5,
            2
          ],
          [
            2,
            2
          ],
          [
            12,
            3
          ],
          [
            10,
            4
          ],
          [
            4,
            4
          ],
          [
            1,
            4
          ],
          [
            14,
            3
          ],
          [
            15,
            4
          ],
          [
            7,
            2
          ],
          [
            19,
            1
          ],
          [
            6,
            2
          ],
          [
            3,
            2
          ],
          [
            11,
            2
          ],
          [
            17,
            2
          ]
        ],
        [
          [
            18,
            0
          ],
          [
            13,
            1
          ],
          [
            5,
            2
          ],
          [
            20,
            2
          ],
          [
            2,
            2
          ],
          [
            12,
            3
          ],
          [
            10,
            4
          ],
          [
            4,
            4
          ],
          [
            1,
            4
          ],
          [
            14,
            3
          ],
          [
            15,
            4
          ],
          [
            7,
            2
          ],
          [
            19,
            1
          ],
          [
            6,
            2
          ],
          [
            3,
            2
          ],
          [
            11,
            2
          ],
          [
            17,
            2
          ]
        ]
      ],
      "explanation": "Solution (two valid orders: the two initialisations `result = {}` and `loc = 0` may be swapped):\n```python\nclass Assembler:\n    def _find_labels(self, lines):\n        result = {}\n        loc = 0\n        for ln in lines:\n            if self._is_label(ln):\n                label = ln[:-1].strip()\n                assert label not in result, f\"Duplicated {label}\"\n                result[label] = loc\n            else:\n                loc += 1\n        return result\n    def _reg(self, token):\n        assert token[0] == \"R\", f\"Register {token} does not start with R\"\n        r_number = int(token[1:])\n        assert 0 <= r_number < NUM_REG, f\"Illegal register {token}\"\n        return r_number\n```\n**Distractors:**\n- **8** `label = ln[1:].strip()` removes the **first** character instead of the trailing colon: `\"loop:\"` would become `\"oop:\"`. `ln[:-1]` drops the last character, the `:` (`_is_label` checked that the line ends with it).\n- **9** `result[label] = loc + 1` is off by one: labels take no space, so a label names the address of the **next instruction**, which is exactly the current `loc` (the number of instructions seen so far). With `count.asm`, `loop` must be 2, not 3.\n- **16** `<= NUM_REG` would accept `R4`, but there are only `NUM_REG` = 4 registers, R0–R3; the lecture uses `0 <= r_number < NUM_REG`.\n\n**Dependencies:** `result` and `loc` must exist before the loop; `label` is computed before the duplicate check, which must come **before** `result[label] = loc` (afterwards the label would always be \"duplicated\"); `else: loc += 1` belongs to the `if`, so only instruction lines advance the address; `return result` comes after the loop. In `_reg`, the format check comes first: for a token such as `loop`, `int(token[1:])` would otherwise raise a `ValueError` instead of the helpful assertion; the range check needs `r_number`. (Week 12 `assembler.py`; the book's `_find_labels` is identical, *Book, Sec. 25.3, p. 249*.)"
    },
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "Reconstruct the book's decorator with a parameter (Ch. 9) and its use. Arrange the lines in the correct order with the correct indentation; leave out the lines that do not belong to the program.",
      "description": [
        "`wrap(label)` creates a decorator; the decorator wraps a function so that each call prints `++ <label>`, then calls the original function with all its positional arguments, then prints `-- <label>`",
        "`original(message)` prints `original: <message>` and is decorated with the label `\"wrapping\"` using the `@` syntax",
        "the program finally calls `original(\"example\")`"
      ],
      "lines": [
        "def _inner(*args):",
        "def _decorate(func):",
        "def original(message):",
        "return _decorate",
        "@wrap(\"wrapping\")",
        "return _inner()",
        "print(f\"-- {label}\")",
        "@wrap",
        "func(*args)",
        "def wrap(label):",
        "original(\"example\")",
        "print(f\"++ {label}\")",
        "func(args)",
        "def _decorate(func, label):",
        "print(f\"original: {message}\")",
        "return _inner"
      ],
      "solution": [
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
          3
        ],
        [
          9,
          3
        ],
        [
          7,
          3
        ],
        [
          16,
          2
        ],
        [
          4,
          1
        ],
        [
          5,
          0
        ],
        [
          3,
          0
        ],
        [
          15,
          1
        ],
        [
          11,
          0
        ]
      ],
      "explanation": "Solution:\n```python\ndef wrap(label):\n    def _decorate(func):\n        def _inner(*args):\n            print(f\"++ {label}\")\n            func(*args)\n            print(f\"-- {label}\")\n        return _inner\n    return _decorate\n\n@wrap(\"wrapping\")\ndef original(message):\n    print(f\"original: {message}\")\n\noriginal(\"example\")\n```\nOutput: `++ wrapping`, `original: example`, `-- wrapping` (*Book, Sec. 9.3, pp. 75–76*).\n\n**Distractors:**\n- **6** `return _inner()` would **call** `_inner` (with no arguments) at decoration time and return its result `None`; the decorator must return the function object `_inner` itself.\n- **8** `@wrap` without arguments would call `wrap(original)`: `label` would be the function and the result `_decorate` would replace `original`. \"A Python decorator must take exactly one argument, which must be the function we want to decorate\", so a decorator with a parameter needs the call `@wrap(\"wrapping\")`, which **returns** the real decorator.\n- **13** `func(args)` passes the whole tuple as **one** argument, so `original` would print `original: ('example',)`. `func(*args)` spreads the tuple again.\n- **14** `def _decorate(func, label):` Python calls the decorator with exactly one argument (the function), so this raises `TypeError`; `label` reaches `_inner` through the closure of `wrap` instead.\n\n**Dependencies:** three levels: `wrap(label)` returns `_decorate`, `_decorate(func)` returns `_inner`, and `_inner` sees `label` and `func` through closures. Each `return` follows the complete definition of the function it returns. `wrap` must be defined before `@wrap(\"wrapping\")` is evaluated; the decorator line stands directly above `def original`; the call comes last."
    },
    {
      "type": "parsons",
      "points": 15,
      "language": "java",
      "prompt": "Reconstruct the constructor of our Java class `LocalArchiver extends Archiver` (Weeks 08–09). The class has the field `private Path backupPath;`; the parent constructor `Archiver(String sourceDir)` stores the source directory as a `Path`. All imports are present. Braces are separate lines; `} catch (...) {` is one line; indentation is shown but not graded. Leave out the lines that do not belong to the constructor.",
      "description": [
        "the constructor passes the source directory to the parent constructor and stores the backup directory as a `Path`",
        "if the backup directory does not exist yet, it is created together with any missing parent directories; an `IOException` is only printed",
        "otherwise, an assertion checks that the existing path is a directory"
      ],
      "lines": [
        "super(backupDir);",
        "if (Files.exists(this.backupPath)) {",
        "public LocalArchiver(String sourceDir, String backupDir) {",
        "if (!Files.exists(this.backupPath)) {",
        "e.printStackTrace();",
        "super(sourceDir);",
        "this.backupPath = Paths.get(backupDir);",
        "}",
        "Files.createDirectory(this.backupPath);",
        "}",
        "assert Files.isDirectory(this.backupPath) : this.backupPath + \" is not a directory\";",
        "try {",
        "Files.createDirectories(this.backupPath);",
        "}",
        "else {",
        "} catch (IOException e) {",
        "}"
      ],
      "solutions": [
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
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
            15,
            2
          ],
          [
            11,
            3
          ],
          [
            8,
            2
          ],
          [
            17,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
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
            15,
            2
          ],
          [
            11,
            3
          ],
          [
            17,
            2
          ],
          [
            8,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
          ],
          [
            10,
            3
          ],
          [
            8,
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
            2
          ],
          [
            17,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
          ],
          [
            10,
            3
          ],
          [
            8,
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
            17,
            2
          ],
          [
            14,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
          ],
          [
            10,
            3
          ],
          [
            17,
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
            2
          ],
          [
            8,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
          ],
          [
            10,
            3
          ],
          [
            17,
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
            8,
            2
          ],
          [
            14,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
          ],
          [
            14,
            3
          ],
          [
            10,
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
            8,
            2
          ],
          [
            17,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
          ],
          [
            14,
            3
          ],
          [
            10,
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
            17,
            2
          ],
          [
            8,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
          ],
          [
            14,
            3
          ],
          [
            8,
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
            10,
            2
          ],
          [
            17,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
          ],
          [
            14,
            3
          ],
          [
            8,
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
            17,
            2
          ],
          [
            10,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
          ],
          [
            14,
            3
          ],
          [
            17,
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
            10,
            2
          ],
          [
            8,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
          ],
          [
            14,
            3
          ],
          [
            17,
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
            8,
            2
          ],
          [
            10,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
          ],
          [
            8,
            3
          ],
          [
            10,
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
            2
          ],
          [
            17,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
          ],
          [
            8,
            3
          ],
          [
            10,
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
            17,
            2
          ],
          [
            14,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
          ],
          [
            8,
            3
          ],
          [
            14,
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
            10,
            2
          ],
          [
            17,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
          ],
          [
            8,
            3
          ],
          [
            14,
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
            17,
            2
          ],
          [
            10,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
          ],
          [
            8,
            3
          ],
          [
            17,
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
            10,
            2
          ],
          [
            14,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
          ],
          [
            8,
            3
          ],
          [
            17,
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
            2
          ],
          [
            10,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
          ],
          [
            17,
            3
          ],
          [
            10,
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
            2
          ],
          [
            8,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
          ],
          [
            17,
            3
          ],
          [
            10,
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
            8,
            2
          ],
          [
            14,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
          ],
          [
            17,
            3
          ],
          [
            14,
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
            10,
            2
          ],
          [
            8,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
          ],
          [
            17,
            3
          ],
          [
            14,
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
            8,
            2
          ],
          [
            10,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
          ],
          [
            17,
            3
          ],
          [
            8,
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
            10,
            2
          ],
          [
            14,
            1
          ]
        ],
        [
          [
            3,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            4,
            2
          ],
          [
            12,
            3
          ],
          [
            13,
            4
          ],
          [
            16,
            3
          ],
          [
            5,
            4
          ],
          [
            17,
            3
          ],
          [
            8,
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
            2
          ],
          [
            10,
            1
          ]
        ]
      ],
      "explanation": "Solution (the four `}` lines are interchangeable):\n```java\npublic LocalArchiver(String sourceDir, String backupDir) {\n    super(sourceDir);\n    this.backupPath = Paths.get(backupDir);\n    if (!Files.exists(this.backupPath)) {\n        try {\n            Files.createDirectories(this.backupPath);\n        } catch (IOException e) {\n            e.printStackTrace();\n        }\n    }\n    else {\n        assert Files.isDirectory(this.backupPath) : this.backupPath + \" is not a directory\";\n    }\n}\n```\n**Distractors:**\n- **1** `super(backupDir);` compiles, but passes the **backup** directory to `Archiver`, which stores it as `sourcePath`: the archiver would back up its own backup directory.\n- **2** `if (Files.exists(this.backupPath)) {` (without `!`) would try to create the directory exactly when it already exists, and run the `isDirectory` assertion when it does not exist.\n- **9** `Files.createDirectory(...)` creates only **one** level and throws `NoSuchFileException` if a parent is missing; the description asks for missing parent directories too, which `createDirectories` creates (like Python's `mkdir(parents=True)`, while the lecture's Python `mkdir()` creates one level only).\n\n**Dependencies:** `super(sourceDir);` must be the **first statement** of a Java constructor; `backupPath` is assigned before it is tested; `Files.createDirectories` throws the checked `IOException`, so it sits in `try` with `} catch (IOException e) {`; the `else` branch with the assertion belongs to the `if`, so the assertion is checked only for a path that already existed (Weeks 08–09 `LocalArchiver.java`)."
    }
  ]
});
