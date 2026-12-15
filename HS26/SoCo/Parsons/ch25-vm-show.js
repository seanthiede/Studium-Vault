QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 25: VirtualMachine.show (Python)",
  "chapter": "25",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "In the following, you have scrambled lines of code for a Python program that:",
      "description": [
        "defines a constant `COLUMNS` and the method `show` of our `VirtualMachine`, which writes the registers and then the used part of the memory, `COLUMNS` words per row"
      ],
      "lines": [
        "print(f\"R{i:06x} = {r:06x}\", file=writer)",
        "while base < top:",
        "while base <= top:",
        "class VirtualMachine:",
        "for i in range(COLUMNS):",
        "base += COLUMNS",
        "for (i, r) in enumerate(self.reg):",
        "print(output, file=writer)",
        "COLUMNS = 4",
        "base = 0",
        "def show(self, writer):",
        "top = max(i for (i, m) in enumerate(self.ram) if m != 0)",
        "top = max(self.ram)",
        "base += 1",
        "output += f\"  {self.ram[base + i]:06x}\"",
        "output = f\"{base:06x}: \"",
        "output += f\"  {self.ram[i]:06x}\""
      ],
      "solutions": [
        [
          [
            9,
            0
          ],
          [
            4,
            0
          ],
          [
            11,
            1
          ],
          [
            7,
            2
          ],
          [
            1,
            3
          ],
          [
            12,
            2
          ],
          [
            10,
            2
          ],
          [
            3,
            2
          ],
          [
            16,
            3
          ],
          [
            5,
            3
          ],
          [
            15,
            4
          ],
          [
            8,
            3
          ],
          [
            6,
            3
          ]
        ],
        [
          [
            9,
            0
          ],
          [
            4,
            0
          ],
          [
            11,
            1
          ],
          [
            7,
            2
          ],
          [
            1,
            3
          ],
          [
            12,
            2
          ],
          [
            10,
            2
          ],
          [
            3,
            2
          ],
          [
            16,
            3
          ],
          [
            5,
            3
          ],
          [
            15,
            4
          ],
          [
            6,
            3
          ],
          [
            8,
            3
          ]
        ],
        [
          [
            9,
            0
          ],
          [
            4,
            0
          ],
          [
            11,
            1
          ],
          [
            7,
            2
          ],
          [
            1,
            3
          ],
          [
            10,
            2
          ],
          [
            12,
            2
          ],
          [
            3,
            2
          ],
          [
            16,
            3
          ],
          [
            5,
            3
          ],
          [
            15,
            4
          ],
          [
            8,
            3
          ],
          [
            6,
            3
          ]
        ],
        [
          [
            9,
            0
          ],
          [
            4,
            0
          ],
          [
            11,
            1
          ],
          [
            7,
            2
          ],
          [
            1,
            3
          ],
          [
            10,
            2
          ],
          [
            12,
            2
          ],
          [
            3,
            2
          ],
          [
            16,
            3
          ],
          [
            5,
            3
          ],
          [
            15,
            4
          ],
          [
            6,
            3
          ],
          [
            8,
            3
          ]
        ]
      ],
      "explanation": "**Distractors:** `while base < top:` stops one row too early whenever `top` is itself the first address of a row. In the lecture's counting program `count.asm`, the last non-zero word is `hlt` (`000001`) at address 8, so `top = 8`; with `<` the row `000008:` would never be written and the `hlt` would be missing from the dump. `top = max(self.ram)` takes the largest **value** in memory instead of the highest **address** holding a non-zero value: for `count.asm` that is `0x030102` (196,866), so the loop would run past the end of memory and fail with `IndexError` at address 256. `output += f\"  {self.ram[i]:06x}\"` ignores `base`: every row would repeat the words at addresses 0–3. `base += 1` makes the rows overlap: each row starts only one word after the previous one but still shows four words, so most words would appear four times. **Order and indentation:** registers come before memory (description). `top` and `base = 0` are independent, so both orders are accepted, but both must come before the `while`. Inside the `while` (level 3), `output` must first be created with the row address before the inner `for` appends to it (level 4); `print(output, file=writer)` is at level 3, after the inner loop (at level 4 every half-built row would be printed); `base += COLUMNS` comes at the end of the row (before or after the `print`). **Output** of the lecture code for `count.asm` (after the program printed `>> 0`, `>> 1`, `>> 2`):\n```\nR000000 = 000003\nR000001 = 000003\nR000002 = 000000\nR000003 = 000000\n000000:   000002  030102  00000a  010202\n000004:   020006  010204  000207  020209\n000008:   000001  000000  000000  000000\n```\nThe register number is formatted with `06x` too, which is why `R0` appears as `R000000` (lecture comment: \"06 -> prepad if less than 6 digits ; x expect hexadecimal\"). `top` uses a generator expression over `enumerate(self.ram)`: `max` of all indices whose word is not 0.\n\n**Design** (our observations, not from the book): writing only up to the last non-zero word keeps the dump short, since most of the 256 words are 0. Because `RAM_LEN` = 256 is a multiple of `COLUMNS` = 4, `base + i` never goes past address 255. If memory is entirely 0, `max` gets an empty sequence and raises `ValueError`, so `show` assumes a program has been loaded. `show` takes a `writer` instead of printing to `sys.stdout` directly, so the `__main__` block can pass a file or `sys.stdout`; the same pattern as `save(writer, thing)` in Ch. 16. *(Week12/coding/vm.py:4, 66–82. The book prints such dumps after its example programs (Sec. 25.3, p. 250; Sec. 25.4, p. 252) but does not list the code of `show`.)*"
    }
  ]
});
