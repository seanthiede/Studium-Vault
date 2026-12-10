QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 25: VirtualMachine.run with add, sub, bne, prr and prm (Python)",
  "chapter": "25",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "Reconstruct the method `run` of our `VirtualMachine` from the lecture (`Week12/coding/vm.py`), this time with the branches that the other `run` problem leaves out. `self.fetch()` returns `[op, arg0, arg1]` and has already moved `self.ip` to the next instruction; `self.reg` holds the registers, `self.ram` the memory and `self.prompt` the string `\">>\"`. `OPS` maps each instruction name to a dictionary with its numeric `\"code\"`. Shortened: the branches for `ldc`, `ldr`, `cpy`, `str` and `beq` and the final `else` with the assertion are left out.",
      "description": [
        "`run` fetches and executes instructions in a loop until `hlt` sets the loop flag to false",
        "the instructions are handled in the order of their op codes: `hlt`; `add R0 R1` (R0 = R0 + R1); `sub R0 R1` (R0 = R0 - R1); `bne R0 99` (if R0 != 0, continue at address 99)",
        "then `prr R0` prints the prompt and the value in the register, and `prm R0` prints the prompt and the memory word whose address is in the register"
      ],
      "lines": [
        "self.reg[arg1] -= self.reg[arg0]",
        "elif op == OPS[\"prm\"][\"code\"]:",
        "if self.reg[arg0] != 0:",
        "if self.reg[arg0] == 0:",
        "self.reg[arg0] += self.reg[arg1]",
        "elif op == OPS[\"add\"][\"code\"]:",
        "print(self.prompt, self.ram[arg0])",
        "op, arg0, arg1 = self.fetch()",
        "print(self.prompt, self.reg[arg0])",
        "def run(self):",
        "self.reg[arg0] -= self.reg[arg1]",
        "running = False",
        "print(self.prompt, self.ram[self.reg[arg0]])",
        "elif op == OPS[\"sub\"][\"code\"]:",
        "elif op == OPS[\"prr\"][\"code\"]:",
        "while running:",
        "running = True",
        "self.ip = arg1",
        "if op == OPS[\"hlt\"][\"code\"]:",
        "elif op == OPS[\"bne\"][\"code\"]:"
      ],
      "solution": [
        [10, 0],
        [17, 1],
        [16, 1],
        [8, 2],
        [19, 2],
        [12, 3],
        [6, 2],
        [5, 3],
        [14, 2],
        [11, 3],
        [20, 2],
        [3, 3],
        [18, 4],
        [15, 2],
        [9, 3],
        [2, 2],
        [13, 3]
      ],
      "explanation": "**Distractors:** `self.reg[arg1] -= self.reg[arg0]` swaps the operands. `sub R0 R1` means R0 = R0 - R1 (Table 25.1, *Book, Sec. 25.1, p. 244*): the first operand is both the left operand and the destination, as with `add`. In `count.asm`, `cpy R2 R1` / `sub R2 R0` compute limit minus index in R2; with the swapped line R0 (the loop index) would be changed instead, R2 would stay 3, and `bne R2 loop` would jump back forever. `if self.reg[arg0] == 0:` is the condition of `beq` (branch if equal to zero); `bne` jumps if the register is **not** 0. With `== 0`, `count.asm` would print `>> 0` and then halt, because after the first round R2 = 2. `self.ram[arg0]` uses the register **number** as the address: `prm R0` means `print(memory[R0])`, i.e. the address is the **value** stored in R0, hence `self.ram[self.reg[arg0]]`; the wrong line would always print one of the words at addresses 0–3, which hold the program's first instructions. **Order and indentation:** the instruction is fetched (level 2) before it is examined; the `if` for `hlt` is the only line starting with `if op`; the `elif`s follow the op codes 1, 6, 7, 9, 10, 11 (description). In `bne`, the inner `if` is at level 3 and the jump at level 4: \"jumping to a fixed address if the value in a register is zero\" (`beq`) \"is how we implement if\" *(Sec. 25.2, p. 246)*; `bne` is its mirror image and closes the loop in `count.asm`. **Design:** there are no memory-to-memory operations, \"everything happens in or through registers\" *(Sec. 25.1, p. 243)*, so `add` and `sub` only combine two registers; adding 1 to R0 takes two instructions (`ldc R2 1`, `add R0 R2`) *(Sec. 25.3, p. 247)*. `prr`/`prm` print `self.prompt` (`>>`) in front of the value, which the book introduces as \"a prompt for output\" *(p. 245)*; the lecture run of `count.asm` prints `>> 0`, `>> 1`, `>> 2`. The full method handles all eleven op codes in order `hlt, ldc, ldr, cpy, str, add, sub, beq, bne, prr, prm` and ends with `else: assert False, f\"Unknown op {op:06x}\"`; without that `else` an unknown op code would be skipped silently (see the problem *Ch. 25: VirtualMachine.run*). *(Week12/coding/vm.py:23–52.)*"
    }
  ]
});
