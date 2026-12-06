---
course: SoCo
week: 1
sources:
  - "Quellen/Week01/coding/func_obj.py"
  - "Quellen/Week01/coding/shapes.py"
  - "Quellen/Week01/coding/shapes_dict.py"
  - "Quellen/Week01/coding/shapes_liskov.py"
  - "Book, Ch. 2 Objects and Classes, pp. 7–16"
  - "Book, Glossary, pp. 303–324 (definitions of the Ch. 2 terms)"
tags: [soco]
---

# L01 – Objects and Classes

## Overview

Week 01 (Sep 16) is the prologue to the course and covers **Ch. 2 Objects and Classes** (printed pp. 7–16, PDF pp. 20–29). Ch. 2 appears only in this week, so everything exam-relevant from the chapter is in this note, including the parts the lecture skipped (see [[#Book Only]]).

The central idea: **objects and classes are not magic. They can be built from dictionaries and functions.** The lecture shows this in three steps:
1. A normal Python class hierarchy (`shapes.py`): `Shape` → `Circle`, `Square`.
2. The same hierarchy built only from dictionaries (`shapes_dict.py`): instances are dicts, classes are dicts, inheritance is a `"_parent"` chain searched by `find`, and method calls go through `call`.
3. A counter-example (`shapes_liskov.py`): `Square` as a subclass of `Rectangle` breaks the **Liskov Substitution Principle**.

`func_obj.py` shows the precondition for step 2: **a function is an object** that can be aliased and stored in a dictionary.

Week01 has **no slides**, only code. The "lecture" content below is therefore the code.

> [!tip] Exam relevance
> The mock exam had a Parsons problem on exactly this dictionary-based object system. Expect questions like "in our object system, where is X stored?" and "what does `find` do when…?".

---

## Concepts

### Object-oriented programming (OOP)
- **Definition:** "A style of programming in which functions and data are bound together in objects that only interact with each other through well-defined interfaces." *(Book, Glossary, p. 317)*
- **Problem it solves:** Historically OOP was invented to answer two questions *(Book, Ch. 2 intro, p. 7)*:
  1. What is a natural way to represent real-world "things" in code?
  2. How can we organize code to make it easier to understand, test, and extend?
- **Design idea of the chapter:** to *use* objects well you need to understand how they are *implemented*. "We are going to create a lot of objects and classes in these lessons, and they will be a lot easier to use if we understand how they are implemented." *(Book, p. 7)*

### Contract
- **Definition:** A specification like the `Shape` class "is sometimes called a contract because an object must satisfy it in order to be considered a shape, i.e., must provide methods with these names that do what those names suggest." *(Book, Sec. 2.1, pp. 7–8)*
- In the code, `Shape` defines the contract: a `name` attribute and the methods `perimeter()` and `area()`. `Shape`'s own versions only `raise NotImplementedError(...)`:
  ```python
  class Shape:
      def __init__(self, name):
          self.name = name
      def perimeter(self):
          raise NotImplementedError("perimeter")
      def area(self):
          raise NotImplementedError("area")
  ```
- **Problem it solves:** code that uses a shape can rely on these methods existing, whatever the concrete kind of shape.
- **Design decision:** why define methods that only raise an error? They *document* the contract in code, and calling them on an incomplete subclass fails with a clear message that names the missing method.
- Related: **design by contract**: "A style of designing software in which functions specify the pre-conditions that must be true in order for them to run and the post-conditions they guarantee will be true when they return. A function can then be replaced by one with weaker pre-conditions (i.e., it accepts a wider set of input) and/or stronger post-conditions (i.e., it produces a smaller range of output) without breaking anything else." *(Book, Glossary, p. 309)*

> [!note] Additional explanation (not from slides or book)
> Python's `abc` module (`ABC`, `@abstractmethod`) would enforce the contract earlier: you could not even *instantiate* a subclass that misses `area`. The course code uses the simpler `NotImplementedError` approach, which only fails when the missing method is *called*.

### Derived class, child class
- **Derived class:** "In object-oriented programming, a class that is a direct or indirect extension of a base class." *(Book, Glossary, p. 309)*
- **Child class:** "a class derived from another class (called the parent class)." *(Book, Glossary, p. 306)*
- In the code: `Circle(Shape)` and `Square(Shape)` are derived classes. In `shapes_liskov.py`, `Square(Rectangle)` is derived *indirectly* from `Shape`.

### Polymorphism
- **Definition:** "Having many different implementations of the same interface. If a set of functions or objects are polymorphic, they can be called interchangeably." *(Book, Glossary, p. 318)*
- **Problem it solves:** "it reduces cognitive load by allowing the people using related things to ignore their differences" *(Book, Sec. 2.1, p. 8)*. The loop in `shapes.py` does not care whether `shape` is a circle or a square:
  ```python
  shapes = [Circle("circle1", 10), Square("square1", 5)]
  for shape in shapes:
      n = shape.name
      area = shape.area()
      perimeter = shape.perimeter()
      print(n + " has area " + str(area) + " and perimeter " + str(perimeter))
  ```
  Output:
  ```
  circle1 has area 314.1592653589793 and perimeter 62.83185307179586
  square1 has area 25 and perimeter 20
  ```
- **When to use:** whenever several kinds of things support the same operations and the caller should not need `if isinstance(...)` branches.
- **When not:** if the "same" method means different things in different classes (see LSP below), interchangeability is an illusion.

### Functions are objects; aliases
- "The first thing we need to understand is that a function is an object." The bytes of a string represent characters, the bytes of an image represent pixels, and "the bytes in a function are instructions". `def example(): ...` creates an object in memory and assigns it to the variable `example`. *(Book, Sec. 2.1, p. 8)*
- **Alias:** "A second or subsequent reference to the same object. Aliases are useful, but increase the cognitive load on readers who have to remember that all these names refer to the same thing." *(Book, Glossary, p. 303)*
- Assigning a function to a second variable "doesn't alter or erase the connection between the function and the original name" *(Book, p. 8)*.
- **Why this matters:** because functions are values, they can be stored in lists and dictionaries, and that is the foundation of the dictionary object system.

### Object and method (as dictionary + function)
- "We can think of an object as a special kind of dictionary. A method is just a function that takes an object of the right kind as its first parameter (typically called `self` in Python)." *(Book, Sec. 2.1, p. 10)*
- Instead of `obj.meth(arg)` we write `obj["meth"](obj, arg)`. "Behind the scenes, this is (almost) how objects actually work." *(Book, p. 9)*

### Class (as dictionary)
- **Problem it solves:** if every object dict holds its own method references, "it allows every single object to behave slightly differently. In practice, we want objects to store different values (e.g., different squares to have different sizes) but the same behaviors (e.g., all squares should have the same methods)." *(Book, Sec. 2.2, p. 10)*
- **Solution:** store the methods *once* in a class dictionary (e.g. `Square`); each instance stores only its data plus a reference `"_class"` to that dictionary. *(Book, Sec. 2.2, p. 10)*
- **Cost:** "Calling a method now involves one more lookup because we have to go from the object to the class to the method." *(Book, p. 10)*
- **Bonus:** we can "reliably identify objects' classes and ask whether two objects are of the same class or not by checking what their `"_class"` keys refer to." *(Book, p. 11)*. This is exactly what `same_class` in `shapes_dict.py` does.

### Inheritance
- **Problem it solves:** duplicated code. In the book, `square_larger` and `circle_larger` are identical except for their names. "Anything in a program that is duplicated in several places will eventually be wrong in at least one, so we need to find some way to share this code." The tool for that is inheritance. *(Book, Sec. 2.3–2.4, p. 12)*
- **How it works in the dict system:** each class dict gets a `"_parent"` key, and method lookup walks up the parent chain until it finds the method or reaches `None` *(Book, Sec. 2.4, p. 13)*.
- The chapter's key points add: "Inheritance can be implemented in several ways that differ in the order in which objects and classes are searched for methods." *(Book, p. 7)*. Our implementation searches **object's class → its parent → its parent … → `None`** (single inheritance only).

### Varargs (`*args`)
- **Varargs:** "Short for 'variable arguments', a mechanism that captures any 'extra' arguments to a function or method." *(Book, Glossary, p. 324)*
- **Problem it solves:** different methods need different numbers of arguments. Without varargs we would need `call_0`, `call_1`, `call_2`, … *(Book, Sec. 2.3, p. 11)*
- In our `call`, `*args` both **captures** the extra arguments and **spreads** them again into the method call (`method(obj, *args)`). That is how `call(s, "color", "green")` works.
- `**kwargs` and spreading lists and dicts are covered only in the book, see [[#Book Only]].

### Liskov Substitution Principle (LSP)
LSP is the topic of `shapes_liskov.py`. Ch. 2 itself does not use the term. The book defines it in the glossary and in a box in Ch. 14, which is *not* on the exam chapter list.
- **Definition:** "A design rule stating that it should be possible to replace objects in a program with objects of derived classes without breaking the program. Design by contract is intended to enforce this rule." *(Book, Glossary, p. 315)*
- In more detail: "new code must handle the same set of inputs as the old code, though it may be able to process more inputs as well. Conversely, its output must be a subset of what the old code produced so that whatever is downstream from it won't be surprised." *(Book, Ch. 14 box "The Liskov Substitution Principle", p. 127)*
- **Problem it solves:** polymorphism is only safe if subclasses really keep the parent's promises. LSP is the criterion for "is this a correct subclass?".
- **When inheritance is wrong:** when "is-a" sounds right in everyday language (a square *is a* rectangle) but the subclass cannot keep the parent's *behavioral* contract. Details are in the `shapes_liskov.py` part of [[#How Our Implementation Works]].

> [!warning] Exam scope
> LSP appears in the Week01 code, so it is lecture content. The book only defines it outside Ch. 2 (Glossary p. 315, Ch. 14 p. 127). Learn the definition, but the Ch. 14 context (page layout) is not exam material according to the semester plan.

---

## How Our Implementation Works

### `func_obj.py`: functions as values

```python
a = 10

def example():
    print("in example")

alias = example
alias()            # prints "in example"

d = {
    "a": a,
    "example": example
}
```
- `alias = example` does **not** copy or call the function. It binds a second name to the *same* function object. `alias()` prints `in example`.
- `d` stores an integer and a function side by side in one dict: the key `"a"` holds the value `10`, and the key `"example"` holds the function object. `d["example"]()` would call the function. The file builds `d` but never calls it.
- This is the "object as dictionary" idea in its smallest form: **data and behavior in one dictionary**.

> [!note] Additional explanation (not from slides or book)
> `"a": a` stores the *value* `a` refers to at that moment (`10`). If you later rebind `a = 20`, `d["a"]` is still `10`. `"example": example` stores a reference to the function object, so `d["example"] is example` is `True`.

### `shapes.py`: the normal Python classes

| Class | Constructor | Attributes | `perimeter()` | `area()` |
|---|---|---|---|---|
| `Shape` | `__init__(self, name)` | `name` | `raise NotImplementedError("perimeter")` | `raise NotImplementedError("area")` |
| `Circle(Shape)` | `__init__(self, name, radius)` → `super().__init__(name)` | `name`, `radius` | `2 * math.pi * self.radius` | `math.pi * self.radius ** 2` |
| `Square(Shape)` | `__init__(self, name, side)` → `super().__init__(name)` | `name`, `side` | `4 * self.side` | `self.side ** 2` |

- `super().__init__(name)` is an **upcall**: the child constructor explicitly runs the parent constructor so that `name` is set in one place (`Shape`). Glossary: "The act of explicitly invoking a method of a parent class from inside a child class." *(Book, Glossary, p. 324)*
- Apart from the print formatting (the lecture uses `+` and `str()`, the book uses f-strings with `:.2f`), this matches the book's code *(Book, Sec. 2.1, pp. 7–8)*.

### `shapes_dict.py`: the dictionary-based object system

This is the core of the week and the most likely source of exam questions.

#### The data structures

There are **three kinds of dictionaries**:

| Kind | Example | Keys | Purpose |
|---|---|---|---|
| **Class dict (root)** | `Shape` | `"color"` → `shape_color`, `"_classname"` → `"Shape"`, `"_parent"` → `None` | Methods shared by all shapes. `None` ends the parent chain. |
| **Class dict (child)** | `Square`, `Circle` | `"perimeter"`, `"area"` → functions, `"_classname"` → `"Square"`/`"Circle"`, `"_parent"` → `Shape` | Class-specific methods plus a link to the parent class dict. |
| **Instance dict** | `s1 = square_new("square1", 25)` | `"name"`, `"side"` (or `"radius"`), `"_class"` → `Square` | **Only data** plus a reference to its class. **No methods.** |

Key naming convention: keys starting with `_` (`_class`, `_classname`, `_parent`) are *bookkeeping* for the object system. The other keys are attributes (in instances) or methods (in classes).

```mermaid
graph LR
    s1["s1 (instance)<br/>name: 'square1'<br/>side: 25<br/>_class"] -->|_class| Square
    s2["s2 (instance)<br/>name: 'square2'<br/>side: 7<br/>_class"] -->|_class| Square
    c1["c1 (instance)<br/>name: 'circle1'<br/>radius: 20<br/>_class"] -->|_class| Circle
    Square["Square (class dict)<br/>perimeter: square_perimeter<br/>area: square_area<br/>_classname: 'Square'<br/>_parent"] -->|_parent| Shape
    Circle["Circle (class dict)<br/>perimeter: circle_perimeter<br/>area: circle_area<br/>_classname: 'Circle'<br/>_parent"] -->|_parent| Shape
    Shape["Shape (class dict)<br/>color: shape_color<br/>_classname: 'Shape'<br/>_parent: None"]
```

Things to note:
- `s1` and `s2` **share** the same `Square` dict, so the methods exist once.
- `Shape` has **no** `perimeter`/`area` keys. In the class version, `Shape` has methods that raise. In the dict version, the methods are simply *absent*, and `find` raises when the chain ends.
- "Methods" are ordinary module-level functions whose **first parameter is the object** (`obj`), i.e. an explicit `self`:
  ```python
  def square_area(obj):
      return obj["side"] ** 2

  def shape_color(obj, color):          # takes an extra argument
      return obj["name"] + " is " + color
  ```

#### "Constructors": `square_new`, `circle_new`
```python
def square_new(name, side):
    return {
    "name": name,
    "side": side,
    "_class": Square
}
```
A plain function builds the instance dict and sets `"_class"`. In Week01 there is **no** `_new` key and no `make` function yet. The book adds those at the end of Sec. 2.4, see the section "Constructors" in [[#Book Only]].

#### Method lookup: `find`
```python
def find(cls, method_name):
    while cls is not None:
        if method_name in cls:
            return cls[method_name]
        cls = cls["_parent"]
    raise NotImplementedError(method_name)
```
Step by step:
1. Start with the class dict `cls` (e.g. `Square`).
2. If `method_name` is a key in it, return that function. **Done: the first match wins**, which is how a child overrides a parent method.
3. Otherwise, move to the parent: `cls = cls["_parent"]`.
4. Repeat until `cls` is `None` (we went past the root `Shape`), then raise `NotImplementedError(method_name)`.

```mermaid
flowchart TD
    A["find(cls, method_name)"] --> B{"cls is not None?"}
    B -- no --> E["raise NotImplementedError(method_name)"]
    B -- yes --> C{"method_name in cls?"}
    C -- yes --> R["return cls[method_name]"]
    C -- no --> D["cls = cls['_parent']"] --> B
```

> [!warning] Small difference from the book
> The book's `find` ends with `raise NotImplementedError("method_name")`, with quotes, so the error message is literally the text "method_name" *(Book, Sec. 2.4, p. 13)*. The lecture code passes the variable, `NotImplementedError(method_name)`, so the message is the actual method name. The lecture version is the sensible one. If a Parsons problem offers both lines, check which source it is based on.

#### Method call: `call`
```python
def call(obj, method_name, *args):
    method = find(obj["_class"], method_name)
    return method(obj, *args)
```
1. Get the object's class: `obj["_class"]`.
2. `find` the function along the inheritance chain.
3. Call it with **the object itself as the first argument** (this plays the role of `self`), followed by any extra arguments. `*args` in the signature captures them as a tuple, and `*args` in the call spreads them out again.

`call` supports only positional extra arguments, not keyword arguments.

#### Trace: `call(s1, "color", "green")`
1. `obj["_class"]` → `Square`.
2. `find(Square, "color")`: `"color" in Square`? No. → `cls = Square["_parent"]` = `Shape`.
3. `"color" in Shape`? Yes. → return `shape_color`.
4. `shape_color(s1, "green")` → `"square1" + " is " + "green"` → `"square1 is green"`.

Trace: `call(c1, "area")`: `find(Circle, "area")` finds it immediately, then `circle_area(c1)` returns `math.pi * 20 ** 2` ≈ 1256.64.

Trace for a missing method, `call(c1, "volume")`: Circle (no) → Shape (no) → `Shape["_parent"]` is `None` → the loop ends → `NotImplementedError("volume")`. There is **no** `KeyError`, because `find` checks `in cls` before indexing and the `while` condition stops before using `None`.

#### Main program and `same_class`
```python
s1 = square_new("square1", 25)
s2 = square_new("square2", 7)
c1 = circle_new("circle1", 20)
shapes = [s1, s2, c1]
for s in shapes:
    n = s["name"]
    area = call(s, "area")
    perimeter = call(s, "perimeter")
    print(n + " has area " + str(area) + " and perimeter " + str(perimeter))
    print(call(s, "color", "green"))

def same_class(shape1, shape2):
    if shape1["_class"] == shape2["_class"]:
        ...
```
Output:
```
square1 has area 625 and perimeter 100
square1 is green
square2 has area 49 and perimeter 28
square2 is green
circle1 has area 1256.6370614359173 and perimeter 125.66370614359172
circle1 is green
square1 has the same class as square2
square1 has a different class than circle1
```
`same_class` implements the "bonus" from the book: identify the class through the `"_class"` reference *(Book, Sec. 2.2, p. 11)*.

> [!note] Additional explanation (not from slides or book)
> `shape1["_class"] == shape2["_class"]` compares the two class dicts **by content**. `is` would compare **identity** (the same dict object). Here both work, because `Square` and `Circle` have different contents. But two different class dicts with identical keys and values would be `==` and still not the same class. `is` is the stricter test.

#### Lecture code vs. book code

| Aspect | Lecture `shapes_dict.py` | Book Ch. 2 |
|---|---|---|
| Method on `Shape` | `color(obj, color)`: returns a string, shows extra arguments | `density(thing, weight)`: `weight / call(thing, "area")` (p. 13) |
| Method name for the extra-argument demo | `color` | `larger(thing, size)` on `Square` and `Circle` (p. 12) |
| First parameter name | `obj` | `thing` |
| Error in `find` | `NotImplementedError(method_name)` | `NotImplementedError("method_name")` (p. 13) |
| Constructors | `square_new`/`circle_new` set `_class` directly | Later version: `_new` key + `make` + upcall with `\|` (pp. 14–15) |
| Intermediate versions | Goes straight to class dicts + inheritance | 3 steps: methods in each object → class dicts → `_parent` + `find` |
| Same-class check | `same_class` function | Only mentioned as a "bonus" (p. 11) |

### `shapes_liskov.py`: a subclass that breaks the contract

```mermaid
classDiagram
    Shape <|-- Rectangle
    Rectangle <|-- Square
    Shape <|-- Circle
    class Shape {
        +name
        +perimeter()
        +area()
    }
    class Rectangle {
        +width
        +height
        +set_width(width)
        +set_height(height)
    }
    class Square {
        +set_width(width) sets width AND height
        +set_height(height) sets height AND width
    }
    class Circle {
        +radius
    }
```

- `Rectangle(name, width, height)` stores `width` and `height`. `set_width` changes **only** the width, and `set_height` changes **only** the height.
- `Square(Rectangle)`: `__init__(self, name, side)` upcalls `super().__init__(name, side, side)`. To stay a valid square it **overrides both setters so they change both sides**:
  ```python
  def set_width(self, width):
      self.width = width
      self.height = width

  def set_height(self, height):
      self.height = height
      self.width = height
  ```
- `Square` also overrides `perimeter`/`area` with `4 * self.width` and `self.width ** 2`. These give the same results as `Rectangle`'s versions, because width equals height.
- The client function relies on the *Rectangle* contract:
  ```python
  def resize(some_rectangle):
      some_rectangle.set_height(100)
      some_rectangle.set_width(500)
      assert some_rectangle.height == 100
  ```
- `resize(rectangle)` passes: the height stays 100 and the width becomes 500.
- `resize(square)` **fails with `AssertionError`**: `set_height(100)` sets both sides to 100, then `set_width(500)` sets **both** sides to 500, so the height is 500 ≠ 100.

**Why this violates LSP:** `resize` was written for `Rectangle`s and expects that "setting the width leaves the height unchanged". A `Square` cannot keep that promise. Replacing a `Rectangle` with an object of a derived class breaks the program, which is exactly what LSP forbids *(Book, Glossary, p. 315)*. In design-by-contract terms, `Square.set_width` has a *different* postcondition (height changes too), not a stronger one, so the replacement is not safe *(Book, Glossary, p. 309)*.

> [!note] Additional explanation (not from slides or book)
> `Square` is "correct" in isolation: its area and perimeter are always right. LSP is about **behavior as seen by the clients of the parent class**, not about the correctness of the subclass on its own. Typical fixes: make `Square` and `Rectangle` siblings under `Shape` (like `Circle`), or make shapes immutable (no setters), so that the conflicting promise never exists.

---

## Book Only

> [!info] Not covered in the lecture, but part of an exam-relevant chapter
> Ch. 2 appears only in Week 01, so all of its content that the Week01 code did not show is collected here.

### Chapter key points
The chapter opens with these takeaways *(Book, Ch. 2, p. 7)*:
- Objects are useful without classes, but classes make them easier to understand.
- A well-designed class defines a contract that code using its instances can rely on.
- Objects that respect the same contract are polymorphic, i.e., they can be used interchangeably even if they do different specific things.
- Objects and classes can be thought of as dictionaries with stereotyped behavior.
- Most languages allow functions and methods to take a variable number of arguments.
- Inheritance can be implemented in several ways that differ in the order in which objects and classes are searched for methods.

### "It's all just bytes" (Figure 2.1)
The same bytes can be interpreted as text, as an image, or as instructions. A function is simply bytes that are interpreted as instructions *(Book, Sec. 2.1, pp. 8–9, Fig. 2.1)*.

### Version 1: methods stored in each object (Sec. 2.1)
Before introducing class dicts, the book puts the functions **directly into every object** *(Book, Sec. 2.1, p. 9, Fig. 2.2)*:
```python
def square_new(name, side):
    return {
        "name": name,
        "side": side,
        "perimeter": square_perimeter,
        "area": square_area
    }

def call(thing, method_name):
    return thing[method_name](thing)
```
- `call` looks up the function **in the object itself** and calls it with the object as the first argument.
- **Problem:** every object can behave slightly differently, because each holds its own method references. That is why Sec. 2.2 moves the methods into a shared class dict *(Book, p. 10)*.

### Version 2: class dicts without inheritance (Sec. 2.2)
```python
Square = {
    "perimeter": square_perimeter,
    "area": square_area,
    "_classname": "Square"
}

def call(thing, method_name):
    return thing["_class"][method_name](thing)
```
No `_parent` yet, so the lookup is exactly one level: object → class → method. The test prints the class name through `ex["_class"]["_classname"]` *(Book, Sec. 2.2, pp. 10–11)*.

### Arguments vs. parameters (box)
"we call the values passed into a function its **arguments** and the names the function uses to refer to them as its **parameters**. Put another way, parameters are part of the definition, and arguments are given when the function is called." *(Book, Sec. 2.2 box, p. 11)*
- Argument: "A value passed into a function or method call." *(Book, Glossary, p. 304)*
- Parameter: "The name that a function gives to one of the values passed to it when it is called." *(Book, Glossary, p. 318)*

### `*args` and `**kwargs` in detail (Sec. 2.3)
- A parameter with a leading `*` "captures any 'extra' values passed to the function that don't line up with named parameters". A parameter with `**` "captures any extra named parameters" *(Book, Sec. 2.3, p. 11)*.
```python
def show_args(title, *args, **kwargs):
    print(f"{title} args '{args}' and kwargs '{kwargs}'")

show_args("nothing")                         # args '()'    kwargs '{}'
show_args("one unnamed argument", 1)         # args '(1,)'  kwargs '{}'
show_args("one named argument", second="2")  # args '()'    kwargs '{'second': '2'}'
show_args("one of each", 3, fourth="4")      # args '(3,)'  kwargs '{'fourth': '4'}'
```
Remember: `args` is a **tuple** (`(1,)`), and `kwargs` is a **dict**.

### Spreading (Sec. 2.3)
- **Spread:** "To automatically match the values from a list or dictionary supplied by the caller to the parameters of a function." *(Book, Glossary, p. 321)*. This is the complement of varargs: varargs *collects* arguments in the definition, and spreading *distributes* them at the call site *(Book, pp. 11–12)*.
```python
def show_spread(left, middle, right):
    print(f"left {left} middle {middle} right {right}")

all_in_list = [1, 2, 3]
show_spread(*all_in_list)          # left 1 middle 2 right 3

all_in_dict = {"right": 30, "left": 10, "middle": 20}
show_spread(**all_in_dict)         # left 10 middle 20 right 30
```
With `**`, values are matched **by key name**, not by their order in the dict.

### The `larger` method and the motivation for inheritance (Sec. 2.3)
```python
def square_larger(thing, size):
    return call(thing, "area") > size

def call(thing, method_name, *args):
    return thing["_class"][method_name](thing, *args)
```
`circle_larger` is identical. The test prints `is sq larger? False` and `is ci larger? True` (for `call(ex, "larger", 10)` with `sq` side 3 and `ci` radius 2). The duplication motivates inheritance: "Anything in a program that is duplicated in several places will eventually be wrong in at least one" *(Book, Sec. 2.3, p. 12)*.

### `density`: inheritance in the class version and the dict version (Sec. 2.4)
- Class version: `Shape` gets `def density(self, weight): return weight / self.area()`. `density` is defined only in the parent, but it calls `self.area()`, which is implemented in each child. Output for `Square("sq", 3)` and `Circle("ci", 2)` with weight 5: `sq: 0.56`, `ci: 0.40` *(Book, Sec. 2.4, p. 13)*.
- Dict version: `shape_density(thing, weight)` returns `weight / call(thing, "area")` and is stored in `Shape = {"density": ..., "_classname": "Shape", "_parent": None}`. `Square` gets `"_parent": Shape`, and `call` uses `find` *(Book, pp. 13–14, Fig. 2.4)*.

> [!note] Additional explanation (not from slides or book)
> Inside `shape_density`, `call(thing, "area")` starts the lookup again at the **object's** class (`thing["_class"]`), not at `Shape`. That is why a method defined in the parent can use a method that only the child implements. This is dynamic dispatch, the same thing `self.area()` does in real Python.

### Constructors: `_new`, `make`, upcall, `|`
The book's last step makes object creation part of the object system *(Book, Sec. 2.4, pp. 14–15)*:
```python
def shape_new(name):
    return {
        "name": name,
        "_class": Shape
    }

Shape = {
    "density": shape_density,
    "_classname": "Shape",
    "_parent": None,
    "_new": shape_new
}

def make(cls, *args):
    return cls["_new"](*args)

def square_new(name, side):
    return make(Shape, name) | {
        "side": side,
        "_class": Square
    }
```
- **Constructor:** "A function that creates an object of a particular class." *(Book, Glossary, p. 308)*
- Each class dict gets a special key **`_new`** holding its constructor. **`make(cls, *args)`** looks it up and calls it.
- The child constructor is "responsible for **upcalling** the constructor of its parent": `square_new` first builds a generic shape with `make(Shape, name)`, then **merges** square-specific values with the dict union operator `|` *(Book, p. 14)*.
- With `a | b`, keys from the right operand win. That is why `"_class": Square` overwrites the `"_class": Shape` set by `shape_new`.
- Usage: `examples = [make(Square, "sq", 3), make(Circle, "ci", 2)]` *(Book, p. 15)*.
- Note: the Week 02 code (`Quellen/Week02/coding/shapes_dict_constructor.py`) implements exactly this extension of the lecture's dict system (with `color` instead of `density`), so the L02 note will cover it too.

### Summary and concept map (Sec. 2.5)
"Multiple inheritance, class methods, static methods, and monkey patching are powerful tools, but they can all be understood in terms of dictionaries that contain references to properties, functions, and other dictionaries." *(Book, Sec. 2.5, p. 15)*

Figure 2.5 (concept map) relates the ideas *(Book, p. 15)*:

```mermaid
graph LR
    class_[class] -- defines --> methods
    class_ -- respects --> contract
    class_ -- includes --> constructor
    methods -- stored in --> d1[dictionary]
    object -- instance of --> class_
    object -- has --> attributes
    attributes -- stored in --> d2[dictionary]
    d2 -- refers to --> d1
```

The terms the chapter lists as defined but only names in the summary/exercises *(definitions from Book, Glossary)*:

| Term | Definition |
|---|---|
| Multiple inheritance | "Inheriting from two or more classes when creating a new class." (p. 316) |
| Class method | "A function defined inside a class that takes the class object as an input rather than an instance of the class." (p. 306) |
| Static method | "A function that is defined within a class but does not require either the class itself or an instance of the class as a parameter." (p. 322) |
| Monkey patching | "To replace methods in a class or object at run-time without modifying the original code." (p. 316) |
| Recursion | "To define something in terms of itself, or the act of a function invoking itself (directly or indirectly)." (p. 319) |
| Cache | "Something that stores copies of data so that future requests for it can be satisfied more quickly." (p. 306) |
| Upcall | "The act of explicitly invoking a method of a parent class from inside a child class. A method in a child class may upcall to the corresponding method in the parent class as part of extending that method." (p. 324) |

### Exercises in the book (Sec. 2.6, p. 16)
Not solved here, just listed so you know which extensions the book considers. They are good practice for "what would change in `find`/`call` if…" questions: handling named arguments in `call` (`**kwargs`), multiple inheritance with dicts (and whether the lookup order matches Python's), class methods and static methods with dicts, versions of `type` and `isinstance`, a recursive `find`, and method caching with a `_cache` key per object.

---

## Connections

- **What this week builds on:** basic Python, especially dictionaries, functions and `class` syntax.
- **What it prepares for:**
  - **Week 02:** constructors with `_new`/`make` (`shapes_dict_constructor.py`) and introspection. Running tests (Ch. 6) relies on functions being objects: a test runner finds and calls test functions stored in a dictionary.
  - **Weeks 02–04, interpreter (Ch. 7–8):** the interpreter dispatches operations by looking up functions in a dictionary by name. This is the same "dictionary of functions" idea as the class dicts here. Environments with parent links resemble the `_parent` chain.
  - **Weeks 04/06, protocols (Ch. 9):** special methods (`__iter__`, `__enter__`, …) are contracts in the sense of this week. An object is usable in a `for` loop or `with` statement if it implements the expected methods (polymorphism).
  - **Weeks 08, 09, 13, Java:** Java's `abstract` classes and `interface`s make the "contract" explicit and checked by the compiler. LSP applies equally there.
- Next note: [[L02 - Running Tests and an Interpreter]] (covers `shapes_dict_constructor.py` with `_new`/`make`).

---

## Exam Practice

### Single-choice questions

**SC 1.** In our dictionary-based object system (`shapes_dict.py`), where are the functions `square_perimeter` and `square_area` reachable from an instance `s1`?
- A) Directly in `s1` under the keys `"perimeter"` and `"area"`
- B) In the dictionary `Square`, which `s1` references via its `"_class"` key
- C) In the dictionary `Shape`, which `s1` references via its `"_parent"` key
- D) In a global registry dict that maps `"_classname"` values to method dicts
- E) None of the others

> [!success]- Answer SC 1
> **B.** Instances hold only data plus `"_class"`. Methods live once in the class dict.
> - A: that is the book's *first* version (Sec. 2.1, p. 9), which the lecture code does not use.
> - C: instances have no `"_parent"` key. `_parent` belongs to class dicts, and `Shape` does not contain the square methods.
> - D: there is no such registry. `_classname` is only a string label.
> - E: B is correct.

**SC 2.** What does `call(s1, "color", "green")` do, with `s1 = square_new("square1", 25)`?
- A) Raises `NotImplementedError("color")` because `Square` has no `"color"` key
- B) Raises `TypeError` because `call` takes only two arguments
- C) Returns `"Square is green"`, using `_classname`
- D) Finds `shape_color` in `Shape` via `Square["_parent"]` and returns `"square1 is green"`
- E) None of the others

> [!success]- Answer SC 2
> **D.** `find` misses in `Square`, follows `_parent` to `Shape`, and finds `shape_color`. `call` then runs `shape_color(s1, "green")`.
> - A: `find` does not stop at the first class dict. It walks the parent chain.
> - B: `call(obj, method_name, *args)` captures `"green"` in `args`.
> - C: `shape_color` uses `obj["name"]`, the instance's name, not the class name.

**SC 3.** What happens on `call(c1, "volume")` (no class defines `volume`)?
- A) `KeyError`, because `find` eventually evaluates `None["volume"]`
- B) `KeyError`, because `Circle["volume"]` is indexed directly
- C) `find` returns `None`, and `call` then raises `TypeError: 'NoneType' object is not callable`
- D) `NotImplementedError("volume")`, raised after `find` has checked `Circle` and `Shape`
- E) None of the others

> [!success]- Answer SC 3
> **D.** `find` checks with `in` before indexing. After `Shape`, `cls` becomes `None`, the `while` loop ends, and `raise NotImplementedError(method_name)` runs.
> - A: the loop condition `cls is not None` prevents using `None`.
> - B: `find` uses `method_name in cls` before `cls[method_name]`.
> - C: `find` never returns `None`. It raises.

**SC 4.** Which definition matches **polymorphism** as used in the book?
- A) Inheriting from two or more classes when creating a new class
- B) Explicitly invoking a method of a parent class from inside a child class
- C) Having many different implementations of the same interface, so that the objects can be used interchangeably
- D) Replacing methods in a class or object at run-time without modifying the original code
- E) None of the others
-Again look closer at the definition of polymorphism!

> [!success]- Answer SC 4
> **C** *(Book, Glossary, p. 318; Sec. 2.1, p. 8)*.
> - A: multiple inheritance (p. 316).
> - B: upcall (p. 324).
> - D: monkey patching (p. 316).

**SC 5.** Given `def show(title, *args): ...` and the call `show("x", 1, 2)`, which statement is correct?
- A) `title` and `args` are arguments; `"x"`, `1`, `2` are parameters
- B) `"x"`, `1`, `2` are arguments; `title` and `args` are parameters; `args` is bound to `(1, 2)`
- C) `"x"`, `1`, `2` are arguments; `args` is bound to the list `[1, 2]`
- D) `args` is bound to `{"1": 1, "2": 2}`
- E) None of the others

> [!success]- Answer SC 5
> **B.** Parameters belong to the definition, arguments to the call *(Book, box p. 11)*. `*args` collects a **tuple** *(Book, p. 11: `(1,)`)*.
> - A: the roles are swapped.
> - C: `args` is a tuple, not a list.
> - D: that would be `**kwargs`-like and still wrong, because positional arguments are never collected into a dict.

**SC 6.** In `shapes_liskov.py`, what happens on `resize(square)` with `square = Square("square", 5)`?
- A) It passes; afterwards height = 100 and width = 500
- B) `AssertionError`, because `set_height(100)` changes only the height and the width stays 5
- C) `AssertionError`, because `set_width(500)` also sets the height to 500
- D) `AttributeError`, because `Square` stores `side`, not `height`
- E) None of the others

> [!success]- Answer SC 6
> **C.** `Square.set_width` sets both sides, so the height ends at 500 ≠ 100.
> - A: that is the behavior for a `Rectangle`.
> - B: `Square.set_height` sets **both** sides, and that is not why the assertion fails anyway.
> - D: `Square.__init__` upcalls `super().__init__(name, side, side)`, so `width` and `height` exist.

**SC 7.** Which of these keys does an **instance** dict created by `square_new` in the Week01 code contain?
- A) `"_parent"`
- B) `"_classname"`
- C) `"perimeter"`
- D) `"_new"`
- E) None of the others

> [!success]- Answer SC 7
> **E.** The instance contains `"name"`, `"side"` and `"_class"`.
> - A, B: these belong to the class dicts.
> - C: methods live in the class dict (only the book's first version puts them in the instance).
> - D: `_new` exists only in the book's constructor extension, and there it is a key of the **class** dict.

**SC 8.** What does `show_spread(**{"right": 30, "left": 10, "middle": 20})` print, given `def show_spread(left, middle, right)`?
- A) `left 30 middle 10 right 20`
- B) `left 10 middle 20 right 30`
- C) `TypeError`, because only lists can be spread
- D) `TypeError`, because the whole dict is passed as `left` and `middle`/`right` are missing
- E) None of the others

> [!success]- Answer SC 8
> **B.** `**` matches dict keys to parameter **names** *(Book, Sec. 2.3, p. 12)*.
> - A: that would be matching by the dict's insertion order, as if positional.
> - C: dicts are spread with `**`, lists with `*`.
> - D: that would happen without `**`.

### Kprim questions

**Kprim 1.** About the dictionary-based object system of Week01 (`shapes_dict.py`):
1. `call` passes the object itself as the first argument to the function it finds; this plays the role of `self`.
2. `find` always checks at most two dictionaries: the object's class and that class's parent.
3. Adding a new key `"diagonal"` to `Square` after `s1` and `s2` have been created makes `call(s1, "diagonal")` work without changing `s1`.
4. In the book's first version (Sec. 2.1), each object stored its own method references, which made it possible for objects of the same kind to behave differently.

> [!success]- Solution Kprim 1
> 1. **True.** `method(obj, *args)`: "A method is just a function that takes an object of the right kind as its first parameter" *(Book, p. 10)*.
> 2. **False.** "always … at most two" is the trap. The `while` loop follows `_parent` until `None`, however long the chain is *(Book, Sec. 2.4, p. 13)*.
> 3. **True.** Instances hold a *reference* to the shared `Square` dict, so a change to it is visible through every instance *(Book, Sec. 2.2, p. 10)*.
> 4. **True.** That is the stated problem that motivates class dicts *(Book, Sec. 2.2, p. 10)*.

**Kprim 2.** About the terms of Ch. 2:
1. An upcall is when a parent class invokes a method that only its child class implements.
2. A static method takes the class object as its input instead of an instance.
3. Monkey patching means replacing methods in a class or object at run-time without modifying the original code.
4. Varargs captures extra arguments in the function definition; spreading distributes a list's or dict's values over a function's parameters at the call.

> [!success]- Solution Kprim 2
> 1. **False.** Direction swapped: an upcall is a *child* explicitly invoking a *parent's* method *(Book, Glossary, p. 324)*.
> 2. **False.** That is a **class** method. A static method needs neither the class nor an instance *(Book, Glossary, pp. 306, 322)*.
> 3. **True.** *(Book, Glossary, p. 316)*
> 4. **True.** *(Book, Sec. 2.3, pp. 11–12; Glossary pp. 321, 324)*

**Kprim 3.** About `shapes_liskov.py` and contracts:
1. `Square` violates the Liskov Substitution Principle because code written for `Rectangle` can rely on `set_width` leaving the height unchanged, and `Square` breaks that.
2. `Square` is a correct subclass under LSP, because `Square.area()` always returns the correct area of a square.
3. Under design by contract, a replacement function may have stronger pre-conditions as long as its post-conditions are weaker.
4. `resize(Rectangle("rectangle", 5, 6))` passes the assertion.

> [!success]- Solution Kprim 3
> 1. **True.** Substituting a `Square` for a `Rectangle` breaks `resize` *(Book, Glossary, p. 315)*.
> 2. **False.** Being correct in isolation is not enough. LSP is about not breaking clients of the parent *(Book, Glossary, p. 315)*.
> 3. **False.** Reversed: the replacement may have *weaker* pre-conditions and/or *stronger* post-conditions *(Book, Glossary, p. 309)*.
> 4. **True.** For a `Rectangle`, `set_width` does not touch the height, so it stays 100.

### Parsons problem (Python)

The program, built from this week's code (assume `Shape` is already defined):
- defines `find(cls, method_name)`, which walks the `_parent` chain and raises `NotImplementedError` with the method name if nothing is found;
- defines `call(obj, method_name, *args)`, which finds the method through the object's class and calls it with the object as the first argument;
- defines `square_area` and the class dict `Square` with the keys in this order: `"area"`, `"_classname"`, `"_parent"`. The definitions appear in the order `find`, `call`, `square_area`, `Square`.

Put the lines in order **and give each line's indentation level**. **3 lines are distractors.**

```
 1  cls = cls["_parent"]
 2  "_parent": Shape,
 3  def call(obj, method_name, *args):
 4  return method(*args)
 5  return cls[method_name]
 6  def square_area(obj):
 7  raise NotImplementedError(method_name)
 8  }
 9  cls = cls["_class"]
10  while cls is not None:
11  "area": square_area,
12  def find(cls, method_name):
13  return obj["side"] ** 2
14  def call(obj, method_name, args):
15  if method_name in cls:
16  method = find(obj["_class"], method_name)
17  Square = {
18  return method(obj, *args)
19  "_classname": "Square",
```

> [!success]- Solution Parsons
> Order (4 spaces = one indentation level):
> ```
> 12
>     10
>         15
>             5
>         1
>     7
> 3
>     16
>     18
> 6
>     13
> 17
>     11
>     19
>     2
> 8
> ```
> Resulting code:
> ```python
> def find(cls, method_name):
>     while cls is not None:
>         if method_name in cls:
>             return cls[method_name]
>         cls = cls["_parent"]
>     raise NotImplementedError(method_name)
> def call(obj, method_name, *args):
>     method = find(obj["_class"], method_name)
>     return method(obj, *args)
> def square_area(obj):
>     return obj["side"] ** 2
> Square = {
>     "area": square_area,
>     "_classname": "Square",
>     "_parent": Shape,
> }
> ```
> **Distractors:**
> - **4** `return method(*args)`: forgets to pass `obj`. The method would receive `"green"` (or nothing) as its first parameter instead of the object.
> - **9** `cls = cls["_class"]`: class dicts have no `"_class"` key (that belongs to instances), so this would raise `KeyError`. The parent link is `"_parent"`.
> - **14** `def call(obj, method_name, args):`: without `*`, `args` is a single required parameter, so `call(s1, "area")` would fail and `*args` in line 18 would try to spread whatever was passed.
>
> **Dependencies that fix the order:**
> - `cls = cls["_parent"]` (1) must be inside the `while` but **after and outside** the `if` (level 2). At level 3 it would only run after a `return`, which is impossible. `raise` (7) is at level 1, after the loop ends.
> - `method = find(...)` (16) must come before `return method(obj, *args)` (18).
> - `square_area` must be defined **before** the `Square = {...}` literal, because the dict evaluates `square_area` when it is created. (`find`/`call` only need to exist when `call` is *executed*, so their relative order is fixed only by the task description.)

### Why / when questions

> [!question]- Why does the dictionary system store methods in a class dict instead of in every instance? What is the cost?
> If each instance holds its own method references, objects of the same kind can drift apart in behavior, and every instance repeats the same references. A shared class dict gives "different values, same behaviors", lets you change behavior in one place, and lets you identify an object's class through `"_class"` *(Book, Sec. 2.2, pp. 10–11)*. The cost is one more lookup on every call: object → class → method *(Book, p. 10)*, and with inheritance possibly several more along the `_parent` chain.

> [!question]- Why does `call` use `*args` instead of separate `call_0`, `call_1`, `call_2` functions?
> Different methods take different numbers of extra arguments (`area` none, `color` one). Separate functions per arity would duplicate code and still have an upper limit. `*args` captures any number of positional extras, and `method(obj, *args)` spreads them back out *(Book, Sec. 2.3, pp. 11–12)*. It does not handle keyword arguments; `**kwargs` would be the equivalent mechanism for those.

> [!question]- Why does class `Shape` define `perimeter` and `area` at all if they only raise `NotImplementedError`? How does the dict version get the same effect?
> They make the **contract** explicit: every shape must provide these methods *(Book, Sec. 2.1, pp. 7–8)*. A subclass that forgets one fails with an error that names the missing method, instead of a confusing `AttributeError`. In the dict version, `Shape` simply lacks those keys, and `find` raises `NotImplementedError(method_name)` when it reaches the end of the chain. The error type is the same, but it comes from the lookup mechanism instead of an explicit placeholder method.

> [!question]- When is "is-a" inheritance (e.g. `Square(Rectangle)`) the wrong choice?
> When the subclass cannot keep the parent's *behavioral* contract. In everyday language a square "is a" rectangle, but a mutable `Rectangle` promises that `set_width` leaves the height alone, and a `Square` cannot keep that promise. Clients like `resize` then break (LSP, *Book, Glossary, p. 315*). Use inheritance only when the child can stand in for the parent everywhere. Otherwise make the classes siblings under a common contract (like `Circle` and `Square` under `Shape` in `shapes.py`).

---

## Flashcards

#flashcards/soco

What is a contract in the sense of Ch. 2?::A specification an object must satisfy to count as a certain kind of thing: it must provide methods with the given names that do what the names suggest.

What is polymorphism?::Having many different implementations of the same interface, so that the objects can be used interchangeably.

What is an alias?::A second or subsequent reference to the same object.

What is the difference between an argument and a parameter?
?
Parameters are the names in the function definition; arguments are the values passed when the function is called.

What is varargs?::A mechanism (`*args` in Python) that captures any "extra" arguments to a function or method.

What does spreading mean?::Automatically matching the values of a list (`*`) or dictionary (`**`) supplied by the caller to the parameters of a function.

What type does `*args` collect into, and what type does `**kwargs` collect into?::`*args` → tuple; `**kwargs` → dict.

What is an upcall?::Explicitly invoking a method of a parent class from inside a child class (e.g. `super().__init__(name)`).

What is a constructor?::A function that creates an object of a particular class.

What is a derived class?::A class that is a direct or indirect extension of a base class.

What is a class method vs. a static method?
?
A class method takes the class object as input instead of an instance; a static method needs neither the class nor an instance.

What is monkey patching?::Replacing methods in a class or object at run-time without modifying the original code.

What is multiple inheritance?::Inheriting from two or more classes when creating a new class.

What is design by contract?
?
Functions specify pre-conditions that must hold before they run and post-conditions they guarantee afterwards. A function can be replaced by one with weaker pre-conditions and/or stronger post-conditions without breaking anything.

What is the Liskov Substitution Principle?::It should be possible to replace objects in a program with objects of derived classes without breaking the program.

In our dict-based object system, which keys does an instance dict have?::Its data (e.g. `"name"`, `"side"`) plus `"_class"` → its class dict. No methods.

In our dict-based object system, which special keys does a class dict have?::`"_classname"` (string name) and `"_parent"` (parent class dict, or `None` for the root), plus its methods; in the book's constructor extension also `"_new"`.

What does `find(cls, method_name)` do in our object system?
?
Walks from `cls` up the `"_parent"` chain and returns the first function stored under `method_name`; if it reaches `None`, it raises `NotImplementedError(method_name)`.

What does `call(obj, method_name, *args)` do?::Looks up the method with `find(obj["_class"], method_name)` and returns `method(obj, *args)`, i.e. it passes the object as the first argument (like `self`).

How does `square_new` create an instance in the book's final version of Ch. 2?::`make(Shape, name) | {"side": side, "_class": Square}`: it upcalls the parent constructor via `make` and merges square-specific values with the dict union operator `|`.
