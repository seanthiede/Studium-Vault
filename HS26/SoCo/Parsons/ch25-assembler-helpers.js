QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 25: Assembler _get_lines, _reg and _val (Python)",
  "chapter": "25",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "In the following, you have scrambled lines of code for a Python program that:",
      "description": [
        "defines the helper methods `_get_lines`, `_reg` and `_val` of our `Assembler`; they are shown without the surrounding class, so each `def` is at indentation level 0"
      ],
      "lines": [
        "def _reg(self, token):",
        "lines = [ln for ln in lines if not self._is_comment(ln)]",
        "lines = [ln for ln in lines if len(ln) > 0]",
        "r_number = int(token[1:])",
        "assert 0 <= r_number < NUM_REG, f\"Illegal register {token}\"",
        "def _val(self, token, labels):",
        "return labels[lbl]",
        "lines = [ln.strip() for ln in lines]",
        "assert 0 <= r_number <= NUM_REG, f\"Illegal register {token}\"",
        "try:",
        "lbl = token",
        "return lines",
        "lbl = token[1:]",
        "except ValueError:",
        "except TypeError:",
        "assert lbl in labels, f\"Unknown label {token}\"",
        "return r_number",
        "assert token[0] == \"R\", f\"Register {token} does not start with R\"",
        "def _get_lines(self, lines):",
        "return int(token)"
      ],
      "solutions": [
        [
          [
            19,
            0
          ],
          [
            8,
            1
          ],
          [
            3,
            1
          ],
          [
            2,
            1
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
            18,
            1
          ],
          [
            4,
            1
          ],
          [
            5,
            1
          ],
          [
            17,
            1
          ],
          [
            6,
            0
          ],
          [
            10,
            1
          ],
          [
            20,
            2
          ],
          [
            14,
            1
          ],
          [
            11,
            2
          ],
          [
            16,
            2
          ],
          [
            7,
            2
          ]
        ],
        [
          [
            19,
            0
          ],
          [
            8,
            1
          ],
          [
            2,
            1
          ],
          [
            3,
            1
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
            18,
            1
          ],
          [
            4,
            1
          ],
          [
            5,
            1
          ],
          [
            17,
            1
          ],
          [
            6,
            0
          ],
          [
            10,
            1
          ],
          [
            20,
            2
          ],
          [
            14,
            1
          ],
          [
            11,
            2
          ],
          [
            16,
            2
          ],
          [
            7,
            2
          ]
        ]
      ],
      "explanation": "**Distractors:** `0 <= r_number <= NUM_REG` would accept `R4`, but with `NUM_REG = 4` the registers are `R0` to `R3` and the VM's list `self.reg` has only the indices 0–3, so `ldc R4 1` would be assembled and then crash the VM with `IndexError`; the upper bound is exclusive, as in `range(NUM_REG)`. `except TypeError:` catches the wrong exception: `int(\"loop\")` raises `ValueError` (the argument has the right type, `str`, but a value that is not a number), so a label would not be caught and the assembler would crash on `bne R2 loop`. `lbl = token[1:]` is the book's version, where jump targets are written `@loop` and the `@` has to be cut off. In the lecture's code the label is written `loop`, so `[1:]` would look up `oop` and the assertion would fail with `Unknown label loop`. **Order and indentation:** in `_get_lines`, stripping must come first: otherwise a line of spaces would survive the `len(ln) > 0` filter, and an indented comment `  # ...` would not start with `#`. The two filters are independent, so both orders are accepted; each line reassigns `lines`, a small pipeline of list comprehensions. In `_reg`, the first assertion guards the conversion, which uses `token[1:]` (everything after the `R`); the range check needs `r_number`. In `_val`, `return int(token)` is inside `try` (level 2), `except ValueError:` is at level 1, and the label lookup is in the `except` block (level 2). **Book vs. lecture:** the book checks first and converts afterwards: `if token[0] != \"@\": return int(token)`, then `lbl = token[1:]` *(Book, Sec. 25.3, p. 250)*. The lecture version simply tries the conversion and treats a failure as a label. `_get_lines` and `_reg` are not printed in the book.\n\n> Our observations (not from the slides or the book): without the `@` marker, a label whose name is a number (e.g. `12:`) could never be used as a target, because `int(\"12\")` succeeds; with `@` the syntax alone tells the two cases apart. Neither version checks that a constant fits into one byte, although the book notes that constants have to fit in one byte *(Sec. 25.1, p. 244)*: `ldc R0 300` is assembled, but the VM's `fetch` only keeps the lowest byte, `300 & 0xFF = 44`.\n\n*(Week12/coding/assembler.py:15–19, 65–77.)*"
    }
  ]
});
