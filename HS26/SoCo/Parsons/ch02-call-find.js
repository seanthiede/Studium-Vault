QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 2: find() and call() (Python)",
  "chapter": "2",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "In the following, you have scrambled lines of code for a Python program that:",
      "description": [
        "defines a `find` function that looks up a method in our dictionary-based object system",
        "defines a `call` function that calls a method on an object",
        "loops over a square and a circle and prints the area and the color of each shape"
      ],
      "lines": [
        "raise NotImplementedError(method_name)",
        "cls = cls[\"_parent\"]",
        "def call(obj, method_name, *args):",
        "while cls is not None:",
        "print(call(s, \"color\", \"green\"))",
        "print(s[\"name\"] + \" has area \" + str(area))",
        "def find(cls, method_name):",
        "area = call(s, \"area\")",
        "method = find(obj, method_name)",
        "def call(obj, method_name):",
        "if method_name in cls:",
        "return cls[method_name]",
        "for s in [square_new(\"square1\", 25), circle_new(\"circle1\", 20)]:",
        "return method(obj, *args)",
        "method = find(obj[\"_class\"], method_name)",
        "return method(*args)",
        "cls = obj[\"_parent\"]"
      ],
      "solutions": [
        [
          [
            7,
            0
          ],
          [
            4,
            1
          ],
          [
            11,
            2
          ],
          [
            12,
            3
          ],
          [
            2,
            2
          ],
          [
            1,
            1
          ],
          [
            3,
            0
          ],
          [
            15,
            1
          ],
          [
            14,
            1
          ],
          [
            13,
            0
          ],
          [
            8,
            1
          ],
          [
            6,
            1
          ],
          [
            5,
            1
          ]
        ],
        [
          [
            3,
            0
          ],
          [
            15,
            1
          ],
          [
            14,
            1
          ],
          [
            7,
            0
          ],
          [
            4,
            1
          ],
          [
            11,
            2
          ],
          [
            12,
            3
          ],
          [
            2,
            2
          ],
          [
            1,
            1
          ],
          [
            13,
            0
          ],
          [
            8,
            1
          ],
          [
            6,
            1
          ],
          [
            5,
            1
          ]
        ]
      ],
      "explanation": "**Distractors:** Line 10 (`def call(obj, method_name):`) has no `*args`, so `call(s, \"color\", \"green\")` fails with a `TypeError` (too many arguments), and `args` in the body would be undefined. Line 17 (`cls = obj[\"_parent\"]`) mixes up objects and classes: only class dictionaries have a `\"_parent\"` key, and the loop must move from the *current class* `cls` to its parent. Line 9 (`method = find(obj, method_name)`) searches the object itself, but objects only store their data and a `\"_class\"` reference; methods live in the class dictionary, so the search must start at `obj[\"_class\"]`. Line 16 (`return method(*args)`) forgets the object: the method functions (e.g. `square_area(obj)`) take the object explicitly as first parameter, like `self`. **Order and indentation:** in `find`, `cls = cls[\"_parent\"]` is at level 2 (inside the `while`, after the `if`), and `raise NotImplementedError(method_name)` is at level 1, after the loop, so it is only reached when the chain ends at `None`. `find` and `call` may be defined in either order, because Python only looks up the name `find` when `call` runs. The `for` loop must come last because it calls `call` immediately. Inside the loop, `area` must be computed before it is printed, and the color line comes last (the description names the area first). *(Week01/coding/shapes_dict.py, lines 52–72, loop shortened; Book, Ch. 2, p. 12–13)*"
    }
  ]
});
