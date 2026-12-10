QUIZ.register({
  "kind": "exam",
  "title": "Practice Exam 1",
  "durationMinutes": 90,
  "questions": [
    {
      "type": "single",
      "points": 2,
      "prompt": "In our dictionary-based object system, how does `call(obj, method_name, *args)` give the method access to the object it was called on?",
      "options": [
        "It stores the object in a global variable `self` before it calls the method.",
        "It passes the object to the method as the first argument.",
        "The method is a closure that captured the object when the object was created.",
        "It copies the object's data into the class dictionary before the call.",
        "None of the others"
      ],
      "answer": 1,
      "explanation": "**(b)** is correct. `call` looks the method up with `find(obj[\"_class\"], method_name)` and then runs `return method(obj, *args)`: the object becomes the first parameter, which plays the role of `self` (Week 01 `shapes_dict.py`; *Book, Sec. 2.3, pp. 11–12*). \"A method is just a function that takes an object of the right kind as its first parameter (typically called `self` in Python)\" *(Book, Sec. 2.1, p. 10)*. (a) is wrong: there is no global `self`. (c) is wrong: the methods are ordinary module-level functions stored once in the class dictionary and shared by all instances; they capture nothing. (d) is wrong: the class dictionary holds only the methods plus `_classname` and `_parent`; the data stays in the object's own dictionary. (e) is wrong because (b) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "What does the Liskov Substitution Principle state?",
      "options": [
        "Software should be open for extension but closed for modification.",
        "Objects of a base class must be usable wherever objects of a derived class are expected.",
        "It should be possible to replace objects in a program with objects of derived classes without breaking the program.",
        "A derived class may add new methods, but must never override a method of its parent.",
        "Every class should have only one parent class, to avoid conflicts between inherited methods."
      ],
      "answer": 2,
      "explanation": "**(c)** is the book's definition *(Book, Glossary, p. 315)*. In the lecture, `shapes_liskov.py` shows the violation: a `Square` derived from `Rectangle` breaks code that relies on `set_width` leaving the height unchanged. (a) is the **Open-Closed Principle** *(Book, Glossary, p. 317)*, which belongs to Ch. 16. (b) has the direction reversed: a derived object must be able to stand in for a base object, not the other way around (a base object lacks what the derived class adds). (d) is wrong: overriding is allowed as long as the contract is kept; with design by contract, a replacement may have weaker pre-conditions and stronger post-conditions, and \"Design by contract is intended to enforce this rule\" *(Book, Glossary, p. 315)*. (e) is about multiple inheritance; LSP says nothing about the number of parents."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In testing, what is a fixture?",
      "options": [
        "A simplified replacement for part of a program whose behaviour is easy to control and predict",
        "A Boolean expression that must be true at a certain point in a program",
        "The value that the code under test is supposed to produce",
        "The thing on which a test is run, such as the parameters of the function being tested",
        "A test that exercises one function or feature and produces pass, fail or error"
      ],
      "answer": 3,
      "explanation": "**(d)**: \"The thing on which a test is run, such as the parameters to the function being tested or the file being processed\" *(Book, Glossary, p. 312)*. \"Each test does something to a fixture (such as the number 19) and uses assertions to compare the actual result against the expected result\" *(Book, Sec. 6.1, p. 44)*. All the other options are terms from the same topic: (a) is a **mock object** *(Glossary, p. 316)*, (b) an **assertion** *(Glossary, p. 304)*, (c) the **expected result** *(Sec. 6.1, p. 44)* and (e) a **unit test** *(Glossary, p. 324)*."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "The function `do` in our interpreter is recursive. What is its base case?",
      "options": [
        "An expression that is a list with a single element",
        "The operation `seq`, which ends the evaluation of a program",
        "An integer, which evaluates to itself",
        "A variable name, which is looked up in the environment",
        "An operation name that is not in `OPS`"
      ],
      "answer": 2,
      "explanation": "**(c)**: `do` begins with `if isinstance(expr, int): return expr`; \"integers 'evaluate' to themselves\" *(Book, Sec. 7.1, p. 52)*. Every other expression must be a list, and `do` dispatches it through `OPS` to a `do_*` function, which calls `do` again on its arguments (Week 03 `interpreter.py`). (a) is wrong: a list such as `[\"seq\"]` is still dispatched to a `do_*` function. (b) is wrong: `do_seq` calls `do` on each of its arguments and returns the last value, so it recurses. (d) is wrong: a variable is read with `[\"get\", \"name\"]`, a list handled by `do_get`; a bare string fails `assert isinstance(expr, list)`. (e) is wrong: an unknown name fails the assertion `func_name in OPS`; that is an error, not a base case."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about the test runner and the interpreter we implemented are true?",
      "statements": [
        {
          "text": "A test function that contains no `assert` at all and raises no exception counts as a pass.",
          "answer": true,
          "explanation": "The runner decides only by what the test raises: no exception means pass, `AssertionError` means fail, any other exception means error *(Book, Sec. 6.1, pp. 44–45)*. A test without an assertion therefore always passes, even though it checks nothing."
        },
        {
          "text": "In our interpreter, a program is a JSON list in which the name of the operation is the last item.",
          "answer": false,
          "explanation": "The operation name is the **first** item: each expression is \"a list with the name of the operation as the first item and the values to be operated on as the other items\" *(Book, Sec. 7.1, p. 51)*. This is prefix notation, e.g. `[\"add\", 1, 2]`."
        },
        {
          "text": "`OPS` is built by introspection: every global whose name starts with `do_` is registered under its name without that prefix.",
          "answer": true,
          "explanation": "`get_ops()` loops over `globals()` and keeps every entry whose name starts with `\"do_\"`, storing it under the name with the prefix removed (`\"do_add\"` → `\"add\"`) *(Book, Sec. 7.3, pp. 55–56)*."
        },
        {
          "text": "Our interpreter is a compiler, because it translates the whole program into instructions before running any of it.",
          "answer": false,
          "explanation": "\"A compiler translates a program into runnable instructions before the program runs, while an interpreter generates instructions on the fly as the program is running\" *(Book, Ch. 7 box \"Two Ways to Run Code\", p. 51)*. Our `do` evaluates each expression as it reaches it, so it is an interpreter."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "What is a closure?",
      "options": [
        "A function without a name, such as a `lambda` expression",
        "A section of the call stack that records the details of a single function call",
        "A record that stores a function together with the environment in which it was defined",
        "A function that is applied to another function when that function is defined, to change its behaviour",
        "None of the others"
      ],
      "answer": 2,
      "explanation": "**(c)**: \"A record that stores a function and its environment so that variables that were in scope when the function was defined can still be accessed from within the function even if they are no longer visible to other parts of the program\" *(Book, Glossary, p. 307)*. Example: `cumulative_mean` from Week 04 keeps its `data` list alive inside the returned function. (a) is an **anonymous function** *(Glossary, p. 303)*. (b) is a **stack frame** *(Glossary, p. 321)*. (d) is a **decorator** *(Glossary, p. 309)*. Decorators are often built from closures, but they are not the same thing. (e) is wrong because (c) is correct."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about functions and scoping in our interpreter and in Python are true?",
      "statements": [
        {
          "text": "In our interpreter, a call pushes a new dictionary onto the list `envs`, and this dictionary is removed again after the function body has been evaluated.",
          "answer": true,
          "explanation": "`do_call` builds a frame from the parameters and the argument values, appends it to `envs`, evaluates the body with `do`, then pops it. These are steps 3–5 of the book's six steps of a call *(Book, Sec. 8.2, pp. 60–62)*."
        },
        {
          "text": "Our interpreter evaluates the arguments of a call only when the function body needs their values (lazy evaluation).",
          "answer": false,
          "explanation": "It is **eager**: `values = [do(envs, a) for a in args[1:]]` runs before the new frame is pushed. \"Evaluating a function's arguments before we run it is called eager evaluation\" *(Book, Sec. 8.2 box \"Eager and Lazy\", p. 60)*."
        },
        {
          "text": "Python uses dynamic scoping, and this is what makes closures possible.",
          "answer": false,
          "explanation": "Python uses **lexical** scoping; our interpreter is the one with dynamic scoping. \"Most programming languages used lexical scoping, which figures out what a variable name refers to based on the structure of the program text\" *(Book, Sec. 8.2, p. 61)*. Closures depend on lexical scoping: the inner function sees the variables of the function it is **written** in *(Book, Sec. 8.3, pp. 62–63)*."
        },
        {
          "text": "An inner function that only appends to a list from its enclosing function does not need `nonlocal`.",
          "answer": true,
          "explanation": "`nonlocal` is only needed to **rebind** a name of the enclosing function. `data.append(value)` changes the list object without rebinding `data`, which is why the lecture's `cumulative_mean` works without `nonlocal` (Week 04, slides 6–7)."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In Python's iterator protocol, how does `__next__` tell the `for` loop that there are no more values?",
      "options": [
        "It returns `None`.",
        "It returns `False`.",
        "It raises `IndexError`.",
        "It raises `StopIteration`.",
        "It calls `__exit__` on the iterator."
      ],
      "answer": 3,
      "explanation": "**(d)**: the iterator's `__next__` returns the next value, or raises `StopIteration` when there is none left; the `for` loop catches that exception and ends *(Book, Sec. 9.4, p. 76)*. (a) and (b) are wrong: `None` and `False` are ordinary values, so the loop would hand them to the body and continue. (c) is wrong: in the lecture's `Stack`, `pop` raises `IndexError` when the stack is empty, and `__next__` has to turn it into `StopIteration`; an `IndexError` would escape and crash the loop. (e) is wrong: `__exit__` belongs to the context manager protocol (`with`), not to iteration *(Book, Sec. 9.2, p. 73)*."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "What does it mean when `@wrap` is written in front of `def original(...)`?",
      "options": [
        "`original = wrap(original)` is executed once, right after `original` has been defined.",
        "`wrap(original)` is called again every time `original` is called.",
        "`wrap = original(wrap)` is executed when the module is loaded.",
        "`original` is registered in the `OPS` table under the name `wrap`.",
        "`wrap` is only used when `original` raises an exception."
      ],
      "answer": 0,
      "explanation": "**(a)**: Python has \"built-in support\" for wrapping: \"We define the decorator function that does the wrapping as before, but then use `@wrap` to apply it rather than `name = wrap(name)`\" *(Book, Sec. 9.3, p. 75)*. A decorator is applied \"when function B is being defined\" *(Book, Glossary, p. 309)*. (b) is wrong: `wrap` runs only once; what runs on every call is the inner function that `wrap` returned. (c) reverses the roles. (d) mixes in the interpreter's `OPS` table from Ch. 7. (e) is made up."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about protocols in Python are true?",
      "statements": [
        {
          "text": "`__exit__` is also called when an exception is raised inside the `with` block.",
          "answer": true,
          "explanation": "\"`__exit__` will always be called with three values that tell it whether an exception occurred, and if so, what the exception was\" *(Book, Sec. 9.2, p. 73)*. This is what makes context managers suitable for clean-up, such as `ContextFake` restoring the original function."
        },
        {
          "text": "The variable after `as` in `with C() as x:` is always the object created by `C()`.",
          "answer": false,
          "explanation": "`x` is bound to the **return value of `__enter__`** *(Book, Sec. 9.2, pp. 72–73)*. Our `ContextFake.__enter__` returns `self`, and so does a file object, which is why it often looks like the constructed object; an `__enter__` that returns nothing binds `None`."
        },
        {
          "text": "A mock object is a simplified replacement for part of a program whose behaviour is easy to control and predict.",
          "answer": true,
          "explanation": "This is the book's definition; mocks are used in unit tests \"to simulate databases, web services, and other complex systems\" *(Book, Glossary, p. 316; Sec. 9.1, p. 69)*."
        },
        {
          "text": "If `__iter__` returns `self`, two nested loops over the same object each keep their own position.",
          "answer": false,
          "explanation": "Both loops then share the **one** position stored in the object, so the inner loop disturbs the outer one: \"we only have one pair of variables … to store the current location, but two loops trying to use them\" *(Book, Sec. 9.4, p. 77)*. The fix is an `__iter__` that returns a new cursor object for each loop (`BetterCursor`)."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In our file archiver, under which name is the backup copy of a file stored?",
      "options": [
        "`<hash>.bck`, directly in the backup directory",
        "`<original file name>.bck`, in a subfolder named after the backup's timestamp",
        "`<timestamp>.csv`, directly in the backup directory",
        "`<hash>/<original file name>`",
        "None of the others"
      ],
      "answer": 0,
      "explanation": "**(a)**: the copy is named after the hash of its content, so identical content is stored only once and renaming a file adds nothing. \"We do not need subfolders (they are in the file name)\" (Week 07 slides 7–8; `backup.py`; *Book, Sec. 10.3, p. 86*). This meets the requirement to store \"any particular version of a file only once\" *(Book, p. 81)*. (b) is the wasteful snapshot approach that the lecture rejects. (c) is the name of the **manifest**, not of a copy. (d) is wrong: there are no subfolders, and the original name is kept only in the manifest. (e) is wrong because (a) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Our abstract Java class `Archiver` defines `backup()`, which calls the abstract methods `writeManifest` and `copyFiles`; `LocalArchiver` implements them. Which design pattern is this?",
      "options": [
        "Iterator pattern",
        "Decorator",
        "Template Method pattern",
        "Open-Closed Principle",
        "None of the others"
      ],
      "answer": 2,
      "explanation": "**(c)**: \"A design pattern in which a parent class defines an overall sequence of operations by calling abstract methods that child classes must then implement\" *(Book, Glossary, p. 322)*. `backup()` fixes the steps; the subclasses decide how to write the manifest and copy the files (Weeks 08–09; *Book, Sec. 10.4, pp. 86–87*). (a) hides different data structures behind loops *(Glossary, p. 314)*. (b) wraps one function with another *(Sec. 9.3)*. (d) is a design **rule**, not a pattern (Ch. 16). Template Method helps to follow it, but it is not the name of this structure. (e) is wrong because (c) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "What happens to the `assert` statements in our Java archiver (e.g. in `Main`) when we start it with `java archiver.Main src backup`?",
      "options": [
        "They are checked, just like Python's `assert`.",
        "The code does not compile, because `AssertionError` is a checked exception that must be declared.",
        "They are skipped, because Java only checks assertions when the JVM is started with `-ea`.",
        "They are checked by `javac` at compile time instead of at runtime.",
        "None of the others"
      ],
      "answer": 2,
      "explanation": "**(c)**: Java assertions are disabled by default; only `java -ea archiver.Main ...` (\"enable assertions\") runs them (Week 08). (a) is wrong: Python's `assert` is on by default, Java's is not. (b) is wrong: `AssertionError` is an `Error`, i.e. **unchecked**, so it never has to be declared. (d) is wrong: the conditions depend on runtime values such as `args.length` and can only be evaluated when the program runs. (e) is wrong because (c) is correct."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about Python and Java, as compared in the lecture, are true?",
      "statements": [
        {
          "text": "Java checks types when the code is compiled; Python checks types while the program runs.",
          "answer": true,
          "explanation": "Static typing: \"the types of values are checked as code is being compiled\"; dynamic typing: \"types are checked as the program is running\" *(Book, Glossary, pp. 322, 310)*; Week 08, slide 4."
        },
        {
          "text": "Python type hints such as `def backup(src: Path) -> None` are checked when the program runs and raise a `TypeError` if they are violated.",
          "answer": false,
          "explanation": "Type annotations are \"optional and unchecked\" (Week 08, slide 4). Python ignores them at runtime; only external tools such as type checkers and IDEs use them. A type hint is \"a compromise between static typing and dynamic typing\" *(Book, Glossary, p. 324)*."
        },
        {
          "text": "A method that calls `Files.copy`, which can throw the checked exception `IOException`, must catch it or declare it with `throws`; otherwise the code does not compile.",
          "answer": true,
          "explanation": "This is the rule for checked exceptions (Week 08, slide 5). That is why `LocalArchiver` wraps `Files.copy` and `FileWriter` in `try { ... } catch (IOException e)`."
        },
        {
          "text": "`@Override` changes which method is executed at runtime.",
          "answer": false,
          "explanation": "`@Override` only asks the compiler to check that the method really overrides a superclass method (a typo becomes a compile error). Dynamic dispatch picks the subclass method with or without the annotation (Week 08)."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In our persistence framework (`persistence.py`), `save` checks `isinstance(thing, bool)` before `isinstance(thing, int)`. Why?",
      "options": [
        "Because `isinstance(True, int)` is `False`, so Booleans would otherwise not be saved at all.",
        "Because `int` is a subclass of `bool`.",
        "Because Booleans are written in binary and integers as text.",
        "The order does not matter; checking `bool` first only makes the file easier to read.",
        "None of the others"
      ],
      "answer": 4,
      "explanation": "**None of the others** is correct. The real reason: `bool` is a subclass of `int`, so `isinstance(True, int)` is `True`. With the `int` check first, `True` would be saved as `int:True`, and loading would fail on `int(\"True\")` *(Book, Sec. 16.1, p. 146)*. (a) states the opposite fact. (b) swaps parent and child class. (c) is wrong: every line of the format is text, `type:value`. (d) is wrong: the order decides which branch catches `True`."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about object persistence are true?",
      "statements": [
        {
          "text": "In our framework, `load` turns the value of a `bool:` line into a Boolean with `bool(value)`.",
          "answer": false,
          "explanation": "It uses the lookup table `{\"True\": True, \"False\": False}`, because `bool(\"False\")` is `True`: every non-empty string is truthy (Week 09 `persistence.py`)."
        },
        {
          "text": "`pickle` saves objects in a Python-specific way, while `json` saves some kinds of data as text that has become a cross-language standard.",
          "answer": true,
          "explanation": "\"`pickle` … saves objects in a Python-specific way, while the `json` module saves some kinds of data as text formatted like JavaScript objects. As odd as it may seem, this has become a cross-language standard\" *(Book, Ch. 16, p. 145)*."
        },
        {
          "text": "Saving class definitions together with the objects' values is the most powerful way to handle user-defined types, but also the riskiest.",
          "answer": true,
          "explanation": "\"This choice is the most powerful, but it is also the hardest to implement, particularly across languages. It is also the riskiest\" *(Book, Ch. 16, p. 145)*. Loading data could then run code from somebody else."
        },
        {
          "text": "In the OCP version of our framework (`persistence_ocp.py`), supporting a new type requires adding a branch to the `if`/`elif` chain in `save`.",
          "answer": false,
          "explanation": "There is no such chain any more. `save` builds the method name `\"save_\" + type(thing).__name__` and calls it with `getattr`, so a new type only needs a new `save_<type>`/`load_<type>` method, e.g. in a subclass. `save` itself stays closed for modification *(Book, Sec. 16.2, p. 148)*."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In our `pack_string` function, what is written in front of the bytes of the string?",
      "options": [
        "The number of characters in the string, as a 4-byte integer",
        "The type name and the length, separated by `:`",
        "Nothing; the end of the string is marked by a null byte instead",
        "The number of bytes of the UTF-8 encoded string, as a 4-byte integer",
        "The name of the encoding, followed by a null byte"
      ],
      "answer": 3,
      "explanation": "**(d)**: `as_bytes = bytes(as_string, \"utf-8\")`, `header = pack(\"i\", len(as_bytes))`, then the body `pack(f\"{len(as_bytes)}s\", as_bytes)`. \"The trick is to save the size along with the data. If we always use exactly the same number of bytes to store the size, we can read it back safely\" *(Book, Sec. 17.4, p. 162)*. (a) is the trap: for text like `\"grüezi\"` the number of characters (6) differs from the number of bytes (7), and `unpack_string` needs the bytes. (b) is the **text** format of our persistence framework (Ch. 16). (c) is how C stores strings, not our format. (e) is made up: the encoding is always UTF-8 and is not stored."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which statements about character encodings and integers are true?",
      "statements": [
        {
          "text": "ASCII uses the codes 0–127; the ANSI standard defined characters for the codes 128–255.",
          "answer": true,
          "explanation": "ASCII covers 0–127 (0–31 are control codes); ANSI is \"an extension of ASCII that standardized the characters represented by the codes 128 to 255\" *(Book, Sec. 17.3, p. 157; Glossary, p. 303)*."
        },
        {
          "text": "A Unicode code point also determines how many bytes a character occupies in memory.",
          "answer": false,
          "explanation": "A code point is only \"a number that uniquely identifies a character\" *(Book, Glossary, p. 307)*. How it is stored is defined by separate encodings such as UTF-8 (1–4 bytes) or UTF-32 (always 4 bytes) *(Book, p. 158)*."
        },
        {
          "text": "Shifting an integer one bit to the left multiplies it by 2.",
          "answer": true,
          "explanation": "Each bit moves to the next higher power of two: `0110` (6) `<< 1` gives `1100` (12) *(Book, p. 157)*."
        },
        {
          "text": "Sign and magnitude is preferred over two's complement because it has only one representation of zero.",
          "answer": false,
          "explanation": "It is the other way round: sign and magnitude \"gives us two zeroes, one positive and one negative\", and it needs more complicated hardware, which is why programs use two's complement *(Book, Sec. 17.1, p. 155)*."
        }
      ]
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "Why does the constructor of our `DictDatabase` take a key function such as `BasicRec.key`?",
      "options": [
        "To compute the key of each added record, so that the database is not tied to one kind of record",
        "To compute the hash that is used as the name of the database file",
        "To sort the records before they are written to the file",
        "To convert a record into bytes before it is saved",
        "None of the others"
      ],
      "answer": 0,
      "explanation": "**(a)**: \"we have to provide a function that takes a record and returns its key. We store that function in the `Database` object for later use\" *(Book, Sec. 18.1, p. 165)*. `add` calls it to find the dictionary key. The database is responsible for **where** records are stored; the record class decides what its key is and how it becomes bytes (Week 11 `database.py`). (b) mixes in the archiver of Ch. 10. (c) is wrong: nothing is sorted. (d) is the job of the record's `pack_to_file`, which `FileBackedDatabase` calls through the record class. (e) is wrong because (a) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "What does `add(record)` do in our `FileBackedDatabase`?",
      "options": [
        "It appends only the new record to the end of the file.",
        "It stores the record only in memory; the file is written when the program ends.",
        "It writes the record into the block that `seq_id // RECORDS_PER_BLOCK` selects.",
        "It appends the record to the file and then removes older versions of it (compaction).",
        "None of the others"
      ],
      "answer": 4,
      "explanation": "**None of the others** is correct. `add` first calls `super().add(record)` (the dictionary of `DictDatabase`) and then `_save()`, which opens the file in `\"wb\"` mode and writes **all** records again (Week 11). \"We are loading the entire database the first time we want a single record, and saving the entire database every time we add a record\" *(Book, Sec. 18.3, p. 170)*. (a) and (d) describe an append-only, log-structured design, which ours is not. (b) is wrong: the file is rewritten at every `add`. (c) is the book's block-based `Blocked` database *(Sec. 18.4)*, not our `FileBackedDatabase`."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "In our virtual machine, where are the program and its data stored?",
      "options": [
        "The program in RAM; the data only in the four registers R0–R3",
        "The program in a separate, read-only instruction memory; the data in RAM",
        "Both together in a single block of 256 words of memory",
        "The program in RAM; the data in a separate file that `.data` points to",
        "None of the others"
      ],
      "answer": 2,
      "explanation": "**(c)**: \"256 words of memory, each of which can store a single value. Both the program and its data live in this single block of memory; we chose the size 256 so that the address of each word will fit in a single byte\" *(Book, Sec. 25.1, p. 243)*. In `vm.py`, `initialize` copies the program into `self.ram` (`RAM_LEN = 256`) and fills the rest with 0; `ldr` and `str` read and write the same list (Week 12). (a) is wrong: the registers hold only four values, and `str` writes data into RAM. (b) is wrong: there is no separate instruction memory, and nothing is read-only. (d) is wrong: in the book, `.data` only marks where the data section starts in the **same** memory, right after the program *(Sec. 25.4, p. 251)*, and the lecture assembler has no `.data` at all. (e) is wrong because (c) is correct."
    },
    {
      "type": "single",
      "points": 2,
      "prompt": "What does our assembler (`assembler.py`) do?",
      "options": [
        "It turns numeric machine instructions back into assembly code.",
        "It executes the instructions one by one and updates the registers.",
        "It turns the JSON list programs of our interpreter into instructions for the VM.",
        "It translates assembly code such as `ldc R0 3` into numeric instructions and replaces labels by addresses.",
        "None of the others"
      ],
      "answer": 3,
      "explanation": "**(d)**: an assembler \"is just a small compiler for a language that very closely represents actual machine instructions\" *(Book, Sec. 25.3, p. 247)*. `assemble` drops comments and empty lines, `_find_labels` records the address of each label (labels take no space), and `_compile` packs op code and operands into one number, written out as 6 hex digits (Week 12; *pp. 248–250*). (a) is a **disassembler**, which the book leaves as an exercise *(p. 254)*. (b) is the job of the **virtual machine** (`VirtualMachine.run`). (c) is wrong: the assembler reads assembly text; it has nothing to do with the Ch. 7 interpreter. (e) is wrong because (d) is correct."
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
