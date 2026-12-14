package vm;

public class Operation {
	
	private int code;
	private String format;
	
    public Operation(int code, String format) {
    	this.code = code;
    	this.format = format;
    }
    
    public int getCode() {
    	return this.code;
    }
    
    public String getFormat() {
    	return this.format;
    }

}
