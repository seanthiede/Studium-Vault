package archiver;

import java.io.FileWriter;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

public class LocalArchiver extends Archiver {
	
	private Path backupPath;

	public LocalArchiver(String sourceDir, String backupDir) {
		super(sourceDir);
		this.backupPath = Paths.get(backupDir);
		if (!Files.exists(this.backupPath)) {
			try {
				Files.createDirectories(this.backupPath);
			} catch (IOException e) {
				e.printStackTrace();
			}
		}
		else {
			assert Files.isDirectory(this.backupPath) : this.backupPath  +  " is not a directory";
		}
	}

	@Override
	protected void writeManifest(String timestamp, List<FileEntry> manifest) {
		Path manifestFile = this.backupPath.resolve(timestamp + ".csv");
		try {
			FileWriter writer = new FileWriter(manifestFile.toFile());
			writer.write("filename,hashcode\n");
			for (FileEntry entry: manifest) {
				writer.write(entry.getFilename() + "," + entry.getHashCode() + "\n");
			}
			writer.close();
		} catch (IOException e) {
			e.printStackTrace();
		}
		
	}

	@Override
	protected void copyFiles(List<FileEntry> manifest) {
		for (FileEntry entry: manifest) {
			Path filePath = this.sourcePath.resolve(entry.getFilename());
			Path backupFilePath = this.backupPath.resolve(entry.getHashCode() + ".bck");
			if (!Files.exists(backupFilePath)) {
				try {
					Files.copy(filePath, backupFilePath);
				} catch (IOException e) {
					e.printStackTrace();
				}
			}
		}
	}

}
