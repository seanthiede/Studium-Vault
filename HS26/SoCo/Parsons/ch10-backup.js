QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 10: backup, copy_files and current_time (Python)",
  "chapter": "10",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "In the following, you have scrambled lines of code for a Python program that:",
      "description": [
        "defines `backup`, which backs up all files of a source directory into a backup directory",
        "defines `copy_files` and `current_time`, which `backup` uses"
      ],
      "lines": [
        "backup_file_path = Path(backup_dir, f\"{filename}.bck\")",
        "source_path = Path(source_dir)",
        "if not backup_file_path.exists():",
        "if backup_file_path.exists():",
        "write_manifest(backup_dir, timestamp, manifest)",
        "return f\"{time_str}\".split(\".\")[1]",
        "manifest = hash_all(source_path)",
        "backup_file_path = Path(backup_dir, f\"{hashcode}.bck\")",
        "file_path = Path(source_path, filename)",
        "def backup(source_dir, backup_dir):",
        "def copy_files(source_path, backup_dir, manifest):",
        "copy_files(source_path, backup_dir, manifest)",
        "return f\"{time_str}\".split(\".\")[0]",
        "for hashcode, filename in manifest:",
        "shutil.copy(file_path, backup_file_path)",
        "timestamp = current_time()",
        "def current_time():",
        "assert source_path.exists(), f\"source directory {source_dir} does not exist\"",
        "for filename, hashcode in manifest:",
        "time_str = time.time()"
      ],
      "solutions": [
        [
          [
            10,
            0
          ],
          [
            2,
            1
          ],
          [
            18,
            1
          ],
          [
            7,
            1
          ],
          [
            16,
            1
          ],
          [
            5,
            1
          ],
          [
            12,
            1
          ],
          [
            11,
            0
          ],
          [
            19,
            1
          ],
          [
            9,
            2
          ],
          [
            8,
            2
          ],
          [
            3,
            2
          ],
          [
            15,
            3
          ],
          [
            17,
            0
          ],
          [
            20,
            1
          ],
          [
            13,
            1
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            2,
            1
          ],
          [
            18,
            1
          ],
          [
            7,
            1
          ],
          [
            16,
            1
          ],
          [
            5,
            1
          ],
          [
            12,
            1
          ],
          [
            11,
            0
          ],
          [
            19,
            1
          ],
          [
            8,
            2
          ],
          [
            9,
            2
          ],
          [
            3,
            2
          ],
          [
            15,
            3
          ],
          [
            17,
            0
          ],
          [
            20,
            1
          ],
          [
            13,
            1
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            2,
            1
          ],
          [
            18,
            1
          ],
          [
            16,
            1
          ],
          [
            7,
            1
          ],
          [
            5,
            1
          ],
          [
            12,
            1
          ],
          [
            11,
            0
          ],
          [
            19,
            1
          ],
          [
            9,
            2
          ],
          [
            8,
            2
          ],
          [
            3,
            2
          ],
          [
            15,
            3
          ],
          [
            17,
            0
          ],
          [
            20,
            1
          ],
          [
            13,
            1
          ]
        ],
        [
          [
            10,
            0
          ],
          [
            2,
            1
          ],
          [
            18,
            1
          ],
          [
            16,
            1
          ],
          [
            7,
            1
          ],
          [
            5,
            1
          ],
          [
            12,
            1
          ],
          [
            11,
            0
          ],
          [
            19,
            1
          ],
          [
            8,
            2
          ],
          [
            9,
            2
          ],
          [
            3,
            2
          ],
          [
            15,
            3
          ],
          [
            17,
            0
          ],
          [
            20,
            1
          ],
          [
            13,
            1
          ]
        ]
      ],
      "explanation": "**Distractors:** `for hashcode, filename in manifest:` swaps the tuple: `hash_all` builds the manifest as `(name, hash_code)` and `write_manifest` writes it as `filename,hashcode`, so this loop would call the file name `hashcode` and vice versa; `Path(source_path, filename)` would then point to a file named after a hash and `shutil.copy` would fail. `Path(backup_dir, f\"{filename}.bck\")` names the copy after the file instead of its content. That breaks the whole idea of the archiver: identical content would be stored once per name, and a changed file would overwrite its old version, so earlier snapshots could no longer be restored; the hash is what makes each version of a file stored \"only once\" *(Book, Ch. 10 intro, p. 81; Sec. 10.1, p. 82)*. `if backup_file_path.exists():` inverts the check: new content would never be copied, and content that is already stored would be copied again. `split(\".\")[1]` returns the digits *after* the decimal point (the fraction of a second) instead of the whole seconds, so manifest names would no longer be timestamps. **Order and indentation:** the description fixes the top-down order of the functions (Python itself would accept any order, since a name is only looked up when the function runs). In `backup`, `source_path` is needed by the `assert`, `manifest` and `timestamp` are needed by `write_manifest`, and the files are copied last, after the manifest has been written. In `copy_files`, both paths are built at level 2 inside the loop, and only `shutil.copy` is inside the `if` (level 3), so a hash that is already stored is skipped. `current_time` exists only so that tests can replace it with a mock: \"We could call `time.time` directly, but wrapping it up like this makes it easier to replace with a mock for testing\" *(Book, Sec. 10.3, p. 86)*. *(Lecture: Week07/coding/backup.py, lines 10–16 and 31–41; `write_manifest` is left out. Unlike the book's version (Sec. 10.3, p. 85), our `backup` returns nothing.)*"
    }
  ]
});
