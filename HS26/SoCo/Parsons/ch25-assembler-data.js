QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 25: Assembler with arrays, assemble and _add_allocations (Python, book only)",
  "chapter": "25",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "In the following, you have scrambled lines of code for a Python program that:",
      "description": [
        "defines the book's version of `assemble` (Sec. 25.4), which assembles a program that has a `.data` section for arrays",
        "defines `_add_allocations`, which reserves memory for every array after the program"
      ],
      "lines": [
        "instructions = [ln for ln in to_compile if not self._is_label(ln)]",
        "class Assembler:",
        "return self._to_text(compiled)",
        "lines = self._get_lines(lines)",
        "fields = [a.strip() for a in alloc.split()]",
        "compiled = [self._compile(instr, labels) for instr in instructions]",
        "self._add_allocations(base_of_data, labels, to_compile)",
        "def _add_allocations(self, base_of_data, labels, to_allocate):",
        "base_of_data = len(instructions)",
        "labels[lbl] = base_of_data",
        "to_compile, to_allocate = self._split(lines)",
        "labels = self._find_labels(lines)",
        "def assemble(self, lines):",
        "base_of_data += num_words",
        "for alloc in to_allocate:",
        "lbl, num_words_text = fields",
        "self._add_allocations(base_of_data, labels, to_allocate)",
        "labels[lbl] = num_words",
        "fields = [a.strip() for a in alloc.split(\":\")]",
        "num_words = int(num_words_text)"
      ],
      "solutions": [
        [
          [
            2,
            0
          ],
          [
            13,
            1
          ],
          [
            4,
            2
          ],
          [
            11,
            2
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
            9,
            2
          ],
          [
            17,
            2
          ],
          [
            6,
            2
          ],
          [
            3,
            2
          ],
          [
            8,
            1
          ],
          [
            15,
            2
          ],
          [
            19,
            3
          ],
          [
            16,
            3
          ],
          [
            20,
            3
          ],
          [
            10,
            3
          ],
          [
            14,
            3
          ]
        ],
        [
          [
            2,
            0
          ],
          [
            13,
            1
          ],
          [
            4,
            2
          ],
          [
            11,
            2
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
            9,
            2
          ],
          [
            17,
            2
          ],
          [
            6,
            2
          ],
          [
            3,
            2
          ],
          [
            8,
            1
          ],
          [
            15,
            2
          ],
          [
            19,
            3
          ],
          [
            16,
            3
          ],
          [
            10,
            3
          ],
          [
            20,
            3
          ],
          [
            14,
            3
          ]
        ],
        [
          [
            2,
            0
          ],
          [
            13,
            1
          ],
          [
            4,
            2
          ],
          [
            12,
            2
          ],
          [
            11,
            2
          ],
          [
            1,
            2
          ],
          [
            9,
            2
          ],
          [
            17,
            2
          ],
          [
            6,
            2
          ],
          [
            3,
            2
          ],
          [
            8,
            1
          ],
          [
            15,
            2
          ],
          [
            19,
            3
          ],
          [
            16,
            3
          ],
          [
            20,
            3
          ],
          [
            10,
            3
          ],
          [
            14,
            3
          ]
        ],
        [
          [
            2,
            0
          ],
          [
            13,
            1
          ],
          [
            4,
            2
          ],
          [
            12,
            2
          ],
          [
            11,
            2
          ],
          [
            1,
            2
          ],
          [
            9,
            2
          ],
          [
            17,
            2
          ],
          [
            6,
            2
          ],
          [
            3,
            2
          ],
          [
            8,
            1
          ],
          [
            15,
            2
          ],
          [
            19,
            3
          ],
          [
            16,
            3
          ],
          [
            10,
            3
          ],
          [
            20,
            3
          ],
          [
            14,
            3
          ]
        ]
      ],
      "explanation": "**Distractors:** passing `to_compile` to `_add_allocations` would treat the instructions as allocation directives: `\"ldc R0 0\".split(\":\")` gives a single field, so the book's `assert len(fields) == 2` fails (without the assertion, unpacking it into `lbl, num_words_text` raises `ValueError`). `alloc.split()` splits at whitespace: `array: 10` becomes `[\"array:\", \"10\"]`, so the label would be stored as `array:` with the colon, and `ldc R2 @array` (which looks up `array`) would fail with `Unknown label`. `labels[lbl] = num_words` stores the **size** of the array instead of its **address**: in the book's example `@array` would become 10 instead of 11. Address 10 holds the program's `hlt`, so the first `str R0 R2` would overwrite it with 0, and when the loop ends the VM would fetch op code 0 and fail with `Unknown op`. **Order and indentation:** `to_compile` must exist before `instructions`, and `instructions` before `base_of_data = len(instructions)`. `_find_labels` creates the dictionary that `_add_allocations` then extends in place (it returns nothing). The allocations must be added **before** `compiled`, because `_compile` resolves `@array` through `labels`; compiling first would fail with `Unknown label 'array'`. In `_add_allocations` everything inside the loop is at level 3, and `labels[lbl] = base_of_data` must come **before** `base_of_data += num_words`, otherwise each array would start after its own storage. **Why `len(instructions)`:** labels take no space, so the first free word is the number of instructions. In Figure 25.5 the eleven instructions occupy addresses 0–10, `array` starts at 11, and `ldc R2 @array` is assembled to `0b0202` *(Book, Sec. 25.4, pp. 251–252)*. **The rest of the book's code:** `DIVIDER = \".data\"` is a class attribute; `_split` does `split = lines.index(self.DIVIDER)` and `return lines[0:split], lines[split + 1:]` (the `+ 1` skips the `.data` line itself) inside `try`, with `except ValueError: return lines, []` when there is no data section. The left-out assertions check that a directive has exactly two fields, that the label is not already used, and that `base_of_data + num_words < RAM_LEN` (\"requires too much memory\"). **Design:** \"We don't have to make any changes to the virtual machine, which doesn't care if we think of a bunch of numbers as individuals or elements of an array\" *(p. 250)*; \"no other changes are needed to either compilation or execution\" *(p. 252)*. Arrays exist only as labels in the assembler; the reserved words are simply the zeros that `initialize` puts after the program."
    }
  ]
});
