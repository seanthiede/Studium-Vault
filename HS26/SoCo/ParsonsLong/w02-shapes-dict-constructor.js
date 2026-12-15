QUIZ.register({
  "kind": "parsons",
  "title": "W02: shapes_dict_constructor.py (Python, 74 lines, 3 parts)",
  "chapter": "2",
  "questions": [
    {
      "type": "parsons",
      "points": 30,
      "language": "python",
      "prompt": "**Part 1/3** of the whole file `Week02/coding/shapes_dict_constructor.py` (source lines 1–37): the dictionary-based object system from Ch. 2 with **constructors** stored under `\"_new\"`. This part contains the classes `Shape` and `Square`.",
      "description": [
        "Order: `import math` → `shape_color` → `shape_new` → dict `Shape` → `square_perimeter` → `square_area` → `square_new` → dict `Square`",
        "`shape_color(obj, color)` returns `<name> is <color>`; `shape_new(name)` builds an instance dict with the name and a reference to its class",
        "`square_new(name, side)` first builds a generic shape with `make` and merges the square's own keys into it",
        "indentation of the dictionary literals as in the file: in `*_new`, the keys are one level deeper than `return` and the closing `}` is at level 0; in the class dicts the keys are at level 1 and `}` at level 0. Class dicts list their keys as: methods (in definition order), `_classname`, `_parent`, `_new`; instance dicts list the data first and `\"_class\"` last"
      ],
      "lines": [
        "def square_area(obj):",
        "\"side\": side,",
        "return obj[\"side\"] ** 2",
        "\"perimeter\": square_perimeter,",
        "\"_parent\": \"Shape\",",
        "\"_new\": square_new",
        "return make(Shape, name) | {",
        "return {",
        "return make(Shape, name) + {",
        "}",
        "import math",
        "\"_parent\": None,",
        "Square = {",
        "def shape_color(obj, color):",
        "}",
        "\"_parent\": Shape,",
        "return obj[\"name\"] + \" is \" + color",
        "def shape_new(name):",
        "\"_class\": Square",
        "def square_perimeter(obj):",
        "\"color\": shape_color,",
        "\"name\": name,",
        "\"_classname\": \"Shape\",",
        "return 4 * obj[\"side\"]",
        "\"_new\": shape_new",
        "def square_new(name, side):",
        "\"area\": square_area,",
        "Shape = {",
        "}",
        "\"_classname\": \"Square\",",
        "}",
        "\"_class\": Shape",
        "\"_class\": \"Square\""
      ],
      "solution": [
        [
          11,
          0
        ],
        [
          14,
          0
        ],
        [
          17,
          1
        ],
        [
          18,
          0
        ],
        [
          8,
          1
        ],
        [
          22,
          2
        ],
        [
          32,
          2
        ],
        [
          10,
          0
        ],
        [
          28,
          0
        ],
        [
          21,
          1
        ],
        [
          23,
          1
        ],
        [
          12,
          1
        ],
        [
          25,
          1
        ],
        [
          31,
          0
        ],
        [
          20,
          0
        ],
        [
          24,
          1
        ],
        [
          1,
          0
        ],
        [
          3,
          1
        ],
        [
          26,
          0
        ],
        [
          7,
          1
        ],
        [
          2,
          2
        ],
        [
          19,
          2
        ],
        [
          15,
          0
        ],
        [
          13,
          0
        ],
        [
          4,
          1
        ],
        [
          27,
          1
        ],
        [
          30,
          1
        ],
        [
          16,
          1
        ],
        [
          6,
          1
        ],
        [
          29,
          0
        ]
      ],
      "explanation": "**Distractors:** `return make(Shape, name) + {` uses `+`, which is not defined for dictionaries (`TypeError`); the dict **union operator** `|` returns a new dict with the keys of both, the right side winning *(Book, Sec. 2.4, p. 14)*. `\"_class\": \"Square\"` stores the class *name* (a string); the object system needs a **reference to the class dict** so that `find` can look up methods in it, and so that `same_class` can compare classes *(Book, Sec. 2.2, pp. 10–11)*. The name is stored separately under `\"_classname\"`. `\"_parent\": \"Shape\",` has the same mistake: `find` follows `cls = cls[\"_parent\"]`, which must be the dict `Shape`, not a string. **Order:** the dict `Shape` stores `shape_color` and `shape_new`, so both functions must be defined before it; likewise `Square` refers to `square_perimeter`, `square_area`, `square_new` and to `Shape` (as parent). `shape_new` refers to `Shape` and `square_new` refers to `Square` and `make`, but only **inside the function bodies**: the names are looked up when the function is called, so they may be defined later (`make` is even defined only in Part 2). **Design:** creating objects becomes part of the object system: each class dict knows its constructor under `\"_new\"`, and `make(cls, *args)` calls it. The child constructor is \"responsible for upcalling the constructor of its parent\": `square_new` calls `make(Shape, name)` and adds its own keys *(Book, Sec. 2.4, pp. 14–15)*. Methods live once in the class dict, data lives in the instance dict; the price is one more lookup per call *(Book, Sec. 2.2, p. 10)*."
    },
    {
      "type": "parsons",
      "points": 27,
      "language": "python",
      "prompt": "**Part 2/3** of `Week02/coding/shapes_dict_constructor.py` (source lines 39–71): `make`, the class `Circle`, and the method lookup `find` / `call`. `Shape` and `Square` from Part 1 already exist.",
      "description": [
        "Order: `make` → `circle_perimeter` → `circle_area` → `circle_new` → dict `Circle` → `find` → `call`",
        "`make(cls, *args)` creates an object by calling the class's constructor with all arguments",
        "`find(cls, method_name)` walks up the parent chain until it finds the method, otherwise raises `NotImplementedError` with the method name; `call(obj, method_name, *args)` finds the method in the object's class and calls it with the object as first argument",
        "indentation of the dictionary literals as in the file: in `*_new`, the keys are one level deeper than `return` and the closing `}` is at level 0; in the class dicts the keys are at level 1 and `}` at level 0. Class dicts list their keys as: methods (in definition order), `_classname`, `_parent`, `_new`; instance dicts list the data first and `\"_class\"` last"
      ],
      "lines": [
        "\"_new\": circle_new",
        "method = find(obj[\"_class\"], method_name)",
        "def circle_new(name, radius):",
        "return cls[\"_new\"](args)",
        "\"radius\": radius,",
        "return cls[\"_new\"](*args)",
        "cls = cls[\"_class\"]",
        "Circle = {",
        "def circle_area(obj):",
        "}",
        "def circle_perimeter(obj):",
        "while cls is not None:",
        "return method(*args)",
        "return make(Shape, name) | {",
        "return cls[method_name]",
        "def make(cls, *args):",
        "return math.pi * obj[\"radius\"] ** 2",
        "raise NotImplementedError(method_name)",
        "def find(cls, method_name):",
        "def call(obj, method_name, *args):",
        "\"_classname\": \"Circle\",",
        "}",
        "\"_class\": Circle",
        "\"perimeter\": circle_perimeter,",
        "\"area\":  circle_area,",
        "if method_name in cls:",
        "cls = cls[\"_parent\"]",
        "return 2 * math.pi * obj[\"radius\"]",
        "\"_parent\": Shape,",
        "return method(obj, *args)"
      ],
      "solution": [
        [
          16,
          0
        ],
        [
          6,
          1
        ],
        [
          11,
          0
        ],
        [
          28,
          1
        ],
        [
          9,
          0
        ],
        [
          17,
          1
        ],
        [
          3,
          0
        ],
        [
          14,
          1
        ],
        [
          5,
          2
        ],
        [
          23,
          2
        ],
        [
          10,
          0
        ],
        [
          8,
          0
        ],
        [
          24,
          1
        ],
        [
          25,
          1
        ],
        [
          21,
          1
        ],
        [
          29,
          1
        ],
        [
          1,
          1
        ],
        [
          22,
          0
        ],
        [
          19,
          0
        ],
        [
          12,
          1
        ],
        [
          26,
          2
        ],
        [
          15,
          3
        ],
        [
          27,
          2
        ],
        [
          18,
          1
        ],
        [
          20,
          0
        ],
        [
          2,
          1
        ],
        [
          30,
          1
        ]
      ],
      "explanation": "**Distractors:** `return cls[\"_new\"](args)` passes the tuple `args` as **one** argument; `*args` in the call **spreads** the tuple back into separate arguments, so `make(Square, \"square1\", 25)` calls `square_new(\"square1\", 25)` *(Book, Sec. 2.3, pp. 11–12)*. `cls = cls[\"_class\"]` confuses the two links: `\"_class\"` goes from an **instance** to its class, `\"_parent\"` goes from a **class** to its parent class. Class dicts have no `\"_class\"` key, so this would raise a `KeyError`. `return method(*args)` forgets the object: \"A method is just a function that takes an object of the right kind as its first parameter\" *(Book, Sec. 2.1, p. 10)*, so it must be `method(obj, *args)`. **Order and indentation:** `Circle` refers to the three `circle_*` functions, so they come first. In `find`, the `if` is inside the `while` (level 2), its `return` at level 3, `cls = cls[\"_parent\"]` back at level 2 (it runs only if the method was not found), and the `raise` after the loop at level 1: it is reached only when `cls` became `None`. **Design:** `find` implements inheritance: the search order is object's class → its parent → … → `None` *(Book, Sec. 2.4, p. 13)*. The book writes `raise NotImplementedError(\"method_name\")` (a fixed string); the lecture passes the variable, so the message names the missing method. `*args` in `call` is **varargs**: it collects any extra arguments, so one `call` works for methods with any number of parameters *(Book, Sec. 2.3, p. 11)*."
    },
    {
      "type": "parsons",
      "points": 17,
      "language": "python",
      "prompt": "**Part 3/3** of `Week02/coding/shapes_dict_constructor.py` (source lines 73–91): the module-level code that uses the object system, and `same_class`. Everything from Parts 1 and 2 exists.",
      "description": [
        "create `square1` (side 25), `square2` (side 7) and `circle1` (radius 20) with `make`, in this order, and put them in the list `shapes`",
        "for each shape: read its name, compute area, then perimeter, print `<name> has area <a> and perimeter <p>`, then print the result of the `color` method with `\"green\"`",
        "then define `same_class(shape1, shape2)`, which prints `<name1> has the same class as <name2>` or `<name1> has a different class than <name2>`, and call it for (square1, square2) and then (square1, circle1)"
      ],
      "lines": [
        "area = s[\"area\"]()",
        "for s in shapes:",
        "s1 = make(Square, \"square1\", 25)",
        "shapes = [s1, s2, c1]",
        "if shape1[\"_classname\"] == shape2[\"_classname\"]:",
        "print(shape1[\"name\"] + \" has a different class than \" + shape2[\"name\"])",
        "same_class(s1, c1)",
        "area = call(s, \"area\")",
        "print(call(s, \"color\", \"green\"))",
        "same_class(s1, s2)",
        "c1 = make(Circle,\"circle1\", 20)",
        "print(call(\"color\", s, \"green\"))",
        "else:",
        "if shape1[\"_class\"] == shape2[\"_class\"]:",
        "print(shape1[\"name\"] + \" has the same class as \" + shape2[\"name\"])",
        "print(n + \" has area \" + str(area) + \" and perimeter \" + str(perimeter))",
        "n = s[\"name\"]",
        "s2 = make(Square, \"square2\", 7)",
        "def same_class(shape1, shape2):",
        "perimeter = call(s, \"perimeter\")"
      ],
      "solution": [
        [
          3,
          0
        ],
        [
          18,
          0
        ],
        [
          11,
          0
        ],
        [
          4,
          0
        ],
        [
          2,
          0
        ],
        [
          17,
          1
        ],
        [
          8,
          1
        ],
        [
          20,
          1
        ],
        [
          16,
          1
        ],
        [
          9,
          1
        ],
        [
          19,
          0
        ],
        [
          14,
          1
        ],
        [
          15,
          2
        ],
        [
          13,
          1
        ],
        [
          6,
          2
        ],
        [
          10,
          0
        ],
        [
          7,
          0
        ]
      ],
      "explanation": "**Distractors:** `area = s[\"area\"]()` is the very first, pre-class version of the object system, where every object stored its own functions *(Book, Sec. 2.1, p. 9)*. Here instances only hold data and `\"_class\"`, so `s[\"area\"]` raises `KeyError`; methods must go through `call`. `if shape1[\"_classname\"] == shape2[\"_classname\"]:` reads `\"_classname\"` from an **instance**, but that key only exists in the class dicts. The right check compares the class references: `shape1[\"_class\"] == shape2[\"_class\"]` *(Book, Sec. 2.2, p. 11)*. `print(call(\"color\", s, \"green\"))` swaps the parameters of `call(obj, method_name, *args)`: the object comes first. **Order and indentation:** `s1`, `s2`, `c1` must exist before the list `shapes`; `n`, `area` and `perimeter` are needed by the first `print`. `same_class` is defined **after** the loop, which is fine because it is only called afterwards (a function must exist when it is *called*, not when the file is read). `else:` is at the level of its `if` (1), both `print`s inside at level 2. **Design:** `call(s, \"color\", \"green\")` shows inheritance and varargs together: `color` is not in `Square` or `Circle`, so `find` continues to the parent `Shape` and finds `shape_color`; the extra argument `\"green\"` is passed through `*args`. Comparing `\"_class\"` references is the \"bonus\" of class dicts: we can \"reliably identify objects' classes\" *(Book, Sec. 2.2, p. 11)*."
    }
  ]
});
