QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 9: Collection as its own iterator (Python)",
  "chapter": "9",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "Reconstruct the iterator methods of the class `Collection` and the code that uses it. The constructor and `add` are already given (inside the class, not shown): `__init__` sets `self.elements = []`, and `add(element)` appends an element to it.",
      "description": [
        "`Collection` is its own iterator: `__iter__` resets the read position to the start and returns the collection itself",
        "`__next__` returns the element at the current position and then moves one position forward; once all elements have been returned, it ends the iteration",
        "The program adds `\"alice\"`, `\"bob\"` and `\"john\"` and prints them in this order with a `for` loop"
      ],
      "lines": [
        "return self",
        "self._position += 1",
        "c.add(\"john\")",
        "raise StopIteration",
        "c.add(\"bob\")",
        "c.add(\"alice\")",
        "class Collection:",
        "obj = self.elements[self._position]",
        "raise IndexError",
        "print(e)",
        "return obj",
        "self._position = 0",
        "if self._position <= len(self.elements):",
        "def __next__(self):",
        "return self.elements",
        "c = Collection()",
        "if self._position < len(self.elements):",
        "def __iter__(self):",
        "for e in c:"
      ],
      "solutions": [
        [
          [
            7,
            0
          ],
          [
            18,
            1
          ],
          [
            12,
            2
          ],
          [
            1,
            2
          ],
          [
            14,
            1
          ],
          [
            17,
            2
          ],
          [
            8,
            3
          ],
          [
            2,
            3
          ],
          [
            11,
            3
          ],
          [
            4,
            2
          ],
          [
            16,
            0
          ],
          [
            6,
            0
          ],
          [
            5,
            0
          ],
          [
            3,
            0
          ],
          [
            19,
            0
          ],
          [
            10,
            1
          ]
        ],
        [
          [
            7,
            0
          ],
          [
            14,
            1
          ],
          [
            17,
            2
          ],
          [
            8,
            3
          ],
          [
            2,
            3
          ],
          [
            11,
            3
          ],
          [
            4,
            2
          ],
          [
            18,
            1
          ],
          [
            12,
            2
          ],
          [
            1,
            2
          ],
          [
            16,
            0
          ],
          [
            6,
            0
          ],
          [
            5,
            0
          ],
          [
            3,
            0
          ],
          [
            19,
            0
          ],
          [
            10,
            1
          ]
        ]
      ],
      "explanation": "**Distractors:** Line 13 is off by one: with three elements it would also read `self.elements[3]` and crash with an `IndexError` instead of ending the loop. Line 15 returns the list from `__iter__`. A `for` loop calls `iter(c)`, and `__iter__` must return an **iterator**, i.e. an object with `__next__`; a list is iterable but not an iterator, so Python raises `TypeError: iter() returned non-iterator of type 'list'`. Line 9 uses the wrong exception: a `for` loop only stops on `StopIteration`; any other exception propagates and crashes the program after `john`. **Order and indentation:** `__iter__` and `__next__` are independent methods, so both orders are accepted. In `__next__`, the element must be read **before** `_position` is increased (otherwise the first element is skipped and the last read runs past the end). `raise StopIteration` is at level 2 after the `if`; no `else` is needed because the `if` branch always returns. The class must be complete before `Collection()` is called, and the `add` calls are ordered by the output. **Why it matters:** because `__iter__` returns `self`, there is only one `_position`. In two nested loops over the same collection, the inner loop resets and exhausts it, so the outer loop stops after its first element. This is the problem the book solves with a separate cursor object (see `ch09-better-cursor`, Book, Ch. 9, p. 76–78). *(Lecture: Week06/coding/iterator.py, lines 11–37; `__init__` and `add` given.)*"
    }
  ]
});
