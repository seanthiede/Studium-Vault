QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 2: make() and constructors (Python)",
  "chapter": "2",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "In the following, you have scrambled lines of code for a Python program that:",
      "description": [
        "defines a generic constructor `make` for our dictionary-based object system",
        "defines the constructor `square_new` and the class dictionary `Square`",
        "creates two squares and prints the area and the color of each"
      ],
      "lines": [
        "Square = {\"perimeter\": square_perimeter, \"area\": square_area, \"_classname\": \"Square\", \"_parent\": Shape, \"_new\": square_new}",
        "return cls[\"_new\"](*args)",
        "return make(Square, name) | {\"side\": side, \"_class\": Square}",
        "area = call(s, \"area\")",
        "print(call(s, \"color\", \"green\"))",
        "return cls[\"_new\"](args)",
        "for s in [make(Square, \"square1\", 25), make(Square, \"square2\", 7)]:",
        "return {\"side\": side, \"_class\": Square} | make(Shape, name)",
        "print(s[\"name\"] + \" has area \" + str(area))",
        "def make(cls, args):",
        "def make(cls, *args):",
        "return make(Shape, name) | {\"side\": side, \"_class\": Square}",
        "def square_new(name, side):"
      ],
      "solutions": [
        [
          [
            11,
            0
          ],
          [
            2,
            1
          ],
          [
            13,
            0
          ],
          [
            12,
            1
          ],
          [
            1,
            0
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
            9,
            1
          ],
          [
            5,
            1
          ]
        ],
        [
          [
            13,
            0
          ],
          [
            12,
            1
          ],
          [
            11,
            0
          ],
          [
            2,
            1
          ],
          [
            1,
            0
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
            9,
            1
          ],
          [
            5,
            1
          ]
        ],
        [
          [
            13,
            0
          ],
          [
            12,
            1
          ],
          [
            1,
            0
          ],
          [
            11,
            0
          ],
          [
            2,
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
            9,
            1
          ],
          [
            5,
            1
          ]
        ]
      ],
      "explanation": "**Distractors:** Line 10 (`def make(cls, args):`) accepts exactly one extra argument, so `make(Square, \"square1\", 25)` raises a `TypeError`. Line 6 (`return cls[\"_new\"](args)`) passes the whole tuple as a single argument, so `square_new` would get the tuple as `name` and no `side`. Line 3 (`return make(Square, name) | {\"side\": side, \"_class\": Square}`) builds the parent part with `Square` instead of `Shape`; since `Square[\"_new\"]` is `square_new`, this recurses forever (and passes the wrong number of arguments). Line 8 (`return {\"side\": side, \"_class\": Square} | make(Shape, name)`) has the operands of `|` swapped: in a dictionary merge the **right** operand wins, so `\"_class\"` would end up as `Shape` (from `shape_new`) and `call(s, \"area\")` would fail with `NotImplementedError`. **Order:** `Square` must come after `square_new`, because the dictionary stores the function object itself (`\"_new\": square_new`) at the moment the line runs. The loop must come last, because it calls `make` and uses `Square` immediately. `make` can be defined anywhere before the loop: the body of `square_new` looks up `make` only when it runs, so all three placements are accepted. *(Week02/coding/shapes_dict_constructor.py, lines 25–40, loop shortened, dictionaries written on one line; Book, Ch. 2, p. 14–15)*"
    }
  ]
});
