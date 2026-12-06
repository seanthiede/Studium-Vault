---
course: SoCo
week: 6
sources:
  - "[[HS26_SoCo-protocols.pdf]]"
  - "Quellen/Week06/coding/logging.py"
  - "Quellen/Week06/coding/args_kwargs.py"
  - "Quellen/Week06/coding/log_warning.py"
  - "Quellen/Week06/coding/context_manager.py"
  - "Quellen/Week06/coding/files_example.py"
  - "Quellen/Week06/coding/iterator.py"
  - "Quellen/Week06/coding/stack.py"
  - "Quellen/Week06/coding/cursor.py"
  - "Book, Ch. 9 Protocols, pp. 69–80 (finished this week)"
  - "Book, Glossary, pp. 303–324"
tags: [soco]
---

# L06 – Protocols

## Overview

Week 06 (Oct 21/22) finishes **Ch. 9 Protocols** (printed pp. 69–80, PDF pp. 82–93), which started in [[L04 - Functions, Closures and Protocols]]. (Week 05 was the virtual guest lecture by Dr. Wilson; its folder is empty and it has no book chapter.)

The lecture goes from the limitations of last week's hand-written `Counter` mock to three protocols:
1. **`*args` and `**kwargs`** (Example 15): functions that accept any number of positional and keyword arguments. With them, the reusable mock class **`Fake`** can replace *any* function, record **how** it was called, and return a fixed value or the result of a user-supplied function. **`fake_it`** installs a `Fake` under a global name (Example 14, `log_warning.py`).
2. **The context manager protocol** (`with`, `__enter__`, `__exit__`, Example 16): guarantees that cleanup runs at the end of a block, even after an exception. Used for files and for **`ContextFake`**, a mock that puts the original function back automatically.
3. **The iterator protocol** (`for`, `__iter__`, `__next__`, `StopIteration`, Examples 17–19): a collection that is its own iterator (`Collection`, `Stack`) vs. one that hands out a separate **cursor** per loop (`BetterCursor`), which is needed for nested loops.

Ch. 9 ends this week, so **all of Ch. 9's book-only content is in this note**, above all **decorators** (Sec. 9.3), which the lecture did not cover ([[#Book Only]]).

The slides are mostly titles; the code files are the lecture content:

| Slide | Content | Code |
|---|---|---|
| 2 | Recap: "Protocols = Rules that specify how programs can instruct Python to perform specific actions at specific moments"; `__init__`, `__call__` | – |
| 3, 5 | Example 14: Logging, the four problems of the `Counter` mock (annotated code) | `logging.py` (same as Week 04) |
| 4 | Example 15: `*args` and `**kwargs` | `args_kwargs.py`, then `log_warning.py` |
| 6 | Example 16: `with` (Context Manager) | `context_manager.py`, `files_example.py`, `ContextFake` in `log_warning.py` |
| 7 | Example 17: Iterator | `iterator.py` |
| 8 | Example 18: Stack | `stack.py` |
| 9 | Example 19: Cursor | `cursor.py` |

---

## Concepts

### Protocol (recap)
- Slide 2: "Protocols = Rules that specify how programs can instruct Python to perform specific actions at specific moments." Book: "A protocol is a rule that specifies how programs can tell Python to do specific things at specific moments." *(Book, Sec. 9.2, p. 72)*. Glossary: "A set of rules that something promises to obey, i.e., the contract between that thing and its users." *(Book, Glossary, p. 319)*
- Known so far: `__init__` (called when an object is constructed) and `__call__` (`obj(...)` → `obj.__call__(...)`), see [[L04 - Functions, Closures and Protocols]]. New this week: `__enter__`/`__exit__` (triggered by `with`) and `__iter__`/`__next__` (triggered by `for`).
- Key point: "Python defines protocols so that code can be triggered by keywords in the language." *(Book, Ch. 9, p. 69)*

| Language construct | Protocol methods | Python does |
|---|---|---|
| `C(...)` | `__init__` | create object, then call `__init__` |
| `obj(...)` | `__call__` | `obj.__call__(...)` |
| `a == b` | `__eq__` | `a.__eq__(b)` *(Book, p. 70)* |
| `with C() as x:` | `__enter__`, `__exit__` | `x = obj.__enter__()`, body, `obj.__exit__(...)` |
| `for x in coll:` | `__iter__`, `__next__` | `it = coll.__iter__()`, then `x = it.__next__()` until `StopIteration` |

### The four problems of the `Counter` mock (slides 3 and 5)
Last week's `logging.py` replaced `log_warning_function` with a `Counter` object. The annotated slides list what is wrong with it:

| Problem (slides) | Why | Fixed by |
|---|---|---|
| The original `log_warning_function` is "**No longer called**" | `log_warning_function = counter` rebinds the name; `Counter.__call__` never calls the original | `Fake(func=...)` can forward to a function |
| "**Only functions with exactly one argument can be called**" | `__call__(self, arg)` has a fixed signature | `__call__(self, *args, **kwargs)` |
| "**The actual values of the arguments are lost**" | `__call__` only increments a number | `self.calls.append(args)` |
| "**The original implementation is no longer available**" | the old function object is only reachable through the overwritten name | `ContextFake` saves it in `self.original` and restores it in `__exit__` |

The book's list for a reusable mock class is the same *(Book, Sec. 9.1, p. 70)*:
1. defines a `__call__` method so that instances can be called like functions;
2. declares the parameters of that method to be `*args` and `**kwargs` so that it can be called with any number of regular or keyword arguments;
3. stores those arguments so we can see how the replaced function was called; and
4. returns either a fixed value or a value produced by a user-defined function.

### `*args` and `**kwargs`
- `*name` in a parameter list collects all **extra positional arguments** into a **tuple**; `**name` collects all **extra keyword arguments** into a **dict** (parameter name → value). The names `args`/`kwargs` are only a convention (`args_kwargs.py` uses `*numbers` and `**vars_to_vals`).
- **Problem it solves:** a function that must accept "anything", e.g. a mock that replaces functions with unknown signatures, or a wrapper/decorator that passes all arguments on.
- The reverse direction, **spreading**: `func(*args, **kwargs)` in a **call** unpacks a tuple into positional arguments and a dict into keyword arguments. **Spread:** "To automatically match the values from a list or dictionary supplied by the caller to the parameters of a function." *(Book, Glossary, p. 321)*. `Fake.__call__` uses both: it collects with `*args`, and forwards with `self.func(*args)`.
- **Argument** vs. **parameter:** an argument is "A value passed into a function or method call"; a parameter is "The name that a function gives to one of the values passed to it when it is called." *(Book, Glossary, pp. 304, 318)*
- **When not to use:** the signature no longer documents what a function expects, and wrong calls are not detected by Python (e.g. a typo in a keyword argument is silently accepted). Use them where "any arguments" is really the point (mocks, wrappers, `add(*numbers)`).

### Mock objects with recording: `Fake` and `fake_it`
- **Mock object:** "A simplified replacement for part of a program whose behavior is easy to control and predict." *(Book, Glossary, p. 316)*. Key point: "Mock objects can record their calls and/or return variable results." *(Book, Ch. 9, p. 69)*
- A `Fake` is a **callable object** (has `__call__`) with three pieces of configuration/state: `func` (optional function to compute the result), `value` (fixed result otherwise), `calls` (list of the arguments of every call). The lecture adds `results`.
- **`fake_it(name, ...)`** replaces a global function by **writing into the module's global dictionary**: `globals()[name] = fake`. Because the code under test looks the name up at call time, it now calls the fake *(Book, Sec. 9.1, p. 70)*.
- **Problem it solves:** one reusable class replaces all the hand-written `mock_time`/`Counter` classes; tests can check **how often** and **with which arguments** a dependency was called, not only the final result.
- **When not / danger:** "each test replaces `adder` with a mock object that does something different. As a result, any test that doesn't replace `adder` will use whatever mock object was last put in place rather than the original `adder` function." *(Book, Sec. 9.2, p. 72)*. We reproduced this with the lecture's tests: see [[#Running the tests: lasting effects]].

### Context managers and the `with` protocol
- **Context manager:** "An object that automatically executes some operations at the start of a code block and some other operations at the end of the block." *(Book, Glossary, p. 308)*. Key point: "Use the context manager protocol to ensure cleanup operations always execute." *(Book, Ch. 9, p. 69)*
- **How it works:** "If the class is called `C`, then when Python executes a `with` block like this: `with C(...args) as name: do things`, it does the following" *(Book, Sec. 9.2, p. 72, Fig. 9.2)*:
  1. Call `C`'s constructor to create an object that it associates with the code block.
  2. Call that object's `__enter__` method and assign the result to the variable `name`.
  3. Run the code inside the `with` block.
  4. Call `name.__exit__()` when the block finishes.
- **Signatures:** "`__enter__` doesn't take any extra parameters: anything it needs must be provided via the object's constructor. On the other hand, `__exit__` will always be called with three values that tell it whether an exception occurred, and if so, what the exception was." *(Book, Sec. 9.2, p. 73)*. The three are the exception **type**, **value** and **traceback**; all three are `None` if the block finished normally.
- **Precise points (checked with `context_manager.py`):**
  - The variable after `as` gets the **return value of `__enter__`**, not the object itself. If `__enter__` returns nothing, the variable is `None`. That is why `ContextFake.__enter__` and file objects `return self`.
  - `__exit__` runs **also when the body raises an exception**. Afterwards the exception continues to propagate, unless `__exit__` returns a true value (then it is suppressed). Our `__exit__` methods return `None` (false), so exceptions propagate.
- **Problem it solves:** cleanup that people forget ("We could tell users it's their job to put everything back after each test, but people are forgetful", *Book, p. 72*): closing files, restoring mocks, releasing locks. "Context managers can't prevent people from making mistakes, but they make it easier for people to do the right thing." *(Book, Sec. 9.2, p. 73)*
- **Design remark:** context managers "are also an example of how programming languages often evolve: eventually, if enough people are doing something the same way in enough places, support for that way of doing things is added to the language." *(Book, Sec. 9.2, p. 73)*

```mermaid
sequenceDiagram
    participant P as Python
    participant CM as ContextFake("log_warning_function", ...)
    participant G as globals()
    P->>CM: __init__(name, func, value)
    P->>CM: __enter__()
    CM->>G: original = globals()[name]
    CM->>G: globals()[name] = self
    CM-->>P: return self  → bound to "fake"
    Note over P: with body runs<br/>(calls go to the fake)
    P->>CM: __exit__(exc_type, exc_val, exc_tb)
    CM->>G: globals()[name] = original
```

### Iterators and the iterator protocol
- **Iterator:** "A function or object that produces each value from a collection in turn for processing." *(Book, Glossary, p. 314)*. Key point: "Use the iterator protocol to make objects work with for loops." *(Book, Ch. 9, p. 69)*
- "The statement `for thing in collection` assigns items from `collection` to the variable `thing` one at a time. Python implements this using a two-part iterator protocol" *(Book, Sec. 9.4, p. 76)*:
  1. "If an object has an `__iter__` method, that method is called to create an iterator object."
  2. "That iterator object must have a `__next__` method, which must return a value each time it is called. When there are no more values to return, it must raise a `StopIteration` exception."
- **Iterator pattern:** "A design pattern that uses iterators to hide the differences between different kinds of data structures so that everything can be processed using loops." *(Book, Glossary, p. 314)*. **Design pattern:** "A recurring pattern in software design that is specific enough to be worth naming, but not so specific that a single best implementation can be provided by a library." *(Book, Glossary, p. 309)*. The iterator protocol "is a version of the Iterator design pattern" *(Book, p. 76)*.
- **Problem it solves:** the same `for` loop works for lists, dict views (`d.values()`), files, and our own classes (`Collection`, `Stack`, `NaiveIterator`), without the loop knowing how the data is stored (`iterator.py` shows the list, the dict and `Collection` side by side).
- **End signal:** the end is signalled by **raising `StopIteration`**, not by a special return value. So any value, including `None`, can be a real element.

```mermaid
flowchart TD
    A["for x in coll:"] --> B["it = coll.__iter__()"]
    B --> C["x = it.__next__()"]
    C -- returns a value --> D["run loop body"] --> C
    C -- raises StopIteration --> E["leave loop"]
```

### Collection as its own iterator vs. separate cursor
Two designs for `__iter__`:

| | **Own iterator**: `__iter__` returns `self` | **Separate cursor**: `__iter__` returns a new object |
|---|---|---|
| Lecture code | `Collection` (`iterator.py`), `Stack` (`stack.py`) | `NaiveIterator` + `BetterCursor` (`cursor.py`) |
| Book | `NaiveIterator` *(Sec. 9.4, p. 76)* | `BetterIterator` + `BetterCursor` *(pp. 77–78)* |
| Where is the position stored? | in the collection (`self._position`, or the stack itself) | in each cursor (`_row`, `_col`) |
| Two loops at the same time (nested) | share **one** position → wrong result | each loop has its own cursor → correct |
| Simplicity | one class | two classes |

- Book on the naive design: "The problem is that we only have one pair of variables (the `_row` and `_col` attributes of the buffer) to store the current location, but two loops trying to use them. What we need to do instead is create a separate object for each loop to use" *(Book, Sec. 9.4, p. 77)*.
- **When "own iterator" is fine:** when the object is consumed once, e.g. a stream or file, or a stack that is emptied by iterating. For a reusable collection, return a fresh cursor.

> [!note] Additional explanation (not from slides or book)
> Python's own convention: an **iterable** has `__iter__` (lists, dicts, `Collection`); an **iterator** has `__next__` **and** an `__iter__` that returns `self`, so that iterators can also be used in `for` loops. Lists hand out a new `list_iterator` per loop, exactly the "separate cursor" design. The book's/lecture's `BetterCursor` has no `__iter__`; it works in the `for` loop over `NaiveIterator`, but `for c in iter(buffer)` would raise `TypeError: 'BetterCursor' object is not iterable` (checked).

---

## How Our Implementation Works

### `logging.py` (Example 14 again)
Identical to Week 04 (see [[L04 - Functions, Closures and Protocols#How Our Implementation Works]]). It is shown again only to mark its four problems (slides 3, 5), which the rest of the lecture fixes.

### `args_kwargs.py` (Example 15)
```python
def add(*numbers):
    result = 0
    for number in numbers:
        result += number
    return result

print(add(1, 2))           # 3
print(add(1, 2, 3))        # 6
print(add(1, 2, 3, 4, 5))  # 15

def add_from_dict(**vars_to_vals):
    result = 0
    for number in vars_to_vals.values():
        result += number
    return result

print(add_from_dict(a=1, b=2))                    # 3
print(add_from_dict(x=1, y=2, z=3))               # 6
print(add_from_dict(y=2, z=3, x=1))               # 6
print(add_from_dict(n1=1, n2=2, n3=3, n4=4, n5=5))# 15
```
- In `add`, `numbers` is a **tuple**: `add(1, 2, 3)` → `numbers == (1, 2, 3)`.
- In `add_from_dict`, `vars_to_vals` is a **dict**: `add_from_dict(x=1, y=2, z=3)` → `{"x": 1, "y": 2, "z": 3}`. The loop uses `.values()`, so the names do not matter and the order of keyword arguments does not change the sum.
- `add(a=1)` would fail (`TypeError: add() got an unexpected keyword argument 'a'`), and `add_from_dict(1, 2)` too (no positional parameters). Only `def f(*args, **kwargs)` accepts both (my own remark, not in the code).

### `log_warning.py`: `Fake`, `fake_it`, `ContextFake` (Examples 15 + 16)
**The code under test** (message now includes the invalid values):
```python
def log_warning_function(message):
    print("Warning: " + message)

def process_dataset(data):
    invalid_data = [x for x in data if x < 0]
    if len(invalid_data) > 0:
        log_warning_function("Dataset contains invalid data: " + str(invalid_data))
    print("Processing the data")
```

**`Fake`**
```python
class Fake:

    def __init__(self, func=None, value=None):
        self.calls = []
        self.results = []
        self.func = func
        self.value = value

    def __call__(self, *args, **kwargs):
        self.calls.append(args)
        if self.func is not None:
            result = self.func(*args)
            self.results.append(result)
            return result
        self.results.append(self.value)
        return self.value
```
- **Data structures:**
  - `calls`: a **list with one entry per call**; each entry is the **tuple of positional arguments** of that call. E.g. `[("Dataset contains invalid data: [-1]",)]`, so `fake.calls[0][0]` is the message of the first call.
  - `results`: a list with what each call returned (lecture addition, not in the book).
  - `func`: optional function that computes the return value; `value`: fixed return value (default `None`).
- **Behaviour of `__call__`:** record the arguments; if `func` is set, call it with the **same positional arguments** (`self.func(*args)`), store and return its result; otherwise store and return `value`.
- **Differences from the book's `Fake`** *(Book, Sec. 9.1, p. 70)*:

| | Lecture `Fake` | Book `Fake` |
|---|---|---|
| Recorded per call | `args` (tuple) only | `[args, kwargs]` |
| Forwarding to `func` | `self.func(*args)`: **keyword arguments are dropped** | `self.func(*args, **kwargs)` |
| Results list | yes, `self.results` | no |
| Length | 15 lines | "only 11 lines long" |

> [!warning] Keyword arguments are silently lost in the lecture's `Fake`
> `__call__` accepts `**kwargs` but never uses it: they are neither recorded nor forwarded (checked: `Fake(value=1)(1, 2, key=3)` records only `(1, 2)`; with `func=lambda a, key=0: a + key`, the call `g(1, key=5)` returns `1`, not `6`). For the tests in `log_warning.py` this does not matter, since `log_warning_function` is always called with one positional argument. In an exam question about "our `Fake`" vs. "the book's `Fake`", watch for this difference: the book's test checks `adder.calls == [[(2, 3), {}], [(3, 4), {}]]`.

**`fake_it`**
```python
def fake_it(name, func=None, value=None):
    assert name in globals()
    fake = Fake(func, value)
    globals()[name] = fake
    return fake
```
- Checks the name exists, creates a `Fake`, **overwrites** the global binding, and **returns the fake** so the test can inspect `fake.calls`/`fake.results` afterwards. The book's function is called `fakeit` (no underscore) *(Book, p. 70)*.
- Nothing remembers the original function: this is the "original implementation is no longer available" problem.

**The tests**

| Test | What it installs | What it checks |
|---|---|---|
| `test_original_logging_function` | nothing | the real function returns `None` (and prints `Warning: Original`) |
| `test_good_dataset` | `Fake()` (returns `None`) | `len(fake.calls) == 0`: no warning for `[3, 6, 7]` |
| `test_bad_dataset` | `Fake(func=log_warning_function)`: a **spy** that forwards to the current function | 1 call, and the message is `"Dataset contains invalid data: [-1]"` (`fake.calls[0][0]`) |
| `test_custom_logging_function` | `Fake(func=my_logging_function)` | 1 call, 1 result, result is `"This is a custom logging function"` |
| `test_constant_return_value` | `Fake(value=22)` | 1 call, `fake.results[0] == 22` |
| `test_lambda_function` | `Fake(func=lambda x: 22)` | same result via a function: `22` |
| `test_original_logging_function_again` | nothing | expects the **original** again: returns `None` |

The tests show the three ways to configure a fake: **record only** (`value=None`), **fixed value** (`value=22`), **computed value** (`func=...`, also a lambda, *Book, p. 71*: `fakeit("adder", func=lambda left, right: 10 * left + right)`).

> [!note] Additional explanation (not from slides or book)
> A fake that forwards to the real function while recording its calls (`test_bad_dataset`) is usually called a **spy**; one that only returns canned values is a **stub**. The book uses "mock object"/"fake" for all of them.

#### Running the tests: lasting effects
Run in definition order in one process (as pytest does; checked with a small runner, since pytest is not installed here):

| Test | Outcome | `log_warning_function` afterwards |
|---|---|---|
| `test_original_logging_function` | pass | original function |
| `test_good_dataset` | pass | Fake (value `None`) |
| `test_bad_dataset` | pass | Fake whose `func` is **the previous Fake**, not the original |
| `test_custom_logging_function` | pass | Fake(`my_logging_function`) |
| `test_constant_return_value` | pass | Fake(value 22) |
| `test_lambda_function` | pass | Fake(`lambda x: 22`) |
| `test_original_logging_function_again` | **fail** (returns `22`, not `None`) | still the lambda Fake |

- `fake_it` never restores anything, so each test sees the fake left by the previous one. `test_original_logging_function_again` exists to **demonstrate** this: it is the same assertion as the first test, but now fails.
- Subtle: in `test_bad_dataset`, `func=log_warning_function` is evaluated **when the test runs**, and at that moment the name already refers to the `Fake` from `test_good_dataset`. So the "spy" forwards to another fake and **no `Warning:` line is printed**. Run alone, the same test prints `Warning: Dataset contains invalid data: [-1]` (checked). The test passes either way, because it only inspects the recorded message: a test whose result depends on which tests ran before it violates test independence (see [[L02 - Running Tests and an Interpreter]]).

**`ContextFake`: the fix**
```python
class ContextFake(Fake):

    def __init__(self, name, func=None, value=None):
        super().__init__(func, value)
        self.name = name
        self.original = None

    def __enter__(self):
        assert self.name in globals()
        self.original = globals()[self.name]
        globals()[self.name] = self
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        globals()[self.name] = self.original
```
- **Inherits** everything from `Fake` (`calls`, `results`, `func`, `value`, `__call__`) and adds the context manager protocol. "Here's a mock object that inherits all the capabilities of `Fake` and adds the two methods needed by `with`" *(Book, Sec. 9.2, p. 72)*. Same code as the book apart from the parameter names `exc_val, exc_tb` (book: `exc_value, exc_traceback`).
- **Constructor:** `super().__init__(func, value)` (upcall to `Fake`), plus the **name** of the function to replace and a slot `original` for the saved function. Everything `__enter__` needs comes from here.
- **`__enter__`:** save the current function in `self.original` **first**, then install `self` under the name, then `return self` (so `as fake` gets the fake and the test can read `fake.calls`).
- **`__exit__`:** put the saved function back. It runs even if an assertion inside the `with` block fails, so a failing test cannot leave the fake behind. It returns `None`, so an exception in the body still propagates (the test is still reported as failed).

**`check_no_lasting_effects`** (called at the end of the module, so it runs on import):
```python
def check_no_lasting_effects():
    assert log_warning_function("Original") is None
    pprint(globals())
    with ContextFake("log_warning_function", func=lambda x: 22) as fake:
        bad_dataset = [-1, 70, 20]
        process_dataset(bad_dataset)
        assert len(fake.calls) == 1
        assert fake.results[0] == 22
    pprint(globals())
    assert log_warning_function("Original") is None
```
Both `pprint(globals())` calls show `'log_warning_function': <function log_warning_function at 0x…>`: before and after the block, the global name refers to the original function (checked); only **inside** the block it is the `ContextFake`. The book's version is `check_no_lasting_effects` with `subber` *(Book, Sec. 9.2, p. 73)*. The name has no `test_` prefix, so pytest would not collect it; it runs only because the module calls it at import.

> [!note] Additional explanation (not from slides or book)
> `globals()` inside `fake_it` and `ContextFake` is the global dict of the module **where these functions are defined** (`log_warning.py`), not of the caller. So they can only replace functions of their own module. A reusable version would take the module (or namespace dict) as a parameter, which is what `unittest.mock.patch("module.name")` does.

### `context_manager.py`: the protocol made visible (Example 16)
```python
class ContextManager:
    def __init__(self):
        print("The object is being created")
    def __enter__(self):
        print("Entering the with body")
    def __exit__(self, exc_type, exc_val, exc_tb):
        print("Exiting the with body")

with ContextManager() as manager:
    print("first line of body")
    raise AssertionError
    #print("second line of body")
```
Output (checked):
```
The object is being created
Entering the with body
first line of body
Exiting the with body
Traceback (most recent call last):
  ...
AssertionError
```
1. `ContextManager()` → `__init__`.
2. `__enter__()`; it returns nothing, so **`manager` is `None`**.
3. The body prints, then raises `AssertionError`; the rest of the body is skipped.
4. **`__exit__` still runs** (`exc_type` is `AssertionError`), and prints.
5. `__exit__` returns `None` (false) → the exception is **not** suppressed; the program stops with the traceback.

### `files_example.py`: files are context managers
```python
f = open("dinosaur.txt", "w")
f.write("I am at the Dinosaurs Museum")
f.close()

with open("dinosaur.txt", "w") as f:                   # f.__enter__()
    f.write("Another attempt to visit the museum")
    print("finished writing to the file")              # f.__exit__()

print("end of program")
```
- Version 1: open, write, **close by hand**. If `write` raised, `close` would never run.
- Version 2: the file object is a context manager. `__enter__` returns the file itself (so `f` is the file); `__exit__` **closes** it at the end of the block, also after an exception. The comments in the code mark where Python calls the two methods.
- Mode `"w"` truncates the file, so afterwards `dinosaur.txt` contains only `Another attempt to visit the museum` (checked). **Append mode** (`"a"`) would keep the old content: "An option for writing to a file in which new data is appended to existing data rather than replacing it." *(Book, Glossary, p. 304)*

### `iterator.py`: `Collection` is its own iterator (Example 17)
```python
class Collection:
    def __init__(self):
        self.elements = []
    def add(self, element):
        self.elements.append(element)
    def __iter__(self):
        self._position = 0
        return self
    def __next__(self):
        if self._position < len(self.elements):
            obj = self.elements[self._position]
            self._position += 1
            return obj
        raise StopIteration
```
- First the file loops over a list (`1 2 3`) and over `d.values()` (`1 2 3`): the same `for` syntax for different structures (Iterator pattern).
- `__iter__` **resets** the position to 0 and returns **`self`**; `__next__` returns the element at `_position` and advances, or raises `StopIteration` at the end.
- `for e in c` prints `alice`, `bob`, `john`.
- The position is stored **in the collection**. A nested loop `for a in c: for b in c:` gives only `('alice','alice'), ('alice','bob'), ('alice','john')` (checked), not 9 pairs: the inner loop's `__iter__` resets the shared `_position` and then runs it to the end, so the outer loop's next `__next__` raises `StopIteration` immediately.
- `_position` is created in `__iter__`, not in `__init__`: calling `next(c)` before any loop would raise `AttributeError`.

### `stack.py`: iterating by popping (Example 18)
```python
class Stack:
    def __init__(self):
        self.elements = []
    def push(self, element):
        self.elements.append(element)
    def pop(self):
        return self.elements.pop()
    def __iter__(self):
        return self
    def __next__(self):
        try:
            return self.pop()
        except IndexError:
            raise StopIteration

s = Stack()
s.push("first")
s.push("second")
for e in s:
    print(e)  # second, first
print("after the loop")
assert len(s.elements) == 0
```
- `__iter__` returns `self`; `__next__` **pops** the top element, so the loop visits the elements in **LIFO** order (`second`, `first`, see the stack in [[L03 - An Interpreter, Scope and the Call Stack]]).
- When the list is empty, `list.pop()` raises `IndexError`; `__next__` **translates** it into `StopIteration`, the protocol's end signal. Without the `try`/`except`, the loop would crash with `IndexError`.
- Iteration is **destructive**: after the loop the stack is empty (`assert len(s.elements) == 0` holds), and a second `for` loop would print nothing.

### `cursor.py`: a separate cursor per loop (Example 19)
```python
class NaiveIterator:
    def __init__(self, text):
        self._text = text[:]

    def __iter__(self):
       return BetterCursor(self._text)


class BetterCursor:

    def __init__(self, text):
        self._text = text
        self._row = 0
        self._col = -1

    def __next__(self):
        self._advance()
        if self._row == len(self._text):
            raise StopIteration
        return self._text[self._row][self._col]

    def _advance(self):
        if self._row < len(self._text):
            self._col += 1
            if self._col == len(self._text[self._row]):
                self._row += 1
                self._col = 0
```
- **Data:** the buffer is a **list of strings** (rows); iterating yields the **characters** of all rows in order. `text[:]` makes a **copy** of the list, so later changes to the caller's list do not affect the buffer.
- `__iter__` returns a **new `BetterCursor`** for every loop. The cursor shares the text list (no copy) but has its **own** position `(_row, _col)`.
- `_advance` moves the column one step; at the end of a row it moves to column 0 of the next row. `__next__` first advances, then checks whether all rows are used up (`_row == len(_text)` → `StopIteration`), then returns `text[row][col]`. The cursor starts at `_col = -1` so that the first `_advance` lands on column 0.
- `gather(buffer)` concatenates all characters; `test_naive_iterator` → `"softwareconstructionuzh"` (pass). `test_nested_loop` over `["a", "b"]` → `"abab"` (pass): each loop has its own cursor, so the inner loop restarts for every outer character.

> [!warning] The class names in `cursor.py` do not match the book
> In the lecture file, the collection class is called **`NaiveIterator`**, but it is the book's **`BetterIterator`** (its `__iter__` returns a new `BetterCursor`) *(Book, Sec. 9.4, p. 77)*. The book's `NaiveIterator` is its **own** iterator (`__iter__` resets `_row`, `_col` and returns `self`) and **fails** the nested-loop test *(p. 76–77)*. If an exam question asks about "the naive iterator" from the book, think "returns `self`", like `Collection` in `iterator.py`.

> [!warning] Same empty-string bug as the book
> The book says the cursor has "the same bug with empty strings" *(Book, p. 77)*. Checked: `gather(NaiveIterator(["a", ""]))` raises `IndexError: string index out of range`. After `"a"`, `_advance` moves to row 1, column 0, but row 1 is empty. (A leading empty string happens to work: `["", "ab"]` → `"ab"`.) Fixing it is the book's exercise "Handling Empty Strings".

---

## Book Only

> [!info] Not covered in the lecture, but part of an exam-relevant chapter
> Ch. 9 ends this week (it started in [[L04 - Functions, Closures and Protocols]]), so all of its book-only content is here. Biggest item: **decorators** (Sec. 9.3), which the lecture did not show at all.

### Chapter 9 key points and terms
*(Book, Ch. 9, p. 69)*
- Temporarily replacing functions with mock objects can simplify testing.
- Mock objects can record their calls and/or return variable results.
- Python defines protocols so that code can be triggered by keywords in the language.
- Use the context manager protocol to ensure cleanup operations always execute.
- Use decorators to wrap functions after defining them.
- Use closures to create decorators that take extra parameters.
- Use the iterator protocol to make objects work with for loops.

Terms defined: append mode, context manager, decorator, infinite recursion, iterator, Iterator pattern, mock object, protocol. Intro: "we have reached a point where we need to learn a little more about Python itself in order to proceed. Our discussion of closures in Chapter 8 was the first step; in this chapter, we will look at how Python allows users to tell it to do things at specific moments." *(Book, p. 69)*

### The book's `Fake` tests and Figure 9.1
*(Book, Sec. 9.1, pp. 70–71)*
```python
class Fake:
    def __init__(self, func=None, value=None):
        self.calls = []
        self.func = func
        self.value = value

    def __call__(self, *args, **kwargs):
        self.calls.append([args, kwargs])
        if self.func is not None:
            return self.func(*args, **kwargs)
        return self.value

def fakeit(name, func=None, value=None):
    assert name in globals()
    fake = Fake(func, value)
    globals()[name] = fake
    return fake

def adder(a, b):
    return a + b

def test_with_real_function():
    assert adder(2, 3) == 5

def test_with_fixed_return_value():
    fakeit("adder", value=99)
    assert adder(2, 3) == 99

def test_fake_records_calls():
    fake = fakeit("adder", value=99)
    assert adder(2, 3) == 99
    assert adder(3, 4) == 99
    assert adder.calls == [[(2, 3), {}], [(3, 4), {}]]

def test_fake_calculates_result():
    fakeit("adder", func=lambda left, right: 10 * left + right)
    assert adder(2, 3) == 23
```
- Each recorded call is a **two-element list** `[args_tuple, kwargs_dict]`; with no keyword arguments the dict is `{}`.
- Figure 9.1 ("Timeline of mock operation") shows the global name `adder` first referring to the function `function(a, b): return a + b`, and after `fakeit("adder", value=99)` referring to a `Fake` object with `func = -` and `value = 99`, while the original function object still exists but is no longer reachable by that name.
- Note that `test_fake_records_calls` reads `adder.calls`: after `fakeit`, the global name `adder` **is** the fake.

### The book's `ContextFake` test
*(Book, Sec. 9.2, p. 73)*
```python
def subber(a, b):
    return a - b

def check_no_lasting_effects():
    assert subber(2, 3) == -1
    with ContextFake("subber", value=1234) as fake:
        assert subber(2, 3) == 1234
        assert len(fake.calls) == 1
    assert subber(2, 3) == -1
```

### Decorators (Sec. 9.3)
- **Decorator:** "A function A that can be applied to another function B when function B is being defined to change its behavior in some way." *(Book, Glossary, p. 309)*. "One of the most widely used [protocols] is called a decorator, which allows us to wrap one function with another." *(Book, Sec. 9.3, p. 73)*

**Step 1: the naive wrapper causes infinite recursion** *(Book, p. 73)*
```python
def original(value):
    print(f"original: {value}")

def logging(value):
    print("before call")
    original(value)
    print("after call")

original = logging
original("example")
```
"when we try to call `original` we wind up in an infinite loop. The wrapped version of our function refers to `original`, but Python looks up the function associated with that name at the time of call, which means it finds our wrapper function instead of the original function" (Figure 9.3). **Infinite recursion:** "Recursion that never stops because it never reaches a case that doesn't require further evaluation; the recursive equivalent of an infinite loop." *(Book, Glossary, p. 314)*. (In Python this ends with `RecursionError`, see [[L03 - An Interpreter, Scope and the Call Stack]].)

**Step 2: capture the original in a closure** *(Book, pp. 73–74)*
```python
def logging(func):
    def _inner(value):
        print("before call")
        func(value)
        print("after call")
    return _inner

original = logging(original)
original("example")
```
Output: `before call`, `original: example`, `after call`. `func` is a **parameter** of `logging`, captured by `_inner` when `logging(original)` runs, so it keeps referring to the old function object, no matter what the global name `original` is rebound to later. This is the same "names are looked up at call time" effect that makes mocks work, here used the other way round.

**Step 3: extra arguments via the closure** *(Book, pp. 74–75)*
```python
def logging(func, label):
    def _inner(value):
        print(f"++ {label}")
        func(value)
        print(f"-- {label}")
    return _inner

original = logging(original, "call")
original("example")    # ++ call / original: example / -- call
```

**Step 4: `@` syntax** *(Book, p. 75)*. "Wrapping functions like this is so useful that Python has built-in support for doing it. We define the decorator function that does the wrapping as before, but then use `@wrap` to apply it rather than `name = wrap(name)`":
```python
def wrap(func):
    def _inner(*args):
        print("before call")
        func(*args)
        print("after call")
    return _inner

@wrap
def original(message):
    print(f"original: {message}")

original("example")    # before call / original: example / after call
```
`_inner(*args)` accepts any number of positional arguments and spreads them into `func`: the same `*args` technique as in `Fake`.

**Step 5: decorators with parameters need three levels** *(Book, p. 75)*. "a Python decorator must take exactly one argument, which must be the function we want to decorate. The solution is to define a function inside a function inside yet another function to create a closure that captures the arguments":
```python
def wrap(label):                  # function returning a decorator
    def _decorate(func):          # the decorator Python will apply
        def _inner(*args):        # the wrapped function
            print(f"++ {label}")  # 'label' is visible because
            func(*args)           # ...it's captured in the closure
            print(f"-- {label}")  # ...of '_decorate'
        return _inner
    return _decorate

@wrap("wrapping")                 # call 'wrap' to get a decorator
def original(message):            # decorator applied here
    print(f"original: {message}")

original("example")               # ++ wrapping / original: example / -- wrapping
```
Order of events: `wrap("wrapping")` is called first and returns `_decorate`; Python then applies `_decorate(original)`, which returns `_inner`; the name `original` is bound to `_inner`. `_inner` sees `label` (closure of `wrap`) and `func` (closure of `_decorate`).

**Design criticism** *(Book, pp. 75–76)*: "Decorators didn't need to be this complicated." Methods are written as functions of N + 1 parameters (the first is the object); Python could have let `@decorator("message")` fill in the first parameter of `def decorator(func, label)` the same way ("equivalent to `double = decorator(double, "message")`"). "But this isn't the path Python took, and as a result, decorators are harder to learn and use than they could have been."

> [!note] Additional explanation (not from slides or book)
> The book's wrappers drop the wrapped function's return value (`func(*args)` without `return`). A general decorator writes `return func(*args, **kwargs)`. Decorators you already know: `@staticmethod`, `@property`, `@pytest.fixture`.

### The book's `NaiveIterator` and its two failing tests
*(Book, Sec. 9.4, pp. 76–77)*
```python
class NaiveIterator:
    def __init__(self, text):
        self._text = text[:]

    def __iter__(self):
        self._row, self._col = 0, -1
        return self

    def __next__(self):
        self._advance()
        if self._row == len(self._text):
            raise StopIteration
        return self._text[self._row][self._col]
```
(`_advance` as in `BetterCursor` above.) "In our first attempt, each object is its own iterator, i.e., each object keeps track of what value to return next when looping." The book uses such a class to store lines of text in Chapter 23.
- `test_naive_buffer`: `gather(NaiveIterator(["ab", "c"])) == "abc"` passes.
- `test_naive_buffer_empty_string`: `["a", ""]` → `IndexError`; the test uses `with pytest.raises(IndexError):` to document the bug. (`pytest.raises` is itself a context manager.)
- `test_naive_buffer_nested_loop`: two nested loops over `["a", "b"]` should give `"abab"` but fail, because both loops share `_row`/`_col`.
- "We can fix the first problem with more careful bookkeeping … but fixing the second problem requires us to re-think our design." The fix is `BetterIterator.__iter__` returning `BetterCursor(self._text)`; "With this change in place, our test of nested loops passes." *(p. 78)*

### Summary and concept map (Sec. 9.5)
Figure 9.4 *(Book, p. 78)*:
```mermaid
graph LR
    I[interpreter] -- performs actions at --> SM[specific moments]
    I -- provides --> PR[protocols]
    U[user] -- use --> PR
    U -- objects implement --> PR
    PR -- include --> OO[operator overloading]
    PR -- include --> CM[context manager]
    PR -- include --> IT[iterator]
    PR -- include --> DE[decorator]
```
(Reconstructed from the extracted figure text; layout differs.) **Operator overloading:** "Defining or redefining the implementation of built-in operators like `+`." *(Book, Glossary, p. 317)*, e.g. `__eq__` for `==`.

### Exercises (Sec. 9.6, pp. 78–79)
Listed, not solved:
- **Testing Exceptions:** a context manager that works like `pytest.raises`: does nothing if the expected exception is raised inside its block, fails with an assertion error otherwise.
- **Timing Blocks:** a context manager `Timer` such that `with Timer() as start: ...; print(start.elapsed())` reports the time since the block started.
- **Handling Empty Strings:** make the iterator handle empty strings, so that `["a", ""]` produces `["a"]`.
- **An Even Better Cursor:** rewrite `BetterCursor` so it initializes `_row = 0`, `_col = -1` and always calls `self._advance()` as the first action in `__next__` (plus other changes). Is it simpler?
- **Logging to a File:** a decorator with a file name as extra parameter that appends a log message to that file on each call (hint: open the file in append mode each time).

---

## Python vs. Java

Not a Java week, but every protocol here has a Java counterpart that the Java weeks (08, 09, 13) will use.

| Python | Java |
|---|---|
| `def f(*args)` → `args` is a tuple | varargs `void f(int... args)` → `args` is an array; must be the **last** parameter |
| `**kwargs` | no keyword arguments; use a `Map<String, Object>` or overloads/builder |
| `with open(...) as f:` → `__enter__`/`__exit__` | **try-with-resources**: `try (var r = new FileReader(...)) { ... }`, the resource must implement `AutoCloseable`; `close()` is called at the end, also after an exception |
| `__exit__(exc_type, exc_val, exc_tb)` gets the exception | `close()` gets nothing; exceptions from `close` are attached as *suppressed* exceptions |
| iterable: `__iter__`; iterator: `__next__` + `StopIteration` | `Iterable<T>` with `iterator()`; `Iterator<T>` with `hasNext()` and `next()`; enhanced `for (T x : coll)` |
| end of iteration = exception `StopIteration` | end of iteration = `hasNext()` returns `false` |
| callable object (`__call__`) | object implementing a functional interface (`apply`, `run`, …) |
| replacing a function via `globals()` (mock) | not possible; inject a dependency (interface) or use a mocking library |
| decorator `@wrap` (a function wrapping a function) | annotations `@Override` are only metadata, they do not wrap; wrapping is done with the Decorator **design pattern** (a class that implements the same interface and delegates) |

> [!note] Additional explanation (not from slides or book)
> This table is my own orientation for the Java weeks. The important exam-style distinction: Python's `@decorator` **executes code** that replaces the function; a Java annotation like `@Override` does not change behaviour by itself.

---

## Connections

- **Builds on [[L04 - Functions, Closures and Protocols]]:** `__call__` and callable objects (`Adder`, `Counter`) become the general `Fake`; the leaking `time.time` mock motivated the context manager; closures are what makes decorators work (captured `func` and `label`).
- **Builds on [[L02 - Running Tests and an Interpreter]]:** the pass/fail/error outcomes and test independence explain why `test_original_logging_function_again` fails only when run after the others; `globals()` (introspection) is how `fake_it` and `ContextFake` replace functions.
- **Builds on [[L03 - An Interpreter, Scope and the Call Stack]]:** LIFO order of `Stack`; exceptions unwinding the call stack explain why `__exit__` still runs; infinite recursion ends in `RecursionError`.
- **Builds on [[L01 - Objects and Classes]]:** `ContextFake(Fake)` uses inheritance and `super().__init__` (the upcall), the Python version of what the dict-based object system did by hand.
- **Prepares for:**
  - **Week 07 (Ch. 10 File Archiver):** reading/writing files with `with open(...)`, and tests with mocked file systems (fixtures, fakes).
  - **Weeks 08–09 (Java):** try-with-resources and `Iterable`/`Iterator` as the Java counterparts.
  - **Week 09–10 (Ch. 16 Persistence):** saving objects to files, again with context managers.

---

## Exam Practice

### Single-choice questions

**SC 1.** In the lecture's `Fake` class (`log_warning.py`), what does `self.calls` contain after `fake("x", 1, flag=True)`?
- A) `[("x", 1)]`
- B) `[[("x", 1), {"flag": True}]]`
- C) `[("x", 1, True)]`
- D) `1`, the number of calls
- E) `[{"args": ("x", 1), "kwargs": {"flag": True}}]`

> [!success]- Answer SC 1
> **A.** The lecture's `__call__` does `self.calls.append(args)`: only the tuple of positional arguments; `kwargs` is ignored.
> - B: that is the **book's** `Fake` (`self.calls.append([args, kwargs])`, *Book, Sec. 9.1, p. 70*).
> - C: keyword arguments are not merged into `args`.
> - D: counting only was the `Counter` of Week 04.
> - E: no dict format is used anywhere.

**SC 2.** What is the output of `context_manager.py`?
- A) `The object is being created`, `Entering the with body`, `first line of body`, then the traceback; `Exiting the with body` is not printed because of the exception
- B) `The object is being created`, `Entering the with body`, `first line of body`, `Exiting the with body`, then the traceback of the `AssertionError`
- C) `The object is being created`, `Entering the with body`, `first line of body`, `Exiting the with body`; the exception is suppressed by `__exit__`
- D) `Entering the with body`, `The object is being created`, `first line of body`, `Exiting the with body`, then the traceback
- E) `The object is being created`, `Entering the with body`, `first line of body`, `second line of body`, `Exiting the with body`

> [!success]- Answer SC 2
> **B.** Constructor, `__enter__`, body until the `raise`, then `__exit__` (it runs even after an exception), then the exception propagates because `__exit__` returns `None` (false).
> - A: `__exit__` is called in any case; that is the point of the protocol *(Book, Ch. 9 key points, p. 69)*.
> - C: suppression would need `__exit__` to return a true value.
> - D: the object must be created before `__enter__` can be called on it *(Book, p. 72)*.
> - E: the line is commented out and would be skipped anyway.

**SC 3.** What does `ContextFake.__exit__` return, and what happens when an assertion inside the `with ContextFake(...)` block fails?
- A) It returns `True`, so the failed assertion is suppressed and the test passes
- B) It returns `self.original`, which Python uses to restore the global name
- C) It returns `self`, so the `as` variable stays bound to the fake
- D) It returns `False` explicitly, so the original function is **not** restored
- E) None of the others

> [!success]- Answer SC 3
> **E.** `__exit__` has no `return`, so it returns `None` (false). It restores `globals()[self.name] = self.original` **and** the `AssertionError` propagates, so the test is reported as failed without leaving the fake behind.
> - A: would hide real test failures.
> - B: restoring happens by the assignment inside `__exit__`, not via the return value.
> - C: the `as` variable is bound to `__enter__`'s return value, once, at the start.
> - D: no explicit `False`, and restoring happens regardless of the return value.

**SC 4.** After the loop in `stack.py` (pushes `"first"`, then `"second"`, then `for e in s: print(e)`), which statement is true?
- A) It printed `first`, `second`; the stack still contains both elements
- B) It printed `second`, `first`; the stack still contains both elements, because `__iter__` returns a copy
- C) It printed `second`, `first`; the stack is now empty, and a second loop would print nothing
- D) It printed `second`, `first`, then crashed with `IndexError` when the stack became empty
- E) It printed `second` forever, because `__next__` always returns the top element

> [!success]- Answer SC 4
> **C.** `__next__` pops (LIFO); when `list.pop()` raises `IndexError`, `__next__` raises `StopIteration` instead. `assert len(s.elements) == 0` holds.
> - A: wrong order: a stack is LIFO.
> - B: `__iter__` returns `self`, not a copy.
> - D: the `try`/`except IndexError` converts it into `StopIteration`.
> - E: `pop` removes the element.

**SC 5.** In `iterator.py`, `c` contains `"alice"`, `"bob"`, `"john"`. What does this produce?
```python
r = []
for a in c:
    for b in c:
        r.append((a, b))
```
- A) 9 pairs, all combinations
- B) 3 pairs: `('alice','alice')`, `('alice','bob')`, `('alice','john')`
- C) 3 pairs: `('alice','alice')`, `('bob','bob')`, `('john','john')`
- D) An infinite loop, because the inner loop resets the position
- E) `StopIteration` is raised out of the loop and the program crashes

> [!success]- Answer SC 5
> **B.** `Collection` is its own iterator: the inner `for` calls `__iter__`, which resets the **shared** `_position` to 0, and runs it to the end. The outer loop's next `__next__` then raises `StopIteration` (checked).
> - A: would need a separate cursor per loop (like `BetterCursor`).
> - C: would need the two loops to advance in lockstep.
> - D: the inner loop finishes, and the outer loop ends right after.
> - E: `for` catches `StopIteration`; it only ends the loop.

**SC 6.** Why does `test_nested_loop` in `cursor.py` pass?
- A) Because `NaiveIterator.__iter__` resets `_row` and `_col` before returning `self`
- B) Because each call of `NaiveIterator.__iter__` returns a new `BetterCursor` with its own `_row`/`_col`
- C) Because `BetterCursor` copies the text with `text[:]`, so each loop works on different data
- D) Because `gather` collects all characters before the loops start
- E) Because Python's `for` loop automatically creates a copy of any iterator in nested loops

> [!success]- Answer SC 6
> **B.** Position lives in the cursor, not in the buffer *(Book, Sec. 9.4, p. 77)*.
> - A: that is the book's `NaiveIterator`, which **fails** this test.
> - C: the copy happens in `NaiveIterator.__init__`, and `BetterCursor` shares that list; copying data is not what fixes nested loops.
> - D: `gather` is not used in this test.
> - E: Python calls `__iter__`; whether you get a fresh iterator depends entirely on what `__iter__` returns.

**SC 7.** Inside `def add(*numbers)`, what is `numbers` when called as `add(1, 2, 3)`?
- A) The list `[1, 2, 3]`
- B) The tuple `(1, 2, 3)`
- C) The dict `{0: 1, 1: 2, 2: 3}`
- D) The integer `1`; `2` and `3` are ignored
- E) A generator that produces `1`, `2`, `3`

> [!success]- Answer SC 7
> **B.** `*name` collects extra positional arguments into a tuple (`**name` would collect keyword arguments into a dict).
> - A: a tuple, not a list (it cannot be appended to).
> - C: dicts come from `**`.
> - D: that would be `def add(numbers)` called with one argument; with three it raises `TypeError`.
> - E: no generator is involved.

**SC 8.** All seven `test_*` functions in `log_warning.py` run in definition order in one process. What is the outcome of `test_original_logging_function_again`?
- A) Pass, because `ContextFake` restored the original function
- B) Fail, because `log_warning_function` is still the `Fake` installed by `test_lambda_function` and returns `22` instead of `None`
- C) Error, because a `Fake` object cannot be called with a string
- D) Pass, because each test function has its own copy of the module's globals
- E) It is not run, because its name does not start with `test_`

> [!success]- Answer SC 8
> **B.** `fake_it` never restores the original; the last installed fake is `Fake(func=lambda x: 22)` (checked).
> - A: no test uses `ContextFake`; only `check_no_lasting_effects` does, and it restores within its own block.
> - C: `Fake.__call__(*args, **kwargs)` accepts any arguments.
> - D: all tests share the module's one global dict.
> - E: the name does start with `test_` (`check_no_lasting_effects` is the one that doesn't).

### Kprim questions

**Kprim 1.** About the context manager protocol:
1. In `with C() as x:`, `x` is bound to the object created by `C()`.
2. `__exit__` is called even if the `with` body raises an exception.
3. Values that `__enter__` needs can be passed as extra arguments in the `with` statement and are received as parameters of `__enter__`.
4. `__exit__` receives three values that describe the exception, which are all `None` if the block ended normally.

> [!success]- Solution Kprim 1
> 1. **False.** `x` gets the **return value of `__enter__`** (step 2 in *Book, Sec. 9.2, p. 72*); in `context_manager.py` it is `None`.
> 2. **True.** Ensuring cleanup "always" executes is the purpose *(Book, Ch. 9, p. 69)*; checked with `context_manager.py`.
> 3. **False.** "`__enter__` doesn't take any extra parameters: anything it needs must be provided via the object's constructor" *(Book, p. 73)*.
> 4. **True.** "will always be called with three values that tell it whether an exception occurred, and if so, what the exception was" *(Book, p. 73)*.

**Kprim 2.** About the iterator protocol and our classes:
1. A `for` loop calls `__iter__` once at the start and then `__next__` until `StopIteration` is raised.
2. `__next__` signals the end of the iteration by returning `None`.
3. If `__iter__` returns `self`, two nested loops over the same object share one position.
4. Iterating over a `Stack` from `stack.py` leaves the stack unchanged.

> [!success]- Solution Kprim 2
> 1. **True.** *(Book, Sec. 9.4, p. 76)*
> 2. **False.** It must **raise `StopIteration`** *(Book, p. 76)*; `None` would be treated as a normal element.
> 3. **True.** "only one pair of variables … to store the current location, but two loops trying to use them" *(Book, p. 77)*; see `Collection`.
> 4. **False.** `__next__` pops, so the loop empties the stack.

**Kprim 3.** About the lecture's `Fake`, `fake_it` and `ContextFake`:
1. `fake_it` replaces a global function by assigning to `globals()[name]` and returns the fake so that the test can inspect it.
2. The lecture's `Fake` records keyword arguments as well as positional arguments.
3. If `func` is given, `Fake.__call__` returns `func`'s result and also stores it in `results`.
4. `ContextFake.__enter__` installs the fake before saving the original, so `__exit__` can restore it.

> [!success]- Solution Kprim 3
> 1. **True.** Same design as the book's `fakeit` *(Book, Sec. 9.1, p. 70)*.
> 2. **False.** It appends only `args`; the book's version records `[args, kwargs]` *(p. 70)*.
> 3. **True.** `result = self.func(*args)`, `self.results.append(result)`, `return result`.
> 4. **False.** The order is the other way round: save `self.original = globals()[self.name]` first, then install `self`. In the stated order, `original` would be the fake itself and `__exit__` would "restore" the fake *(Book, Sec. 9.2, pp. 72–73)*.

### Parsons problem (Python)

The program is `ContextFake` from `log_warning.py`. It:
- inherits from `Fake` and stores the name of the global function to replace, plus a slot for the original function;
- on entering a `with` block, checks that the name exists, saves the current function, installs itself under that name, and makes itself available to `as`;
- on leaving the `with` block, puts the original function back.

Put the lines in order **and give each line's indentation level**. Keep the source order (`__init__`, `__enter__`, `__exit__`). **3 lines are distractors.**

```
 1  globals()[self.name] = self.original
 2  def __enter__(self):
 3  return self.original
 4  self.name = name
 5  class ContextFake(Fake):
 6  globals()[self.name] = self
 7  def __exit__(self):
 8  super().__init__(func, value)
 9  assert self.name in globals()
10  def __init__(self, name, func=None, value=None):
11  return self
12  self.original = None
13  super().__init__(self, func, value)
14  self.original = globals()[self.name]
15  def __exit__(self, exc_type, exc_val, exc_tb):
```

> [!success]- Solution Parsons
> Order (4 spaces = one indentation level):
> ```
> 5
>     10
>         8
>         4
>         12
>     2
>         9
>         14
>         6
>         11
>     15
>         1
> ```
> Resulting code:
> ```python
> class ContextFake(Fake):
>     def __init__(self, name, func=None, value=None):
>         super().__init__(func, value)
>         self.name = name
>         self.original = None
>     def __enter__(self):
>         assert self.name in globals()
>         self.original = globals()[self.name]
>         globals()[self.name] = self
>         return self
>     def __exit__(self, exc_type, exc_val, exc_tb):
>         globals()[self.name] = self.original
> ```
> **Distractors:**
> - **3** `return self.original`: `as fake` would be bound to the **original function**, so `fake.calls` would raise `AttributeError`.
> - **7** `def __exit__(self):`: wrong signature; Python always calls `__exit__` with three extra arguments (exception type, value, traceback) → `TypeError` at the end of every `with` block *(Book, p. 73)*.
> - **13** `super().__init__(self, func, value)`: `super()` already binds `self`; passing it again shifts the arguments (`func=self`, `value=func`) and gives too many arguments → `TypeError`.
>
> **Dependencies that fix the order:**
> - `super().__init__` (8) first in `__init__`, so `calls`, `results`, `func`, `value` exist; 4 and 12 could be swapped, the source order is name, then original.
> - In `__enter__`: the assertion (9) before reading `globals()[self.name]`; **save (14) before install (6)**, otherwise the original would be overwritten before it is saved; `return self` (11) last.
> - `__exit__` (15) with the three exception parameters, restoring the saved original (1).

### Why / when questions

> [!question]- Why does `Fake.__call__` take `*args, **kwargs` instead of a single parameter like `Counter.__call__(self, arg)`?
> A mock must be able to replace **any** function, whatever its signature. `Counter` can only stand in for functions with exactly one argument (slide 3: "Only functions with exactly one argument can be called"). With `*args`/`**kwargs`, `Fake` accepts every call, can **record** the arguments (so they are no longer "lost", slide 3), and can **forward** them to a user-supplied function with `self.func(*args)` *(Book, Sec. 9.1, p. 70, points 2–4)*. The cost: Python no longer checks that the replaced function was called with the right arguments; the test has to check `fake.calls` itself.

> [!question]- Why should a test use `ContextFake` (a context manager) rather than `fake_it`?
> `fake_it` replaces the global name and never puts the original back, so later tests silently use the leftover fake; we saw `test_original_logging_function_again` fail and `test_bad_dataset` forward to an old fake instead of the real function *(Book, Sec. 9.2, p. 72)*. `ContextFake` saves the original in `__enter__` and restores it in `__exit__`, which Python calls **even when an assertion in the block fails**. Tests stay independent, and nobody has to remember to clean up: "they make it easier for people to do the right thing" *(Book, p. 73)*.

> [!question]- When is it fine for a collection to be its own iterator (`__iter__` returns `self`), and when do you need a separate cursor object?
> Own iterator is fine when the object is traversed only once at a time or is consumed by traversal: a `Stack` that is emptied by popping, a file or stream. It is wrong for a reusable collection that may be looped over twice at the same time (nested loops, or two pieces of code iterating together): the loops share one position (`Collection` gives 3 instead of 9 pairs). Then `__iter__` must return a new cursor per loop that holds its own position (`BetterCursor`) *(Book, Sec. 9.4, p. 77)*.

> [!question]- Why does `original = logging` cause infinite recursion, and how does a closure-based decorator avoid it?
> The wrapper's body calls `original(value)`, and Python looks up the name `original` **when the call happens**. After `original = logging`, that name refers to the wrapper itself, so the wrapper calls itself forever *(Book, Sec. 9.3, p. 73, Fig. 9.3)*. In `logging(func)`, the original function object is passed in as the **parameter** `func` and captured by `_inner`'s closure; rebinding the global name afterwards does not change what `func` refers to *(Book, pp. 73–74)*. The `@wrap` syntax is shorthand for `original = wrap(original)` *(p. 75)*.

---

## Flashcards

#flashcards/soco

What is a protocol (in Python)?::A rule that specifies how programs can tell Python to do specific things at specific moments, implemented by special methods such as `__init__`, `__call__`, `__enter__`/`__exit__`, `__iter__`/`__next__`.

What does `*args` collect, and as what type?::All extra positional arguments, as a tuple.

What does `**kwargs` collect, and as what type?::All extra keyword arguments, as a dict (parameter name → value).

What does it mean to spread arguments?::To unpack a list/tuple or dict into a call's parameters, e.g. `func(*args, **kwargs)`.

What does the lecture's `Fake` store in `calls` and `results`?::`calls`: one tuple of positional arguments per call (kwargs are lost). `results`: the return value of each call.

What does the book's `Fake` store per call?::A list `[args, kwargs]`, e.g. `[(2, 3), {}]`.

What does `fake_it(name, func, value)` do?::Asserts `name` is a global, creates `Fake(func, value)`, assigns it to `globals()[name]` and returns the fake.

What is a context manager?::An object that automatically executes some operations at the start of a code block (`__enter__`) and others at the end (`__exit__`).

What are the four steps Python performs for `with C(...) as name:`?::Create the object with `C`'s constructor; call its `__enter__` and bind the result to `name`; run the block; call `__exit__` when the block finishes.

What is bound to the `as` variable of a `with` statement?::The return value of `__enter__` (`None` if it returns nothing).

Which parameters does `__exit__` take?::`self` plus exception type, exception value and traceback (all `None` if no exception occurred).

When is an exception inside a `with` block suppressed?::Only if `__exit__` returns a true value; otherwise it propagates after `__exit__` has run.

What does `ContextFake.__enter__` do?::Saves `globals()[name]` in `self.original`, installs `self` under that name, returns `self`.

What does `ContextFake.__exit__` do?::Restores `globals()[self.name] = self.original`.

What is append mode?::A file mode (`"a"`) in which new data is appended to existing data rather than replacing it.

What are the two parts of the iterator protocol?::`__iter__` creates/returns an iterator object; the iterator's `__next__` returns the next value and raises `StopIteration` when there are none left.

What is the Iterator pattern?::A design pattern that uses iterators to hide the differences between data structures so everything can be processed with loops.

Why does a collection that is its own iterator break nested loops?::Both loops share one stored position, so the inner loop resets/advances the outer loop's position.

Why does `BetterCursor` support nested loops?::`__iter__` returns a new cursor for every loop, and each cursor stores its own `_row`/`_col`.

In which order does iterating over `stack.py`'s `Stack` return elements, and what happens to the stack?::LIFO (last pushed first); the stack is emptied, because `__next__` pops.

What is a decorator?::A function A applied to another function B when B is defined, to change B's behaviour, e.g. `@wrap` meaning `original = wrap(original)`.

Why does a decorator with arguments need three nested functions?::A decorator must take exactly one argument (the function), so an outer function takes the extra arguments and returns the decorator, whose closure captures them.

What is infinite recursion?::Recursion that never reaches a case that needs no further evaluation; the recursive equivalent of an infinite loop.
