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
