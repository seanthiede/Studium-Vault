# Practice Exam Log

What each practice exam asked, so later exams do not repeat questions.

> [!info] Update 2026-12-08: question style
> Q1–22 (single choice and Kprim) of exams 1–4 were rewritten in the style of the real exam 2025: short, direct questions about the book's terms and about how our implementations are designed, with short options whose distractors are terms from other chapters. No code tracing. The Parsons problems were kept. Ch. 25 questions now use the Week 12 lecture code (`assembler.py`, `vm.py`, `architecture.py`) plus the book.

## Practice Exam 1 (`exam01.js`)
Parsons: 2 Python + 1 Java. "None of the others" correct in Q15 and Q20.
**Q1–22 rewritten on 2026-12-08 in the style of the real exam 2025**: short, direct questions about terms and about how our implementations are designed, with short options (distractors are terms from other chapters). The earlier code-tracing questions were removed. The Parsons problems were kept.

1. SC, Ch. 2: how `call` gives the method its object (passes it as the first argument)
2. SC, Ch. 2: definition of the Liskov Substitution Principle (distractors: OCP, reversed direction)
3. SC, Ch. 6: what a fixture is (distractors: mock, assertion, expected result, unit test)
4. SC, Ch. 7: base case of `do` (an integer evaluates to itself)
5. Kprim, Ch. 6/7: test without `assert` passes, operation name is the first item, `OPS` via introspection, interpreter vs. compiler
6. SC, Ch. 8: what a closure is (distractors: anonymous function, stack frame, decorator)
7. Kprim, Ch. 8: `do_call` pushes/pops a frame, eager not lazy, Python is lexical, appending needs no `nonlocal`
8. SC, Ch. 9: `__next__` signals the end by raising `StopIteration`
9. SC, Ch. 9: `@wrap` means `original = wrap(original)` once at definition
10. Kprim, Ch. 9: `__exit__` runs on exceptions, `as` binds `__enter__`'s return value, mock definition, `__iter__` returning `self` breaks nested loops
11. SC, Ch. 10: backup copy is named `<hash>.bck` directly in the backup directory
12. SC, Ch. 10 Java: `Archiver.backup()` + abstract steps = Template Method pattern
13. SC, Ch. 10 Java: Java `assert` skipped without `-ea`
14. Kprim, Ch. 10 Python vs. Java: static vs. dynamic typing, unchecked type hints, checked `IOException`, `@Override` is only a compiler check
15. SC, Ch. 16: why `bool` is checked before `int` (answer: None of the others)
16. Kprim, Ch. 16: Booleans loaded via lookup table, pickle vs. json, saving class definitions is riskiest, OCP needs no new `if` branch
17. SC, Ch. 17: `pack_string` header = 4-byte integer with the number of UTF-8 bytes
18. Kprim, Ch. 17: ASCII/ANSI ranges, code point does not fix storage, left shift doubles, sign and magnitude has two zeros
19. SC, Ch. 18: purpose of the key function in `DictDatabase`
20. SC, Ch. 18: `FileBackedDatabase.add` rewrites the whole file (answer: None of the others)
21. SC, Ch. 25: program and data share one block of 256 words
22. SC, Ch. 25: what the assembler does (distractors: disassembler, VM)
23. Parsons Python (16 P.), Ch. 18: `FileBackedDatabase._save` / `_load`
24. Parsons Python (15 P.), Ch. 9: `ContextFake` (`__init__`, `__enter__`, `__exit__`)
25. Parsons Java (15 P.), Ch. 10: `FileHasher.hashAll` (Week 09)

## Practice Exam 2 (`exam02.js`)
Parsons: 2 Python + 1 Java. "None of the others" correct in Q18 and Q21.
**Q1–22 rewritten on 2026-12-08 in the style of the real exam 2025** (short, direct questions about terms and about how our implementations are designed). The earlier code-tracing questions were removed. The Parsons problems were kept.

1. SC, Ch. 2: what a contract is (`Shape`)
2. Kprim, Ch. 2: object dict holds data + `_class`, root `_parent` is `None`, `*args` is a tuple (not a list), `**` spreads by key name
3. SC, Ch. 6: `__name__` of an imported module is its own name
4. SC, Ch. 7: the environment `env` is a dict from names to values (distractor: the Ch. 8 `envs`)
5. SC, Ch. 7: expression vs. statement (in our language everything is an expression)
6. SC, Ch. 8: `do_func` returns `["func", params, body]` unevaluated
7. Kprim, Ch. 8: `env_set` writes into `envs[-1]`, frame is popped after the call, dynamic scoping is easier to implement, variable capture keeps variables (not copies)
8. SC, Ch. 9: `obj(...)` becomes `obj.__call__(...)`
9. SC, Ch. 9: why a decorator with arguments needs three nested functions
10. Kprim, Ch. 9: Iterator pattern, lecture `Fake` loses kwargs, `__enter__` takes no parameters, exceptions are suppressed only if `__exit__` returns true
11. SC, Ch. 10: manifest = `<timestamp>.csv` with header `filename,hashcode`
12. Kprim, Ch. 10: hash function definition, `HASH_LEN = 16` (not the full hash), time of check/time of use, pytest fixtures are fresh per test
13. SC, Ch. 10 Java: what the JIT compiler does (hot spots)
14. SC, Ch. 10 Java: `FileEntry` replaces the tuple (private fields + getters)
15. Kprim, Ch. 10 Python vs. Java: abstract class compile vs. runtime, `ZIPArchiver` return type is a compile error, `.class` files, Python uses `.pyc` (not `.class`)
16. SC, Ch. 16: what an atomic value is (distractors: atomic operation, alias, boxed value)
17. SC, Ch. 16: `SaveAlias` keeps `id()`s in a set
18. SC, Ch. 17: `struct.unpack` always returns a tuple (answer: None of the others)
19. SC, Ch. 18: what a key-value store is (distractor: log-structured)
20. SC, Ch. 18: why `_load` uses `super().add` (`self.add` would rewrite/truncate the file)
21. SC, Ch. 25: a label takes no space (answer: None of the others)
22. Kprim, Ch. 25: `fetch` masks the lowest byte, `beq` tests for zero, no memory-to-memory operations, constants fit in one byte
23. Parsons Python (16 P.), Ch. 16: `load(reader)` (Week 09 `persistence.py`, without asserts and `float`)
24. Parsons Python (15 P.), Ch. 25: `VirtualMachine.run` with `hlt`, `ldc`, `ldr`, `str`, `beq` (Week 12 `vm.py`, same as book)
25. Parsons Java (15 P.), Ch. 10: `FileHasher` with `HASH_LEN` + `hashFile` (Week 09)

## Practice Exam 3 (`exam03.js`)
Parsons: 1 Python + 2 Java (every third exam). Both Java problems come from Ch. 10, because the Week 13 Java VM code is not in the vault yet (decided with the user). "None of the others" correct in Q13 and Q17.
**Q1–22 rewritten on 2026-12-08 in the style of the real exam 2025** (short, direct questions about terms and about how our implementations are designed). The earlier code-tracing questions were removed. The Parsons problems were kept.

1. SC, Ch. 2: what an upcall is (distractors: monkey patching, dynamic dispatch, spreading, varargs)
2. Kprim, Ch. 2/6: monkey patching, static vs. class method, `globals()`, `callable` instead of `type`
3. SC, Ch. 6: what registering a function means
4. SC, Ch. 7: `assert`s in the interpreter = defensive programming
5. SC, Ch. 8: contents of a stack frame (locals + return address)
6. Kprim, Ch. 8 (Week 03): LEGB, `global` vs. `nonlocal`, unwinding the call stack, shadowing `len`
7. SC, Ch. 9: what `fake_it` does (no restore)
8. SC, Ch. 9: iterating over `Stack` gives LIFO order and empties it
9. Kprim, Ch. 9: `ContextFake.__enter__` saves the original, append mode, `BetterCursor` per loop, naive wrapper recursion
10. SC, Ch. 10: the two requirements of a version control archive
11. Kprim, Ch. 10: `patch` where the name is looked up, `return_value`, `copy_files` only if missing, helper function definition
12. SC, Ch. 10 Java: `Files.createDirectories` also creates parents
13. SC, Ch. 10 Java: `hashFile` prints the stack trace and returns `null` (answer: None of the others)
14. Kprim, Ch. 10 Java vs. Python: `args[0]`, underscore is only a convention, abstract method, `relativize`
15. SC, Ch. 16: `hasattr`/`getattr` dispatch in `persistence_ocp.save`
16. SC, Ch. 16: dict format `dict:N` + key, value recursively
17. SC, Ch. 17: `ü` takes 2 bytes in UTF-8 (answer: None of the others)
18. SC, Ch. 17: `"rb"` gives `bytes` without decoding
19. SC, Ch. 18: fixed-size vs. length-prefixed records (space vs. time)
20. SC, Ch. 18: `Database(ABC)` without `@abstractmethod` can be instantiated
21. SC, Ch. 25: why the constructor calls `initialize([])`
22. Kprim, Ch. 25: `fetch` always unpacks two operands, `ldr` loads from memory, constants in `architecture.py`, no variable-length instructions
23. Parsons Python (16 P.), Ch. 8: `do_call` (Week 04, without the debug prints)
24. Parsons Java (15 P.), Ch. 10: abstract class `Archiver` without constructor (Week 09)
25. Parsons Java (15 P.), Ch. 10: `LocalArchiver.copyFiles` with `@Override` (Week 09)

## Practice Exam 4 (`exam04.js`)
Parsons: 2 Python + 1 Java. "None of the others" correct in Q10 and Q21. The Java problem again comes from Ch. 10, because the Week 13 folder (Java VM) is still empty.
**Q1–22 rewritten on 2026-12-08 in the style of the real exam 2025** (short, direct questions about terms and about how our implementations are designed). The earlier code-tracing questions were removed. The Parsons problems were kept.

1. SC, Ch. 2: `make(Shape, name) | {...}`: right operand of `|` wins, so `_class` is `Square`
2. Kprim, Ch. 2/6: design by contract (weaker pre-, stronger post-conditions), multiple inheritance vs. a chain, actual vs. expected result, exceptions are caught elsewhere
3. SC, Ch. 7: the two parts of a language: parser + runtime
4. SC, Ch. 18: why blocks have the size of a page (OS I/O in 2–4 KB pages)
5. SC, Ch. 8: order of the steps in `do_call` (evaluate args first)
6. Kprim, Ch. 8: lambda = anonymous function, functions are named with `set`, stack is LIFO (not FIFO), Python raises `RecursionError` (not `StackOverflowError`)
7. SC, Ch. 9: what a context manager is (distractors: iterator, decorator, mock, protocol)
8. SC, Ch. 9: what the lecture's `Fake.__call__` does with `func`
9. Kprim, Ch. 9: `__exit__` gets three arguments, decorators work for any signature, mocks record calls, `__iter__` returns an iterator (not a list)
10. SC, Ch. 10: `current_time()` returns whole seconds as a string (answer: None of the others)
11. Kprim, Ch. 10: pyfakefs `fs` parameter, `hash_all` returns a list of tuples (not a dict), snapshot approach is wasteful, atomic operations cannot be interrupted
12. SC, Ch. 10 Java: `hashAll` uses `Files.walk` + `isRegularFile` + `toList`
13. SC, Ch. 10 Java: `protected` = subclasses and the same package
14. Kprim, Ch. 10 Java: refactoring definition, `analyze_and_save` needs no changes, Commons Codec `Hex`, braces vs. indentation
15. SC, Ch. 16: drawback of converting user-defined types to built-in types (information loss)
16. SC, Ch. 16: why the first `LoadAlias` failed on a self-containing list
17. Kprim, Ch. 16: JSON turns int keys into strings, pickle keeps aliasing, `SaveAlias` line format `type:id:value`, lecture `load` returns `None` for unknown types
18. SC, Ch. 17: two's complement range for n bits
19. SC, Ch. 17: UTF-8 continuation bytes start with `10`
20. SC, Ch. 18: why `unpack_from_file` is static
21. SC, Ch. 25: why 256 words (an address fits in one byte) (answer: None of the others)
22. SC, Ch. 25: how the lecture's `_val` handles numbers and labels (book uses `@`)
23. Parsons Python (16 P.), Ch. 25: `Assembler._find_labels` + `_reg` (Week 12 `assembler.py`)
24. Parsons Python (15 P.), Ch. 9: book's decorator with a parameter, `wrap(label)` / `_decorate` / `_inner` + `@wrap("wrapping")` (Sec. 9.3, p. 75)
25. Parsons Java (15 P.), Ch. 10: `LocalArchiver` constructor (`super`, `createDirectories`, `try`/`catch`, `else` + assertion) (Weeks 08–09)

## Practice Exam 5 (`exam05.js`) = the real exam of Dec 17, 2025
Converted on 2026-12-10 from a copy of `~/Downloads/Exam_2025.pdf` (the original stays untouched). Questions are **verbatim** from the real exam (no Kprim; 22 SC + 3 Parsons = 90 points). Worked solutions: `~/Downloads/Exam_2025_solutions.pdf`. Future practice exams must not repeat these questions.
"None of the others" is never the correct answer in this exam.

1. SC, Ch. 17: variable-length encoding = UTF-8
2. SC, Ch. 10: successive refinement / top-down design
3. SC, Ch. 17: high-level languages store boxed values
4. SC, debugging (guest lecture): pausing shows the current call stacks of all threads
5. SC, debugging: distributed tracing for intermittent timeouts across services
6. SC, profiling: a profiler measures latency, CPU and memory
7. SC, Ch. 10: pyfakefs replaces filesystem functions
8. SC, Ch. 8: scope via a list of dictionaries (call stack)
9. SC, Ch. 8: lexical scoping uses the program text
10. SC, Ch. 7: dynamic dispatch = choose the function on the fly from the first list item
11. SC, Ch. 7: code is a list in prefix notation
12. SC, Ch. 2: methods are stored in the class dictionary
13. SC, Ch. 2: inheritance = search the class, then the `_parent` chain
14. SC, Ch. 2: polymorphism (Square/Circle interchangeable)
15. SC, Ch. 16: aliasing preserves shared structure (no duplicate copies)
16. SC, Ch. 16: list header line = type name + length (`list:N`)
17. SC, Ch. 9: context manager = `__enter__` + `__exit__`
18. SC, Ch. 9: definition of a protocol
19. SC, Ch. 6: test discovery via introspection over `globals()`
20. SC, Ch. 6: non-assertion exception = error
21. SC, Ch. 25: the IP starts at address 0 (ABI)
22. SC, Ch. 25: instructions are 3 bytes
23. Parsons Python (17 P.), Ch. 17: `pack_string` / `unpack_string` + main guard
24. Parsons Java (14 P.), Ch. 10: `LocalArchiver.writeManifest` (2025 version: try-with-resources, `backupDir`, `getTimestamp()`)
25. Parsons Python (15 P.), Ch. 9: `Greetings` iterator (`__iter__` / `__next__` / `StopIteration`)

## Practice Exam 6 (`exam06.js`)
Written on 2026-12-14 directly in the style of the real exam 2025 (short, direct questions about terms and about how our implementations are designed). Parsons: 1 Python + 2 Java (every third exam), from Ch. 6, 10 and 25. First exam that uses the Week 13 Java VM code (arrived 2026-12-14). "None of the others" correct in Q12 and Q18.

1. SC, Ch. 2: `find` raises `NotImplementedError` at the end of the `_parent` chain (no `KeyError`, no `None`)
2. Kprim, Ch. 2/6: Sec. 2.1 objects hold their own methods, derived class = direct or indirect, `sgn(1)` gives an error (not a failure), first runner took an explicit `TESTS` list (not introspection)
3. SC, Ch. 7: `do_seq` returns the result of the last expression
4. SC, Ch. 7: why the evaluator is called `do`, not `eval` (Python already has `eval`)
5. SC, Ch. 8: `env.append(dict(zip(params, values)))` pushes a new frame
6. Kprim, Ch. 8: `make_object` closure shared by getter/setter, `make_hidden(1 + 2)` stores 3 (eager), Python's define/call cycle, Python is eager (R is lazy)
7. SC, Ch. 9: `Stack.__next__` translates `IndexError` into `StopIteration`
8. SC, Ch. 9: the book's criticism of decorators (could pass `func` as the first parameter)
9. Kprim, Ch. 9: book `NaiveIterator` returns `self`, `BetterCursor` shares the text (no copy), `Fake` returns a fixed value or calls a function, `with open` closes the file
10. SC, Ch. 10: why the book patches `current_time` (known manifest name `1234.csv`)
11. SC, Ch. 10: drawback of `HASH_LEN = 16` (more collisions)
12. SC, Ch. 10 Java: how Week 09 `currentTime()` gets seconds (`substring(0, 10)`) (answer: None of the others)
13. Kprim, Ch. 10 Java: `private` `currentTime` not visible to subclasses, `Archiver archiver = new LocalArchiver(...)` + Template Method, `sourcePath` is `protected` (no getter), `List<FileEntry>` checked at compile time
14. SC, Ch. 16: strings saved as `str:N` with N = number of lines
15. SC, Ch. 16: why the tests use `StringIO` (distractor: `dedent`)
16. SC, Ch. 17: UTF-8 lead byte `110xxxxx` = 2-byte character
17. Kprim, Ch. 17: −1 is all ones, two's complement is asymmetric, Python lists store references, `struct` format `B`
18. SC, Ch. 18: `Blocked` finds the block via index → sequence ID → `seq_id // RECORDS_PER_BLOCK` (answer: None of the others)
19. SC, Ch. 18: `FileBackedDatabase` constructor creates the file with `touch()`, then `_load()`
20. SC, Ch. 25: assembler output = one 6-digit hex number per line (`_to_text`)
21. SC, Ch. 25 Java (Week 13): `OPS` is a `Map<String, Operation>` filled in a `static` block (distractor: `Map<String, Map<String, Object>>` from slide 6)
22. Kprim, Ch. 25: IP is not R0, labels only in assembly, `show` prints rows of 4 up to the last non-zero word, no `add R0 1` (register-to-register)
23. Parsons Python (16 P.), Ch. 6: `run_tests` (Week 02 `test_func_manual.py`, without the per-test prints)
24. Parsons Java (15 P.), Ch. 10: `ZIPArchiver` with constructor, `backup()`, `writeManifest` (Week 09; `copyFiles` left out)
25. Parsons Java (15 P.), Ch. 25: `VirtualMachine` constructor + `initialize` (Week 13 `VirtualMachine.java`)

## Practice Exam 7 (`exam07.js`)
Written on 2026-12-14 in the style of the real exam 2025. Parsons: 2 Python + 1 Java, from Ch. 7, 2 and 25. "None of the others" correct in Q9 and Q14.

1. SC, Ch. 2: why the book introduces inheritance after `square_larger`/`circle_larger` (duplicated code)
2. Kprim, Ch. 2/6: `same_class` compares `_class`, inheritance differs in search order (key point), lecture `find_tests` returns a list (book prints), `locals()` is the local scope
3. SC, Ch. 7: box "Notation": `+` and `abs` look the same in our lists (compiler's job)
4. SC, Ch. 8: why `make_counter` with `value += 1` fails (`UnboundLocalError`)
5. Kprim, Ch. 7/8: `OPS` built once at load time, `do_get` does not evaluate its argument, variable capture definition, dynamic vs. lexical scoping swapped
6. SC, Ch. 9: why `BetterCursor` starts at `_col = -1`
7. SC, Ch. 9: `test_naive_buffer_empty_string` uses `with pytest.raises(IndexError):`
8. Kprim, Ch. 9: protocols in Fig. 9.4, `for` calls `__iter__` then `__next__`, `*args` name is only a convention, lecture `Fake.results`
9. SC, Ch. 10: which files `glob("**/*.*", recursive=True)` misses (answer: None of the others)
10. SC, Ch. 10: compressing archiver = subclass with a new `_copy_files`
11. SC, Ch. 10 Java/Python: Python `zip_backup.py` accepts the override and fails at `len(manifest)`
12. Kprim, Ch. 10: file locking definition, `test_hashing` compares a set, book `Archive` is not abstract, `javac` produces bytecode (not machine code)
13. SC, Ch. 16: `readline()[:-1]` strips the newline from `print`
14. SC, Ch. 16: definition of persistence (answer: None of the others)
15. SC, Ch. 17: clearing a bit with an `and` mask
16. SC, Ch. 17: box "Internal vs. External" (Python converts text to a fixed-length encoding in memory)
17. Kprim, Ch. 16/17: sets saved like lists, `pack("5s", ...)` truncates, UTF-32 4 bytes, `calcsize` returns bytes
18. SC, Ch. 18: `Experiment.pack` pads with null bytes to `RECORD_LEN`
19. SC, Ch. 18: saving the index separately (profile first, race condition)
20. SC, Ch. 25: `str R0 R1` = `memory[R1] = R0`
21. SC, Ch. 25 (Week 13): type hints in `architecture.py` are checked by `mypy --strict`, not at runtime
22. Kprim, Ch. 25 (Weeks 12–13): Java `show` computes `top` with a loop, Java `main` uses `Scanner` + `parseInt(line, 16)`, duplicate labels raise an assertion, Java VM uses `int[]` (not `ArrayList`)
23. Parsons Python (16 P.), Ch. 7: `do` + `get_ops` + `OPS = get_ops()` (Week 03 `interpreter.py`)
24. Parsons Python (15 P.), Ch. 2: `square_new`, `Square`, `make` (Week 02 `shapes_dict_constructor.py`)
25. Parsons Java (15 P.), Ch. 25: `VirtualMachine.fetch()` (Week 13)

## Practice Exam 8 (`exam08.js`)
Written on 2026-12-14 in the style of the real exam 2025. Parsons: 2 Python + 1 Java, from Ch. 16, 18 and 25. "None of the others" correct in Q9 and Q21. Q20 (Kprim) has no true statement.

1. SC, Ch. 2: Fig. 2.1 "it's all just bytes": a function is bytes interpreted as instructions
2. Kprim, Ch. 2/6: lecture `find` passes the variable (book has quotes), `Shape.density` calls `self.area()`, `call` has no `**kwargs`, setup/teardown
3. SC, Ch. 6: Clarke's Third Law: no software is optimal for experts and novices, the solution is education
4. SC, Ch. 7: why `do_add` can call `do` defined further down (lookup at call time)
5. SC, Ch. 8: what lazy evaluation makes possible (inspect the expressions)
6. Kprim, Ch. 7/8: dictionary comprehension definition, `env_get` searches newest first, `make_hidden` makes data private, Fig. 7.1 `do_abs` still on the stack
7. SC, Ch. 9: `Counter` problem solved by `*args, **kwargs` (only one-argument functions)
8. Kprim, Ch. 9: `ContextFake(Fake)`, `Stack.__iter__` returns `self`, names looked up at call time, mode `"w"` truncates
9. SC, Ch. 10: why timestamps in UTC (answer: None of the others)
10. SC, Ch. 10: base class because of multiple back ends (remote storage)
11. SC, Ch. 10 Java: Week 09 `writeManifest` closes the `FileWriter` explicitly (distractor: try-with-resources from 2025)
12. Kprim, Ch. 10: abstract `Archiver` has a constructor, `super(...)` must be first, Week 08 `hashAll` stub returned `null`, data migration definition
13. SC, Ch. 16: lecture `save` silently writes nothing for a string (book: `str:N` / `ValueError`)
14. SC, Ch. 16: the chapter implements option 1 (built-in types only) first
15. SC, Ch. 17: `12 ^ 6` = 10 (xor)
16. SC, Ch. 17: why 31 is printed as `\x1f` (escape sequence)
17. Kprim, Ch. 16/17: aliasing and circularity (key point), hex digit = 4 bits, `17 >> 3` = 2, `dedent` is not `StringIO`
18. SC, Ch. 18: what the book's garbage collection does (distractor: compaction)
19. SC, Ch. 18: why `FileBackedDatabase` gets the record class
20. Kprim, Ch. 18/25 (all false): lecture DB is not log-structured, `_build_index` reads sorted files, `prm` prints memory, `beq` sets IP to the target directly
21. SC, Ch. 25: `if` is implemented with conditional jumps (answer: None of the others)
22. SC, Ch. 25: why `_find_labels` runs before compiling (forward jumps)
23. Parsons Python (15 P.), Ch. 16: `save` (Week 09 `persistence.py`)
24. Parsons Python (16 P.), Ch. 18: `BasicRec.get_record_length`, `pack_to_file`, `unpack_from_file` (Week 11 `record.py`)
25. Parsons Java (15 P.), Ch. 25: `VirtualMachine.run()` shortened to `hlt`, `beq`, `else` (Week 13)

## Practice Exam 9 (`exam09.js`)
Written on 2026-12-14 in the style of the real exam 2025. Parsons: 1 Python + 2 Java (every third exam), from Ch. 8, 10 and 25. "None of the others" correct in Q14 and Q19.

1. SC, Ch. 2: box "Arguments vs. Parameters" (parameters = names in the definition, arguments = values in the call)
2. Kprim, Ch. 2/6: `call` starts at `obj["_class"]` (not the object), exercise "Method Caching" with `_cache`, SQLite 98% test code, our runner calls `test()` without a fixture
3. SC, Ch. 6: dynamic typing = types checked as the program runs (distractor: static typing)
4. SC, Ch. 7: why `do_seq` is control flow (controls when and how other expressions are evaluated)
5. SC, Ch. 8: why a new frame per call (prevent name collision)
6. Kprim, Ch. 7/8: interpreter extensible but the language not (Ch. 8 intro), `envs = [dict()]`, wrong argument count fails the assertion (no `None`), prefix vs. infix swapped
7. SC, Ch. 9: why mocks are callable objects (called like the function, keep state in attributes)
8. Kprim, Ch. 9 (Week 04): `test_time.py` works via lookup at call time, `discount.py` assigns the call's result (and raises `TypeError`), plain assignment is not undone, `__init__` is a protocol
9. SC, Ch. 10: renamed but unchanged file: new manifest with the same hash, no new `.bck` (Fig. 10.1)
10. SC, Ch. 10: why pyfakefs (no disturbing the real filesystem, in-memory is faster)
11. SC, Ch. 10 Java: `backupPath.resolve(...)` only builds the path (distractors: `relativize`, `Files.exists`)
12. Kprim, Ch. 10 Java: abstract `Archiver` cannot be instantiated, public class in `LocalArchiver.java`, `java archiver.Main`, an interface cannot hold the `protected` field
13. SC, Ch. 16: exercise "Versioning": version marker at the start of each archive
14. SC, Ch. 16: `LoadAlias.seen` maps saved ID → rebuilt object (answer: None of the others)
15. SC, Ch. 17: three reasons for binary data (size, speed, lack of anything better); portability is not one
16. SC, Ch. 17: mode `"r"` decodes with the default encoding and converts `\r\n`
17. Kprim, Ch. 16/17: `getattr` returns a bound method, `hasattr` returns `False` (no exception), pack as int / unpack as 4 characters, `"h"` is 16 bits (not 8)
18. SC, Ch. 18: box "One at a Time" (reduces cognitive load; distractor: successive refinement)
19. SC, Ch. 18: `DictDatabase.get` with an unknown key returns `None` (answer: None of the others)
20. Kprim, Ch. 18/25: updates in `Blocked` get a new sequence ID, `_get_block` creates missing blocks, `_cleanup` does not compact, format `rv` of `ldc`
21. SC, Ch. 25 Java (Week 13): `main` collects into `List<Integer>` first because arrays have a fixed size
22. SC, Ch. 25: definition of instruction set (distractors: ABI, assembly code, architecture)
23. Parsons Python (16 P.), Ch. 8: `do_set`, `env_set`, `do_func`, `env_get` (Week 04 `interpreter.py`, type/length asserts left out)
24. Parsons Java (15 P.), Ch. 10: `LocalArchiver` field + `writeManifest` (Week 09 version, not the 2025 try-with-resources one)
25. Parsons Java (15 P.), Ch. 25: `VirtualMachine.show(Writer)` memory part (Week 13)

## Practice Exam 10 (`exam10.js`)
Written on 2026-12-14 in the style of the real exam 2025. Parsons: 2 Python + 1 Java, from Ch. 10, 16 and 25. "None of the others" correct in Q11 and Q21. Q16 is a general debugging question (the Week 05 guest-lecture material is not in the vault).

1. SC, Ch. 2: the two problems OOP was invented to solve (p. 7)
2. Kprim, Ch. 2/6: `shapes_liskov.py` `resize(square)` fails (LSP), `type` vs. `isinstance` swapped, assertion definition, `alias = example` does not call the function
3. SC, Ch. 7: programs are read with `json.load` (nested lists in prefix notation)
4. SC, Ch. 8: consequence of dynamic scoping (a function sees its caller's variables)
5. SC, Ch. 9: definition of decorator (distractors: context manager, mock, closure)
6. Kprim, Ch. 7/8: `cumulative_mean` calls are independent, exercise "Internal Checks" (type hints), no separate function table, `call` does not evaluate the function name
7. SC, Ch. 9: `**vars_to_vals` is a dict (Week 06 `args_kwargs.py`)
8. Kprim, Ch. 9: `NaiveIterator.__iter__` resets, closure passes extra arguments (`logging(func, label)`), Week 06 `logging.py` replacement takes effect, `StopIteration` is not an error
9. SC, Ch. 10: exercise "Sequencing Backups": why numbering does not fix TOCTOU
10. SC, Ch. 10: Week 08 Python `_write_manifest` uses `csv.writer` (`writerow` header + `writerows`)
11. SC, Ch. 10 Java: `FileHasher.hashAll` is `static` (answer: None of the others)
12. Kprim, Ch. 10 Java: `NoSuchAlgorithmException` is checked, `Files.copy` does not overwrite by default, `==` on `FileEntry` compares references, `substring(0, HASH_LEN)` = `[:HASH_LEN]`
13. SC, Ch. 16: exercise "Dangling Colon" (three fields, `split(":", maxsplit=2)`)
14. SC, Ch. 16: `recipe.py`: pickle needs `"wb"` (bytes), JSON `"w"` (text)
15. SC, Ch. 17: setting a bit to 1 with `|` and a mask
16. SC, debugging: conditional breakpoint (general knowledge)
17. Kprim, Ch. 16/17: `LoadObject.load` dispatch via `"load_" + typename`, `"3i"` = three 4-byte ints, `0xF7` = `0b11110111` = 247, `load_dict` reads key before value
18. SC, Ch. 18: why `Experiment` is packed as text with null bytes (readability)
19. SC, Ch. 18: Week 11 `test_dict_database.py` fixtures matched by parameter name
20. Kprim, Ch. 18/25: `test_add_get` passes by identity (no `__eq__`), book `.data` arrays after the program, `@array` resolved via `labels`, label definitions end with `:` (not `@`)
21. SC, Ch. 25 Java (Week 13): meaning of `final` on `COLUMNS` (answer: None of the others)
22. SC, Ch. 25: how `_combine` builds an instruction (shift + or, op code in the lowest byte)
23. Parsons Python (16 P.), Ch. 10: abstract `Archiver(ABC)` with `backup`, `@staticmethod current_time`, two `@abstractmethod`s (Week 08 `local_backup.py`)
24. Parsons Python (15 P.), Ch. 16: `LoadObject` constructor, `load`, `load_dict` (Week 10 `persistence_ocp.py`, asserts left out)
25. Parsons Java (15 P.), Ch. 25: first part of `VirtualMachine.main` up to `scanner.close()` (Week 13)

## Practice Exam 11 (`exam11.js`)
Written on 2026-12-14 in the style of the real exam 2025. Parsons: 2 Python + 1 Java, from Ch. 2, 9 and 25. "None of the others" correct in Q10 and Q19. Q16 is a general debugging question (the Week 05 guest-lecture material is not in the vault). Q8 (Kprim) has only one true statement.

1. SC, Ch. 2: class-based `Shape` enforces its contract by raising `NotImplementedError` (distractor: `ABC`/`@abstractmethod`)
2. Kprim, Ch. 2/6: `call` spreads `*args`, exercise "Looping Over globals" (`RuntimeError`), loop variable stays in `locals()`, `find` uses a loop (not recursion)
3. SC, Ch. 7: why the `if` chain in `do` became the table `OPS` (unwieldy, duplicates hard to see)
4. SC, Ch. 8: exercise "How Private Are Closures?" (rebinding `odds` does not change the captured `extra`)
5. SC, Ch. 9: Week 06 `context_manager.py`: `as manager` is `None` because `__enter__` returns nothing
6. Kprim, Ch. 7/8: closures are another way to implement objects, exercise "Chained Maps", `do_abs` evaluates its argument, exercise "Defining Named Functions"
7. SC, Ch. 9: why `__iter__` returns a new `BetterCursor` (separate position per loop)
8. Kprim, Ch. 9/10 (Week 07): `with patch` restores, Week 07 `test_discount.py` uses `patch` (not assignment), `our_fs` returns nothing, fresh fake filesystem per test
9. SC, Ch. 10: `os.fspath(Path("sub_dir", "c.txt"))` in `test_hashall` (OS-specific separator)
10. SC, Ch. 10: why hash codes can be hard-coded in a test (deterministic hashing) (answer: None of the others)
11. SC, Ch. 10 Java: `path -> Files.isRegularFile(path)` is a lambda expression
12. Kprim, Ch. 10 Java: `paths.close()` for `Files.walk`, `printStackTrace` prints the call chain, `hashFile` returns `null` (not ""), `Files.walk` is recursive
13. SC, Ch. 16: `test_aliasing_shared_child` checks `id()`s and a change through one alias
14. SC, Ch. 16: book `split(":", maxsplit=1)` vs. lecture `split(":")` (colon in a value fails the assertion)
15. SC, Ch. 17: what a boxed value stores (type + administrative info, Fig. 17.1)
16. SC, debugging: step into vs. step over (general knowledge)
17. Kprim, Ch. 16/17: `struct` format `"c"`, UTF-8 code points 0–127 = ASCII, `test_aliasing_no_aliasing` is deliberate, lecture `SaveObject` raises `AssertionError` for a string
18. SC, Ch. 18: `BlockedFile` writes only the record's block to its own file
19. SC, Ch. 18: Week 11 `_load` without the `getsize` check still works on an empty file (answer: None of the others)
20. Kprim, Ch. 18/25: `FileBackedDatabase(DictDatabase)` keeps `_data` in memory, `initialize` zero-fills leftovers, `cpy R0 R1` is `R0 = R1`, Java `Architecture` is used statically
21. SC, Ch. 25: why all constants are in `architecture.py` (easy to find, consistent)
22. SC, Ch. 25 Java/Python: why `show` takes a `Writer` (stdout or file, polymorphism)
23. Parsons Python (16 P.), Ch. 2: `find`, `call` and the main loop over the shapes (Week 01 `shapes_dict.py`)
24. Parsons Python (15 P.), Ch. 9: `BetterCursor` with `__init__`, `__next__`, `_advance` (Week 06 `cursor.py`)
25. Parsons Java (15 P.), Ch. 25: rest of `VirtualMachine.main` (writer, `int[]` copy, run/show/close) (Week 13)
