package vm;

import java.util.Map;
import java.util.HashMap;

public class Architecture {
	
	public static final int NUM_REG = 4;     // number of registers
	public static final int RAM_LEN = 256;   // number of words in RAM
	
	public static final Map<String, Operation> OPS = new HashMap<String, Operation>();
	
	static {
		OPS.put("hlt", new Operation(0x1, "--"));
		OPS.put("ldc", new Operation(0x2, "rv"));
		OPS.put("ldr", new Operation(0x3, "rr"));
		OPS.put("cpy", new Operation(0x4, "rr"));
		OPS.put("str", new Operation(0x5, "rr"));
		OPS.put("add", new Operation(0x6, "rr"));
		OPS.put("sub", new Operation(0x7, "rr"));
		OPS.put("beq", new Operation(0x8, "rv"));
		OPS.put("bne", new Operation(0x9, "rv"));
		OPS.put("prr", new Operation(0xA, "r-"));
		OPS.put("prm", new Operation(0xB, "r-"));
	}
	
	public static final int OP_MASK = 0xFF;  // select a single byte
	public static final int OP_SHIFT = 8;    // shift up by one byte
	public static final int OP_WIDTH = 6;    // op width in characters when printing

}