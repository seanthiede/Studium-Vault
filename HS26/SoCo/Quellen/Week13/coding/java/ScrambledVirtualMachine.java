this.instructionPointer++;		
instruction >>= Architecture.OP_SHIFT;
int arg1 = instruction & Architecture.OP_MASK;
return new int[] { op, arg0, arg1 };
int arg0 = instruction & Architecture.OP_MASK;
int instruction = this.ram[this.instructionPointer];
int op = instruction & Architecture.OP_MASK;
instruction >>= Architecture.OP_SHIFT;



StringBuilder output = new StringBuilder(String.format("%06x: ", base));
int base = 0;		
int top = 0;
// Show memory
}
// Show registers
while (base <= top) {
for (int i = 0; i < this.registers.length; i++) {
top = i;
writer.write(String.format("R%06x = %06x%n", i, this.registers[i]));
if (ram[i] != 0) {
}
// How much memory to show
for (int i = 0; i < ram.length; i++) {
base += COLUMNS;			
}
output.append(String.format("  %06x", this.ram[base + i]));
}
for (int i = 0; i < COLUMNS; i++) {
writer.write(output.toString() + "\n");
}



Arrays.fill(this.registers, 0);
if (program.length < Architecture.RAM_LEN) {
this.instructionPointer = 0;
assert program.length <= Architecture.RAM_LEN : "Program too long";
System.arraycopy(program, 0, this.ram, 0, program.length);
Arrays.fill(this.ram, program.length, this.ram.length, 0);
}
		
	
	
this.instructionPointer = arg1;
assert false : "Unknown opcode: " + op;
int arg0 = result[1];
while (running) {
boolean running = true;
} else if (op == Architecture.OPS.get("ldr").getCode()) {
this.registers[arg0] = this.registers[arg1];
} else if (op == Architecture.OPS.get("bne").getCode()) {
int[] result = this.fetch();
running = false;
}
if (op == Architecture.OPS.get("hlt").getCode()) {
int op = result[0];
} else if (op == Architecture.OPS.get("cpy").getCode()) {
this.registers[arg0] = arg1;
this.registers[arg0] -= this.registers[arg1];
if (this.registers[arg0] != 0) {
int arg1 = result[2];
}
this.registers[arg0] = this.ram[this.registers[arg1]];
} else if (op == Architecture.OPS.get("ldc").getCode()) {
System.out.println(this.prompt + " " + this.ram[this.registers[arg0]]);
this.ram[registers[arg1]] = this.registers[arg0];			
} else if (op == Architecture.OPS.get("str").getCode()) {
} else if (op == Architecture.OPS.get("prr").getCode()) {
}
} else if (op == Architecture.OPS.get("add").getCode()) {
this.instructionPointer = arg1;
if (this.registers[arg0] == 0) {
} else if (op == Architecture.OPS.get("beq").getCode()) {
System.out.println(this.prompt + " " + this.registers[arg0]);
this.registers[arg0] += this.registers[arg1];
}
} else if (op == Architecture.OPS.get("sub").getCode()) {
} else {			
} else if (op == Architecture.OPS.get("prm").getCode()) {