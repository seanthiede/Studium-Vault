# Practice Exam Log

What each practice exam asked, so later exams do not repeat questions.

## Practice Exam 1 (`exam01.js`)
Parsons: 2 Python + 1 Java. "None of the others" correct in Q1 and Q22. Ch. 25 taken from the book only (no Week 12/13 note yet).

1. SC, Ch. 2: dict object system, `call(c1, "volume")` on a missing method → `NotImplementedError` (answer: None of the others)
2. SC, Ch. 2: `make(Shape, name) | {...}`: why `"_class"` is `Square` (right operand of `|` wins)
3. SC, Ch. 6: `run_tests` meets a global list `test_data` → `TypeError` → counted as error
4. SC, Ch. 7: Week 03 interpreter, `["seq", ["set","a",0], ["abs", ["get","a"]]]` prints `None` (`absolute_value(0)` bug)
5. SC, Ch. 7: book's verdict on introspection vs. hand-written `OPS` table (more reliable, harder to understand)
6. SC, Ch. 8: `set` inside a function body writes into `envs[-1]` (`env_set`), discarded by `pop`
7. Kprim, Ch. 8: dynamic scoping in `env_get`, `do_func` has no closures, eager evaluation in `do_call`, Python is lexical
8. SC, Ch. 9: `with ... as manager` binds the return value of `__enter__` (`None`)
9. SC, Ch. 9: nested `for` over `Collection` (own iterator) prints only 3 pairs
10. Kprim, Ch. 9: lecture `Fake` drops kwargs, `Stack.__next__` turns `IndexError` into `StopIteration`, 3-level decorators, `fake_it` does not restore
11. SC, Ch. 10: Python archiver stores `<16-digit hash>.bck` flat in the backup dir, copy only if missing
12. SC, Ch. 10 Java: Week 08 stub `hashAll` → `NullPointerException`, empty manifest (buffer not flushed, `close()` skipped)
13. SC, Ch. 10 Java: `assert` in `Main` disabled without `-ea` → `ArrayIndexOutOfBoundsException`
14. Kprim, Ch. 10 Python vs. Java: abstract class compile vs. runtime error, ZIPArchiver override (compile error in Java), `createDirectories` vs. `mkdir`, unchecked type hints
15. SC, Ch. 16: why `type(thing).__name__` dispatch removes the bool-before-int ordering problem
16. Kprim, Ch. 16: JSON int keys vs. our framework, `persistence_ocp` fails loudly on `str`, `SaveAlias` id set, `LoadAlias` bug with self-containing list
17. SC, Ch. 17: `pack_string("grüezi")` is 11 bytes
18. Kprim, Ch. 17: UTF-8 continuation bytes, UTF-32 size, `unpack` returns a tuple, two's complement asymmetry
19. SC, Ch. 18: record format in `FileBackedDatabase` (4-byte length header + UTF-8 of `str(record)`)
20. Kprim, Ch. 18: `get` reads from memory, `_cleanup` does not compact, `seq_id // RECORDS_PER_BLOCK`, `DictDatabase.add` overwrites
21. SC, Ch. 25: decode instruction word `0x020006` → `add R0 R2` (op code in the lowest byte)
22. SC, Ch. 25: VM architecture: IP + R0–R3 + 256 words for program and data (answer: None of the others)
23. Parsons Python (16 P.), Ch. 18: `FileBackedDatabase._save` / `_load`
24. Parsons Python (15 P.), Ch. 9: `ContextFake` (`__init__`, `__enter__`, `__exit__`)
25. Parsons Java (15 P.), Ch. 10: `FileHasher.hashAll` (Week 09)

## Practice Exam 2 (`exam02.js`)
Parsons: 2 Python + 1 Java. "None of the others" correct in Q17 and Q21. Ch. 25 again taken from the book only (Week 12/13 folders still empty).

1. SC, Ch. 2: LSP, `double_width(Square("sq", 4))` → 64 instead of 32 (both setters change both sides)
2. SC, Ch. 2: dict objects, `call(sq, "density", 5)`: `shape_density` found in `Shape`, `"area"` lookup restarts at `Square`
3. SC, Ch. 6: four tests (missing `assert` → pass, `absolute_value(0)` → fail, `2 + "2"` → error) → pass 2, fail 1, error 1
4. SC, Ch. 7: `do_mul` defined after `OPS = get_ops()` → `AssertionError` from `do`
5. Kprim, Ch. 7: `do_get` does not evaluate its argument, `["seq"]` assertion, `do` not in `OPS`, `set` is an expression
6. SC, Ch. 8: Week 04 interpreter, `["get", "f"]` returns the list `["func", ["n"], ["get", "n"]]`
7. SC, Ch. 8: two `cumulative_mean` closures have separate `data` lists → `10.0 6.0`
8. SC, Ch. 9: naive wrapper `original = logging` → infinite recursion (`RecursionError`)
9. SC, Ch. 9: `BetterCursor` on `["hi", "", "x"]` → `IndexError` (empty-string bug)
10. Kprim, Ch. 9: `__exit__` on exceptions, `__enter__` takes no arguments, `StopIteration` vs. `None`, book's `wrap` drops return values
11. SC, Ch. 10: second Python backup after rename + edit + duplicate content → full manifest, one new `.bck`
12. SC, Ch. 10 Java: `Main` calls `protected` `writeManifest` (same package → compiles, writes `0.csv` with header only)
13. SC, Ch. 10: why `ssssssssss-a.csv` naming still fails (time of check/time of use)
14. Kprim, Ch. 10 Java: `super(...)` first, hand-written CSV (no quoting), Week 09 `currentTime` substring, `getHashCode` is not `hashCode`
15. SC, Ch. 16: `Celsius(int)`: Week 09 `isinstance` chain writes `int:21`, OCP `SaveObject` raises `AssertionError`
16. SC, Ch. 16: lines written for `{True: [1.5], 2: False}` (keys and values alternate)
17. SC, Ch. 17: `unpack_string` on two concatenated packed strings → `struct.error` (answer: None of the others)
18. Kprim, Ch. 17: `12 ^ 6`, `17 >> 3`, clearing bits needs `&`, Python lists hold references (no memory copy)
19. SC, Ch. 18: `BasicRec("empty", [])` saved fine, `ValueError` when the next run loads the file
20. Kprim, Ch. 18: `Blocked` updates get new sequence IDs, `num_records` counts the index, `BlockedFile.get` reads one block, `_build_index` needs sorted order
21. SC, Ch. 25: address of `array` in the `.data` program is 11 (answer: None of the others)
22. Kprim, Ch. 25: labels take no space, `fetch` always unpacks two operands, `_combine` puts the op code in the lowest byte, constructor calls `initialize`
23. Parsons Python (16 P.), Ch. 16: `load(reader)` (Week 09 `persistence.py`, without asserts and `float`)
24. Parsons Python (15 P.), Ch. 25: `VirtualMachine.run` with `hlt`, `ldc`, `ldr`, `str`, `beq` (book)
25. Parsons Java (15 P.), Ch. 10: `FileHasher` with `HASH_LEN` + `hashFile` (Week 09)

## Practice Exam 3 (`exam03.js`)
Parsons: 1 Python + 2 Java (every third exam). Both Java problems come from Ch. 10, because the Week 13 Java VM code is not in the vault yet (decided with the user). "None of the others" correct in Q9 and Q19. Ch. 25 again from the book only.

1. SC, Ch. 2: spreading `show_spread(**dict)` matches by key name (`*dict` would spread the keys)
2. SC, Ch. 2: why Sec. 2.2 moves methods from each object into a class dictionary
3. SC, Ch. 6: `python other_func.py` prints only `-20`, `8` (`__name__` guard in the imported `func.py`)
4. SC, Ch. 7: Week 02 flat interpreter, `["add", ["abs", -3], 2]` → `TypeError` (arguments not evaluated)
5. SC, Ch. 7: call stack while `do_add` runs for `["abs", ["add", 1, 2]]`: `do` → `do_abs` → `do` → `do_add`
6. SC, Ch. 8: dynamic scoping program (`x` = 5 global, `f(x=50)` calls `addx(1)`) → 51
7. Kprim, Ch. 8: `make_hidden` private data, `make_object` setter needs no `nonlocal`, `total +=` without `nonlocal`, separate `private` dicts
8. SC, Ch. 9: `Adder`: `print(add_3.num_of_calls, add_3(1))` after two calls → `2 4`
9. SC, Ch. 9: `Counter` replacing `log_warning_function`, dataset with two negatives → `Processing the data`, `1` (answer: None of the others)
10. Kprim, Ch. 9: file `__enter__` returns the file, `@wrap` ≡ `original = wrap(original)`, `BetterCursor` has no `__iter__`, plain-assignment mocks are not undone
11. SC, Ch. 10: `our_fs` fixture is fresh per test, so the deletion test cannot break the other test
12. SC, Ch. 10: `patch("discount.datetime")` (patch where the name is looked up)
13. SC, Ch. 10 Java: Commons Codec jar on the classpath for `javac` and `java`
14. Kprim, Ch. 10 Python vs. Java: `.pyc` in `__pycache__`, JIT only for hot spots, `NullPointerException` unchecked, static typing
15. SC, Ch. 16: aliasing lost with `persistence_ocp.py`: `[[1, 2, 3], [1, 2]]`
16. Kprim, Ch. 16: book `str:N` counts lines, saving class definitions is most powerful/riskiest, pickle is binary, `getattr` returns a bound method
17. SC, Ch. 17: `"é".encode("utf-8")` → `b'\xc3\xa9'`
18. Kprim, Ch. 17: `pack("3i")` 12 bytes, ASCII vs. ANSI 128–255, sign and magnitude has two zeros, text vs. 32-bit int size
19. SC, Ch. 18: `Database(ABC)` without `@abstractmethod` can be instantiated, `add` raises `NotImplementedError` (answer: None of the others)
20. SC, Ch. 18: fixed-size (book) vs. length-prefixed (lecture) records: space vs. time trade-off
21. SC, Ch. 25: counting program prints `0`, `1`, `2`
22. Kprim, Ch. 25: 3-byte instructions, no memory-to-memory operations, `_val` looks up `@labels`, `beq` tests for zero
23. Parsons Python (16 P.), Ch. 8: `do_call` (Week 04, without the debug prints)
24. Parsons Java (15 P.), Ch. 10: abstract class `Archiver` without constructor (Week 09)
25. Parsons Java (15 P.), Ch. 10: `LocalArchiver.copyFiles` with `@Override` (Week 09)
