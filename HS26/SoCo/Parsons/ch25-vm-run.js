QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 25: VirtualMachine.run (Python)",
  "chapter": "25",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "Reconstruct the method `run` of our `VirtualMachine` from the lecture (`Week12/coding/vm.py`), shortened to five instructions. `self.fetch()` returns `[op, arg0, arg1]` and has already moved `self.ip` to the next instruction; `self.reg` holds the four registers and `self.ram` the memory. `OPS` maps each instruction name to a dictionary with its numeric `\"code\"`.",
      "description": [
        "`run` repeats fetching and executing instructions until the program halts: `hlt` stops the loop",
        "the instructions are handled in this order: `hlt`; `ldc R0 99` (R0 = 99); `ldr R0 R1` (R0 = memory[R1]); `str R0 R1` (memory[R1] = R0); `beq R0 99` (if R0 == 0, continue at address 99)",
        "any other op code makes an assertion fail with the op code in the message"
      ],
      "lines": [
        "assert False, f\"Unknown op {op:06x}\"",
        "self.ram[self.reg[arg1]] = self.reg[arg0]",
        "elif op == OPS[\"str\"][\"code\"]:",
        "elif op == OPS[\"ldr\"][\"code\"]:",
        "self.ip = arg1",
        "op, arg0, arg1 = self.fetch()",
        "def run(self):",
        "self.reg[arg0] = self.ram[arg1]",
        "self.ip = self.reg[arg1]",
        "self.ram[self.reg[arg0]] = self.reg[arg1]",
        "self.reg[arg0] = self.ram[self.reg[arg1]]",
        "running = True",
        "running = False",
        "else:",
        "self.reg[arg0] = arg1",
        "if self.reg[arg0] == 0:",
        "if op == OPS[\"hlt\"][\"code\"]:",
        "elif op == OPS[\"ldc\"][\"code\"]:",
        "while running:",
        "elif op == OPS[\"beq\"][\"code\"]:"
      ],
      "solution": [
        [7, 0],
        [12, 1],
        [19, 1],
        [6, 2],
        [17, 2],
        [13, 3],
        [18, 2],
        [15, 3],
        [4, 2],
        [11, 3],
        [3, 2],
        [2, 3],
        [20, 2],
        [16, 3],
        [5, 4],
        [14, 2],
        [1, 3]
      ],
      "explanation": "**Distractors:** `self.ram[arg1]` treats the second operand of `ldr` as an address, but its format is `rr`: `arg1` is a **register number**, and the address is the value in that register (`R0 = memory[R1]`), hence `self.ram[self.reg[arg1]]`. `self.ram[self.reg[arg0]] = self.reg[arg1]` swaps the roles for `str`: the book's `str R0 R1` \"stores the value of one register in the address held by another register\", `memory[R1] = R0` *(Book, Sec. 25.2, p. 246)*. `self.ip = self.reg[arg1]` jumps to the value of a register, but `beq` has format `rv`: the target is the constant `arg1` itself *(Table 25.1, p. 244)*. **Order:** `running` must exist before the `while` checks it; inside the loop the instruction is fetched before it is examined. The `if` for `hlt` comes first (it is the only line starting with `if op`), the `elif` branches follow in the order given by the description, and `else:` must be last. Inside `beq`, the inner `if` is at level 3 and the assignment at level 4: the jump happens only when the register is 0, which is how `if` statements of a program are implemented (\"conditional jump\", p. 246). **Design:** the fetch-execute loop is a multi-way `if`/`elif` chain on numeric op codes; `fetch` has already moved the IP on, so normal instructions simply continue with the next address and only jumps overwrite `self.ip`. `hlt` sets a flag instead of using `break`, so the loop condition expresses when the VM stops. The full `run` in `vm.py` also handles `cpy`, `add` (`self.reg[arg0] += self.reg[arg1]`), `sub`, `bne` (`!= 0`), `prr` (`print(self.prompt, self.reg[arg0])`) and `prm` (`print(self.prompt, self.ram[self.reg[arg0]])`), in the order of the op codes 1–11. *(Week12/coding/vm.py:23–52; the book shows the same method in pieces, Sec. 25.2, p. 246. In class (slide 6) we reassembled `vm.py` from a scrambled version, so expect exactly this code.)*"
    }
  ]
});
