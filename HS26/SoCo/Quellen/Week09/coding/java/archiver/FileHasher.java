package archiver;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Stream;

import org.apache.commons.codec.binary.Hex;

public class FileHasher {
	
	private static final int HASH_LEN = 16;
	
	public static List<FileEntry> hashAll(Path root){
		List<FileEntry> result = new ArrayList<FileEntry>();
		try {
			Stream<Path> paths = Files.walk(root);
			List<Path> files = paths.filter(path -> Files.isRegularFile(path)).toList();
			for (Path file: files) {
				String relativePath = root.relativize(file).toString();
				String hashCode = FileHasher.hashFile(file);
				result.add(new FileEntry(relativePath, hashCode));
			}
			paths.close();
		} catch (IOException e) {
			e.printStackTrace();
		}
		return result;
	}
	
	public static String hashFile(Path file) {
		assert Files.exists(file): "File not found " + file.toString();
		try {
			byte[] data = Files.readAllBytes(file);
			MessageDigest digest = MessageDigest.getInstance("SHA-256");
			byte[] hashBytes = digest.digest(data);
			return Hex.encodeHexString(hashBytes).substring(0, HASH_LEN);
		} catch (IOException | NoSuchAlgorithmException e) {
			e.printStackTrace();
			return null;
		}
	}

}
