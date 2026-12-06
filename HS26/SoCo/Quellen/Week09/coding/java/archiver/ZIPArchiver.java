package archiver;

import java.util.List;

public class ZIPArchiver extends Archiver {

	public ZIPArchiver(String sourceDir) {
		super(sourceDir);
	}
	
	@Override
	public ZIPArchive backup() {
		return new ZIPArchive(this.sourcePath);
	}

	@Override
	protected void writeManifest(String timestamp, List<FileEntry> manifest) {
		throw new UnsupportedOperationException();
		
	}

	@Override
	protected void copyFiles(List<FileEntry> manifest) {
		throw new UnsupportedOperationException();
	}

}
