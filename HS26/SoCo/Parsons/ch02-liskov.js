QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 2: Square(Rectangle) and the Liskov violation (Python)",
  "chapter": "2",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "Reconstruct the class `Square`, the function `resize` and the code that calls it, from the Week 01 lecture code `shapes_liskov.py`. Given: `Rectangle(Shape)`, whose constructor `__init__(self, name, width, height)` stores `self.width` and `self.height`, and whose setters `set_width(self, width)` and `set_height(self, height)` each change only their own attribute. `Square`'s `perimeter` and `area` are left out.",
      "description": [
        "`Square` is derived from `Rectangle`; its constructor takes a name and one side length and passes the side to the `Rectangle` constructor as both width and height",
        "`Square` overrides both setters so that the sides stay equal: each setter first sets the attribute it is named after, then the other one (`set_width` before `set_height`)",
        "`resize(some_rectangle)` sets the height to 100, then the width to 500, and then checks that the height is still 100; after the class and the function, the main code creates a rectangle (`\"rectangle\"`, 5, 6) and resizes it, then a square (`\"square\"`, 5) and resizes it"
      ],
      "lines": [
        "assert some_rectangle.height == 100",
        "def set_height(self, height):",
        "def __init__(self, name, side):",
        "self.width = width",
        "super().__init__(name, side, side)",
        "self.height = height",
        "resize(square)",
        "some_rectangle.set_height(100)",
        "class Square(Rectangle):",
        "def set_width(self, width):",
        "resize(rectangle)",
        "self.height = width",
        "some_rectangle.set_height = 100",
        "class Square(Shape):",
        "def resize(some_rectangle):",
        "super().__init__(name, side)",
        "square = Square(\"square\", 5)",
        "some_rectangle.set_width(500)",
        "rectangle = Rectangle(\"rectangle\", 5, 6)",
        "self.width = height"
      ],
      "solution": [
        [9, 0],
        [3, 1],
        [5, 2],
        [10, 1],
        [4, 2],
        [12, 2],
        [2, 1],
        [6, 2],
        [20, 2],
        [15, 0],
        [8, 1],
        [18, 1],
        [1, 1],
        [19, 0],
        [11, 0],
        [17, 0],
        [7, 0]
      ],
      "explanation": "**Distractors:** `class Square(Shape):` skips `Rectangle`: `super().__init__(name, side, side)` would then call `Shape.__init__`, which only takes a name (`TypeError: Shape.__init__() takes 2 positional arguments but 4 were given`), and a square would have no setters at all. `super().__init__(name, side)` passes only one length, but `Rectangle.__init__` needs width **and** height (`TypeError: ... missing 1 required positional argument: 'height'`). `some_rectangle.set_height = 100` does not call the setter: it creates an instance attribute `set_height` with the value 100 that hides the method, and the height does not change, so the check would already fail for the rectangle. **Order and indentation:** the class and the function must be defined before the main code uses them. In `resize` the order matters for the result: height 100 first, then width 500. For the `Rectangle` the height stays 100 and the `assert` passes. For the `Square`, `set_width(500)` also sets the height to 500, so `assert some_rectangle.height == 100` raises an `AssertionError`. In the opposite order (width first) both sides of the square would end at 100 and the `assert` would pass, hiding the problem. **Concept:** this is the lecture's counter-example for the **Liskov Substitution Principle**: code written for a `Rectangle` (\"width and height can be changed independently\") must also work for every subclass. `Square` *is a* rectangle in everyday language but cannot keep this behavioral contract, so it should not be derived from `Rectangle`. Ch. 2 itself does not use the term; the book defines it in the glossary (p. 315) and in a box in Ch. 14 (p. 127). *(Week01/coding/shapes_liskov.py, lines 33–49 and 64–72)*"
    }
  ]
});
