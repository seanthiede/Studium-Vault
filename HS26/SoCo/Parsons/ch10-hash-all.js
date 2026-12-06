QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 10: hash_file and hash_all (Python)",
  "chapter": "10",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "Reconstruct the hashing part of our file archiver: `hash_file` from `hash_one.py` and `hash_all` from `hash_all.py` (Week 07), written here into one file. `sha256` (from `hashlib`), `glob` (from `glob`) and `Path` (from `pathlib`) are imported.",
      "description": [
        "the module first defines the constant `HASH_LEN` (16), then `hash_file`, then `hash_all`",
        "`hash_file(path)` checks that the file exists, reads its bytes, computes the SHA-256 hash and returns the first `HASH_LEN` hex digits, all inside the `with` block",
        "`hash_all(root)` finds all files below `root`, including subdirectories, and returns a list of `(name, hash code)` tuples, where `name` is relative to `root`"
      ],
      "lines": [
        "result.append((hash_code, name))",
        "return result",
        "for name in glob(\"*.*\", root_dir = root):",
        "def hash_file(path):",
        "result.append((name, hash_code))",
        "hash_code = hash_file(path)",
        "result = []",
        "with open(path, \"rb\") as reader:",
        "for name in glob(\"**/*.*\", root_dir = root, recursive=True):",
        "data = reader.read()",
        "return hash_code",
        "hash_obj = sha256(data)",
        "HASH_LEN = 16",
        "hash_code = hash_obj.hexdigest()[:HASH_LEN]",
        "assert path.exists(), f\"File not found {path}\"",
        "path = Path(root, name)",
        "hash_code = hash_obj.hexdigest()[HASH_LEN:]",
        "def hash_all(root):",
        "with open(path, \"r\") as reader:"
      ],
      "solution": [
        [13, 0],
        [4, 0],
        [15, 1],
        [8, 1],
        [10, 2],
        [12, 2],
        [14, 2],
        [11, 2],
        [18, 0],
        [7, 1],
        [9, 1],
        [16, 2],
        [6, 2],
        [5, 2],
        [2, 1]
      ],
      "explanation": "**Distractors:** `open(path, \"r\")` opens the file in *text* mode, so `reader.read()` returns a `str`; `sha256` only accepts bytes and raises a `TypeError`. Binary mode also makes the hash depend only on the exact bytes, for any kind of file and independent of encoding or newline conversion. `hexdigest()[HASH_LEN:]` keeps everything *except* the first 16 digits (48 characters) instead of the first 16. Even the correct slice is a compromise: truncating \"greatly increases the odds of collision, so real version control systems don't do this, but it makes our program's output easier to show on screen\" *(Book, Sec. 10.1, p. 82)*. `glob(\"*.*\", root_dir = root)` without `**` and `recursive=True` only finds files directly in `root`, so files in subdirectories (e.g. `data/report.csv`) would never be backed up. `result.append((hash_code, name))` swaps the tuple: the manifest is a list of `(filename, hashcode)` tuples, the CSV header is `filename,hashcode`, and `copy_files` unpacks `for filename, hashcode in manifest`. **Order and indentation:** `HASH_LEN` is defined before the function that uses it (the description fixes this order). In `hash_file`, the `assert` comes first; `data`, `hash_obj` and `hash_code` each depend on the line before, and the `return` sits inside the `with` block (level 2), which still closes the file. In `hash_all`, `result` must exist before the loop; inside the loop `name` is relative to `root` (because of `root_dir`), so `Path(root, name)` is built first to open the file, while the relative `name` is what goes into the manifest; `return result` comes after the loop (level 1). *(Lecture: Week07/coding/hash_one.py, lines 5–13, and hash_all.py, lines 9–15. The book has no separate `hash_file`; its `hash_all` hashes inline, Sec. 10.1, p. 82.)*"
    }
  ]
});
