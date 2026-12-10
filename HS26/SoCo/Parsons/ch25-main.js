QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 25: The __main__ block of vm.py (Python)",
  "chapter": "25",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "Reconstruct the start and the end of `vm.py` from the lecture (`Week12/coding/vm.py`): the import of `sys` and the block that runs when the file is started as a program, e.g. `python vm.py count.mx -`. The class `VirtualMachine` (with `initialize(program)`, `run()` and `show(writer)`) is defined in between and is not part of the task. The input file contains one assembled instruction per line as 6 hexadecimal digits, e.g. `030102`, as written by `assembler.py`.",
      "description": [
        "the program checks that it got exactly two command-line arguments (input and output); for each of them, `-` means standard input or standard output and any other value is a file name; the input is opened before the output",
        "it reads all lines of the input, strips them, and converts every non-empty line from hexadecimal into an integer",
        "it then creates a virtual machine, loads the program, runs it, and finally writes the registers and memory to the output"
      ],
      "lines": [
        "reader = open(sys.argv[1], \"r\") if (sys.argv[1] != \"-\") else sys.stdin",
        "program = [int(ln, 16) for ln in lines if ln]",
        "vm.run()",
        "lines = [ln.strip() for ln in reader.readlines()]",
        "writer = open(sys.argv[2], \"w\") if (sys.argv[2] != \"-\") else sys.stdout",
        "vm.show(writer)",
        "if __name__ == \"__main__\":",
        "import sys",
        "vm = VirtualMachine()",
        "assert len(sys.argv) == 3, f\"Usage: {sys.argv[0]} input|- output|-\"",
        "vm = VirtualMachine(program)",
        "assert len(sys.argv) == 2, f\"Usage: {sys.argv[0]} input|- output|-\"",
        "program = [int(ln) for ln in lines if ln]",
        "vm.initialize(program)",
        "reader = open(sys.argv[1], \"w\") if (sys.argv[1] != \"-\") else sys.stdin"
      ],
      "solution": [
        [8, 0],
        [7, 0],
        [10, 1],
        [1, 1],
        [5, 1],
        [4, 1],
        [2, 1],
        [9, 1],
        [14, 1],
        [3, 1],
        [6, 1]
      ],
      "explanation": "**Distractors:** `len(sys.argv) == 2` forgets that `sys.argv[0]` is the name of the script (the usage message itself prints it), so two arguments give a list of length 3. Opening the input with `\"w\"` would truncate the program file to zero length, and `reader.readlines()` would then fail with `io.UnsupportedOperation: not readable`. `int(ln)` parses decimal: `030102` would silently become the wrong number 30102, and `00000a` (`prr R0`) raises `ValueError: invalid literal for int() with base 10`; the assembler wrote the words in hexadecimal (`f\"{op:06x}\"` in `_to_text`), so they must be read back with base 16. `VirtualMachine(program)` raises `TypeError`: the constructor takes no program. It calls `self.initialize([])` to set up an empty machine, and the real program is loaded with `initialize(program)` afterwards *(Book, Sec. 25.2, p. 245)*. **Order and indentation:** `import sys` at level 0 comes first, everything else is inside `if __name__ == \"__main__\":` at level 1. The assertion comes before `sys.argv[1]` and `sys.argv[2]` are used; the lines are stripped before `if ln` drops the empty ones (a line with only `\\n` would otherwise be kept and `int(\"\\n\", 16)` would fail); `show` comes after `run`, so it writes the **final** state of registers and memory. **The assembler's `__main__` block** in `assembler.py` starts the same way (same assertion, `reader`, `writer`), then does `lines = reader.readlines()`, `program = assembler.assemble(lines)` and `for instruction in program: print(instruction, file=writer)`. So the two scripts form a pipeline: `python assembler.py count.asm count.mx` writes the hex words, and `python vm.py count.mx -` prints `>> 0`, `>> 1`, `>> 2` followed by the dump from `show` (checked by running the lecture code).\n\n> Our observation (not from the slides or the book): because `-` stands for standard input/output, the two steps can also be chained without a file, `python assembler.py count.asm - | python vm.py - -`.\n\n*(Week12/coding/vm.py:1, 85–95; assembler.py:82–90. The book does not print these blocks.)*"
    }
  ]
});
