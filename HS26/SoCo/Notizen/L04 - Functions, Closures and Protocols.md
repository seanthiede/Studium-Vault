---
course: SoCo
week: 4
sources:
  - "[[HS26_SoCo-functions-closures-protocols.pdf]]"
  - "Quellen/Week04/coding/interpreter.py"
  - "Quellen/Week04/coding/example.mth"
  - "Quellen/Week04/coding/same.py"
  - "Quellen/Week04/coding/func.py"
  - "Quellen/Week04/coding/other_func.py"
  - "Quellen/Week04/coding/elapsed_time.py"
  - "Quellen/Week04/coding/test_time.py"
  - "Quellen/Week04/coding/discount.py"
  - "Quellen/Week04/coding/adder.py"
  - "Quellen/Week04/coding/logging.py"
  - "Book, Ch. 8 Functions and Closures, pp. 59–68 (finished this week)"
  - "Book, Ch. 9 Protocols, pp. 69–80 (start; continues in Week 06)"
  - "Book, Glossary, pp. 303–324"
tags: [soco]
---

# L04 – Functions, Closures and Protocols

## Overview

Week 04 (Oct 07) has two parts:
1. **Functions and Closures**, Book **Ch. 8** (printed pp. 59–68, PDF pp. 72–81). The Math-language interpreter gets **user-defined functions** (`func`, `call`). To keep a function's parameters apart from the caller's variables, the environment becomes a **list of dictionaries**: our own **call stack** of **stack frames**. Variable lookup searches this stack from newest to oldest, which is **dynamic scoping**. Then, in Python: **nested functions** that are returned from their outer function, which gives **closures** (Example 10), and a closure that keeps state between calls without `nonlocal` (Example 11, cumulative mean).
2. **Protocols (start)**, Book **Ch. 9** (printed pp. 69–80, PDF pp. 82–93). **Mock objects**: functions are values, so a test can replace `time.time` with a function that returns a fixed value (Example 12, Time). **`__call__`**: objects whose class defines `__call__` can be called like functions (Example 13, `Adder`). **Logging**: a callable object replaces a logging function and counts how often it was called (Example 14).

Ch. 8 ends this week, so **all of Ch. 8's book-only content is in this note** ([[#Book Only]]). [[L03 - An Interpreter, Scope and the Call Stack]] covered the start of Ch. 8 (function notation, anonymous functions, the Python call stack). **Ch. 9 continues in Week 06**: its book-only parts (the reusable `Fake` class and `fakeit`, the context manager protocol with `ContextFake`, decorators, iterators, the Ch. 9 exercises) go into the [[L06 - Protocols#Book Only|L06 note]].

The slides are mostly titles; the examples were coded live, so the **code files are the actual lecture content**:

| Slide(s) | Content | Code |
|---|---|---|
| 1–2 | Title, "Recap" (empty, oral) | – |
| 3 | Example 9: Interpreter with User-Defined Functions | `interpreter.py`, `example.mth`, `same.py` |
| 4–5 | Example 10: Nested Functions (inner function called, then returned) | slide code |
| 6–7 | Example 11: Cumulative Mean, Closures ("Do not use nonlocal") | slide code |
| 8 | Title: Protocols (Chapter 9) | – |
| 9 | Example 12: Time | `elapsed_time.py`, `test_time.py`, `discount.py` |
| 10 | Example 13: `__call__` | `adder.py` |
| 11 | Example 14: Logging | `logging.py` |
| 12 | "Next Session (Week 5) is Virtual" + semester schedule | – |

> [!info] Administrative (slide 12)
> Week 5 (Oct 14) is **virtual**: lab 1 office hours and the guest lecture by Dr. Wilson. The schedule on this slide also shows the exam on Dec 16 at **13:30–15:00**, the same as slide 2 of Week 03, so `SoCo - Semester Plan.md` (12:30–14:00) is out of date (see the warning in [[L03 - An Interpreter, Scope and the Call Stack]]).

---

## Concepts

### Functions as data: definition, storage and naming
- Key points: "When we define a function, our programming system saves instructions for later use." "Since functions are just data, we can separate creation from naming." *(Book, Ch. 8, p. 59)*
- In the Math language a function value is created by `["func", params, body]` and named with the ordinary `set`: `["set", "same", ["func", ["num"], ["get", "num"]]]` *(Book, Sec. 8.1, pp. 59–60)*. Called with `["call", "same", 3]` *(Book, Sec. 8.2, p. 60)*.
- **Problem it solves:** the interpreter was extensible (add a `do_*` function), but the **language** was not: "users cannot define new operations in the little language itself" *(Book, Ch. 8 intro, p. 59)*. **Extensibility:** "How easily new features can be added to a program or existing features can be changed." *(Book, Glossary, p. 311)*
- **Design decision:** definition does **not** evaluate anything. `do_func` just returns the parameter list and the body as data. The body is evaluated only when the function is called, and then once per call, with that call's arguments.

### Calling a function: the six steps
"When a function is called with one or more expressions as arguments, we will" *(Book, Sec. 8.2, p. 60)*:
1. Evaluate all of these expressions.
2. Look up the function.
3. Create a new environment from the function's parameter names and the expressions' values.
4. Call `do` to run the function's action and capture the result.
5. Discard the environment created in Step 3.
6. Return the function's result.

**Why a new environment?** "we need to implement scope so that the parameters and variables used in a function aren't confused with those defined outside it. In other words, we need to prevent name collision." *(Book, Sec. 8.2, p. 60)*. **Name collision:** "A situation in which two or more things are trying to use the same name at the same time or in the same scope." *(Book, Glossary, p. 317)*

"Once again, Python and other languages do more or less what we've done here. When we define a function, the interpreter saves the instructions in a lookup table. When we call a function at runtime, the interpreter finds the function in the table, creates a new stack frame, executes the instructions in the function, and pops the frame off the stack." *(Book, Sec. 8.2, p. 62)*

### Eager vs. lazy evaluation
- **Eager evaluation:** "Evaluating expressions before they are used." *(Book, Glossary, p. 310)*. **Lazy evaluation:** "Evaluating expressions only when absolutely necessary." *(Book, Glossary, p. 315)*
- "Evaluating a function's arguments before we run it is called eager evaluation. We could instead use lazy evaluation, in which case we would pass the argument sub-lists into the function and let it evaluate them when it needed their values. Python and most other languages are eager, but a handful of languages, such as R, are lazy. It's a bit more work, but it allows the function to inspect the expressions it has been called with and to decide how to handle them." *(Book, Sec. 8.2 box "Eager and Lazy", p. 60)*
- Our `do_call` is **eager**: step 1, `values = [do(envs, a) for a in args[1:]]`, runs before the body.

> [!note] Additional explanation (not from slides or book)
> Our `do_*` operations are actually a mix: `do_add` is eager (it evaluates both arguments), but `do_set` and `do_get` do **not** evaluate their first argument (the name), and `do_func` does not evaluate its body at all. That is exactly the "inspect the expressions it has been called with" freedom the book attributes to lazy evaluation. Python's `and`/`or` and `x if c else y` are lazy in the same sense: the right side is evaluated only when needed.

### The environment as a call stack
- "To make this work, the environment must be a list of dictionaries instead of a single dictionary. This list is the call stack of our program, and each dictionary in it is usually called a stack frame. When a function wants the value associated with a name, we look through the list from the most recent dictionary to the oldest." *(Book, Sec. 8.2, p. 61)*
- **Call stack:** "A data structure that stores information about the active subroutines executed." *(Book, Glossary, p. 306)*. **Stack frame:** "A section of the call stack that records details of a single call to a specific function." *(Book, Glossary, p. 321)*. Key point: "Every call to a function creates a new stack frame on the call stack." *(Book, Ch. 8, p. 59)*
- In our code: the stack is the Python list `envs`; `envs[0]` is the **global** frame (created in `main`), every `call` **pushes** a new dict with `append` and **pops** it with `pop()`. This is the LIFO stack from Week 03 (slides 17–20), now built by hand.

### Dynamic vs. lexical scoping
- **Dynamic scoping:** "To find the value of a variable by looking at what is on the call stack at the moment the lookup is done. Almost all programming languages use lexical scoping instead, since it is more predictable." *(Book, Glossary, p. 310)*
- **Lexical scoping:** "To look up the value associated with a name according to the textual structure of a program." *(Book, Glossary, p. 315)*
- "Searching through all active stack frames for a variable is called dynamic scoping. In contrast, most programming languages used lexical scoping, which figures out what a variable name refers to based on the structure of the program text. The former is easier to implement (which is why we've chosen it); the latter is easier to understand, particularly in large programs." *(Book, Sec. 8.2 box "Scoping Rules", p. 61)*
- **Our interpreter: dynamic.** `env_get` walks `reversed(envs)`, so a function body can see the variables of **whoever called it**, not of where it was written.
- **Python: lexical** (the LEGB rule from Week 03: the enclosing scope is the function the code is **written in**).

**Worked example** (checked by running a copy of `interpreter.py`):
```json
["seq",
  ["set", "x", 10],
  ["set", "addx", ["func", ["n"], ["add", ["get", "n"], ["get", "x"]]]],
  ["set", "f", ["func", ["x"], ["call", "addx", 1]]],
  ["call", "f", 100]]
```
- `call f 100` pushes `{x: 100}`; inside, `call addx 1` pushes `{n: 1}`. Stack: `[{x: 10, addx, f}, {x: 100}, {n: 1}]`.
- `get x` in `addx` searches newest → oldest: not in `{n: 1}`, found in `f`'s frame: **100**. Result **101**.
- With lexical scoping, `addx` was written at the top level, so `x` would be the global `10` and the result **11**. The same program gives different results depending on the scoping rule, and with dynamic scoping you cannot tell from `addx`'s text which `x` it will use. That is the "less predictable" in the glossary.

> [!warning] Inconsistency in the book's Ch. 8 key points
> One key point says: "When a function looks up variables it checks its own stack frame and the global frame." *(Book, Ch. 8, p. 59)*. Sec. 8.2 and the box "Scoping Rules" describe searching **all** active frames from newest to oldest (dynamic scoping, p. 61), and our `env_get` does that. "Own frame + global frame" would be a third rule (similar to Python without nested functions). For questions about **our interpreter**, the answer is: all frames, newest first.

### Nested functions and closures
- Python allows functions inside functions. "Those inner functions have access to the variables defined in the enclosing function, just as the functions we've seen in earlier examples have access to things defined at the global level of the program" *(Book, Sec. 8.3, p. 62)*. Slide 4: `inner_function` prints `x = 25` of `outer_function` (the **E** in LEGB).
- Slide 5: instead of calling `inner_function`, `outer_function` **returns** it: `func = outer_function()`, then `func()`. "since functions are just another kind of data, the outer function can return the inner function it defined as its result" *(Book, Sec. 8.3, p. 62)*. `func()` still prints `25`, **although `outer_function` has already returned** and its frame is gone from the call stack.
- **Closure:** "A record that stores a function and its environment so that variables that were in scope when the function was defined can still be accessed from within the function even if they are no longer visible to other parts of the program." *(Book, Glossary, p. 307)*
- **Variable capture:** "The process by which a closure 'remembers' the variables that were in scope when it was created." *(Book, Glossary, p. 324)*. "the inner function captures the variables in the enclosing function to create a closure" *(Book, Sec. 8.3, p. 63)*.
- **Problem it solves / when to use:**
  - **private data:** after `make_hidden` returns `_inner`, "nothing else in our program has any way to access the value" *(Book, Sec. 8.3, p. 63)*;
  - **state between calls** without a global variable or a class (cumulative mean);
  - turning "a function that needs many arguments into one that needs fewer, i.e., to create a function now that remembers some values it's supposed to use later" (decorators with parameters, Ch. 9) *(Book, Sec. 8.3, p. 63)*;
  - "Closures are also another way to implement objects" *(Book, p. 63)*, see [[#Book Only]].
- **When not:** "don't be surprised if it takes several passes to understand closures: they are as subtle as they are useful" *(Book, Sec. 8.4, p. 64)*. If the state needs several operations or should be inspectable from outside, a class is clearer (compare `Adder` below).

### Example 11: cumulative mean without `nonlocal`
Task (slide 6): "Implement a function that computes the mean of all the past numerical data points up to the current moment. Do not use nonlocal."
```python
def cumulative_mean():
    data = []
    def mean(value):
        data.append(value)
        return sum(data)/len(data)
    return mean

compute_mean = cumulative_mean()
print(compute_mean(4.0))   # 4.0
print(compute_mean(6.0))   # 5.0   = (4.0 + 6.0) / 2
```
- `cumulative_mean()` runs once, creates the list `data` and the function `mean`, and returns `mean`. `compute_mean` is a closure that captured `data`.
- Every call **appends** to the same captured list and returns the mean of everything seen so far.
- **Why no `nonlocal` is needed:** `mean` never **assigns** to the name `data`; it only calls a method on the list object (`data.append`). Reading the enclosing variable `data` is allowed without `nonlocal` (Week 03, slide 13); only rebinding the name needs `nonlocal`. The list object is changed in place.
- Each call of `cumulative_mean()` creates a **new** `data` list, so two means created this way are independent.

> [!note] Additional explanation (not from slides or book)
> With `nonlocal` you could keep two numbers instead of the whole list:
> ```python
> def cumulative_mean():
>     total, count = 0, 0
>     def mean(value):
>         nonlocal total, count
>         total += value
>         count += 1
>         return total / count
>     return mean
> ```
> Without `nonlocal`, `total += value` would make `total` a **local** variable of `mean` and raise `UnboundLocalError`. The list version avoids this by mutating instead of rebinding. (It also stores all values, so it uses memory that grows with the number of calls.)

### Mock objects
- **Mock object:** "A simplified replacement for part of a program whose behavior is easy to control and predict. Mock objects are used in unit tests to simulate databases, web services, and other complex systems." *(Book, Glossary, p. 316)*
- **Problem it solves:** a function like `elapsed(since)` uses `time.time()`, whose value changes every time, so a test cannot know the expected result. "if the function we want to test uses the time of day, we can temporarily replace the real `time.time` function with one that returns a specific value so we know what result to expect in our test" *(Book, Sec. 9.1, p. 69)*.
- **How it works:** "functions are objects referred to by variable names just like other values. We can use this fact to change functions at runtime to make testing easier." *(Book, Sec. 9.1, p. 69)*. `time.time = mock_time` rebinds the attribute `time` of the module object `time`. Every code that later evaluates `time.time()` looks the name up at call time and gets the mock.
- "Temporary replacements like this are called mock objects because we usually use objects even if the thing we're replacing is a function." *(Book, Sec. 9.1, p. 69)*. A mock can also **record its calls** and/or **return variable results** *(Book, Ch. 9 key points, p. 69)*. Our `Counter` in `logging.py` records how often it was called.
- **When not / danger:** a replacement done by plain assignment is **not undone** automatically. "any test that doesn't replace `adder` will use whatever mock object was last put in place rather than the original" *(Book, Sec. 9.2, p. 72)*. We observed this: after running `test_time.py`'s tests, `time.time()` keeps returning `200`. Ch. 9's answer is a context manager (Week 06, [[L06 - Protocols|L06]]).

### Protocols and `__call__`
- **Protocol** (book text): "a rule that specifies how programs can tell Python to do specific things at specific moments" *(Book, Sec. 9.2, p. 72)*. Glossary: "A set of rules that something promises to obey, i.e., the contract between that thing and its users." *(Book, Glossary, p. 319)*. Key point: "Python defines protocols so that code can be triggered by keywords in the language." *(Book, Ch. 9, p. 69)*
- **The `__call__` protocol:** "If an object `obj` has a `__call__` method, then `obj(...)` is automatically turned into `obj.__call__(...)` just as `a == b` is automatically turned into `a.__eq__(b)`" *(Book, Sec. 9.1, pp. 69–70)*. "when Python sees `thing(...)`, it automatically checks if `thing` has that method." `__init__` is another protocol: Python calls it automatically when constructing an instance *(Book, Sec. 9.2, p. 72)*.
- **Problem it solves:** a **callable object** behaves like a function (it can replace one: same call syntax), but, being an object, it can carry **state** in attributes (`self.value`, `self.num_of_calls`). This is why mock objects are usually objects.
- **Design decision:** protocols use special "dunder" names (double underscores), which "mean something special" to Python *(Book, Sec. 6.2, p. 46)*. User code plugs into language syntax (`()`, `==`, `with`, `for`) by defining methods with these names, without changing the language.

### Closure vs. callable object
Both give you "a function with memory". Comparison of what the lecture showed:

| | Closure (`cumulative_mean`) | Callable object (`Adder`, `Counter`) |
|---|---|---|
| State lives in | captured variables of the enclosing function | instance attributes (`self.…`) |
| State visible from outside? | no (private) *(Book, p. 63)* | yes: `add_3.num_of_calls` |
| Changing state | mutate captured objects, or `nonlocal` to rebind | `self.x += 1` |
| Several operations on the same state | return several inner functions (book's `make_object`) | several methods |
| Called with | `compute_mean(4.0)` | `add_3(8)` → `add_3.__call__(8)` |

> [!note] Additional explanation (not from slides or book)
> Rule of thumb: a closure for one small behaviour with hidden state (a counter, a configured function, a decorator); a class when the state should be inspected (like `counter.num_of_calls` in a test) or when there are several operations.

---

## How Our Implementation Works

### Overview of the files

| File | Role | New/changed since Week 03 |
|---|---|---|
| `interpreter.py` | interpreter with user-defined functions | `env` → `envs` (list of dicts); new `env_set`, `env_get`, `do_func`, `do_call`; debug prints with `pprint` |
| `example.mth` | test program: define `same`, call it | new |
| `same.py` | Python `same(num)` + Math-language notation | now also calls `same(3)` (no output) |
| `func.py`, `other_func.py` | `add`, `absolute_value`; `subtract`, `plus_one` | unchanged |
| `elapsed_time.py` | `elapsed(since)` using `time.time()` | new (Example 12) |
| `test_time.py` | two tests with a mock for `time.time` | new (Example 12) |
| `discount.py` | `give_discount` using today's date + a mock attempt | new (Example 12) |
| `adder.py` | callable class `Adder` with a call counter | new (Example 13) |
| `logging.py` | callable `Counter` replacing a logging function | new (Example 14) |

### `interpreter.py`: data structures
- **`envs`**: a **list of dicts**, the interpreter's call stack. `main` starts it as `envs = [dict()]` (one empty global frame). Every `do`/`do_*` function now takes `envs` instead of `env` as its first parameter.
- **A function value** is a plain **3-element list** `["func", params, body]`, e.g. `["func", ["num"], ["get", "num"]]`. It is stored in a frame like any other variable value. There is no separate function table: functions and variables share one namespace.
- **`OPS`** is built by `get_ops()` exactly as in Week 03; it now also contains `"func"` and `"call"` (from `do_func`, `do_call`).

### `env_set` and `env_get`: the two helpers for frames
```python
def env_set(envs, name, value):
    assert isinstance(name, str)
    envs[-1][name] = value

def env_get(envs, name):
    assert isinstance(name, str)
    for env in reversed(envs):
        if name in env:
            return env[name]
    assert False, "Unknown name: " + name
```
- **`env_set` writes into the top frame only** (`envs[-1]`, the newest dict). At top level that is the global frame; inside a function body it is the function's own frame. So a `set` inside a function creates a **local** variable, which disappears with the frame, even if a global variable of the same name exists (checked: `["seq", ["set","a",1], ["set","g",["func",[],["set","a",99]]], ["call","g"], ["get","a"]]` → `1`).
- **`env_get` searches from the newest to the oldest frame** (`reversed(envs)`) and returns the first match: **dynamic scoping**. Not found anywhere → `AssertionError: Unknown name: x` (Week 03: `Unknown variable: x`).
- `do_set` and `do_get` now delegate to these helpers:
  ```python
  def do_set(envs, args):
      assert len(args) == 2
      assert isinstance(args[0], str)
      name = args[0]
      value = do(envs, args[1])
      env_set(envs, name, value)
      return value

  def do_get(envs, args):
      assert len(args) == 1
      assert isinstance(args[0], str)
      name = args[0]
      return env_get(envs, name)
  ```
- **Why helpers?** `do_get` and `do_call` both need the same lookup rule; putting it in one function means the scoping rule is defined in exactly one place. (The book's `do_call` uses an `env_get` too, but the chapter never shows its code *(Book, Sec. 8.2, p. 61)*; the lecture's version fills this gap.)

### `do_func`: definition = packing data
```python
def do_func(envs, args):
    assert len(args) == 2
    params = args[0]
    body = args[1]
    return ["func", params, body]
```
- **Nothing is evaluated**: neither the parameter names nor the body. The body `["get", "num"]` would fail now (no `num` exists yet); it only makes sense later, inside a call.
- `envs` is not used: the function does not remember the environment it was created in. That is why our language has **no closures**: with dynamic scoping a function sees the caller's frames instead.
- Identical to the book's `do_func` *(Book, Sec. 8.2, p. 61)*.

### `do_call`: the six steps in code
```python
def do_call(envs, args):
    assert len(args) >= 1

    func_name = args[0]
    values = [do(envs, a) for a in args[1:]]

    fun = env_get(envs, func_name)

    assert isinstance(fun, list) and (len(fun) == 3) and (fun[0] == "func")
    params = fun[1]
    body = fun[2]

    assert len(params) == len(values)

    print("######### Before the function call")
    pprint.pprint(envs)
    local_env = dict()
    for index, param_name in enumerate(params):
        local_env[param_name] = values[index]
    envs.append(local_env)
    # envs.append(dict(zip(params, values)))
    result = do(envs, body)
    print("######### After the function call")
    pprint.pprint(envs)
    envs.pop()
    return result
```
| Book step *(Sec. 8.2, p. 60)* | Code |
|---|---|
| 1. Evaluate all argument expressions | `values = [do(envs, a) for a in args[1:]]` (eager, in the **caller's** environment, before the push) |
| 2. Look up the function | `fun = env_get(envs, func_name)`, then the `assert` that it is a `["func", params, body]` list |
| 3. Create a new environment | `local_env` filled with `enumerate(params)`; `envs.append(local_env)` = **push** |
| 4. Run the body with `do`, capture the result | `result = do(envs, body)` |
| 5. Discard the environment | `envs.pop()` |
| 6. Return the result | `return result` |

Details:
- `func_name` (`args[0]`) is **not evaluated**: it must be a name (string) that `env_get` can find. `["call", ["func", ...], 3]` would fail `assert isinstance(name, str)`.
- **Checks:** at least one argument; the looked-up value is a function list (`["call", "f", 1]` with `f = 5` → bare `AssertionError`); **arity**: number of parameters = number of values (else bare `AssertionError`).
- **Building the frame:** the lecture writes the loop `for index, param_name in enumerate(params): local_env[param_name] = values[index]`. The book's one-liner `envs.append(dict(zip(params, values)))` is left as a comment. This is the book's exercise "Rewriting Environment Creation" *(Book, Sec. 8.5, p. 65)*, done in the lecture: `enumerate` yields `(0, "num")`, … so parameter *i* gets value *i*.
- **Debug output:** `pprint.pprint(envs)` before the push and again after the body ran but **before the pop**, so the "After" print still shows the function's frame.
- `do_call` must `pop` **after** `do(envs, body)` and before `return`; `return do(envs, body)` would never pop and the frames would pile up.

> [!note] Additional explanation (not from slides or book)
> If the body raises an exception (e.g. an assertion), `envs.pop()` is skipped and the frame stays on `envs`. Here it does not matter because the whole program stops, but with error handling (book exercise "Better Error Handling", Ch. 7) a `try`/`finally` around the body would be needed, the same idea as the context manager in Ch. 9.

### `do` and `main`
- `do` is unchanged except for `envs`; its assertion message now also prints the unsupported name but still says "only add, abs, sub, set, get, seq are supported", although `func` and `call` are supported too (outdated hard-coded message).
- `main` creates `envs = [dict()]` and prints `"Environment before: "`, `envs`, `"Result: "`, the result, `"Environment after: "`, `envs`.

### Trace: `python interpreter.py example.mth`
```json
["seq",
   ["set", "same", ["func", ["num"], ["get", "num"]]],
   ["call", "same", 3]
]
```
Output (checked by running a copy):
```
Environment before: 
[{}]
######### Before the function call
[{'same': ['func', ['num'], ['get', 'num']]}]
######### After the function call
[{'same': ['func', ['num'], ['get', 'num']]}, {'num': 3}]
Result: 
3
Environment after: 
[{'same': ['func', ['num'], ['get', 'num']]}]
```
1. `do_seq` evaluates item 1: `do_set` evaluates `["func", ...]` → `do_func` returns `["func", ["num"], ["get", "num"]]` → `env_set` stores it in `envs[-1]` = the global frame under `"same"`.
2. Item 2: `do_call(envs, ["same", 3])`: `values = [3]`; `env_get(envs, "same")` finds the function list in the global frame; 1 parameter, 1 value.
3. Push `{"num": 3}` → `envs = [{same: …}, {num: 3}]`.
4. `do(envs, ["get", "num"])` → `env_get` finds `num` in the newest frame → `3`.
5. "After" print (frame still there), then `envs.pop()` → back to one frame. Result `3`.

```mermaid
sequenceDiagram
    participant S as do_seq
    participant C as do_call
    participant E as envs
    participant D as do (body)
    S->>E: env_set: envs[-1]["same"] = ["func", ["num"], ["get","num"]]
    S->>C: do_call(envs, ["same", 3])
    C->>C: values = [do(envs, 3)] = [3]
    C->>E: env_get("same") (search newest → oldest)
    C->>E: append({"num": 3})  (push frame)
    C->>D: do(envs, ["get", "num"])
    D->>E: env_get("num") → 3 (top frame)
    D-->>C: 3
    C->>E: pop()
    C-->>S: 3
```

Other inputs (all checked by running a copy):

| Program | Result |
|---|---|
| dynamic-scoping example (see [[#Dynamic vs. lexical scoping]]) | `101` |
| `["seq", ["set","a",1], ["set","g",["func",[],["set","a",99]]], ["call","g"], ["get","a"]]` | `1`: the `set` in `g` writes into `g`'s frame, which is popped |
| `["call", "nope", 1]` | `AssertionError: Unknown name: nope` |
| `f` with 2 parameters called with 1 value | `AssertionError` (arity check) |
| `["seq", ["set","f",5], ["call","f",1]]` | `AssertionError` (not a function) |

### Lecture vs. book `do_call`

| Aspect | Lecture | Book *(Sec. 8.2, p. 61)* |
|---|---|---|
| Name of the stack | `envs` | `env` (a list despite the singular name) |
| Function-value check | `isinstance(fun, list) and len(fun) == 3 and fun[0] == "func"` | `isinstance(func, list) and (func[0] == "func")` |
| Unpacking | `params = fun[1]`, `body = fun[2]` | `params, body = func[1], func[2]` |
| Frame creation | `enumerate` loop into `local_env` | `env.append(dict(zip(params, values)))` |
| Debug output | `pprint` before / after | none |
| `env_get` / `env_set` | shown and used by `do_get`, `do_set`, `do_call` | `env_get` used in `do_call`, code not shown |

### Example 12: `elapsed_time.py` and `test_time.py` (mocking `time.time`)
```python
# elapsed_time.py
import time

def elapsed(since):
    return time.time() - since

print(elapsed(50))   # four times, at module level, no __main__ guard
```
`time.time()` returns the seconds since 1970-01-01 (a float like `1795724199.40`), so `elapsed(50)` prints a huge, ever-changing number: impossible to test with a fixed expected result.

```python
# test_time.py
import time
import elapsed_time

def mock_time():
    return 200

def test_elapsed_correct():
    time.time = mock_time
    actual_result = elapsed_time.elapsed(50)
    expected_result = 150
    assert actual_result == expected_result

def test_elapsed_incorrect():
    time.time = mock_time
    actual_result = elapsed_time.elapsed(50)
    expected_result = 2000
    assert actual_result == expected_result
```
- `time.time = mock_time` (no parentheses: the **function object** is assigned) replaces the attribute `time` of the module `time`. `elapsed_time` imported the **same module object**, and `elapsed` looks up `time.time` each time it runs, so it now calls `mock_time` → `200 - 50 = 150`.
- Outcomes (run with our own small runner, since pytest is not installed here): `test_elapsed_correct` **passes**; `test_elapsed_incorrect` **fails** (expected `2000` is deliberately wrong → `AssertionError` → fail, not error, see [[L02 - Running Tests and an Interpreter]]).
- The mock is **never removed**: after the tests, `time.time()` still returns `200` in the whole process (checked). Both tests set it again, so they don't depend on each other here, but any other test in the same run would see the fake time. This is exactly the problem that motivates context managers *(Book, Sec. 9.2, p. 72)*.
- Because `elapsed_time.py` has no `if __name__ == "__main__":` guard, **importing** it in `test_time.py` prints the four `elapsed(50)` values (with the real time, since the mock is not installed yet at import time).
- The book's version is the same idea in one file: `test_elapsed` with `assert elapsed(50) == 150` *(Book, Sec. 9.1, p. 69)*.

> [!note] Additional explanation (not from slides or book)
> The mock only works because `elapsed` writes `time.time()` (module attribute looked up at call time). If `elapsed_time.py` had done `from time import time` and called `time()`, it would hold its **own** reference to the real function, and `time.time = mock_time` would not affect it. You would have to replace `elapsed_time.time` instead. Rule: patch the name **where it is looked up**.

### Example 12: `discount.py` (a mock that does not work)
```python
from datetime import datetime

def give_discount(current_price):
    day = datetime.today().strftime("%Y-%m-%d")
    if day == "2026-12-25":
        return current_price/2
    return current_price

def mock_christmas_day():
    return "2026-12-25"

print(give_discount(10))   # 10 (unless it is Christmas 2026)

def test_discount_christmas():
    datetime.today = mock_christmas_day()
    actual_result = give_discount(10)
    expected_result = 5
    assert actual_result == expected_result
```
- `give_discount` halves the price on 2026-12-25. Like `elapsed`, it depends on the current date, so it needs a mock to be tested.
- Running `test_discount_christmas` (checked) raises **`TypeError: cannot set 'today' attribute of immutable type 'datetime.datetime'`** → the test result is an **error**, not pass or fail.

> [!warning] Three problems in `test_discount_christmas`
> It is not clear from the material whether this was shown as a deliberate counter-example. As written, the test cannot work:
> 1. `datetime` is a built-in class implemented in C; its attributes **cannot be reassigned** → `TypeError` (this is what actually happens).
> 2. `mock_christmas_day()` **with parentheses** assigns the string `"2026-12-25"`, not the function. Compare `time.time = mock_time` (no parentheses) in `test_time.py`.
> 3. Even with a working replacement, `give_discount` calls `datetime.today().strftime(...)`; a mock returning a string has no `.strftime` method. It would have to return an object with `strftime`, or a `datetime(2026, 12, 25)`.
>
> Possible fixes (my own, not from the lecture): pass the date into the function (`give_discount(price, today=None)`), or replace the **name** `datetime` in the module with a small fake class that has a `today()` method. Lesson for the exam: a mock replaces a **name that the code looks up**, and it must offer the same interface (signature, methods) as the original.

### Example 13: `adder.py` (`__call__`)
```python
class Adder:

    def __init__(self, value):
        self.value = value
        self.num_of_calls = 0

    def __call__(self, arg):
        self.num_of_calls += 1
        return arg + self.value

add_3 = Adder(3)
print(add_3(8))      # 11
print(add_3(10))     # 13
print(add_3(200))    # 203
print(add_3(1))      # 4
print("Number of calls: ")
print(add_3.num_of_calls)   # 4
```
- `Adder(3)` calls `__init__` (protocol) and stores the constant `3` and a counter `0` in the instance.
- `add_3(8)` is turned into `add_3.__call__(8)` (protocol), i.e. `Adder.__call__(add_3, 8)`: increments the counter, returns `8 + 3`.
- The lecture's version adds **`num_of_calls`** to the book's `Adder` *(Book, Sec. 9.1, p. 70)*: the object **records how often it was called**, which the book lists as a typical ability of mock objects ("Mock objects can record their calls", *Book, Ch. 9, p. 69*).

### Example 14: `logging.py` (replacing a function with a counting object)
```python
def log_warning_function(message):
    print("Warning: " + message)

def process_dataset(data):
    invalid_data = [x for x in data if x < 0]
    if len(invalid_data) > 0:
        log_warning_function("Dataset contains invalid data")
    print("Processing the data")

class Counter:
    def __init__(self):
        self.num_of_calls = 0
    def __call__(self, arg):
        self.num_of_calls += 1
        return self.num_of_calls

counter = Counter()
log_warning_function = counter
good_dataset = [3, 6, 7]
bad_dataset = [-1, 70, 20]
# process both datasets and print counter.num_of_calls after each
```
Output (checked):
```
Good dataset
Processing the data
Number of warnings: 
0
Bad dataset
Processing the data
Number of warnings: 
1
```
- `process_dataset` finds negative values with a list comprehension and calls `log_warning_function(...)` if there are any.
- `log_warning_function = counter` **rebinds the global name** to the `Counter` instance. `process_dataset` looks up `log_warning_function` in the global scope **when it runs**, so it calls `counter("Dataset contains invalid data")` → `counter.__call__(...)`. The original function, and therefore the `"Warning: …"` print, is **never called**.
- `Counter.__call__` has the same signature as the function it replaces (one argument), ignores the message, and counts. This turns "did the code warn, and how often?" into a number that a test can `assert`: 0 for the good dataset, 1 for the bad one (one warning per dataset, not per invalid value).
- This is a hand-written version of the book's `Fake` class, which "stores those arguments so we can see how the replaced function was called" *(Book, Sec. 9.1, p. 70)*; `Fake` is covered in Week 06.

> [!note] Additional explanation (not from slides or book)
> The file name `logging.py` is the same as Python's standard-library module `logging`. When you run it, its folder is first on `sys.path`, so any `import logging` in that folder (also inside other libraries) would import this file instead. Better to avoid standard-library module names for your own files.

---

## Book Only

> [!info] Not covered in the lecture, but part of an exam-relevant chapter
> Ch. 8 ends this week, so all of its book-only content is here. Ch. 9 continues in Week 06; its book-only parts (`Fake`/`fakeit`, Figure 9.1, context managers and `ContextFake`, decorators, iterators, Ch. 9 summary and exercises) will be in the [[L06 - Protocols#Book Only|L06 note]].

### Chapter 8 key points and terms
*(Book, Ch. 8, p. 59)*
- When we define a function, our programming system saves instructions for later use.
- Since functions are just data, we can separate creation from naming.
- Most programming languages use eager evaluation, in which arguments are evaluated before a function is called.
- Programming languages can also use lazy evaluation, in which expressions are passed to functions for just-in-time evaluation.
- Every call to a function creates a new stack frame on the call stack.
- When a function looks up variables it checks its own stack frame and the global frame (but see the warning in [[#Dynamic vs. lexical scoping]]).
- A closure stores the variables referenced in a particular scope.

Terms defined: anonymous function, call stack, closure, dynamic scoping, eager evaluation, extensibility, lambda expression, lazy evaluation, lexical scoping, name collision, stack frame, variable capture. "Doing this will take less than 60 lines of code, and once we understand how definition works, we will be able to understand how an advanced feature of most modern programming languages works as well." *(Book, Ch. 8 intro, p. 59)*

### The book's `do_call` and its test program
*(Book, Sec. 8.2, p. 61)*
```python
def do_call(env, args):
    # Set up the call.
    assert len(args) >= 1
    name = args[0]
    values = [do(env, a) for a in args[1:]]

    # Find the function.
    func = env_get(env, name)
    assert isinstance(func, list) and (func[0] == "func")
    params, body = func[1], func[2]
    assert len(values) == len(params)

    # Run in new environment.
    env.append(dict(zip(params, values)))
    result = do(env, body)
    env.pop()

    # Report.
    return result
```
Test program (needs `repeat` and `print` from the Ch. 7 exercises, which our interpreter does not have):
```json
["seq",
  ["set", "double",
    ["func", ["num"],
      ["add", ["get", "num"], ["get", "num"]]
    ]
  ],
  ["set", "a", 1],
  ["repeat", 4, ["seq",
    ["set", "a", ["call", "double", ["get", "a"]]],
    ["print", ["get", "a"]]
  ]]
]
```
Output: `2`, `4`, `8`, `16`, `=> None` *(Book, pp. 61–62)*. Note that `set a` inside `repeat` runs at **top level** (not inside a function body), so it updates the global `a`; only the body of `double` runs in a new frame.

### Box "Unpacking One Line"
*(Book, Sec. 8.2, p. 62)*. `env.append(dict(zip(params, values)))`, from the inside out: `zip` creates pairs of corresponding items from `params` and `values`; `dict` turns the pairs into a dictionary; `append` pushes it onto `env`. Example: `params = ["a", "b"]`, `values = [1, 2]` → `zip` → `("a", 1), ("b", 2)` → `{"a": 1, "b": 2}`.

### Closures in the book
**Inner function using an outer variable** *(Book, Sec. 8.3, p. 62)*:
```python
def outer(value):
    def inner(current):
        print(f"inner sum is {current + value}")
    print(f"outer value is {value}")
    for i in range(3):
        inner(i)

outer(10)
```
Output: `outer value is 10`, `inner sum is 10`, `inner sum is 11`, `inner sum is 12`.

**Returning the inner function: `make_hidden`** *(Book, Sec. 8.3, p. 63)*:
```python
def make_hidden(thing):
    def _inner():
        return thing
    return _inner

has_secret = make_hidden(1 + 2)
print("hidden thing is", has_secret())   # hidden thing is 3
```
"The inner function still has access to the value of `thing`, but nothing else in the program does." This "is a way to make data private". Figure 8.1: the variable `has_secret` refers to a function `function(): return thing` that carries a closure `{"thing": 3}`.

**Closures as objects: `make_object`** *(Book, Sec. 8.3, pp. 63–64)*:
```python
def make_object(initial_value):
    private = {"value": initial_value}

    def getter():
        return private["value"]

    def setter(new_value):
        private["value"] = new_value

    return {"get": getter, "set": setter}

object = make_object(00)
print("initial value", object["get"]())        # initial value 0
object["set"](99)
print("object now contains", object["get"]())  # object now contains 99
```
- `make_object` returns a **dictionary of two functions** (like the dict-based objects of Ch. 2, [[L01 - Objects and Classes]]).
- "Python creates a closure that is shared by the two functions (Figure 8.2)." The closure has the key `"private"`: "there is nothing special about this name, but nothing in the program can see the data in the closure except the two functions. We could add more keys to this dictionary to create more complex objects and build an entire system of objects and classes this way." *(p. 64)*
- `setter` changes `private["value"]` (mutating the dict), so it needs no `nonlocal`, the same trick as the cumulative mean.
- "Instead of building a dictionary ourselves as we did in Chapter 2, we use the one that Python creates behind the scenes to implement a closure." *(p. 63)*

### Summary and concept map (Sec. 8.4)
"Figure 8.3 summarizes the ideas in this chapter, which is one of the most technically challenging in this book." *(Book, Sec. 8.4, p. 64)*
```mermaid
graph LR
    N[name] -- refers to --> F[function]
    F -- is an --> O[object]
    F -- has --> B[body]
    F -- has --> P[parameters]
    C[closure] -- has --> F
    C -- hides --> V[variables]
    V -- are stored in --> CF[call frame]
    CF -- stored in --> CS[call stack]
```
(Reconstructed from the extracted text of the figure; layout differs.)

### Exercises (Sec. 8.5, pp. 65–67)
Listed, not solved:
- **Rewriting Environment Creation:** rewrite `env.append(dict(zip(params, values)))` as a loop. Is it easier to read? (The lecture's `do_call` uses such a loop.)
- **Chained Maps:** use `collections.ChainMap` to manage environments.
- **Defining Named Functions:** if `do_func` gets three arguments, use the first as the function's name, without a separate `set`.
- **Evaluating Parameters:** `do_func` stores parameters and body without evaluating them. What would happen if it evaluated them immediately?
- **Implicit Sequence:** if `do_func` gets more than one body argument, treat everything after the parameter list as an implicit `seq`; can this be combined with naming-at-creation?
- **Preventing Redefinition:** once a function has been assigned to a variable, its value cannot be changed. Why might this be a good idea, and what does it make more difficult?
- **Generalizing Closure-Based Objects:** `make_object` accepts any number of named parameters; `getter(name)` and `setter(name, value)`. What happens for unknown names, or a new value with a different type?
- **What Can Change?:** explain why a `make_counter` closure with `value = 0` and `value += 1` in `_inner` does not work, but one with `value = [0]` and `value[0] += 1` does.
- **How Private Are Closures?:** a `wrap(extra)` closure over a list: rebinding `odds = [7, 9, 11]` after creating `first` does not change `first`'s output, but `evens.append(8)` does change `second`'s output. Explain why.

---

## Python vs. Java

Not a Java week, but closures and callable objects have direct Java counterparts that come up when the course switches to Java (Week 08).

| Python | Java |
|---|---|
| nested `def` returning the inner function (closure) | lambda or anonymous inner class returned from a method |
| closure may read enclosing variables; rebinding needs `nonlocal` | lambda may only capture **effectively final** local variables; no rebinding at all |
| mutating a captured list (`data.append`) | the same trick works: capture a final reference to a mutable object (`List<Double> data = new ArrayList<>()`) |
| callable object: class with `__call__` | class implementing a functional interface, e.g. `Function<Integer,Integer>` with `apply`; called as `f.apply(8)`, not `f(8)` |
| replacing `time.time` by assignment (mock) | not possible for static methods; inject a dependency (e.g. a `Clock` object) or use a mocking library |
| dynamic typing: any callable with the right number of args fits | the replacement must implement the same interface / type |

> [!note] Additional explanation (not from slides or book)
> This table is my own addition, as orientation for the Java weeks.

---

## Connections

- **Builds on [[L03 - An Interpreter, Scope and the Call Stack]]:** the call stack and stack frames from the Python slides are now implemented inside our interpreter (`envs`, `append`/`pop`). The LEGB rule (lexical) is the contrast to our interpreter's dynamic scoping; enclosing scope and `nonlocal` are the basis of closures. The `OPS` table picks up `do_func` and `do_call` automatically, the extensibility point from Week 03.
- **Builds on [[L02 - Running Tests and an Interpreter]]:** the test outcomes pass/fail/error explain what happens with `test_elapsed_incorrect` (fail) and `test_discount_christmas` (error). "Functions are objects" made both the test runner and mocks possible.
- **Builds on [[L01 - Objects and Classes]]:** closures are "another way to implement objects" (`make_object` returns a dict of functions, like the Ch. 2 dict objects). `__call__`, like `__init__`, is a special method that Python calls for us.
- **Prepares for:**
  - **Week 06 (Ch. 9 Protocols, continued):** the reusable mock class `Fake` with `*args`/`**kwargs`, `fakeit`, context managers (`__enter__`/`__exit__`) that **undo** a mock automatically (the problem we saw with `time.time`), decorators (closures that wrap functions), and iterators (`__iter__`/`__next__`).
  - **Week 07 (Ch. 10 File Archiver):** testing with fixtures and mocked file systems.
  - **Week 12 (Ch. 25 A Virtual Machine):** a real call stack of a VM, compared with our list of dicts.

---

## Exam Practice

### Single-choice questions

**SC 1.** In our Week 04 interpreter, how and where is a user-defined function stored after `["set", "same", ["func", ["num"], ["get", "num"]]]` at the top level of a program?
- A) As a Python function object created by `do_func`, stored in `OPS` under `"same"`
- B) As the list `["func", ["num"], ["get", "num"]]`, stored under `"same"` in the top frame `envs[-1]`, which at top level is the global frame
- C) As the list `["num", ["get", "num"]]` in a separate dictionary of functions
- D) As the result of evaluating the body, i.e. the value of `num`
- E) As a closure that captures the current `envs`

> [!success]- Answer SC 1
> **B.** `do_func` returns `["func", params, body]`; `do_set` → `env_set` writes into `envs[-1]`.
> - A: `OPS` contains only the built-in `do_*` operations, built once at import time.
> - C: there is no separate table; and the `"func"` tag is kept, `do_call` checks it.
> - D: `do_func` evaluates nothing.
> - E: `do_func` ignores `envs`; our language has no closures.

**SC 2.** What does the following program evaluate to in our interpreter?
```json
["seq", ["set", "x", 10],
        ["set", "addx", ["func", ["n"], ["add", ["get", "n"], ["get", "x"]]]],
        ["set", "f", ["func", ["x"], ["call", "addx", 1]]],
        ["call", "f", 100]]
```
- A) `11`
- B) `101`
- C) `110`
- D) `AssertionError: Unknown name: x`
- E) `None`

> [!success]- Answer SC 2
> **B.** Dynamic scoping: during the call of `addx`, the stack is `[global, {x: 100}, {n: 1}]`; `env_get` finds `x = 100` in `f`'s frame first *(Book, Sec. 8.2 box "Scoping Rules", p. 61)*.
> - A: the result with **lexical** scoping (`addx` is written at top level, so `x = 10`).
> - C: would be `10 + 100`, mixing both rules.
> - D: `x` exists in two frames.
> - E: `seq` returns the last value, which is not `None`.

**SC 3.** In `do_call`, in which environment are the argument expressions evaluated, and when?
- A) In the new frame, after it has been pushed, so that parameters can refer to each other
- B) In the caller's environment, before the new frame is pushed (eager evaluation)
- C) Not at all: they are passed unevaluated to the body (lazy evaluation)
- D) In the global frame only, `envs[0]`
- E) In the frame of the function definition, saved by `do_func`

> [!success]- Answer SC 3
> **B.** `values = [do(envs, a) for a in args[1:]]` runs before `envs.append(local_env)`; step 1 of the book's six steps *(Book, Sec. 8.2, p. 60)*.
> - A: the frame is pushed later, and it is built from the already computed `values`.
> - C: that is lazy evaluation, which the book describes as an alternative (R) but does not implement.
> - D: `do(envs, …)` uses the whole stack.
> - E: `do_func` saves no environment.

**SC 4.** What does the second `pprint` in `do_call` ("After the function call") show when `example.mth` (`same` called with `3`) runs?
- A) `[{'same': ['func', ['num'], ['get', 'num']]}]`
- B) `[{'num': 3}]`
- C) `[{'same': ['func', ['num'], ['get', 'num']]}, {'num': 3}]`
- D) `[{'same': ['func', ['num'], ['get', 'num']], 'num': 3}]`
- E) `[]`

> [!success]- Answer SC 4
> **C.** The print comes **before** `envs.pop()`, so the function's frame is still on the stack.
> - A: that is the "Before" print and the "Environment after" print in `main`.
> - B: the global frame is never removed.
> - D: the parameter goes into a **new** dict, not into the global frame; that separation is the point of frames.
> - E: `envs` always contains at least the global frame.

**SC 5.** What does the cumulative-mean example print?
```python
compute_mean = cumulative_mean()
print(compute_mean(4.0))
print(compute_mean(6.0))
```
- A) `4.0`, `6.0`
- B) `4.0`, `5.0`
- C) `4.0`, `10.0`
- D) `UnboundLocalError`, because `mean` changes `data` without `nonlocal`
- E) `4.0`, then `4.0` again, because each call starts with a new empty list

> [!success]- Answer SC 5
> **B.** Both calls append to the same captured list `data`; second result `(4.0 + 6.0) / 2`.
> - A: would need a fresh list per call.
> - C: that is the sum, not the mean.
> - D: `data.append(...)` mutates the list; it does not rebind the name, so no `nonlocal` is needed.
> - E: the list is created once, when `cumulative_mean()` runs, not per call of `mean`.

**SC 6.** `add_3 = Adder(3)`. What does Python do to evaluate `add_3(8)`?
- A) It calls `Adder.__init__(add_3, 8)` again and returns the new object
- B) It calls `add_3.__call__(8)`, i.e. `Adder.__call__(add_3, 8)`, which increments `num_of_calls` and returns `11`
- C) It raises `TypeError: 'Adder' object is not callable`, because only functions can be called
- D) It looks up `"add_3"` in a global table of functions, like `OPS`
- E) It calls `add_3.__eq__(8)`

> [!success]- Answer SC 6
> **B.** "If an object `obj` has a `__call__` method, then `obj(...)` is automatically turned into `obj.__call__(...)`" *(Book, Sec. 9.1, pp. 69–70)*.
> - A: `__init__` runs only at construction, `Adder(3)`.
> - C: that error occurs only if the class has **no** `__call__`.
> - D: `OPS` is our interpreter's table, unrelated to Python's call protocol.
> - E: `__eq__` is the protocol for `==`.

**SC 7.** In `logging.py`, what is printed when `process_dataset(bad_dataset)` runs after `log_warning_function = counter`?
- A) `Warning: Dataset contains invalid data`, then `Processing the data`
- B) Only `Processing the data`; `counter.num_of_calls` becomes 1
- C) Only `Processing the data`; `counter.num_of_calls` stays 0, because `process_dataset` still uses the original function it was defined with
- D) `Warning: Dataset contains invalid data` (printed by `Counter.__call__`), then `Processing the data`; `counter.num_of_calls` becomes 1
- E) A `TypeError`, because a `Counter` object cannot be called with a string

> [!success]- Answer SC 7
> **B.** `process_dataset` looks up the global name `log_warning_function` at call time and finds `counter`; `counter(...)` counts and prints nothing.
> - A: the original function is not called any more.
> - C: Python functions do not bind the functions they call at definition time; names are looked up when the call happens.
> - D: the count is right, but `Counter.__call__` only increments and returns the counter; it prints nothing. (Note also: the count goes up once per dataset with invalid data, not once per negative value.)
> - E: `Counter.__call__(self, arg)` accepts one argument of any type.

**SC 8.** What is the outcome of `test_discount_christmas` in `discount.py` when it is run by a test runner like ours or pytest?
- A) Pass, because the mock makes today's date Christmas 2026
- B) Fail, because `give_discount` still returns `10`
- C) Pass, but only when it is run on 2026-12-25
- D) Fail, because `10/2` is `5.0`, which is not equal to `5`
- E) None of the others

> [!success]- Answer SC 8
> **E.** The first line, `datetime.today = mock_christmas_day()`, raises `TypeError: cannot set 'today' attribute of immutable type 'datetime.datetime'`, so the outcome is an **error** (an exception other than `AssertionError`).
> - A, C: the test never reaches `give_discount`.
> - B: a fail needs the `assert` to run.
> - D: `5.0 == 5` is `True` in Python.

### Kprim questions

**Kprim 1.** About `do_func` and `do_call` in our Week 04 interpreter:
1. `do_func` evaluates the function body once, when the function is defined, and stores the result.
2. The arguments of a `call` are evaluated before the new stack frame is pushed.
3. A `["set", "a", 99]` executed inside a function body changes the caller's variable `a`.
4. After `do_call` returns normally, the frame with the parameters has been removed with `envs.pop()`.

> [!success]- Solution Kprim 1
> 1. **False.** `do_func` returns `["func", params, body]` without evaluating anything *(Book, Sec. 8.2, p. 61)*.
> 2. **True.** `values = [...]` comes before `envs.append(local_env)`: eager evaluation *(Book, Sec. 8.2, p. 60)*.
> 3. **False.** `env_set` writes into `envs[-1]`, the function's own frame, which is popped afterwards (checked: the global `a` stays `1`).
> 4. **True.** Step 5, "Discard the environment" *(Book, Sec. 8.2, p. 60)*.

**Kprim 2.** About closures:
1. A closure stores a function together with the variables that were in scope when it was defined, even after the enclosing function has returned.
2. In `cumulative_mean`, the statement `data.append(value)` inside `mean` requires `nonlocal data`.
3. Every call of `cumulative_mean()` creates a new, independent `data` list.
4. Python looks up variables in inner functions with dynamic scoping, so an inner function sees the variables of whoever calls it.

> [!success]- Solution Kprim 2
> 1. **True.** *(Book, Glossary, p. 307)*
> 2. **False.** It mutates the list; only rebinding the name (`data = ...`, `data += ...` on an int) would need `nonlocal`.
> 3. **True.** `data = []` runs once per call of `cumulative_mean`, so each returned `mean` has its own list.
> 4. **False.** Python uses lexical scoping (LEGB by text structure); dynamic scoping is what **our interpreter** does *(Book, Sec. 8.2, p. 61)*.

**Kprim 3.** About mock objects and protocols (Week 04 code):
1. A mock object is a simplified replacement for part of a program whose behavior is easy to control and predict.
2. If a class defines `__call__`, its instances can be called with the same syntax as functions.
3. In `test_time.py`, `time.time` is automatically restored to the real function after `test_elapsed_correct` finishes.
4. `test_elapsed_incorrect` is counted as an **error**, because `elapsed` returns a wrong value.

> [!success]- Solution Kprim 3
> 1. **True.** *(Book, Glossary, p. 316)*
> 2. **True.** `obj(...)` → `obj.__call__(...)` *(Book, Sec. 9.1, pp. 69–70)*.
> 3. **False.** Plain assignment is never undone; after the tests `time.time()` still returns `200`. Undoing it automatically is the job of a context manager *(Book, Sec. 9.2, p. 72)*.
> 4. **False.** The `assert` with the wrong expected value `2000` raises `AssertionError` → **fail**. Also, `elapsed` is correct; the test's expected value is wrong.

### Parsons problem (Python)

The program is `do_call` from our interpreter (without the debug prints). It:
- reads the function name and **eagerly** evaluates all remaining arguments;
- looks the function up with `env_get`, checks that it is a `["func", params, body]` list with as many parameters as values, and unpacks parameters and body;
- builds a new frame with a loop over the parameters, pushes it, evaluates the body, removes the frame again and returns the result.

Put the lines in order **and give each line's indentation level**. Keep the source order. **3 lines are distractors.**

```
 1  envs.pop()
 2  params = fun[1]
 3  values = [do(envs, a) for a in args]
 4  for index, param_name in enumerate(params):
 5  return result
 6  func_name = args[0]
 7  envs.insert(0, local_env)
 8  def do_call(envs, args):
 9  assert len(params) == len(values)
10  result = do(envs, body)
11  local_env = dict()
12  fun = env_get(envs, func_name)
13  return do(envs, body)
14  assert isinstance(fun, list) and (len(fun) == 3) and (fun[0] == "func")
15  local_env[param_name] = values[index]
16  values = [do(envs, a) for a in args[1:]]
17  envs.append(local_env)
18  assert len(args) >= 1
19  body = fun[2]
```

> [!success]- Solution Parsons
> Order (4 spaces = one indentation level):
> ```
> 8
>     18
>     6
>     16
>     12
>     14
>     2
>     19
>     9
>     11
>     4
>         15
>     17
>     10
>     1
>     5
> ```
> Resulting code:
> ```python
> def do_call(envs, args):
>     assert len(args) >= 1
>     func_name = args[0]
>     values = [do(envs, a) for a in args[1:]]
>     fun = env_get(envs, func_name)
>     assert isinstance(fun, list) and (len(fun) == 3) and (fun[0] == "func")
>     params = fun[1]
>     body = fun[2]
>     assert len(params) == len(values)
>     local_env = dict()
>     for index, param_name in enumerate(params):
>         local_env[param_name] = values[index]
>     envs.append(local_env)
>     result = do(envs, body)
>     envs.pop()
>     return result
> ```
> **Distractors:**
> - **3** `values = [do(envs, a) for a in args]`: off by one; it also evaluates the function name. `do("same")` fails `assert isinstance(expr, list)`, and the arity check would be off by one.
> - **7** `envs.insert(0, local_env)`: puts the frame at the **bottom** of the stack. `env_get` searches newest first, so the parameters would be found **last** (globals with the same name would win), and `envs.pop()` would remove the wrong frame.
> - **13** `return do(envs, body)`: returns before `envs.pop()`, so the frame is never removed and frames pile up with every call.
>
> **Dependencies that fix the order:**
> - `func_name` (6) before `env_get` (12); `fun` before the type assertion (14), which must come before indexing `fun[1]`/`fun[2]` (2, 19).
> - `values` (16) and `params` (2) both before the arity check (9). (Computing `values` after the lookup would also work; the source order evaluates arguments first, as in the book's step 1.)
> - `local_env = dict()` (11) before the loop (4); the assignment (15) inside the loop; the push (17) after the loop, so the frame is complete; `do(envs, body)` (10) after the push, so the parameters are visible; `pop` (1) after the body and before `return` (5).

### Why / when questions

> [!question]- Why does the interpreter need a list of dictionaries instead of the single dictionary of Week 03 once functions exist?
> With one dictionary, a function's parameters would be written into the same dict as the caller's variables: calling `same(3)` would create or overwrite a global `num`, and a recursive or nested call would overwrite the outer call's parameters (name collision, *Book, Sec. 8.2, p. 60*). A list of dicts gives every call its own frame that is pushed at the call and popped at the end, so parameters exist only during the call and the caller's variables are untouched. Lookup walks the frames from newest to oldest *(Book, p. 61)*. It is the same LIFO call stack Python uses for its own functions.

> [!question]- Why does the book choose dynamic scoping for the interpreter, and why do real languages prefer lexical scoping?
> Dynamic scoping is "easier to implement": `env_get` just searches the existing stack, and `do_func` does not have to save anything. Lexical scoping "is easier to understand, particularly in large programs" *(Book, Sec. 8.2 box, p. 61)*: you can tell which variable a name refers to by reading the code around it. With dynamic scoping the meaning of a name depends on the call chain at runtime (the `addx` example gives 101 instead of 11), which is "less predictable" *(Book, Glossary, p. 310)*. Lexical scoping requires storing the definition environment with the function, i.e. a closure.

> [!question]- When should you use a mock object in a test, and what can go wrong if you install it by plain assignment?
> Use a mock when the code under test depends on something unpredictable or expensive: the current time (`time.time`, `datetime.today`), the network, a database, user input. The mock returns a controlled value, so the expected result is known, and it can record its calls (`Counter`, `Adder.num_of_calls`) so the test can check **how** a dependency was used *(Book, Sec. 9.1, pp. 69–70)*. Plain assignment (`time.time = mock_time`) is never undone: later tests and code silently keep using the mock *(Book, Sec. 9.2, p. 72)*. The mock must also replace the name the code really looks up and have the same interface, which is what goes wrong in `discount.py`.

> [!question]- When would you implement "a function with memory" as a closure, and when as a class with `__call__`?
> A closure is short and keeps the state **private**: nothing outside can read or change `data` in `cumulative_mean` *(Book, Sec. 8.3, p. 63)*. That suits one small behaviour like a running mean or a configured function. A class with `__call__` can be called the same way, but its state is in **visible attributes**, which is what a test needs when it asks `counter.num_of_calls` afterwards (`logging.py`, `adder.py`). A class also scales better to several operations and is easier for readers who are not used to closures.

---

## Flashcards

#flashcards/soco

What is a closure?::A record that stores a function and its environment, so variables that were in scope when the function was defined can still be accessed from within it, even if they are no longer visible elsewhere.

What is variable capture?::The process by which a closure "remembers" the variables that were in scope when it was created.

What is eager evaluation?::Evaluating expressions (e.g. function arguments) before they are used, i.e. before the function is called. Python and our interpreter are eager.

What is lazy evaluation?::Evaluating expressions only when absolutely necessary, e.g. passing unevaluated argument expressions to the function (R is lazy).

What is dynamic scoping?::Finding a variable's value by looking at what is on the call stack at the moment of the lookup (all active frames, newest first). Our interpreter uses it.

What is lexical scoping?::Looking up a name according to the textual structure of the program. Python and most languages use it because it is more predictable.

What is a stack frame?::A section of the call stack that records the details of a single call to a specific function.

What is the call stack in our Week 04 interpreter?::The list `envs` of dictionaries; `envs[0]` is the global frame, each `call` pushes a new dict and pops it afterwards.

What does `env_set` do in our interpreter?::It writes `name = value` into the top frame `envs[-1]` only.

What does `env_get` do in our interpreter?::It searches `reversed(envs)` (newest frame first) and returns the first match; otherwise `assert False, "Unknown name: ..."`.

What does `do_func` return?::The list `["func", params, body]`, without evaluating anything.

What are the six steps of a function call in the book?::Evaluate the arguments; look up the function; create a new environment from parameters and values; run the body with `do`; discard the environment; return the result.

What is a name collision?::Two or more things trying to use the same name at the same time or in the same scope.

What is a mock object?::A simplified replacement for part of a program whose behavior is easy to control and predict, used in unit tests.

What is a protocol (in Python)?::A rule (contract) that specifies how programs can tell Python to do specific things at specific moments, e.g. by defining special methods like `__call__`, `__init__`, `__eq__`.

What does Python do with `obj(...)` if `obj`'s class defines `__call__`?::It turns it into `obj.__call__(...)`.

Why does `cumulative_mean` work without `nonlocal`?::The inner function only mutates the captured list (`data.append`); it never rebinds the name `data`.

How does `test_time.py` mock the current time?::`time.time = mock_time` (function object, no parentheses), where `mock_time` returns `200`; `elapsed(50)` then returns `150`.

What is the outcome of `test_elapsed_incorrect`?::Fail: its expected value (2000) is wrong, so the `assert` raises `AssertionError`.

Why does `test_discount_christmas` end in an error?::Assigning `datetime.today` on the built-in `datetime` type raises `TypeError` (and it assigns a string, not a function).
