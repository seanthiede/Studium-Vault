QUIZ.register({
  "kind": "parsons",
  "title": "W01: shapes.py (Python, 30 lines)",
  "chapter": "2",
  "questions": [
    {
      "type": "parsons",
      "points": 30,
      "language": "python",
      "prompt": "Rebuild the **whole file** `Week01/coding/shapes.py`: the class-based shape example that opens Ch. 2 (Objects and Classes). Every line of the file is needed (blank lines and comments left out).",
      "description": [
        "Order of the blocks in the file: `import math` → `class Shape` → `class Circle(Shape)` → `class Square(Shape)` → the list `shapes` and the `for` loop",
        "every class defines its methods in the order `__init__`, `perimeter`, `area`; `Shape` only stores the name, and its `perimeter`/`area` raise an error with the method name",
        "`Circle` and `Square` call the parent constructor first, then store `radius` / `side`",
        "the list holds `Circle(\"circle1\", 10)` and `Square(\"square1\", 5)`; the loop reads the name, then the area, then the perimeter, and prints `<name> has area <a> and perimeter <p>`"
      ],
      "lines": [
        "area = shape.area()",
        "super().__init__(name)",
        "import math",
        "def perimeter(self):",
        "return self.side ** 2",
        "self.radius = radius",
        "for shape in shapes:",
        "def perimeter(self):",
        "return 2 * math.pi * self.radius",
        "self.name = name",
        "raise NotImplemented(\"area\")",
        "def __init__(self, name, side):",
        "n = shape[\"name\"]",
        "shapes = [Circle(\"circle1\", 10), Square(\"square1\", 5)]",
        "print(n + \" has area \" + str(area) + \" and perimeter \" + str(perimeter))",
        "raise NotImplementedError(\"perimeter\")",
        "perimeter = shape.perimeter()",
        "class Circle(Shape):",
        "def __init__(self, name):",
        "super().__init__(self, name)",
        "super().__init__(name)",
        "n = shape.name",
        "return math.pi * self.radius ** 2",
        "def __init__(self, name, radius):",
        "raise NotImplementedError(\"area\")",
        "self.side = side",
        "def area(self):",
        "class Square(Shape):",
        "return 4 * self.side",
        "class Shape:",
        "def area(self):",
        "def area(self):",
        "def perimeter(self):"
      ],
      "solution": [
        [
          3,
          0
        ],
        [
          30,
          0
        ],
        [
          19,
          1
        ],
        [
          10,
          2
        ],
        [
          4,
          1
        ],
        [
          16,
          2
        ],
        [
          27,
          1
        ],
        [
          25,
          2
        ],
        [
          18,
          0
        ],
        [
          24,
          1
        ],
        [
          21,
          2
        ],
        [
          6,
          2
        ],
        [
          33,
          1
        ],
        [
          9,
          2
        ],
        [
          31,
          1
        ],
        [
          23,
          2
        ],
        [
          28,
          0
        ],
        [
          12,
          1
        ],
        [
          2,
          2
        ],
        [
          26,
          2
        ],
        [
          8,
          1
        ],
        [
          29,
          2
        ],
        [
          32,
          1
        ],
        [
          5,
          2
        ],
        [
          14,
          0
        ],
        [
          7,
          0
        ],
        [
          22,
          1
        ],
        [
          1,
          1
        ],
        [
          17,
          1
        ],
        [
          15,
          1
        ]
      ],
      "explanation": "**Distractors:** `super().__init__(self, name)` passes `self` twice: `super()` already returns an object bound to the current instance, so the parent's `__init__` would get `(self, self, name)` and raise a `TypeError`. `raise NotImplemented(\"area\")` mixes up the constant `NotImplemented` (a special value returned by binary operators) with the exception class `NotImplementedError`; calling `NotImplemented(...)` fails because it is not callable. `n = shape[\"name\"]` is the syntax of the **dictionary** object system from Week02 (`shapes_dict.py`); here `shape` is a real Python object, so the name is the attribute `shape.name`. **Order and indentation:** `import math` must come before the methods that use `math.pi` are *called* (by convention it is at the top). `Shape` must be defined before `class Circle(Shape)` because the base class is evaluated when the `class` statement runs. Methods are at level 1, their bodies at level 2. The four lines that build `shapes` and loop over it are at module level (0/1), so they run when the file is executed. **Design:** `Shape` is a **contract**: \"an object must satisfy it in order to be considered a shape, i.e., must provide methods with these names\" *(Book, Sec. 2.1, pp. 7–8)*. Raising `NotImplementedError` in the parent makes a forgotten override fail loudly. `super().__init__(name)` is an **upcall** so that `name` is set in one place *(Book, Glossary, p. 324)*. The loop is **polymorphism**: it calls `area()` and `perimeter()` without knowing whether `shape` is a circle or a square, which \"reduces cognitive load\" *(Book, Sec. 2.1, p. 8)*. The book prints with an f-string and `:.2f`; the lecture uses `+` and `str(...)`."
    }
  ]
});
