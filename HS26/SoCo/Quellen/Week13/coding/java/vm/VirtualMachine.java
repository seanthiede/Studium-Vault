package vm;

import java.io.FileReader;
import java.io.FileWriter;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStreamWriter;
import java.io.Reader;
import java.io.Writer;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Scanner;

public class VirtualMachine {

	private final String prompt = ">>";
	private final int COLUMNS = 4;

	private int[] ram;
	private int[] registers;
	private int instructionPointer;

	public VirtualMachine() {
		this.ram = new int[Architecture.RAM_LEN];
		this.registers = new int[Architecture.NUM_REG];
		this.initialize(new int[0]);
	}

	public void initialize(int[] program) {
		assert program.length <= Architecture.RAM_LEN : "Program too long";
		System.arraycopy(program, 0, this.ram, 0, program.length);
		if (program.length < Architecture.RAM_LEN) {
			Arrays.fill(this.ram, program.length, this.ram.length, 0);
		}
		this.instructionPointer = 0;
		Arrays.fill(this.registers, 0);
	}

	public void run() {
		boolean running = true;

		while (running) {
			int[] result = this.fetch();
			int op = result[0];
			int arg0 = result[1];
			int arg1 = result[2];

			if (op == Architecture.OPS.get("hlt").getCode()) {
				running = false;
			} else if (op == Architecture.OPS.get("ldc").getCode()) {
				this.registers[arg0] = arg1;
			} else if (op == Architecture.OPS.get("ldr").getCode()) {
				this.registers[arg0] = this.ram[this.registers[arg1]];
			} else if (op == Architecture.OPS.get("cpy").getCode()) {
				this.registers[arg0] = this.registers[arg1];
			} else if (op == Architecture.OPS.get("str").getCode()) {
				this.ram[registers[arg1]] = this.registers[arg0];
			} else if (op == Architecture.OPS.get("add").getCode()) {
				this.registers[arg0] += this.registers[arg1];
			} else if (op == Architecture.OPS.get("sub").getCode()) {
				this.registers[arg0] -= this.registers[arg1];
			} else if (op == Architecture.OPS.get("beq").getCode()) {
				if (this.registers[arg0] == 0) {
					this.instructionPointer = arg1;
				}
			} else if (op == Architecture.OPS.get("bne").getCode()) {
				if (this.registers[arg0] != 0) {
					this.instructionPointer = arg1;
				}
			} else if (op == Architecture.OPS.get("prr").getCode()) {
				System.out.println(this.prompt + " " + this.registers[arg0]);
			} else if (op == Architecture.OPS.get("prm").getCode()) {
				System.out.println(this.prompt + " " + this.ram[this.registers[arg0]]);
			} else {
				assert false : "Unknown opcode: " + op;
			}
		}
	}

	public int[] fetch() {
		int instruction = this.ram[this.instructionPointer];
		this.instructionPointer++;		
		int op = instruction & Architecture.OP_MASK;
		instruction >>= Architecture.OP_SHIFT;
		int arg0 = instruction & Architecture.OP_MASK;
		instruction >>= Architecture.OP_SHIFT;
		int arg1 = instruction & Architecture.OP_MASK;
		return new int[] { op, arg0, arg1 };
	}

	public void show(Writer writer) throws IOException {
		// Show registers
		for (int i = 0; i < this.registers.length; i++) {
			writer.write(String.format("R%06x = %06x%n", i, this.registers[i]));
		}

		// How much memory to show
		int top = 0;
		for (int i = 0; i < ram.length; i++) {
			if (ram[i] != 0) {
				top = i;
			}
		}

		// Show memory
		int base = 0;
		while (base <= top) {
			StringBuilder output = new StringBuilder(String.format("%06x: ", base));
			for (int i = 0; i < COLUMNS; i++) {
				output.append(String.format("  %06x", this.ram[base + i]));
			}
			writer.write(output.toString() + "\n");
			base += COLUMNS;
		}
	}

	public static void main(String[] args) throws IOException {
		assert args.length == 2 : "Usage: java VirtualMachine input|- output|-";

		Reader reader;
		if (args[0].equals("-")) {
			reader = new InputStreamReader(System.in);
		} else {
			reader = new FileReader(args[0]);
		}

		Writer writer;
		if (args[1].equals("-")) {
			writer = new OutputStreamWriter(System.out);
		} else {
			writer = new FileWriter(args[1]);
		}

		
		Scanner scanner = new Scanner(reader);
		List<Integer> programList = new ArrayList<Integer>();
		while (scanner.hasNextLine()) {
			String line = scanner.nextLine().trim();
			if (!line.isEmpty()) {
				programList.add(Integer.parseInt(line, 16));
			}
		}
		scanner.close();
		
		int[] program;
		program = new int[programList.size()];
		for (int i = 0; i < programList.size(); i++) {
			program[i] = programList.get(i);
		}

		VirtualMachine vm = new VirtualMachine();
		vm.initialize(program);
		vm.run();
		vm.show(writer);
		writer.close();
	}
}