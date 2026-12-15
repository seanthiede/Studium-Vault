QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 25: Assembler _compile and _combine (Python)",
  "chapter": "25",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "In the following, you have scrambled lines of code for a Python program that:",
      "description": [
        "defines the method `_compile` of our `Assembler`, which turns one assembly instruction into a number",
        "defines the helper `_combine`, which packs the op code and the operands into that number"
      ],
      "lines": [
        "result |= a",
        "fmt, code = OPS[op][\"fmt\"], OPS[op][\"code\"]",
        "args = tokens[1]",
        "def _combine(self, *args):",
        "return self._combine(self._val(args[1], labels), self._reg(args[0]), code)",
        "tokens = instruction.split()",
        "def _compile(self, instruction, labels):",
        "for a in args:",
        "return self._combine(code, self._reg(args[0]), self._reg(args[1]))",
        "elif fmt == \"rr\":",
        "op = tokens[0]",
        "return result",
        "class Assembler:",
        "if fmt == \"--\":",
        "result <<= OP_SHIFT",
        "args = tokens[1:]",
        "return self._combine(self._reg(args[1]), self._reg(args[0]), code)",
        "elif fmt == \"rv\":",
        "result = 0",
        "return self._combine(code)"
      ],
      "solutions": [
        [
          [
            13,
            0
          ],
          [
            7,
            1
          ],
          [
            6,
            2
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
            2,
            2
          ],
          [
            14,
            2
          ],
          [
            20,
            3
          ],
          [
            10,
            2
          ],
          [
            17,
            3
          ],
          [
            18,
            2
          ],
          [
            5,
            3
          ],
          [
            4,
            1
          ],
          [
            19,
            2
          ],
          [
            8,
            2
          ],
          [
            15,
            3
          ],
          [
            1,
            3
          ],
          [
            12,
            2
          ]
        ],
        [
          [
            13,
            0
          ],
          [
            7,
            1
          ],
          [
            6,
            2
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
            2,
            2
          ],
          [
            14,
            2
          ],
          [
            20,
            3
          ],
          [
            18,
            2
          ],
          [
            5,
            3
          ],
          [
            10,
            2
          ],
          [
            17,
            3
          ],
          [
            4,
            1
          ],
          [
            19,
            2
          ],
          [
            8,
            2
          ],
          [
            15,
            3
          ],
          [
            1,
            3
          ],
          [
            12,
            2
          ]
        ],
        [
          [
            13,
            0
          ],
          [
            7,
            1
          ],
          [
            6,
            2
          ],
          [
            16,
            2
          ],
          [
            11,
            2
          ],
          [
            2,
            2
          ],
          [
            14,
            2
          ],
          [
            20,
            3
          ],
          [
            10,
            2
          ],
          [
            17,
            3
          ],
          [
            18,
            2
          ],
          [
            5,
            3
          ],
          [
            4,
            1
          ],
          [
            19,
            2
          ],
          [
            8,
            2
          ],
          [
            15,
            3
          ],
          [
            1,
            3
          ],
          [
            12,
            2
          ]
        ],
        [
          [
            13,
            0
          ],
          [
            7,
            1
          ],
          [
            6,
            2
          ],
          [
            16,
            2
          ],
          [
            11,
            2
          ],
          [
            2,
            2
          ],
          [
            14,
            2
          ],
          [
            20,
            3
          ],
          [
            18,
            2
          ],
          [
            5,
            3
          ],
          [
            10,
            2
          ],
          [
            17,
            3
          ],
          [
            4,
            1
          ],
          [
            19,
            2
          ],
          [
            8,
            2
          ],
          [
            15,
            3
          ],
          [
            1,
            3
          ],
          [
            12,
            2
          ]
        ]
      ],
      "explanation": "**Distractors:** `self._combine(code, self._reg(args[0]), self._reg(args[1]))` lists the parts in reading order. Because `_combine` shifts everything it already has up by one byte for each new argument, the **last** argument ends up in the lowest byte. With this line `add R0 R2` would become `0x060002`, and the VM would read op code 2 (`ldc`) with operands 0 and 6, i.e. `ldc R0 6`. The correct call passes the parts in reverse: second operand, first operand, op code, giving `0x020006`, which is exactly the word next to `add R0 R2` on the lecture slide, whose columns are labelled arg1 | arg0 | op code (Week 12, slide 5; also *Book, Sec. 25.3, p. 250*). `args = tokens[1]` makes `args` the string `\"R0\"` instead of the list `[\"R0\", \"R2\"]`, so `args[0]` would be `\"R\"` and `args[1]` would be `\"0\"`; the slice `tokens[1:]` keeps all operands as a list. **Order and indentation:** `tokens` → `op` → `args` → `fmt, code`: `fmt, code` needs `op`, both need `tokens`; `op` and `args` are accepted in either order (the lecture writes them as two lines, the book as one: `op, args = tokens[0], tokens[1:]`). `if fmt == \"--\":` must be the first branch (only the first one can be `if`); the two `elif` branches are accepted in either order. Each `return` is at level 3 under its condition: `--` has no operands, `rr` has two registers, `rv` a register and a value (`ldc R0 99`, `bne R2 loop`). In `_combine`, `result = 0` comes first, and inside the loop the shift must come **before** the `|=`: shifting after the OR would leave the lowest byte 0, so no instruction would have a valid op code. Shifting right (`>>=`) instead would be the VM's `fetch` direction and would push every earlier byte out. `return result` is at level 2, after the loop. **Design:** \"Combining op codes and operands into a single value is the reverse of the unpacking done by the virtual machine\" *(Book, Sec. 25.3, p. 250)*: the VM masks the lowest byte with `& OP_MASK` and then shifts right, the assembler shifts left and inserts with `|`. *(Week12/coding/assembler.py:39–63. Same logic as the book, Sec. 25.3, pp. 249–250; differences in the book: `op, args` on one line, labels written as `@loop`, and the `return` statements spread over several lines.)*"
    }
  ]
});
