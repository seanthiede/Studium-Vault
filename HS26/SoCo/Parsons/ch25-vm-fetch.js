QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 25: VirtualMachine initialize and fetch (Python)",
  "chapter": "25",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "Reconstruct the constructor and the methods `initialize` and `fetch` of our `VirtualMachine` from the lecture (`Week12/coding/vm.py`; identical to the book, Sec. 25.2). The constants `NUM_REG = 4`, `RAM_LEN = 256`, `OP_MASK = 0xFF` and `OP_SHIFT = 8` are imported; the attribute `self.prompt = \">>\"` set in the constructor (used by `prr` and `prm`) is left out. An instruction is one number: the op code in the lowest byte, then the first operand, then the second operand.",
      "description": [
        "the methods appear in the order constructor, `initialize`, `fetch`; the constructor sets up the VM by loading an empty program",
        "`initialize(program)` asserts that the program fits into memory, copies it to the start of a memory of `RAM_LEN` words (the rest is 0), then resets the instruction pointer and the registers (in this order)",
        "`fetch()` reads the word the instruction pointer refers to and moves the pointer to the next address; then it extracts the op code and the two operands byte by byte and returns them as a list"
      ],
      "lines": [
        "op = instruction | OP_MASK",
        "instruction >>= OP_SHIFT",
        "assert len(program) <= RAM_LEN, \"Program too long\"",
        "self.initialize([])",
        "instruction >>= OP_SHIFT",
        "instruction = self.ram[self.ip]",
        "arg1 = instruction & OP_MASK",
        "self.ip = 0",
        "arg0 = instruction & OP_MASK",
        "class VirtualMachine:",
        "def initialize(self, program):",
        "op = instruction & OP_MASK",
        "return [op, arg0, arg1]",
        "instruction <<= OP_SHIFT",
        "def fetch(self):",
        "self.initialize()",
        "self.ip += 1",
        "self.reg = [0] * NUM_REG",
        "self.ram = [program[i] if (i < len(program)) else 0 for i in range(RAM_LEN)]",
        "def __init__(self):"
      ],
      "solutions": [
        [
          [10, 0],
          [20, 1],
          [4, 2],
          [11, 1],
          [3, 2],
          [19, 2],
          [8, 2],
          [18, 2],
          [15, 1],
          [6, 2],
          [17, 2],
          [12, 2],
          [2, 2],
          [9, 2],
          [5, 2],
          [7, 2],
          [13, 2]
        ],
        [
          [10, 0],
          [20, 1],
          [4, 2],
          [11, 1],
          [3, 2],
          [19, 2],
          [8, 2],
          [18, 2],
          [15, 1],
          [6, 2],
          [17, 2],
          [12, 2],
          [5, 2],
          [9, 2],
          [2, 2],
          [7, 2],
          [13, 2]
        ]
      ],
      "explanation": "**Distractors:** `self.initialize()` without an argument: `TypeError: VirtualMachine.initialize() missing 1 required positional argument: 'program'`; the constructor passes an empty program `[]`. `instruction | OP_MASK` sets all 8 low bits instead of selecting them: every op code would be `0xFF` (255), which is no valid op code. A mask with `&` keeps only the bits that are 1 in `0xFF`, i.e. the lowest byte. `<<=` shifts the instruction **up** by a byte, so the same low byte (now 0) would be extracted again; `>>=` moves the next byte down into the lowest position (Figure 25.2 *(Book, Sec. 25.2, pp. 245–246)*). **Order:** the IP is moved on right after the instruction is read (fixed by the description); the book does this before decoding, so that jump instructions can later overwrite `self.ip`. Decoding is a strict chain: mask the op code, shift, mask `arg0`, shift, mask `arg1`. The two `instruction >>= OP_SHIFT` lines are interchangeable. `self.ram` uses `program` and `RAM_LEN`; the assertion comes first so that a too-long program is rejected before anything changes. **Design:** \"the VM's constructor calls initialize with an empty array [...] If an object has a method to reset or reinitialize itself, having its constructor use that method is a way to avoid duplicating code\" *(p. 245)*. Memory is a list of `RAM_LEN` = 256 words holding program **and** data (Week 12, slide 2), so every address fits into one byte; the IP starts at 0, which is part of the VM's Application Binary Interface *(Sec. 25.1, p. 243)*. \"We always unpack two operands regardless of whether the instructions have them or not, since this is what most hardware implementations would do\" *(p. 246)*. *(Week12/coding/vm.py:8–20, 55–63; same code in the book, Sec. 25.2, p. 245. In class (slide 6) we reassembled `vm.py` from a scrambled version, so expect exactly this code.)*"
    }
  ]
});
