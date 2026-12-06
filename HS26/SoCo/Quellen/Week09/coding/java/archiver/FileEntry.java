package archiver;

public class FileEntry {
	
	private String filename;
	private String hashCode;
	
	public FileEntry(String filename, String hashCode) {
		this.filename = filename;
		this.hashCode = hashCode;
	}
	
	public String getFilename() {
		return this.filename;
	}
	
	public String getHashCode() {
		return this.hashCode;
	}

}
