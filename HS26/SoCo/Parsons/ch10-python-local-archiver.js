QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 10: LocalArchiver (Python)",
  "chapter": "10",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "In the following, you have scrambled lines of code for a Python program that:",
      "description": [
        "defines `LocalArchiver`, a child class of `Archiver` that stores backups in a local directory and creates it if it is missing",
        "implements `_write_manifest`, which writes the manifest as a CSV file, and `_copy_files`, which copies every file that has not been backed up yet"
      ],
      "lines": [
        "self._backup_path.mkdir()",
        "writer: _csv.writer = csv.writer(raw)",
        "backup_file_path: Path = Path(self._backup_path, f\"{hashcode}.bck\")",
        "def _copy_files(self, manifest: List[Tuple[str, str]]) -> None:",
        "super().__init__(source_dir)",
        "class LocalArchiver(Archiver):",
        "writer.writerow(manifest)",
        "def _write_manifest(self, timestamp: str, manifest: List[Tuple[str, str]]) -> None:",
        "for filename, hashcode in manifest:",
        "file_path: Path = Path(self._source_path, filename)",
        "shutil.copy(file_path, backup_file_path)",
        "writer.writerow([\"filename\", \"hashcode\"])",
        "def __init__(self, source_dir: str, backup_dir: str):",
        "writer.writerows(manifest)",
        "if not self._backup_path.exists():",
        "super().__init__(source_dir, backup_dir)",
        "with open(manifest_path, \"w\") as raw:",
        "manifest_path: Path = Path(self._backup_path, timestamp + \".csv\")",
        "if not backup_file_path.exists():",
        "self._backup_path: Path = Path(backup_dir)"
      ],
      "solutions": [
        [
          [
            6,
            0
          ],
          [
            13,
            1
          ],
          [
            5,
            2
          ],
          [
            20,
            2
          ],
          [
            15,
            2
          ],
          [
            1,
            3
          ],
          [
            8,
            1
          ],
          [
            18,
            2
          ],
          [
            17,
            2
          ],
          [
            2,
            3
          ],
          [
            12,
            3
          ],
          [
            14,
            3
          ],
          [
            4,
            1
          ],
          [
            9,
            2
          ],
          [
            10,
            3
          ],
          [
            3,
            3
          ],
          [
            19,
            3
          ],
          [
            11,
            4
          ]
        ],
        [
          [
            6,
            0
          ],
          [
            13,
            1
          ],
          [
            5,
            2
          ],
          [
            20,
            2
          ],
          [
            15,
            2
          ],
          [
            1,
            3
          ],
          [
            8,
            1
          ],
          [
            18,
            2
          ],
          [
            17,
            2
          ],
          [
            2,
            3
          ],
          [
            12,
            3
          ],
          [
            14,
            3
          ],
          [
            4,
            1
          ],
          [
            9,
            2
          ],
          [
            3,
            3
          ],
          [
            10,
            3
          ],
          [
            19,
            3
          ],
          [
            11,
            4
          ]
        ]
      ],
      "explanation": "**Distractors:** `super().__init__(source_dir, backup_dir)` passes two arguments, but `Archiver.__init__(self, source_dir)` takes only one, so creating a `LocalArchiver` raises a `TypeError`. The parent only knows the source directory; the backup directory is specific to the local back end and is stored by the child itself. `writer.writerow(manifest)` writes the whole list as **one** row (each cell would be the text of a tuple, such as `\"('a.txt', '75d3...')\"`); `writerows` writes one row per `(filename, hashcode)` tuple, which gives the manifest format `filename,hashcode` plus one line per file. **Order and indentation:** in the constructor the parent constructor comes first, so `self._source_path` is set and checked before anything else; `self._backup_path` must exist before `exists()` is called on it, and only `mkdir()` is inside the `if` (level 3). In `_write_manifest`, `manifest_path` is needed by `open`, the writer is created inside the `with` block, and the header row comes before the data rows. In `_copy_files`, both paths are built inside the loop (level 3) and only `shutil.copy` is inside the `if` (level 4); the source path comes from the parent's `self._source_path`, the copy goes to `self._backup_path`. The description lists the methods in the order of the lecture code. **Design:** the child fills in the steps that the template method `Archiver.backup` calls, so code that uses an archiver does not need to know which back end it is: \"we can create the specific archiver we want with a single line\" *(Book, Sec. 10.4, p. 87; the book calls the class `ArchiveLocal`)*. *(Lecture: Week08/coding/python/local_backup.py, lines 40–63, without the `assert ... is_dir()` on line 47.)*"
    }
  ]
});
