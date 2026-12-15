QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 10: LocalArchiver.copyFiles (Java)",
  "chapter": "10",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "java",
      "prompt": "In the following, you have scrambled lines from a Java method we have implemented for our `LocalArchiver` class. Reorder the lines to reconstruct the complete method so that it works as intended.",
      "lines": [
        "Files.copy(filePath, backupFilePath);",
        "}",
        "if (Files.exists(backupFilePath)) {",
        "} catch (IOException e) {",
        "Path filePath = this.sourcePath.resolve(entry.getFilename());",
        "for (FileEntry entry: manifest) {",
        "private void copyFiles(List<FileEntry> manifest) {",
        "@Override",
        "e.printStackTrace();",
        "}",
        "Path backupFilePath = this.backupPath.resolve(entry.getFilename() + \".bck\");",
        "Path backupFilePath = this.backupPath.resolve(entry.getHashCode() + \".bck\");",
        "if (!Files.exists(backupFilePath)) {",
        "protected void copyFiles(List<FileEntry> manifest) {",
        "}",
        "try {",
        "}",
        "Path filePath = this.backupPath.resolve(entry.getFilename());"
      ],
      "solutions": [
        [
          [
            8,
            0
          ],
          [
            14,
            0
          ],
          [
            6,
            1
          ],
          [
            5,
            2
          ],
          [
            12,
            2
          ],
          [
            13,
            2
          ],
          [
            16,
            3
          ],
          [
            1,
            4
          ],
          [
            4,
            3
          ],
          [
            9,
            4
          ],
          [
            2,
            3
          ],
          [
            2,
            2
          ],
          [
            2,
            1
          ],
          [
            2,
            0
          ]
        ],
        [
          [
            8,
            0
          ],
          [
            14,
            0
          ],
          [
            6,
            1
          ],
          [
            12,
            2
          ],
          [
            5,
            2
          ],
          [
            13,
            2
          ],
          [
            16,
            3
          ],
          [
            1,
            4
          ],
          [
            4,
            3
          ],
          [
            9,
            4
          ],
          [
            2,
            3
          ],
          [
            2,
            2
          ],
          [
            2,
            1
          ],
          [
            2,
            0
          ]
        ]
      ],
      "explanation": "**Distractors:** `private void copyFiles(...)` does not compile: an overriding method may not have weaker access than the method it overrides (`protected` in `Archiver`); javac reports \"`copyFiles(List<FileEntry>)` in `LocalArchiver` cannot override `copyFiles(List<FileEntry>)` in `Archiver`\" (checked). Besides, `backup()` in the parent must be able to call the step. `this.backupPath.resolve(entry.getFilename())` looks for the original file in the **backup** directory, where only `<hash>.bck` files and manifests exist; the original is in the source directory, which the child can read through the parent's `protected` field `sourcePath`. `entry.getFilename() + \".bck\"` names the copy after the file instead of its content: backups are stored under their **hash** so that files with identical content are stored only once and an unchanged file is not copied again; the manifest maps each file name to that hash. `if (Files.exists(backupFilePath))` inverts the test: new files would never be copied, and for existing ones `Files.copy` without options throws `FileAlreadyExistsException` (an `IOException`). **Order:** both paths are built inside the loop (they depend on `entry`) and before the `if`, which uses `backupFilePath`; the `try`/`catch` is inside the `if`, so a failure for one file is reported and the loop continues with the next entry. The four lines `}` are interchangeable. **Design:** same logic as the book's `copy_files` (\"We then copy those files that haven't already been saved\", *Book, Sec. 10.3, p. 85*) and the Python `_copy_files` of Week 08; it is the second step of the template method `Archiver.backup()` *(Book, Glossary, p. 322)*. *(Lecture: Week09/coding/java/archiver/LocalArchiver.java, lines 45–58.)*"
    }
  ]
});
