package archiver;

public class Main {

	public static void main(String[] args) {
		assert args.length == 2 : "Usage: java archiver.Main <source_dir> <backup_dir>";
		String sourceFolder = args[0];
		String backupFolder = args[1];
		Archiver archiver = new LocalArchiver(sourceFolder, backupFolder);
		archiver.backup();
	}

}
