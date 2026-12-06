---
course: SoCo
week: 3
sources:
  - "[[HS26_SoCo-interpreter-functions.pdf]]"
  - "Quellen/Week03/coding/interpreter.py"
  - "Quellen/Week03/coding/example.mth"
  - "Quellen/Week03/coding/func.py"
  - "Quellen/Week03/coding/other_func.py"
  - "Quellen/Week03/coding/same.py"
  - "Book, Ch. 7 An Interpreter, pp. 51–58 (finished this week)"
  - "Book, Ch. 8 Functions and Closures, pp. 59–68 (start; continues in Week 04)"
  - "Book, Glossary, pp. 303–324 (definitions of the Ch. 7/8 terms)"
tags: [soco]
---

# L03 – An Interpreter, Scope and the Call Stack

## Overview

Week 03 (Sep 30) has three parts, matching the three title slides of the deck:
1. **An Interpreter (continued)**, Book **Ch. 7** (printed pp. 51–58, PDF pp. 64–71). The Week 02 interpreter for the "Math language" grows step by step (slides 4–8): `abs`, `add`, then `sub`, then **nested expressions** like `["abs", ["add", 1, 2]]`, then **variables**. The code makes evaluation **recursive** (`do`), adds an **environment** (`env`, a dict) with `set`/`get`, a **sequence** operation `seq`, and replaces the `if`/`elif` dispatcher with a **lookup table `OPS` built by introspection**.
2. **Variable Scope and the Call Stack** (slides 9–20, Python background, no book chapter of its own): the **LEGB rule** (local, enclosing, global, built-in), the keywords `global` and `nonlocal`, shadowing, the **stack** data structure, the **call stack** and **stack frames**, recursion.
3. **Functions and Closures (start)**, Book **Ch. 8** (printed pp. 59–68, PDF pp. 72–81). Only the goal is introduced: "Interpreter with **user-defined functions**" (slide 22), plus the notation in `same.py`: `["func", ["num"], ["get", "num"]]` and `["call", "same", 3]`.

Ch. 7 ends this week, so **all of Ch. 7's book-only content is in this note** ([[#Book Only]]). Ch. 8 continues in Week 04, so its book-only content (`do_func`, `do_call`, environments as a list of dicts, dynamic vs. lexical scoping, eager vs. lazy evaluation, closures) goes into the [[L04 - Functions, Closures and Protocols#Book Only|L04 note]].

The connecting idea of the week: an interpreter is a program that walks a tree of lists and, for every node, **looks up a function by name and calls it**. Every one of those calls is pushed onto Python's own **call stack**, which is exactly what the scope/call-stack slides explain. Ch. 8 will then build a call stack *inside* our interpreter.

| Slide(s) | Content | Code |
|---|---|---|
| 1–2 | Title; updated admin info (exam date/place, schedule) | – |
| 3 | "Recap" (empty slide, recap was oral) | Week02 `interpreter.py` |
| 4–8 | Example 9: Interpreter: `abs`, `add`, `sub`, nested, variables | `interpreter.py`, `func.py`, `other_func.py`, `example.mth` |
| 9–16 | 1. Variable Scope in Python (LEGB) | slide code only |
| 17–20 | 2. Call Stack (stack, call stack, frames, recursion, unwinding) | slide code only |
| 21–22 | Functions and Closures: interpreter with user-defined functions | `same.py` |

> [!warning] Exam time: slides and semester plan disagree
> Slide 2 ("Updated Administrative Information") says: written paper-and-pencil exam, closed book, **Wednesday 16.12.2026, 13:30–15:00** (time in red, i.e. changed), in person at **Messe Zürich (Oerlikon)**. `SoCo - Semester Plan.md` still says **12:30–14:00**. The slide is the newer information; check the official page (`oec.uzh.ch/en/studies/exams/dates/assessment.html`, linked on the slide) and update the semester plan.

---

## Concepts

### Programs as trees; recursive evaluation
- Each expression is "a list with the name of the operation as the first item and the values to be operated on as the other items. If we have multiple operations, we use nested lists" *(Book, Sec. 7.1, p. 51)*. Key point of Ch. 7: "Programs can be represented as trees, which can be stored as nested lists." *(Book, Ch. 7, p. 51)*
- `["abs", ["add", 1, 2]]` (slide 7) is a tree: the root is `abs`, its only child is the subtree `add` with leaves `1` and `2`.
- **Problem it solves:** the Week 02 interpreter used arguments as they were, so `["add", ["abs", -3], 2]` crashed with a `TypeError`. To allow nesting, every argument must itself be **evaluated** before it is used.
- **How:** `do_add` calls `do` on each argument; `do` either returns an integer directly or dispatches to another `do_*`, which again calls `do`… "Interpreters recursively dispatch operations to functions that implement low-level steps." *(Book, Ch. 7, p. 51)*
- **Recursion:** "To define something in terms of itself, or the act of a function invoking itself (directly or indirectly)." *(Book, Glossary, p. 319)*. Here it is **indirect**: `do` → `do_add` → `do`. The book: recursion "has a reputation for being hard to understand. As our interpreter shows, though, it's a natural way to solve a wide range of problems: each recursive step handles a smaller part of the overall problem until we reach an integer or some other value that doesn't require any further work." *(Book, Sec. 7.1, p. 53)*
- **Base case:** "integers 'evaluate' to themselves" *(Book, Sec. 7.1, p. 52)*, so `do` returns them without recursing. Without this case the recursion would never stop.

### Dynamic dispatch and the lookup table
- **Dynamic dispatch:** "To find a function or a property of an object by name while a program is running." *(Book, Glossary, p. 310)*. "This lookup-and-call process is called dynamic dispatch, since the program decides who to give work to on the fly." *(Book, Sec. 7.1, p. 53)*
- **Problem with an `if` chain:** with five operations "the sequence of `if` statements that decide what function to call is becoming unwieldy. (Quick: can you see if any of the instruction names are accidentally duplicated?)" *(Book, Sec. 7.3, p. 55)*
- **Solution:** a **lookup table** (dict) from operation name to function. Built by **introspection** (looking into `globals()` for every name that starts with `do_`), so adding an operation is just writing one more `do_…` function *(Book, Sec. 7.3, pp. 55–56)*.
- **Dictionary comprehension** (the book's way to build it): "A single expression that constructs a dictionary by looping over key-value pairs." *(Book, Glossary, p. 309)*. The lecture builds the same table with an ordinary loop in `get_ops()` (see [[#How Our Implementation Works]]).
- **Design decision / trade-off:** "introspection is more reliable than a hand-written lookup table but is harder to understand." An explicit table shows "exactly what operations are available and what their names are"; with introspection "we have to search through the source file (or possibly several files) to find all the available operations, but we can write `do` once and never worry about it again." *(Book, Sec. 7.3, p. 56)*
- **Requirement:** "the `do_*` functions must have exactly the same signature so that we can call any of them with an environment and a list of arguments without knowing exactly which function we're calling." *(Book, Sec. 7.3, p. 56)*. Same rule as for test functions in Ch. 6 (see [[L02 - Running Tests and an Interpreter]]).

### Variables and environments
- **Environment:** "The set of variables currently defined in a program." *(Book, Glossary, p. 310)*. In the interpreter: "a dictionary containing all the variables seen so far. Such a dictionary is sometimes called an environment because it is the setting in which expressions are evaluated; the dictionaries returned by the `globals` and `locals` functions introduced in Chapter 6 are both environments." *(Book, Sec. 7.2, p. 54)*
- **Problem it solves:** "our programs will be easier to read if we can define variables that give names to values" *(Book, Sec. 7.2, p. 54)* (slide 8: "variables").
- **How:** every `do_*` function (and `do`) gets the environment as an **extra first parameter** and passes it on. `set` evaluates an expression and stores the value under a name; `get` checks that the name exists and returns the stored value *(Book, Sec. 7.2, p. 54)*.
- **Design decision: pass the environment explicitly** instead of using a global variable. Then any function can read and write the variables, and (in Ch. 8) we can swap in a different environment for a function call.
- Key point: "Programs store variables in **stacked** dictionaries called environments." *(Book, Ch. 7, p. 51)*. In Ch. 7 there is only one dict; the "stacked" part (a list of dicts = call stack) comes in Ch. 8 *(Book, Sec. 8.2, p. 61)*, see [[L04 - Functions, Closures and Protocols|L04]].

### Control flow and `seq`
- **Control flow:** "The order in which a program executes statements and expressions." *(Book, Glossary, p. 308)*
- With variables, a program is no longer a single expression: "we may have several expressions that set variables' values and then use them in calculations". `do_seq` "runs a sequence of expressions one by one. This function is our first piece of control flow: rather than calculating a value itself, it controls when and how other expressions are evaluated." *(Book, Sec. 7.2, p. 54)*
- The value of a `seq` is the value of its **last** expression. `set` also **returns** the value it stored. So in our language everything produces a value, even assignments (see the box "Everything Is An Expression" in [[#Book Only]]).

### Defensive programming in the interpreter
Every `do_*` starts with `assert`s: the number of arguments, `isinstance(args[0], str)` for variable names, `name in env` for `get`, `func_name in OPS` in `do`. The book lists these length checks as examples of **defensive programming** *(Book, Sec. 7.5 "Internal Checks", p. 58)* (definition in [[L02 - Running Tests and an Interpreter]]). Downside: users "get a stack trace of TLL itself when there's a bug in their program" *(Book, Sec. 7.5 "Better Error Handling", p. 57)*.

### Extensibility
- **Extensibility:** "How easily new features can be added to a program or existing features can be changed." *(Book, Glossary, p. 311)*. Key point: "One way to evaluate a program's design is to ask how extensible it is." *(Book, Ch. 7, p. 51)*
- The `OPS` table makes the **interpreter** extensible: the lecture added `sub` by writing only `do_sub` (and `subtract` in `other_func.py`). But for the **language** the answer is "not at all, because users cannot define new operations in the little language itself" *(Book, Ch. 8 intro, p. 59)*. That is the motivation for user-defined functions (slide 22, Ch. 8).

### Variable scope in Python (LEGB)
*(Slides 10–16)*
- **Scope** (slide 10): "the region in a program where a variable is accessible." Book: "A region of a program in which names can be defined without colliding with definitions in other parts of the program. In Python, each module and function creates a new scope." *(Book, Glossary, p. 320)*
- **Name collision:** "A situation in which two or more things are trying to use the same name at the same time or in the same scope." *(Book, Glossary, p. 317)*. Scopes exist to prevent it; Ch. 8 needs scopes in our interpreter "so that the parameters and variables used in a function aren't confused with those defined outside it" *(Book, Sec. 8.2, p. 60)*.

The four levels (slide 10):

| Level | What lives there | Read from inner function? | Rebind from inner function? | Example (slides) |
|---|---|---|---|---|
| **L**ocal | variables defined inside the function (incl. parameters) | – | yes, by assigning | `x = 10` in `my_function`; `print(x)` outside → `NameError` (slide 11) |
| **E**nclosing | variables of the outer function of a nested function | yes | only with **`nonlocal x`** | `outer_function` / `inner_function`, output `25`, with `nonlocal` `30` (slide 13) |
| **G**lobal | variables defined outside all functions | yes | only with **`global x`** | `x = 20`; with `global x; x = 30` → `30` (slide 12) |
| **B**uilt-in | names Python provides: `print`, `len`, … | yes | (can be **shadowed**) | `def len(a_list): return "Shadowed!"` (slide 14) |

- **LEGB rule:** Python searches **Local → Enclosing → Global → Built-in** and uses the first match (slide 10). "The main levels you will use are local scope and global scope."
- **Local variables are destroyed after the function exits** (slide 11). This is the call stack at work: the function's frame is popped (see below).
- **Shadowing** (slide 14): defining your own name that hides a name from an outer level. After `def len(a_list): ...` at module level, `len([1, 2, 3])` finds the global `len` first and returns `"Shadowed!"`. "Be cautious when overwriting built-in functions." You **cannot** use a reserved keyword (`if`, `def`, `for`, …) as a name.
- **LEGB in action** (slides 15–16): global `x = 10`, `outer_function` sets `x = 11`, `inner_function` sets `x = 12` and prints. Output: `12` (local of inner), `11` (local of outer = enclosing for inner), `10` (global). Each assignment creates a **new** variable in its own scope; none of them changes another.
- **Lexical scoping:** "To look up the value associated with a name according to the textual structure of a program. Most programming languages use lexical scoping instead of dynamic scoping because the latter is less predictable." *(Book, Glossary, p. 315)*. Python's LEGB is lexical: which `x` is "enclosing" depends on where the function is **written** (nested in the source), not on who calls it. Contrast: the interpreter in Ch. 8 uses **dynamic scoping** ([[L04 - Functions, Closures and Protocols|L04]]).

> [!warning] Two simplifications on the scope slides
> - Slide 14 says built-in scope contains "Python's reserved keywords and functions". Keywords (`if`, `def`, …) are not names in any scope; they are syntax. That is why, as the same slide says, they cannot be used as names, while built-in functions like `len` can be shadowed. The built-in scope contains functions, exceptions and constants such as `len`, `print`, `ValueError`, `True`.
> - Slide 12: "Modifying a global variable inside a function requires the `global` keyword." This applies to **assigning** (rebinding) the name. Mutating the object a global refers to, e.g. `my_list.append(1)`, works without `global`.

> [!note] Additional explanation (not from slides or book)
> Python decides at **compile time** whether a name in a function is local: if the function assigns to `x` anywhere (and has no `global`/`nonlocal x`), `x` is local in the whole function. So
> ```python
> x = 20
> def f():
>     print(x)   # UnboundLocalError, not 20!
>     x = 30
> ```
> fails: `x` is local because of the assignment below, and it has no value yet when `print` runs. This is the reason `global`/`nonlocal` exist. The book's exercise "What Can Change?" (Sec. 8.5, p. 66, a Week 04 topic) is about exactly this effect.

### The stack and the call stack
*(Slides 17–20)*
- **Stack** (slide 17): a data structure that works **LIFO, Last In, First Out**: "the last item added is the first one to be removed" (a stack of plates). Operations: **push** (add on top), **pop** (remove top), **peek** (look at top without removing). In Python a list works as a stack: `append` = push, `pop()` = pop, `stack[-1]` = peek.
  ```python
  stack = []
  stack.append(1)  # Push    -> [1]
  stack.append(2)  # Push    -> [1, 2]
  stack.pop()      # Pop -> 2, stack [1]
  stack.pop()      # Pop -> 1, stack []
  ```
- **Call stack** (slide 18): "a special type of stack used to manage function calls". Book: "A data structure that stores information about the active subroutines executed." *(Book, Glossary, p. 306)*
  - When a function is called, its **execution context** (local variables, state) is **pushed**.
  - If it calls another function, the new context is pushed on top.
  - When a function completes, its context is **removed**, and the previous context resumes.
- **Stack frame** (slide 20): each function call gets its own frame with its **local variables** and the **return address** ("where to continue after function finishes"). Book: "A section of the call stack that records details of a single call to a specific function." *(Book, Glossary, p. 321)*. "Every call to a function creates a new stack frame on the call stack." *(Book, Ch. 8, p. 59)*
- **Why a stack?** Function calls are nested: the function called last always finishes first. LIFO matches that order exactly, and it gives every call its own private local variables, which is what makes **recursion** possible: `factorial(3)`, `factorial(2)` and `factorial(1)` each have their own `n` (slide 20).
- **Stack overflow** (slide 20): the call stack has a limit; too many nested calls (e.g. recursion without a reachable base case) exceed it.
- **Unwinding** (slide 20): "When an exception is raised, Python unwinds the call stack, moving backwards through the function calls until the exception is caught (if at all)." Every frame that is left this way is popped. If no frame catches the exception, the program stops and prints the **stack trace** (the list of frames that were active).

> [!warning] "StackOverflowError" is the Java name
> Slide 20 says a **StackOverflowError** occurs. That is the name in **Java** (`java.lang.StackOverflowError`). Python raises **`RecursionError: maximum recursion depth exceeded`** when the call stack gets too deep (default limit about 1000 frames, see `sys.getrecursionlimit()`). For an exam question about Python, expect `RecursionError`; the concept (the stack has a limit) is the same.

**Worked example: factorial** (slide 20)
```python
def factorial(n):
    if n == 1:
        return 1
    return n * factorial(n - 1)

factorial(3)
```

```mermaid
sequenceDiagram
    participant M as module
    participant F3 as factorial(3)
    participant F2 as factorial(2)
    participant F1 as factorial(1)
    M->>F3: push frame (n=3)
    F3->>F2: push frame (n=2)
    F2->>F1: push frame (n=1)
    F1-->>F2: return 1, pop
    F2-->>F3: return 2*1 = 2, pop
    F3-->>M: return 3*2 = 6, pop
```
At the deepest point there are three `factorial` frames, each with its own `n`. The multiplications happen **on the way back** (after the inner call returns), which is why each frame must remember where to continue (return address) and its own `n`.

**Worked example: the call-stack exercise on slide 19.** The slide gives only the code; the trace below is my own derivation.
```python
x = 0
def a(x):
    print(x)
    return x + 1
def b(x):
    print(x)
def c():
    print(1)
    y = a(2)
    b(y)
def d():
    c()
d()
```
| Step | Call stack (bottom → top) | Output |
|---|---|---|
| `d()` called | module, `d` | |
| `d` calls `c()` | module, `d`, `c` | |
| `c` prints | module, `d`, `c` | `1` |
| `c` calls `a(2)` | module, `d`, `c`, `a(x=2)` | `2` |
| `a` returns `3`, popped; `y = 3` in `c`'s frame | module, `d`, `c(y=3)` | |
| `c` calls `b(3)` | module, `d`, `c`, `b(x=3)` | `3` |
| `b` returns, then `c`, then `d` | module | |

Output: `1`, `2`, `3`. The global `x = 0` is never used or changed: the parameters `x` of `a` and `b` are **local** variables that shadow the global one (LEGB: local first).

### Functions as data: definition vs. naming (start of Ch. 8)
*(Slide 22, `same.py`; Book, Sec. 8.1–8.2, pp. 59–60)*
- "When we define a function, our programming system saves instructions for later use." "Since functions are just data, we can separate creation from naming." *(Book, Ch. 8 key points, p. 59)*
- A Python function "has a name, a (possibly empty) list of parameters, and a body" *(Book, Sec. 8.1, p. 59)*. In our little language, a function is created **without a name** as a list: `["func", ["num"], ["get", "num"]]` (parameters, body), and **named** by assigning it like any other value: `["set", "same", ["func", ...]]` *(Book, Sec. 8.1, pp. 59–60)*.
- **Anonymous function:** "A function without a name. Languages like JavaScript make frequent use of anonymous functions; Python provides a limited form called a lambda expression." *(Book, Glossary, p. 303)*. **Lambda expression:** "An expression that takes zero or more parameters and produces a result." *(Book, Glossary, p. 315)*. Example: `double = lambda x: 2 * x` *(Book, Sec. 8.1 box "Anonymity", p. 60)*.
- Call: `["call", "same", 3]`. "Our little language requires us to specify an operator explicitly" (Python just writes `same(3)`) *(Book, Sec. 8.2, p. 60)*.
- How `func` and `call` are implemented, and how the interpreter gets its own call stack, is Week 04 material ([[L04 - Functions, Closures and Protocols|L04]]).

---

## How Our Implementation Works

### Overview of the files

| File | Role | Changed since Week 02 |
|---|---|---|
| `interpreter.py` | the interpreter: `do`, `do_*` functions, `get_ops`, `OPS`, `main` | rewritten: recursive `do`, `env`, `sub`/`set`/`get`/`seq`, lookup table |
| `func.py` | `add(x, y)`, `absolute_value(x)` (+ manual tests in `main`) | unchanged; `absolute_value(0)` still returns `None` |
| `other_func.py` | `subtract(x, y)`, `plus_one(x)` | now used by the interpreter (`do_sub`); top-level prints are now **inside an `if __name__ == "__main__":` guard** |
| `example.mth` | the test program | now a `seq` with variables |
| `same.py` | Python `same(num)` + comments with the Math-language notation for `func`/`call` | new, preview of Ch. 8 |

### The program format (`example.mth`)
```json
["seq", ["set", "a", ["add", 2, 4]], ["get", "a"], ["set", "b", 12]]
```
One JSON list in prefix notation (read with `json.load`, no own parser). Elements are:
- **integers** → evaluate to themselves,
- **lists** → an operation: `[name, arg1, arg2, ...]`,
- **strings** in argument position → only as **variable names** in `set`/`get` (never evaluated by `do`).

Operations of the language now:

| Operation | Form | Arguments evaluated? | Returns | Implemented by |
|---|---|---|---|---|
| `add` | `["add", e1, e2]` | both | `func.add(v1, v2)` | `do_add` |
| `sub` | `["sub", e1, e2]` | both | `other_func.subtract(v1, v2)` | `do_sub` |
| `abs` | `["abs", e]` | yes | `func.absolute_value(v)` | `do_abs` |
| `set` | `["set", "name", e]` | only `e`, not the name | the stored value | `do_set` |
| `get` | `["get", "name"]` | no | `env[name]` | `do_get` |
| `seq` | `["seq", e1, ..., en]` | all, in order | value of `en` | `do_seq` |

### The arithmetic operations: evaluate, then delegate
```python
def do_add(env, args):
    assert len(args) == 2
    first = do(env, args[0])
    second = do(env, args[1])
    return func.add(first, second)

def do_sub(env, args):
    assert len(args) == 2
    first = do(env, args[0])
    second = do(env, args[1])
    return other_func.subtract(first, second)

def do_abs(env, args):
    assert len(args) == 1
    value = do(env, args[0])
    return func.absolute_value(value)
```
- **Signature for all `do_*`: `(env, args)`**, where `args` is the list of **unevaluated** sub-expressions (everything after the operation name).
- New compared with Week 02: each argument goes through **`do(env, ...)`** before it is used. That is the recursion that makes nesting work (`["abs", ["add", 1, 2]]`, slide 7).
- The arithmetic itself is still **delegated** to `func.add`, `func.absolute_value` and `other_func.subtract` (the book computes `left + right` and uses Python's `abs` directly, *Book, Sec. 7.1, p. 52*). Consequence: the `absolute_value(0)` bug from Week 02 is still visible: `["abs", 0]` evaluates to `None`.
- `env` is not used by these three functions themselves, only passed on, because a sub-expression could be a `get`.

### Variables: `do_set` and `do_get`
```python
def do_set(env, args):
    assert len(args) == 2
    assert isinstance(args[0], str)
    name = args[0]
    value = do(env, args[1])
    env[name] = value
    return value

def do_get(env, args):
    assert len(args) == 1
    assert isinstance(args[0], str)
    name = args[0]
    assert name in env, "Unknown variable: " + name
    return env[name]
```
- **Where variables are stored:** in the dict **`env`**, key = variable name (string), value = the evaluated value (an int, or `None` from the `abs` bug). One single dict for the whole program (Ch. 7 design; no scopes yet).
- `do_set` evaluates **only the value** (`args[1]`), never the name: the name must be a literal string. It **overwrites** an existing variable without warning (define = change). It **returns the value**, so `set` is an expression.
- `do_get` does **not** call `do` on its argument; it checks that the name is a string and exists, then returns `env[name]`. Unknown name → `AssertionError: Unknown variable: x` (the book's message is `f"Unknown variable {args[0]}"`, *Book, Sec. 7.2, p. 54*).

### Control flow: `do_seq`
```python
def do_seq(env, args):
    assert len(args) > 0
    for item in args:
        result = do(env, item)
    return result
```
- Evaluates the expressions **in order**, all with the **same `env`**, so a `set` in an earlier item is visible to a `get` in a later item.
- Returns only the **last** result; the earlier results are thrown away (they matter only through their side effects on `env`).
- `assert len(args) > 0` is necessary: with no items, the loop body never runs and `result` would be undefined (`UnboundLocalError`). `["seq"]` → `AssertionError` (no message).
- Identical to the book's `do_seq` *(Book, Sec. 7.2, p. 54)*.

### The evaluator: `do`
```python
def do(env, expr):
    if isinstance(expr, int):
        return expr

    assert isinstance(expr, list)
    func_name = expr[0]
    args = expr[1:]
    assert func_name in OPS, "only add, abs, sub, set, get, seq are supported in our DSL"
    fun = OPS[func_name]
    return fun(env, args)
```
Step by step:
1. **Base case:** an `int` is returned unchanged.
2. Anything else must be a **list** (`assert`).
3. Split into the operation name `expr[0]` and the argument list `expr[1:]` (a new list without the name).
4. **Check** that the name is a key of `OPS` (unknown → `AssertionError` with the message above; Week 02 raised `NotImplementedError` instead).
5. **Look up** the function in `OPS` and **call** it with `(env, args)`. This lookup-and-call is the dynamic dispatch. `do` itself does not know any operation names any more.

Identical in structure to the book's final `do` *(Book, Sec. 7.3, p. 56)*; only the variable names differ (`func_name`, `args`, `fun` vs. `expr[0]`, `expr[1:]`, `func`).

> [!note] Additional explanation (not from slides or book)
> Why `fun` and not `func` as in the book? `interpreter.py` does `import func`, so `func` is already a global name (the module). A local variable `func` inside `do` would shadow the module **inside `do`** (LEGB: local first). In `do` this would even work, since `do` never uses the module, but the different name avoids the confusion. A nice small example of a name collision.

### The lookup table: `get_ops` and `OPS`
```python
def get_ops():
    ops = dict()
    for (name, fun) in globals().items():
        if name.startswith("do_"):
            ops[name.replace("do_", "")] = fun
    return ops

OPS = get_ops()
```
- **Data structure:** a dict **operation name (string) → Python function**. Contents (checked by running a copy): `{"add": do_add, "sub": do_sub, "abs": do_abs, "set": do_set, "get": do_get, "seq": do_seq}`, in definition order.
- **How it is filled:** introspection. `globals()` is the module's global dictionary (Week 02); every entry whose **name starts with `"do_"`** is registered, under the name with `"do_"` removed (`"do_add".replace("do_", "")` → `"add"`).
- `do` itself is **not** in `OPS`: `"do"` does not start with `"do_"`. Neither are `get_ops`, `main`, `json`, `func`, … .
- **When it is built:** once, at import time, by the module-level line `OPS = get_ops()`. That line comes **after** all `do_*` definitions; a `do_*` function defined below it would not be in the table. `do` can use `OPS` although `do` is defined above `OPS`, because the global name is only looked up when `do` is **called**.
- **Lecture vs. book:** the book builds the same table as a **dictionary comprehension** directly at module level *(Book, Sec. 7.3, p. 55)*:
  ```python
  OPS = {
      name.replace("do_", ""): func
      for (name, func) in globals().items()
      if name.startswith("do_")
  }
  ```
  The lecture's `get_ops` is the same logic written as a function with an explicit `for` loop. Inside `get_ops`, `globals()` still means the **module's** globals (not the function's locals), so it finds the `do_*` functions.
- **Adding an operation** now means: write `do_xyz(env, args)` above `OPS = get_ops()`. Nothing else changes (extensibility). The assertion message in `do` ("only add, abs, sub, set, get, seq ...") would then be out of date; it is hard-coded.

### `main`
```python
def main():
    assert len(sys.argv) == 2, "Usage: interpreter.py <filename>"
    filename = sys.argv[1]
    with open(filename, "r") as f:
        program = json.load(f)
        env = dict()
        print("Environment before: ")
        print(env)
        result = do(env, program)
        print(result)
        print("Environment after: ")
        print(env)
```
- Creates the **empty environment** `env = dict()` and passes it to `do`.
- Prints the environment **before and after** running: this shows that the program changed the dict. It works because `do_set` writes into the **same dict object** that `main` holds (Python passes references to objects; no copy is made).
- Prints the **result** of the whole program (the book prints `f"=> {result}"`, *Book, Sec. 7.1, p. 53*).
- The `if __name__ == "__main__": main()` guard is unchanged from Week 02.

### Full trace: `python interpreter.py example.mth`
Output (checked by running a copy of the code):
```
Environment before: 
{}
12
Environment after: 
{'a': 6, 'b': 12}
```
1. `do(env, ["seq", A, B, C])` → `OPS["seq"]` → `do_seq(env, [A, B, C])`.
2. A = `["set", "a", ["add", 2, 4]]` → `do_set` → `do(env, ["add", 2, 4])` → `do_add` → `do(env, 2)` = 2, `do(env, 4)` = 4 → `func.add(2, 4)` = 6 → `env["a"] = 6`, returns 6.
3. B = `["get", "a"]` → `do_get` → returns `env["a"]` = 6 (the result is discarded by `seq`).
4. C = `["set", "b", 12]` → `do_set` → `do(env, 12)` = 12 → `env["b"] = 12`, returns 12.
5. `do_seq` returns the last result, **12**; `main` prints it.

Python's call stack at the deepest point (step 2, while evaluating `2`), newest on top. This is the book's Figure 7.1 idea for our program:

```mermaid
flowchart TB
    f8["do(env, 2)  ← newest, returns 2 at once (base case)"]
    f7["do_add(env, [2, 4])"]
    f6["do(env, ['add', 2, 4])"]
    f5["do_set(env, ['a', ['add', 2, 4]])"]
    f4["do(env, ['set', 'a', ...])"]
    f3["do_seq(env, [A, B, C])"]
    f2["do(env, ['seq', ...])"]
    f1["main()  ← oldest"]
    f8 --- f7 --- f6 --- f5 --- f4 --- f3 --- f2 --- f1
```
Each `do`/`do_*` pair is one level of the tree. The depth of the call stack grows with the **nesting depth** of the program, not with its length.

Other inputs (all checked by running a copy):

| Program | Output / error |
|---|---|
| `["add", ["abs", -3], ["sub", 2, 10]]` | `-5`, env stays `{}` |
| `["seq", ["set", "a", 0], ["abs", ["get", "a"]]]` | `None` (the `absolute_value(0)` bug), env `{'a': 0}` |
| `["mul", 2, 3]` | `AssertionError: only add, abs, sub, set, get, seq are supported in our DSL` |
| `["get", "x"]` | `AssertionError: Unknown variable: x` |
| `["seq"]` | `AssertionError` (from `assert len(args) > 0`) |
| `["abs", -3.5]` | `AssertionError` from `assert isinstance(expr, list)`: a float is neither `int` nor `list` |
| `["set", "s", ["func", ["num"], ["get", "num"]]]` | `AssertionError: only add, abs, ...`: `func` is not implemented yet (Week 04) |

### `same.py`: preview of user-defined functions
```python
def same(num):
    return num

# function definition
# ["func", ["num"], ["get", "num"]]
# ["set", "same", ["func", ["num"], ["get", "num"]]]

# function call
# ["call", "same", 3]
```
The Python function and its Math-language equivalent, exactly as in the book *(Book, Sec. 8.1–8.2, pp. 59–60)*. Note how the definition is split: `["func", params, body]` **creates** an anonymous function value, `["set", "same", ...]` **names** it with the existing `set`. The function body `["get", "num"]` uses the ordinary `get`, so the parameter `num` must be found in some environment when the body runs. Making that work without collisions with the caller's variables is the job of `do_call` and the stacked environments in Week 04.

### `func.py` and `other_func.py`
- `func.py`: unchanged from Week 02 (see [[L02 - Running Tests and an Interpreter]]): `add`, `absolute_value` (returns `None` for 0), and a `main` with manual checks behind the `__main__` guard.
- `other_func.py`: `subtract(x, y)` returns `x - y` and is now used by `do_sub`; `plus_one(x)` returns `func.add(x, 1)`. The two test prints are now **inside `if __name__ == "__main__":`**. That is necessary now: `interpreter.py` imports `other_func`, and without the guard every interpreter run would first print `-20` and `8`.

---

## Book Only

> [!info] Not covered in the lecture, but part of an exam-relevant chapter
> Ch. 7 ends this week, so all of its book-only content is here (including what was already listed in L02's plan). Ch. 8 continues in Week 04: its book-only content (`do_func`/`do_call`, environments as a list of dicts, dynamic vs. lexical scoping in the interpreter, eager vs. lazy evaluation, closures, the Ch. 8 exercises) will be in the [[L04 - Functions, Closures and Protocols#Book Only|L04 note]].

### Chapter 7 key points
*(Book, Ch. 7, p. 51)*
- Compilers and interpreters are just programs.
- Basic arithmetic operations are just functions that have special notation.
- Programs can be represented as trees, which can be stored as nested lists.
- Interpreters recursively dispatch operations to functions that implement low-level steps.
- Programs store variables in stacked dictionaries called environments.
- One way to evaluate a program's design is to ask how extensible it is.

Terms defined in Ch. 7: compiler, control flow, defensive programming, dictionary comprehension, dynamic dispatch, environment, expression, infix notation, interpreter, introspection, prefix notation, runtime, statement, type hint. (Most are defined in L02 or above.)

### Parser and runtime; where Ch. 7 fits
"Most real programming languages have two parts: a parser that translates the source code into a data structure, and a runtime that executes the instructions in that data structure. Chapter 5 explored parsing; this chapter will build a runtime for a very simple interpreter, while Chapter 25 will look at how we can compile code so that it runs more efficiently." *(Book, Ch. 7 intro, p. 51)*. We skip the parser by using JSON. Ch. 25 is Week 12 (the virtual machine).

### The box "Notation": why `+` and `abs` are treated the same
"our list representation doesn't distinguish between things like `+` and `abs` because it doesn't need to. If our program is being compiled into low-level instructions for a particular CPU, it's the compiler's job to decide what can be done directly and what needs multiple instructions. For example, early CPUs didn't have instructions to do division, while modern CPUs may have instructions to do addition or multiplication on multiple values at once." *(Book, Sec. 7.1 box "Notation", p. 52)*

### The book's first version (Sec. 7.1, no environment)
*(Book, Sec. 7.1, pp. 52–53)*
```python
def do_add(args):
    assert len(args) == 2
    left = do(args[0])
    right = do(args[1])
    return left + right

def do_abs(args):
    assert len(args) == 1
    val = do(args[0])
    return abs(val)

def do(expr):
    # Integers evaluate to themselves.
    if isinstance(expr, int):
        return expr
    # Lists trigger function calls.
    assert isinstance(expr, list)
    if expr[0] == "abs":
        return do_abs(expr[1:])
    if expr[0] == "add":
        return do_add(expr[1:])
    assert False, f"Unknown operation {expr[0]}"
```
- The function is called **`do` instead of `eval`** "because Python already has a function called `eval`" *(p. 52)*. (Naming it `eval` would shadow the built-in, see LEGB.)
- `do_add` calls `do` before `do` is written: "it calls an as-yet-unwritten function `do`" *(p. 52)*. Fine in Python, since names are looked up at call time.
- Unknown operation: `assert False, f"Unknown operation {expr[0]}"`.
- `main` prints `=> 5` for `["add", ["abs", -3], 2]` *(p. 53)*.

> [!warning] The book's first example uses a float
> Sec. 7.1 lists `["abs", -3.5]` as an example expression (p. 51), but the book's `do` only accepts `int` (`isinstance(expr, int)`), so `-3.5` would fail the `assert isinstance(expr, list)`. Same in our lecture code (see the table above). The example shows the *representation*, not something this interpreter can run.

### Figure 7.1: the call stack while evaluating `['abs', ['add', 1, 2]]`
*(Book, p. 53)*. From oldest to newest: `do` (args `"abs" …`) → `do_abs` → `do` (args `"add" 1 2`) → `do_add`. "It leads to a situation where `do` calls a function like `do_add`, which in turn calls `do`, which may then call `do_add` (or some other function) and so on." This is the call stack from slides 18–20 applied to the interpreter.

### Python does the same thing
"When we run `python expr.py expr.tll`, Python reads `expr.py`, turns it into a data structure with operation identifiers and constants, and uses those operation identifiers to decide what functions to call. The functions inside Python are written in C and have been compiled to machine instructions, but the cycle of lookup and call is exactly the same as it is in our little interpreter." *(Book, Sec. 7.1, p. 53)*

### The book's Sec. 7.2 program
*(Book, Sec. 7.2, pp. 54–55)*
```json
["seq",
    ["set", "alpha", 1],
    ["set", "beta", 2],
    ["add", ["get", "alpha"], ["get", "beta"]]
]
```
Output: `=> 3`. The book's `do_get` puts the existence check into one assert: `assert args[0] in env, f"Unknown variable {args[0]}"`, and its `do_set` writes `env[args[0]] = value` without a separate `name` variable.

### Box "Everything Is An Expression"
*(Book, Sec. 7.2, p. 55)*. "Python distinguishes expressions that produce values from statements that don't. But it doesn't have to, and many languages don't." Python could have been designed to allow (not legal Python):
```python
result =
    if a > 0:
        1
    elif a == 0:
        0
    else:
        -1
```
Our little language is such a language: `set` and `seq` also produce values.

> [!note] Additional explanation (not from slides or book)
> Python has a restricted form of this: the conditional expression `result = 1 if a > 0 else (0 if a == 0 else -1)`, and since 3.8 the assignment expression `(n := 10)`, which, like our `set`, assigns **and** produces the value.

### The grown `if` chain (motivation for `OPS`)
*(Book, Sec. 7.3, p. 55)*. Before `OPS`, the book's `do(env, expr)` has five `if expr[0] == "...": return do_...(env, expr[1:])` branches (`abs`, `add`, `get`, `seq`, `set`) followed by `assert False`. "The sequence of if statements that decide what function to call is becoming unwieldy. (Quick: can you see if any of the instruction names are accidentally duplicated?)"

### Figure 7.2 and the explicit alternative
- Figure 7.2 *(p. 56)*: the dynamically generated table `OPS` maps `"abs"` … `"set"` to `do_abs` … `do_set`; the functions `do` and `main` are in `globals()` but **not** in the table.
- The book's line-by-line explanation of the comprehension *(p. 56)*: (1) a dictionary comprehension creates a dictionary in a single statement; (2) only functions whose names start with `do_` are added; (3) each key-value pair is the operation's name (what comes after `do_`) and the implementing function.
- The explicit alternative *(p. 56)*:
  ```python
  OPS = {
      "abs": do_abs,
      "add": do_add,
      "get": do_get,
      "seq": do_seq,
      "set": do_set,
  }
  ```

### Summary and concept map (Sec. 7.4)
"A lot is going on here, but the central idea is that a program is just another kind of data." *(Book, Sec. 7.4, p. 57)*. Figure 7.3 *(p. 57)*:
```mermaid
graph LR
    I[interpreter] -- has --> P[parser]
    I -- has --> R[runtime]
    R -- uses --> RE[recursive evaluation]
    RE -- to dispatch --> SF[simple functions]
    SF -- found by --> IN[introspection]
    IN -- makes --> EX[extensible systems]
    SF -- can be --> LE["lazy / eager"]
    R -- stores variables in --> ENV[environments]
    R -- searches --> ENV
    ENV --> G[global environment: one]
    ENV --> L[local environment: many]
```
(The labels are a reconstruction of the figure from the extracted text; the layout of the original figure differs.) Note "lazy / eager" and "one global, many local environments" already point to Ch. 8.

### Exercises (Sec. 7.5, pp. 57–58)
Listed, not solved:
- **Arrays:** fixed-size one-dimensional arrays: `["array", 10]` creates an array of 10 elements; design instructions to get and set elements by index.
- **Better Error Handling:** because the instruction functions use `assert`, users see a stack trace of TLL itself. (1) define an exception class `TLLException`, (2) a utility function `check` that raises it with a useful message, (3) add a catch statement to handle these errors.
- **More Statements:** add `print` and `repeat` (the example program also uses `if` and `leq`). The program doubles `a` four times and prints `initial 1`, `small 2`, `small 4`, `small 8`, `large 16`, `=> None`. Question: does `repeat` handle "repeat zero times" (`["repeat", 0, ["print", "zero"]]`), and what does `do_repeat` return then?
- **Tracing:** a `--trace` command-line flag that prints each function call and its result.
- **While Loops:** a `while` instruction, with a Python `while` loop or with recursion.
- **Internal Checks:** "Defensive programming is an approach to software development that starts from the assumption that people make mistakes and should therefore put checks in their code to catch 'impossible' situations." (1) What other assertions could be added? (2) How many could be type hints instead?

---

## Python vs. Java

Not a Java week, but slide 20 uses a Java term, so here is the mapping for the call-stack topics.

| | Python | Java |
|---|---|---|
| Too deep recursion | `RecursionError` (subclass of `RuntimeError`), limit set by `sys.getrecursionlimit()` | `StackOverflowError` (an `Error`, not an `Exception`); depth depends on the thread's stack size |
| Unwinding | exception travels up the frames until an `except` matches | same, until a `catch` matches; checked exceptions must be declared with `throws` |
| Rebind a global from a function | `global x` | no module-level variables; use a `static` field of the class, no keyword needed |
| Rebind an enclosing variable | `nonlocal x` | not possible: lambdas/inner classes may only capture **effectively final** local variables |
| Shadow a built-in | possible (`def len(...)`) | `java.lang` classes can be shadowed by own classes with the same simple name; keywords never |

> [!note] Additional explanation (not from slides or book)
> This whole table is my addition. For the exam the important point is the slide's concept (the call stack has a limit, exceptions unwind it); just know that the Python error is called `RecursionError`.

---

## Connections

- **Builds on [[L02 - Running Tests and an Interpreter]]:** the Week 02 interpreter (flat programs, `if`/`elif` dispatcher, `NotImplementedError`) becomes recursive and gets an environment. The `OPS` table uses the same introspection trick as the test runner (`globals()` + name prefix: `test_` there, `do_` here), and both rely on all collected functions having the **same signature**. `globals()`/`locals()` from Week 02 are now called **environments**.
- **Builds on [[L01 - Objects and Classes]]:** looking up a function by name in a dict and calling it is what `find`/`call` did with class dictionaries; `OPS` is the same pattern for operations.
- **Prepares for:**
  - **Week 04 (Ch. 8 continued):** `do_func` and `do_call`; the environment becomes a **list of dicts** (our own call stack with stack frames, exactly the structure from slides 17–20); dynamic scoping in our interpreter vs. lexical scoping (LEGB) in Python; eager vs. lazy evaluation; **closures** (enclosing scope + `nonlocal` from slide 13 are the basis). Then Ch. 9 Protocols.
  - **Week 12/13 (Ch. 25 A Virtual Machine):** the compile side the book mentions in the Ch. 7 intro; instructions, a program counter and registers instead of a tree-walking interpreter.

---

## Exam Practice

### Single-choice questions

**SC 1.** In our Week 03 interpreter, where are the values of the program's variables (e.g. `a` in `example.mth`) stored?
- A) In the list `env`, one dictionary per function call
- B) In the dictionary `env`, which `main` creates and passes to `do` and from there to every `do_*` function
- C) In `globals()` of `interpreter.py`, because `do_set` registers the name there
- D) In the lookup table `OPS`, next to the operations
- E) In a stack inside `do_seq`, which is discarded after the sequence

> [!success]- Answer SC 1
> **B.** `env = dict()` in `main`; `do_set` does `env[name] = value`.
> - A: that is the Ch. 8 design (list of dicts = call stack, *Book, Sec. 8.2, p. 61*), not yet in our code.
> - C: `globals()` is only read (by `get_ops`), never written.
> - D: `OPS` maps operation names to functions and is built once at import time.
> - E: `do_seq` keeps no stack; it passes the same `env` to every item, which is why `main` can print the variables afterwards.

**SC 2.** What value does `python interpreter.py example.mth` print between "Environment before" and "Environment after"? (`["seq", ["set", "a", ["add", 2, 4]], ["get", "a"], ["set", "b", 12]]`)
- A) `6`, the value of the `get` expression
- B) `12`
- C) `None`, because `seq` only produces side effects
- D) `{'a': 6, 'b': 12}`
- E) `[6, 6, 12]`, the results of all three expressions

> [!success]- Answer SC 2
> **B.** `do_seq` returns the result of the **last** expression; `do_set` returns the stored value, 12.
> - A: the `get` result is computed but overwritten by the next loop iteration.
> - C: `set` and `seq` return values in our language.
> - D: that is what "Environment after" prints.
> - E: `do_seq` keeps only `result` of the last item, not a list.

**SC 3.** Which keys does `OPS` contain in `interpreter.py`?
- A) `"do_add"`, `"do_sub"`, `"do_abs"`, `"do_set"`, `"do_get"`, `"do_seq"`
- B) `"add"`, `"sub"`, `"abs"`, `"set"`, `"get"`, `"seq"`
- C) `"add"`, `"sub"`, `"abs"`, `"set"`, `"get"`, `"seq"` and `"do"`
- D) `"add"` and `"abs"` only, as in Week 02
- E) `"add"`, `"sub"`, `"abs"`, `"set"`, `"get"`, `"seq"`, `"func"` and `"call"`

> [!success]- Answer SC 3
> **B.** `get_ops` registers every global whose name starts with `"do_"`, under `name.replace("do_", "")`.
> - A: the prefix is removed.
> - C: `"do"` does not start with `"do_"` (no underscore), so `do` is not registered (*Book, Fig. 7.2, p. 56*).
> - D: Week 02 had no `OPS` at all.
> - E: `func`/`call` are Week 04 (Ch. 8); `same.py` only shows them in comments.

**SC 4.** A program file contains `["get", "x"]`. What happens when our interpreter runs it?
- A) It prints `None`, because `x` has no value
- B) A `KeyError` is raised by `env[name]`
- C) It prints `0`, the default value for new variables
- D) `NotImplementedError: only add and abs are supported in our DSL`
- E) None of the others

> [!success]- Answer SC 4
> **E.** `do_get` checks first: `assert name in env, "Unknown variable: " + name` → `AssertionError: Unknown variable: x`. The `env[name]` lookup is never reached.
> - A, C: there are no default values.
> - B: would happen without the assertion.
> - D: Week 02's message; `get` is supported now, and unknown operations raise `AssertionError` now.

**SC 5.** How does the lecture's way of building the lookup table differ from the book's?
- A) The lecture writes the table out by hand; the book uses introspection
- B) The lecture uses a function `get_ops` with a `for` loop over `globals().items()`; the book uses a dictionary comprehension at module level
- C) The lecture uses `locals()` instead of `globals()`, because the loop is inside a function
- D) The lecture removes the prefix with `name[3:]`, the book with `name.replace("do_", "")`
- E) The lecture's table also contains `do`, the book's does not

> [!success]- Answer SC 5
> **B.** Same logic, different form *(Book, Sec. 7.3, p. 55)*.
> - A: both use introspection; the explicit table is only shown as an alternative in the book.
> - C: `get_ops` uses `globals()`; `locals()` inside `get_ops` would contain only `ops` and the loop variables.
> - D: both use `replace("do_", "")`.
> - E: neither contains `do`.

**SC 6.** What does this program print?
```python
x = 1
def f():
    x = 2
    def g():
        print(x)
    g()
f()
print(x)
```
- A) `1`, `1`
- B) `2`, `1`
- C) `2`, `2`
- D) `1`, `2`
- E) An `UnboundLocalError`, because `g` reads `x` without `nonlocal`

> [!success]- Answer SC 6
> **B.** `g` has no local `x`, so LEGB finds the **enclosing** `x = 2` in `f`. `x = 2` in `f` created a new local of `f`; the global `x` stays `1` (slides 10, 13, 15–16).
> - A: would need `g` to skip the enclosing scope.
> - C: would need `f` to declare `global x`.
> - E: `nonlocal` is only needed to **assign** to the enclosing variable, not to read it (slide 13).

**SC 7.** Which statement about the call stack matches the slides and the book?
- A) The call stack works FIFO: the function called first returns first
- B) Each function **definition** gets one stack frame, which all calls of that function share
- C) Each function **call** gets its own stack frame with its local variables and a return address; when the call finishes, the frame is removed
- D) Local variables stay on the call stack until the program ends, so that later calls can reuse them
- E) When an exception is raised, Python jumps directly to the `main` function and discards the stack

> [!success]- Answer SC 7
> **C.** Slides 18 and 20; "Every call to a function creates a new stack frame on the call stack." *(Book, Ch. 8, p. 59)*
> - A: LIFO, the last called returns first (slide 17).
> - B: then recursion would not work: `factorial(3)` and `factorial(2)` need different `n`.
> - D: "Local variables are destroyed after the function exits" (slide 11).
> - E: Python **unwinds** frame by frame until some frame catches the exception (slide 20).

**SC 8.** Why does `do` check `isinstance(expr, int)` before anything else?
- A) Integers are the base case: they evaluate to themselves, which ends the recursion
- B) Because JSON can only contain integers and lists
- C) To convert floats to integers before the arithmetic
- D) Because `OPS` contains a special entry for integers
- E) To detect variable names, which are stored as integers in `env`

> [!success]- Answer SC 8
> **A.** "integers 'evaluate' to themselves" *(Book, Sec. 7.1, p. 52)*; every recursive step works on a smaller part "until we reach an integer or some other value that doesn't require any further work" *(p. 53)*.
> - B: JSON also has strings (variable names), floats, booleans, objects.
> - C: there is no conversion; a float fails the `list` assertion.
> - D: `OPS` contains only `do_*` functions.
> - E: variable names are strings, and they are handled by `do_set`/`do_get`, never passed to `do`.

### Kprim questions

**Kprim 1.** About the `do_*` functions in our Week 03 interpreter:
1. `do_set` returns the value it stored, so `["set", "a", 5]` evaluates to `5`.
2. `do_get` evaluates its argument with `do` before looking it up in `env`.
3. `["abs", -3.5]` evaluates to `3.5`, because `do` returns all numbers unchanged.
4. Because `main` and `do_set` work on the same dict object, `main` can print the variables after `do` returns.

> [!success]- Solution Kprim 1
> 1. **True.** `return value` at the end of `do_set` (same in the book, *Sec. 7.2, p. 54*).
> 2. **False.** It only asserts `isinstance(args[0], str)` and uses the name directly.
> 3. **False.** Only `int` is returned unchanged; `-3.5` fails `assert isinstance(expr, list)` *(Book, Sec. 7.1, p. 52: "Integers evaluate to themselves")*.
> 4. **True.** `env` is passed by reference; that is why "Environment after" shows `{'a': 6, 'b': 12}`.

**Kprim 2.** About variable scope in Python (slides 10–16):
1. Without `global x`, the assignment `x = 30` inside a function creates a new local variable and leaves the global `x` unchanged.
2. An inner function needs `nonlocal x` to **read** a variable `x` of its enclosing function.
3. Python searches for a name in the order Local → Global → Enclosing → Built-in.
4. After `def len(a_list): return "Shadowed!"` at module level, `len([1, 2, 3])` in that module returns `"Shadowed!"`.

> [!success]- Solution Kprim 2
> 1. **True.** Slide 12: modifying a global inside a function requires `global`.
> 2. **False.** Reading works without it (slide 13, output `25`); `nonlocal` is needed to **modify** it.
> 3. **False.** LEGB: Enclosing comes **before** Global (slide 10).
> 4. **True.** The global `len` is found before the built-in one (slide 14).

**Kprim 3.** About stacks, the call stack and recursion:
1. Each function call gets its own stack frame containing its local variables and the return address.
2. A stack works on the First In, First Out principle.
3. When an exception is raised, Python unwinds the call stack until the exception is caught, if at all.
4. Recursion always means that a function calls itself directly, so `do` → `do_add` → `do` is not recursion.

> [!success]- Solution Kprim 3
> 1. **True.** Slide 20; *Book, Glossary, p. 321* ("A section of the call stack that records details of a single call").
> 2. **False.** LIFO, Last In, First Out (slide 17).
> 3. **True.** Slide 20.
> 4. **False.** Recursion is "the act of a function invoking itself (directly or indirectly)" *(Book, Glossary, p. 319)*; the book calls exactly this `do`/`do_add` pattern recursion *(Sec. 7.1, p. 53)*.

### Parsons problem (Python)

The program, from `interpreter.py`:
- defines `do(env, expr)`: integers are returned unchanged; otherwise the expression must be a list, whose first element is the operation name and whose remaining elements are the arguments; after checking that the operation exists, it looks the function up in `OPS` and calls it with the environment and the arguments;
- defines `get_ops()`, which builds a dictionary from every global whose name starts with `"do_"`, using the name without `"do_"` as the key;
- builds the global lookup table `OPS` once.

Put the lines in order **and give each line's indentation level**. Keep the order of the source file: `do` first, then `get_ops`. **3 lines are distractors.**

```
 1  fun = OPS[func_name]
 2  return ops
 3  def get_ops():
 4  args = expr[0:]
 5  if isinstance(expr, int):
 6  OPS = get_ops()
 7  ops[name.replace("do_", "")] = fun
 8  assert isinstance(expr, list)
 9  return fun(args)
10  def do(env, expr):
11  for (name, fun) in globals().items():
12  func_name = expr[0]
13  ops[name] = fun
14  return expr
15  args = expr[1:]
16  ops = dict()
17  assert func_name in OPS, "only add, abs, sub, set, get, seq are supported in our DSL"
18  if name.startswith("do_"):
19  return fun(env, args)
```

> [!success]- Solution Parsons
> Order (4 spaces = one indentation level):
> ```
> 10
>     5
>         14
>     8
>     12
>     15
>     17
>     1
>     19
> 3
>     16
>     11
>         18
>             7
>     2
> 6
> ```
> Resulting code:
> ```python
> def do(env, expr):
>     if isinstance(expr, int):
>         return expr
>     assert isinstance(expr, list)
>     func_name = expr[0]
>     args = expr[1:]
>     assert func_name in OPS, "only add, abs, sub, set, get, seq are supported in our DSL"
>     fun = OPS[func_name]
>     return fun(env, args)
>
> def get_ops():
>     ops = dict()
>     for (name, fun) in globals().items():
>         if name.startswith("do_"):
>             ops[name.replace("do_", "")] = fun
>     return ops
>
> OPS = get_ops()
> ```
> **Distractors:**
> - **4** `args = expr[0:]`: off-by-one slice; it would include the operation name, so `do_add` would get 3 "arguments" and fail its `len(args) == 2` assertion.
> - **9** `return fun(args)`: wrong call signature; every `do_*` takes `(env, args)`, so this raises `TypeError: missing 1 required positional argument`.
> - **13** `ops[name] = fun`: keeps the prefix, so the keys would be `"do_add"`, …, and the lookup `OPS["add"]` would fail the assertion in `do`.
>
> **Dependencies that fix the order:**
> - The `int` check (5, 14) must come **before** `assert isinstance(expr, list)` (8), otherwise every integer would fail the assertion.
> - `func_name` (12) must be assigned before the assertion (17) and the lookup (1) that use it; the assertion must come before the lookup, otherwise an unknown name raises `KeyError` instead of the helpful message. `args` (15) only has to come before the call (19); its position next to 12 is the source order.
> - In `get_ops`, `ops = dict()` (16) before the loop, the `if` (18) inside the loop, the assignment (7) inside the `if`, and `return ops` (2) at level 1 **after** the loop (at level 2 it would return after the first global).
> - `OPS = get_ops()` (6) must be at level 0 and come **after** `def get_ops` and all `do_*` definitions: it calls `get_ops`, which only finds the `do_*` functions that already exist in `globals()`. (`def do` could technically also come after line 6, since `OPS` is only looked up when `do` is called; the task asks for the source order.)

### Why / when questions

> [!question]- Why does the interpreter use a lookup table (`OPS`) instead of an `if`/`elif` chain, and when would an explicitly written table be the better choice?
> An `if` chain grows with every operation, becomes "unwieldy", and duplicates are hard to spot *(Book, Sec. 7.3, p. 55)*. With a table, `do` is written once and never changes; with **introspection**, adding an operation means only writing a `do_*` function, so it cannot be forgotten in the table (extensibility). An **explicit** table is better when readability matters: you "can see exactly what operations are available and what their names are", while with introspection you must search the source file(s) *(Book, Sec. 7.3, p. 56)*. Introspection also silently picks up anything that matches the prefix.

> [!question]- Why must all `do_*` functions have the signature `(env, args)`, even `do_abs`, which needs only one argument and never uses `env` itself?
> `do` calls `fun(env, args)` without knowing which function `fun` is. That only works if every function in `OPS` can be called the same way *(Book, Sec. 7.3, p. 56)*. `env` must be passed through even by `do_abs` because its argument might contain a `get` (`["abs", ["get", "a"]]`) that needs the environment. `args` is always a list, so the number of arguments is checked inside each function by its `assert`.

> [!question]- Why does `do_set` return the stored value, and why does `do_seq` return the value of the last expression?
> In our language every element of a program is evaluated by `do`, which always returns a value; there are no statements. If `set` returned nothing, a program ending in a `set` (like `example.mth`) would produce `None`, and `set` could not be nested, e.g. `["add", ["set", "a", 1], 2]`. `seq` returns the last value so that a sequence is itself an expression whose value is "the result of the program". The book's box "Everything Is An Expression" makes the point that Python separates expressions from statements, but a language does not have to *(Book, Sec. 7.2, p. 55)*.

> [!question]- Why is the environment passed as a parameter through every function instead of being a global variable of `interpreter.py`?
> With a parameter, `do` evaluates an expression **in whatever environment it is given**. That makes the next step possible: for a function call (Ch. 8), the interpreter must run the function body in a **different** environment (a new stack frame for the parameters) and then return to the caller's environment *(Book, Sec. 8.2, pp. 60–61)*. With one global dict, parameters and the caller's variables would collide (name collision). It also keeps the interpreter's own globals (`OPS`, the `do_*` functions) apart from the variables of the interpreted program, and lets `main` create a fresh, empty environment per run.

---

## Flashcards

#flashcards/soco

What is an environment (book definition)?::The set of variables currently defined in a program; in our interpreter a dictionary from variable names to values. `globals()` and `locals()` return environments.

What is control flow?::The order in which a program executes statements and expressions.

Why is `do_seq` called "control flow" in the book?::It does not calculate a value itself; it controls when and how other expressions are evaluated (one after another).

What is a dictionary comprehension?::A single expression that constructs a dictionary by looping over key-value pairs, e.g. `{k: v for (k, v) in d.items() if ...}`.

What is recursion?::Defining something in terms of itself, or a function invoking itself directly or indirectly (e.g. `do` → `do_add` → `do`).

What is the base case of the interpreter's `do`?::An integer: it evaluates to itself and is returned without further calls.

What is extensibility?::How easily new features can be added to a program or existing features can be changed.

What is a name collision?::Two or more things trying to use the same name at the same time or in the same scope.

What does the LEGB rule say?::Python looks up a name in the order Local → Enclosing → Global → Built-in and uses the first match.

Which keyword is needed to assign to a global variable inside a function?::`global`

Which keyword is needed to assign to a variable of the enclosing function inside a nested function?::`nonlocal`

What does it mean to shadow a built-in?::To define your own variable or function with the same name (e.g. `len`), so that lookups find yours first and the built-in is hidden.

What is lexical scoping?::Looking up a name according to the textual structure of the program (where the code is written); used by most languages, including Python.

What does LIFO mean?::Last In, First Out: the last item pushed onto a stack is the first one popped.

What are the three basic stack operations?::Push (add on top), pop (remove top), peek (look at top without removing).

What is the call stack?::A stack that stores information about the active function calls; a call pushes a frame, a return pops it.

What is a stack frame?::A section of the call stack that records one call of a function: its local variables and the return address.

What happens to the call stack when an exception is raised?::Python unwinds it, popping frames backwards through the calls until the exception is caught (or the program stops).

Which error does Python raise when the call stack gets too deep?::`RecursionError` (the slides' "StackOverflowError" is the Java name).

What is an anonymous function?::A function without a name; Python's limited form is the lambda expression, e.g. `lambda x: 2 * x`.

How is a function defined and named in our Math language (Ch. 8 notation)?::Defined anonymously as `["func", ["num"], ["get", "num"]]`, named with `["set", "same", [...]]`, called with `["call", "same", 3]`.

What does `OPS` map, and how is it built in our interpreter?::Operation names (`"add"`, `"sub"`, …) to `do_*` functions; built once by `get_ops()`, which registers every global whose name starts with `"do_"`, with the prefix removed.

What signature do all `do_*` functions have in the Week 03 interpreter?::`(env, args)`: the environment dict and the list of unevaluated arguments.
