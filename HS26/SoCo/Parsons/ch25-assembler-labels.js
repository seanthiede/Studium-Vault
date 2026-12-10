QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 25: Assembler assemble and _find_labels (Python)",
  "chapter": "25",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "Reconstruct the main method `assemble` and the helper `_find_labels` of our `Assembler` from the lecture (`Week12/coding/assembler.py`; same as the book's version before arrays were added, Sec. 25.3). The helpers `_get_lines` (removes comments and blank lines, strips whitespace), `_is_label(line)` (returns `line.endswith(\":\")`), `_compile(instruction, labels)` and `_to_text(compiled)` exist. Shortened: the lecture's two lines `program = self._to_text(compiled)` and `return program` are merged into one, and the `assert` against duplicate labels in `_find_labels` is left out.",
      "description": [
        "`assemble(lines)` cleans up the source lines, then finds the address of every label, then keeps only the lines that are instructions, compiles each of them with the labels and returns the program as text; the methods appear in the order `assemble`, `_find_labels`",
        "`_find_labels(lines)` walks through the lines with a counter `loc` that holds the address the next instruction will get",
        "a label line (e.g. `loop:`) is stored in the result dictionary under its name **without the colon**, mapped to the current address; every other line takes up one word of memory and advances the address"
      ],
      "lines": [
        "if self._is_label(ln):",
        "label = ln[1:].strip()",
        "result = {}",
        "loc += 1",
        "for ln in lines:",
        "labels = self._find_labels(instructions)",
        "return result",
        "class Assembler:",
        "def assemble(self, lines):",
        "lines = self._get_lines(lines)",
        "instructions = [ln for ln in lines if not self._is_label(ln)]",
        "label = ln[:-1].strip()",
        "def _find_labels(self, lines):",
        "return self._to_text(compiled)",
        "labels = self._find_labels(lines)",
        "loc = 0",
        "compiled = [self._compile(instr, labels) for instr in instructions]",
        "result[label] = loc",
        "instructions = [ln for ln in lines if self._is_label(ln)]",
        "else:"
      ],
      "solutions": [
        [
          [8, 0],
          [9, 1],
          [10, 2],
          [15, 2],
          [11, 2],
          [17, 2],
          [14, 2],
          [13, 1],
          [3, 2],
          [16, 2],
          [5, 2],
          [1, 3],
          [12, 4],
          [18, 4],
          [20, 3],
          [4, 4],
          [7, 2]
        ],
        [
          [8, 0],
          [9, 1],
          [10, 2],
          [15, 2],
          [11, 2],
          [17, 2],
          [14, 2],
          [13, 1],
          [16, 2],
          [3, 2],
          [5, 2],
          [1, 3],
          [12, 4],
          [18, 4],
          [20, 3],
          [4, 4],
          [7, 2]
        ]
      ],
      "explanation": "**Distractors:** `label = ln[1:].strip()` cuts off the **first** character instead of the trailing colon: `loop:` would be stored as `oop:`, and `bne R2 loop` could not find its label. `ln[:-1]` drops the last character, i.e. the `:`. `instructions = [... if self._is_label(ln)]` lacks the `not`: it would keep only the labels, so `_compile` would get `loop:` and none of the real instructions. `labels = self._find_labels(instructions)` searches a list from which the labels have already been removed, so `labels` would always be empty and every label would be unknown (`_val` would fail with `Unknown label loop`); in the described order `instructions` does not even exist yet at that point. **Order and indentation:** `_compile` needs `labels`, so `labels` and `instructions` both come before `compiled`; the description puts the labels first, as the book does. `else:` belongs to `if self._is_label(ln):` (level 3), and `loc += 1` is only in the `else` branch, \"because labels don't take up space\" *(Book, Sec. 25.3, p. 249)*. If labels also advanced `loc`, every address after the first label would be off by one. `return result` is at level 2, after the loop. `result = {}` and `loc = 0` are independent, so both orders are accepted. **Example:** in the lecture's counting program `count.asm` (Week 12, slides 4–5), `loop:` follows two instructions (`ldc R0 0`, `ldc R1 3`), so `_find_labels` returns `{\"loop\": 2}` and `bne R2 loop` is assembled to `020209`: op code 9, R2, address 2 (compare Figure 25.4, p. 248). **Design:** the assembler goes over the lines twice: first to record every label's address, then to compile. That way a jump can also use a label that is defined further down (our wording, not from the book). *(Week12/coding/assembler.py:7–34; same code in the book, Sec. 25.3, p. 249, where jumps write the label as `@loop`.)*"
    }
  ]
});
