package archiver;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

public abstract class Archiver {
	
	protected Path sourcePath;
	
	public Archiver(String sourceDir) {
		this.sourcePath = Paths.get(sourceDir);
		assert Files.exists(this.sourcePath): "source directory " + sourceDir + " does not exist";
	}
	
	public List<FileEntry> backup() {
		List<FileEntry> manifest = FileHasher.hashAll(this.sourcePath);
		String timestamp = Archiver.currentTime();
		this.writeManifest(timestamp, manifest);
		this.copyFiles(manifest);
		return manifest;
	}
	
	
    private static String currentTime() {
      return String.valueOf(System.currentTimeMillis() * 1000).substring(0, 10);
    }
    
    
    protected abstract void writeManifest(String timestamp, List<FileEntry> manifest);

    protected abstract void copyFiles(List<FileEntry> manifest);

}
