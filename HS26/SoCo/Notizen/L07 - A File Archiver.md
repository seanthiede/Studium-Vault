---
course: SoCo
week: 7
sources:
  - "[[HS26_SoCo-file_archiver.pdf]]"
  - "Quellen/Week07/coding/hash_one.py"
  - "Quellen/Week07/coding/hash_all.py"
  - "Quellen/Week07/coding/backup.py"
  - "Quellen/Week07/coding/example_dir/ (sample files)"
  - "Quellen/Week07/coding/example_pyfakefs.py"
  - "Quellen/Week07/coding/our_fixture.py"
  - "Quellen/Week07/coding/test_backup.py"
  - "Quellen/Week07/coding/discount.py"
  - "Quellen/Week07/coding/test_discount.py"
  - "Book, Ch. 10 A File Archiver, pp. 81–90 (Python; continues in Java in Weeks 08–09)"
  - "Book, Glossary, pp. 303–324"
tags: [soco]
---

# L07 – A File Archiver

## Overview

Week 07 (Oct 28) starts **Ch. 10 A File Archiver** (printed pp. 81–90, PDF pp. 94–103): a small backup tool that is "the core of a modern version control tool" *(Book, Ch. 10 intro, p. 81)*. The lecture develops the design in three steps:
1. **Snapshot approach:** copy all files into a subfolder named after the date and time. Simple, but "Wasteful to store the same file repeatedly!" (slide 4).
2. **Manifest:** a small metadata file per backup that records each file name and where its content is stored, so unchanged files can refer to an older copy (slides 5–6).
3. **Hashes:** each file's content is hashed (SHA-256). The hash is written into the manifest **and** used as the name of the backup copy (`<hash>.bck`), so identical content is stored only once and renaming a file costs nothing (slides 7–8).

Then the implementation (`hash_one.py`, `hash_all.py`, `backup.py`) and how to **test code that works with files**: a **mock filesystem** with `pyfakefs`, its `fs` fixture, and **user-defined pytest fixtures** (`our_fs`). Finally Example 12 is revisited: the broken `discount.py` mock from Week 04 is fixed with **`unittest.mock.patch`**.

Ch. 10 continues in **Java** in Weeks 08–09 (same archiver, Java code). Following the rule for chapters spread over several weeks, Ch. 10's **book-only** content (race conditions and time of check/time of use, top-down design, the `Archive` base class refactoring, the book's tests, the exercises) goes into the [[L09 - File Archiver in Java and Object Persistence#Book Only Ch. 10|L09 note]], the last week in which Ch. 10 appears.

The slides contain the design (slides 2–8); the rest are titles for live coding:

| Slide | Content | Code |
|---|---|---|
| 2 | What a backup is | – |
| 3–4 | Snapshot approach and its algorithm; "Wasteful to store the same file repeatedly!" | – |
| 5–6 | Less wasteful approach: manifest-based | – |
| 7 | Using hashes to compare files | – |
| 8 | Overview figure (= Book Fig. 10.1) | – |
| 9 | Example 20: File Archiver | `hash_one.py`, `hash_all.py`, `backup.py`, `example_dir/` |
| 10 | Example 21: Testing Files – pyfakefs (= Book Fig. 10.2) | `example_pyfakefs.py` |
| 11 | Example 22: User-defined Fixtures | `our_fixture.py` |
| 12 | Example 23: Testing the File Archiver | `test_backup.py` |
| 13 | Example 12: Time (Revisited) | `discount.py`, `test_discount.py` |

---

## Concepts

### Backup, version control and the two requirements
- **Backup** (slide 2): "a process of copying data (files, folders) to a separate location to ensure it is preserved and can be restored in case of data loss, errors, failures, corruptions, etc."
- The book's motivation is version control: "A version control system like Git … keeps track of changes to files so that we can see what we've changed, recover old versions, and merge our changes with those made by other people." *(Book, Ch. 10 intro, p. 81)*. "The core of a modern version control tool is a way to archive files that:
  1. records which versions of which files existed at the same time, so that we can go back to a consistent previous state, and
  2. stores any particular version of a file only once, so that we don't waste disk space." *(p. 81)*
- Key point: "Version control tools use hashing to uniquely identify each saved file." *(Book, Ch. 10, p. 81)*. The tool "won't create and merge branches" *(p. 81)*.

### Step 1: the snapshot approach (slides 3–4)
Create a **snapshot** (copy) of all files in a directory, stored in a backup folder in a **subfolder named after the date and time** of the backup.

Algorithm:
1. Locate the source directory (e.g. `/path/project/`).
2. Locate/generate the backup directory (e.g. `/path/project-bkps/`).
3. Generate a subfolder with the current date and time (e.g. `/path/project-bkps/20241013_143000/`).
4. Copy **all** files from the source into the new subfolder.

**Problem:** "Wasteful to store the same file repeatedly!" (slide 4). Most files do not change between two backups, yet each backup copies them again. "Many files only change occasionally after they're created, or not at all. It would be wasteful for a version control system to make copies each time the user saved a snapshot of a project" *(Book, Sec. 10.1, p. 81)*.

### Step 2: the manifest (slides 5–6)
- **Manifest** (slide 6): "a simple metadata file that keeps track of the files stored in a backup. It keeps track of file names and where their content is stored in previous backups, preventing redundant file copies." Book glossary: "A list of something's parts or components." *(Book, Glossary, p. 316)*. Key point: "Each snapshot of a set of files is recorded in a manifest." *(Book, Ch. 10, p. 81)*
- Updated algorithm (slide 5): steps 1–3 as before, but step 4 copies only the **different** files; "for existing files refer to the old version – how?" → with a manifest.
- How it works (slide 6):
  1. **Create a manifest** at each backup, with only the file names and the location where each file's content is stored.
  2. **Compare files** with the previous manifest: unchanged → reference the older version in the previous backup; changed → copy into the new backup folder.
  3. **Store the manifest** as a file named after the current date and time (e.g. `manifest-20241013_143000.txt`).
- Slide 6 example: in `manifest-20241013_143000.txt`, `file1.txt` points to the copy in the **older** backup `20241001_100000/`, `file2.txt` to the new one.
- **Open question** of this design: how do we know whether a file "has changed"? Comparing contents byte by byte with every older copy would be slow. → hashes.

### Step 3: hashing (slides 7–8)
- **Hash function** (slide 7): "generates a unique, fixed-size string (the hash) for a given file based on its content." "Even the smallest change in a file will result in a completely different hash, making it easy to detect changes." Book glossary: "A function that turns arbitrary data into a bit array, or a key, of a fixed size." **Hash code:** "A value generated by a hash function. Good hash codes have the same properties as random numbers in order to reduce the frequency of collisions." *(Book, Glossary, p. 312)*
- **SHA-256** (slide 7) is the hash function used; it produces 256 bits = 64 hexadecimal digits.
- The hash serves **two purposes** (slide 7):
  1. it is stored in the **manifest**, mapping each filename to its hash;
  2. the backup copy is **named after its hash** (`<hash>.bck`), "ensuring that no duplicate content is stored and that file renaming is not going to add waste". "We do not need subfolders (they are in the file name)".
- **Why this solves both requirements:**
  - Same content ⇒ same hash ⇒ same backup file name ⇒ the copy already exists and is skipped. Each version of a file is stored once (requirement 2).
  - Each manifest lists **which** contents (hashes) existed under **which names** at that moment, so a snapshot can be restored consistently (requirement 1). "The hash keys tell us which unique files existed at the time of the snapshot, while the filenames tell us what the file's contents were named when the snapshot was made. To restore a particular snapshot, we will copy the `.bck` files back to their original locations." *(Book, Sec. 10.1, p. 82)*
  - Renaming a file only changes the manifest row, not the content, so no new copy is made.

**Slide 8 / Book Figure 10.1** (organization of backup storage):
```mermaid
flowchart LR
    M1["0104.csv"] --> R1["top.txt → abc123<br/>bottom.txt → def456"]
    M2["0105.csv"] --> R2["top.txt → abc123<br/>renamed.txt → def456"]
    M3["0106.csv"] --> R3["renamed.txt → def456<br/>sub/new.txt → ghi789"]
    R1 --> A["abc123.bck"]
    R1 --> D["def456.bck"]
    R2 --> A
    R2 --> D
    R3 --> D
    R3 --> G["ghi789.bck"]
```
Reading it: three backups (`0104`, `0105`, `0106`). Between 0104 and 0105, `bottom.txt` was **renamed** to `renamed.txt`: same hash `def456`, so no new `.bck`. Between 0105 and 0106, `top.txt` was deleted and `sub/new.txt` added: one new file `ghi789.bck`. Three backups of up to two files each need only **three** stored copies.

> [!warning] "Unique" hash: slides vs. book
> Slide 7 says a hash function generates a **unique** string for a file. Strictly, hashes are not unique: many different inputs map to the same fixed-size output (a **collision**). With full SHA-256, collisions are so unlikely that we treat the hash as unique. But our code **truncates** the hash to 16 hex digits (`HASH_LEN = 16`), and the book warns: "This greatly increases the odds of collision, so real version control systems don't do this, but it makes our program's output easier to show on screen." *(Book, Sec. 10.1, p. 82)*. Also, the slide-6 manifest format (`manifest-<datetime>.txt` with paths) is only the intermediate design; the **implementation** uses `<timestamp>.csv` with hashes (see below).

> [!note] Additional explanation (not from slides or book)
> Size of the risk: 16 hex digits = 64 bits. By the birthday bound, you expect the first collision after about $\sqrt{2^{64}} = 2^{32} \approx 4$ billion different file versions. Full SHA-256 (256 bits) would need about $2^{128}$. For a course tool, 64 bits are plenty; for Git-scale use they are not.

### Timestamps and the helper function `current_time`
- **Timestamp:** "A digital identifier showing the time at which something was created or accessed." *(Book, Glossary, p. 323)*. The manifests are named after the **UTC timestamp** of the backup's creation, i.e. the number of seconds since 1970 *(Book, Sec. 10.3, p. 84)*. **UTC:** "The standard time against which all others are defined … not adjusted for daylight savings." *(Book, Glossary, p. 308)*
- **Helper function:** "A function created to support another function (or functions) that has no other use on its own." *(Book, Glossary, p. 313)*
- `current_time()` does nothing but call `time.time()` and cut off the fractional part. **Why a separate function?** "We could call `time.time` directly, but wrapping it up like this makes it easier to replace with a mock for testing." *(Book, Sec. 10.3 box "What Time Is It?", p. 86)*. That is the lesson of Week 04's `elapsed`/`time.time` mock (see [[L04 - Functions, Closures and Protocols]]), applied as a **design** decision: put the unpredictable part behind a small function that a test can replace.

### Testing with a mock filesystem
- **Problem:** the obvious approach is to create real directories and files as fixtures. "However, we are going to change or delete those files as we back things up and restore them. To make sure early tests don't contaminate later ones, we would have to recreate those files and directories after each test." *(Book, Sec. 10.2, p. 83)*
- **Solution:** "use a mock object instead of the real filesystem. The `pyfakefs` module replaces key functions like `open` with functions that behave the same way but act on 'files' stored in memory" (slide 10 / Figure 10.2: the program's `create()`, `write()`, `read()`, `delete()` go to `pyfakefs` and memory instead of `fs` and the hard drive) *(Book, Sec. 10.2, p. 83)*.
- **Benefits:** "Using it prevents our tests from accidentally disturbing the filesystem; it also makes tests much faster since in-memory operations are thousands of times faster than ones that touch the disk." *(p. 83)*. Key point: "Using a mock filesystem for testing is safer and faster than using the real thing." *(Book, Ch. 10, p. 81)*
- This is the mock-object idea of Ch. 9 ([[L06 - Protocols]]) on a larger scale: instead of replacing one function, a library replaces the whole file API, and restores it after each test.

### Fixtures in pytest
- **Fixture:** "The thing on which a test is run, such as the parameters to the function being tested or the file being processed." *(Book, Glossary, p. 312)*. In pytest, a fixture is a function decorated with `@pytest.fixture` that prepares this "thing".
- **How a test requests a fixture:** by naming it as a **parameter** of the test function. "If we import `pyfakefs`, we automatically get a fixture called `fs` that we can use to create files. We tell pytest we want to use this fixture by passing it as an argument to our testing function" *(Book, Sec. 10.2, p. 83)*. pytest sees the parameter name `fs`, runs the fixture, and passes its result.
- **User-defined fixtures** can themselves use other fixtures: `our_fs(fs)` requests `fs` and creates files in the fake filesystem. "We can use `fs` to create more complicated fixtures of our own with multiple directories and files" *(Book, p. 83)*.
- **Each test gets a fresh fixture**: `test_deletion_example` deletes `a.txt`, but `test_nested_example` still finds it, because the fixture (and the fake filesystem) is created again for every test function.
- `@pytest.fixture` is a **decorator** (Ch. 9, [[L06 - Protocols#Decorators (Sec. 9.3)]]): it registers the function with pytest.

> [!note] Additional explanation (not from slides or book)
> The `fs` fixture is provided by the **pyfakefs pytest plugin**, which pytest loads automatically once the package `pyfakefs` is installed; the test file itself does not need to `import pyfakefs` (and the lecture files don't). A fixture's default **scope** is `"function"`: it is set up anew for each test that requests it. Fixtures are the pytest answer to the book's Ch. 6 exercise "Setup and Teardown" ([[L02 - Running Tests and an Interpreter]]).

### `unittest.mock.patch`
- `patch("module.name")` is the standard library's version of `ContextFake` ([[L06 - Protocols]]): used in a `with` statement, it **replaces the name `name` in module `module`** with a mock object (`MagicMock`) on entering the block and **restores the original** on leaving it, even after an exception.
- **Which name to patch:** the name **where the code under test looks it up**. `discount.py` does `from datetime import datetime`, so `give_discount` looks up `datetime` in the module `discount`; the test patches `"discount.datetime"`, not the built-in class.
- **Configuring the mock:** a `MagicMock` creates attributes on demand; `mock_date.today.return_value = …` says what calling `mock_date.today()` should return. The book uses the same tool for the archiver: `with patch("backup.current_time", return_value=1234):` *(Book, Sec. 10.3, p. 86)*.

---

## How Our Implementation Works

### Overview

```mermaid
flowchart TD
    B["backup(source_dir, backup_dir)"] --> HA["hash_all(source_path)<br/>→ manifest = [(name, hash), ...]"]
    HA --> HF["hash_file(path) for each file<br/>→ sha256(bytes).hexdigest()[:16]"]
    B --> CT["current_time()<br/>→ '1795724968'"]
    B --> WM["write_manifest(backup_dir, timestamp, manifest)<br/>→ backup_dir/1795724968.csv"]
    B --> CF["copy_files(source_path, backup_dir, manifest)<br/>→ backup_dir/<hash>.bck (only if missing)"]
```

| File | Function | Role |
|---|---|---|
| `hash_one.py` | `hash_file(path)`, `HASH_LEN = 16` | hash of one file |
| `hash_all.py` | `hash_all(root)` | list of `(relative name, hash)` for all files below `root` = the manifest |
| `backup.py` | `backup`, `write_manifest`, `copy_files`, `current_time` | the archiver |
| `example_dir/` | 5 sample files in `data/`, `docs/` and the root | real test input |

Storage layout of a backup directory after two backups (checked by running a copy on `example_dir`, changing one file in between):
```
bk/
├── 1795724968.csv          ← manifest of backup 1
├── 1795724969.csv          ← manifest of backup 2
├── 75d3693623eceaeb.bck    ← important_notes.txt (old version)
├── 0dea5154db14daf7.bck    ← important_notes.txt (new version, only new file in backup 2)
├── 88e95ca578326238.bck    ← data/report.csv
├── a2ed461474b724d1.bck    ← data/summary.txt
├── e1a2762e0c225fcc.bck    ← docs/chapter1.txt
└── f5c930dec6c187be.bck    ← docs/chapter2.txt
```
- **Flat:** all `.bck` files and all manifests are directly in the backup directory; no subfolders (slide 7). The directory structure of the source survives only inside the manifests (as relative paths).
- The second backup copied **one** file; its manifest refers to the four unchanged `.bck` files from the first backup.

### `hash_one.py`: `hash_file`
```python
import sys
from hashlib import sha256
from pathlib import Path

HASH_LEN = 16

def hash_file(path):
    assert path.exists(), f"File not found {path}"
    with open(path, "rb") as reader:
        data = reader.read()
        hash_obj = sha256(data)
        hash_code = hash_obj.hexdigest()[:HASH_LEN]
        return hash_code
```
- `path` must be a **`Path` object** (`path.exists()` is a `Path` method; a plain string would raise `AttributeError`).
- Opens in **binary mode `"rb"`**: the hash must be computed over the exact **bytes**, for any kind of file (images, ZIPs), and independent of text encoding or newline conversion. `sha256` only accepts bytes.
- `sha256(data)` creates a hash object; `.hexdigest()` returns the 64-character hex string; `[:HASH_LEN]` keeps the **first 16** characters.
- The file is read **completely into memory** (`reader.read()`); fine for small files.
- `with` closes the file even though `return` is inside the block (context manager, [[L06 - Protocols]]).
- Run directly: `python hash_one.py <filename>` prints the hash, e.g. `75d3693623eceaeb` for `example_dir/important_notes.txt` (checked).
- **Lecture vs. book:** the book has no `hash_one.py`; its `hash_all` hashes inline *(Book, Sec. 10.1, p. 82)*. The lecture **extracts** the hashing into its own function (with an `assert` for missing files), which makes it reusable in tests (`test_hashall` compares with `hash_file(...)`).

### `hash_all.py`: `hash_all` builds the manifest
```python
from glob import glob
from pathlib import Path
from hash_one import hash_file

def hash_all(root):
    result = []
    for name in glob("**/*.*", root_dir = root, recursive=True):
        path = Path(root, name)
        hash_code = hash_file(path)
        result.append((name, hash_code))
    return result
```
- **Data structure of a manifest in memory:** a **list of tuples** `(name, hash_code)`, where `name` is the path **relative to `root`** (e.g. `data\report.csv` on Windows, `data/report.csv` on Linux/macOS) and `hash_code` the 16-digit hex string.
- **Finding the files:** `glob("**/*.*", root_dir=root, recursive=True)`:
  - `**` with `recursive=True` matches any number of directory levels (including none), `*.*` any name **containing a dot**.
  - `root_dir=root` makes the search start in `root` and return **relative** names. That is why `Path(root, name)` is needed to open the file, while the manifest stores the relative name (so a backup can be restored into any directory).
  - **Globbing:** "Matching filenames against patterns." *(Book, Glossary, p. 312)*
- Checked consequences of the pattern: a file **without a dot** (e.g. `Makefile`) is **not** backed up; **hidden** files starting with a dot (the `.DS_Store` files in `example_dir`) are not matched either, because `*` does not match a leading dot by default. Directories have no dot in their names here and are not returned.
- Run directly, it writes the manifest as CSV to the screen (`csv.writer(sys.stdout)`):
  ```
  filename,hashcode
  important_notes.txt,75d3693623eceaeb
  data\report.csv,88e95ca578326238
  data\summary.txt,a2ed461474b724d1
  docs\chapter1.txt,e1a2762e0c225fcc
  docs\chapter2.txt,f5c930dec6c187be
  ```
  (checked on Windows; the order comes from `glob` and the file system, it is **not sorted**).

### `backup.py`: the archiver
```python
def backup(source_dir, backup_dir):
    source_path = Path(source_dir)
    assert source_path.exists(), f"source directory {source_dir} does not exist"
    manifest = hash_all(source_path)
    timestamp = current_time()
    write_manifest(backup_dir, timestamp, manifest)
    copy_files(source_path, backup_dir, manifest)
```
Top-level function: check the source, build the manifest, get the timestamp, **first** write the manifest, **then** copy the files. It returns **nothing** (the book's `backup` returns `manifest`, *Book, Sec. 10.3, p. 85*; the book's test relies on that).

```python
def write_manifest(backup_dir, timestamp, manifest):
    backup_path = Path(backup_dir)
    if not backup_path.exists():
        backup_path.mkdir()
    assert backup_path.is_dir(), f"{backup_path} is not a directory"
    manifest_path = Path(backup_path, timestamp + ".csv")
    with open(manifest_path, "w") as raw:
        writer = csv.writer(raw)
        writer.writerow(["filename", "hashcode"])
        writer.writerows(manifest)
```
- Creates the backup directory if it is missing (`mkdir()` creates only **one** level; a missing parent raises `FileNotFoundError`), then asserts that it really is a directory (it could be an existing regular file of that name).
- **Manifest file name:** `<timestamp>.csv`, e.g. `1795724968.csv`, directly in the backup directory.
- **Manifest file format:** CSV with a header row `filename,hashcode`, then one row per file: `writer.writerows(manifest)` writes each `(name, hash)` tuple as one row. (The book's header is `filename,hash`, *p. 85*.)

```python
def copy_files(source_path, backup_dir, manifest):
    for filename, hashcode in manifest:
        file_path = Path(source_path, filename)
        backup_file_path = Path(backup_dir, f"{hashcode}.bck")
        if not backup_file_path.exists():
            shutil.copy(file_path, backup_file_path)
```
- For each manifest row: source file = `source_path/filename`, target = `backup_dir/<hashcode>.bck`.
- **Copies only if no file with that hash exists yet**: this single `if` implements the whole deduplication (unchanged files, renamed files, and identical files under different names are all stored once).
- `shutil.copy(src, dst)` copies the file content (and permission bits).

```python
def current_time():
    time_str = time.time()
    return f"{time_str}".split(".")[0]
```
- `time.time()` returns a float like `1795724968.4062`; formatting it as a string and taking everything before the `.` gives the **whole seconds** as a **string**, e.g. `"1795724968"` (checked). Despite its name, `time_str` holds a float. `write_manifest` then concatenates it with `".csv"`.

**Command line:** `python backup.py <source_dir> <backup_dir>`; the `assert len(sys.argv) == 3` gives the usage message otherwise. The book's real-files run produced one `.csv` and three `.bck` files for its `sample_dir` *(Book, p. 86)*.

> [!note] Additional explanation (not from slides or book)
> Two limits you can see in the code: (1) Two backups within the **same second** get the same manifest name, and the second overwrites the first; the book discusses this as a race condition (see [[L09 - File Archiver in Java and Object Persistence#Race conditions and time of check/time of use|L09]]). (2) On Windows, `open(..., "w")` without `newline=""` lets the `csv` module's `\r\n` line endings be translated to `\r\r\n`, which shows up as empty lines in some editors; the `csv` documentation recommends `open(path, "w", newline="")`.

### `example_pyfakefs.py` (Example 21)
```python
def test_simple_example(fs):
    sentence = "This is an example"
    with open("alpha.txt", "w") as writer:
        writer.write(sentence)
    assert Path("alpha.txt").exists()
    with open("alpha.txt", "r") as reader:
        content = reader.read()
        assert content == sentence
```
- The parameter `fs` makes pytest activate the fake filesystem for this test. `open`, `Path.exists`, etc. now work on the in-memory filesystem: `alpha.txt` is never written to the disk, and disappears after the test.
- Identical to the book's example except for the sentence *(Book, Sec. 10.2, p. 83)*.

### `our_fixture.py` (Example 22)
```python
@pytest.fixture
def our_fs(fs):
    fs.create_file("a.txt", contents="aaa")
    fs.create_file("b.txt", contents="bbb")
    fs.create_file("sub_dir/c.txt", contents="ccc")

def test_nested_example(our_fs):
    assert Path("a.txt").exists()
    assert Path("b.txt").exists()
    assert Path("sub_dir/c.txt").exists()

def test_deletion_example(our_fs):
    assert Path("a.txt").exists()
    Path("a.txt").unlink()
    assert not Path("a.txt").exists()
```
- `our_fs` is a **user-defined fixture** that depends on `fs` and builds a small tree: two files and one subdirectory with a file. `fs.create_file` creates missing parent directories automatically (`sub_dir`).
- The fixture returns nothing; tests request it only for its **side effect** (the files exist).
- `Path.unlink()` deletes a file. Because every test gets a fresh `our_fs`, the order of the two tests does not matter: test independence ([[L02 - Running Tests and an Interpreter]]).
- Same as the book *(Book, Sec. 10.2, pp. 83–84)*.

### `test_backup.py` (Example 23)
```python
@pytest.fixture
def our_fs(fs):
    fs.create_file("a.txt", contents="aaa")
    fs.create_file("b.txt", contents="bbb")
    fs.create_file("sub_dir/c.txt", contents="ccc")

def test_hashall(our_fs):
    result = hash_all(".")
    assert len(result) == 3
    assert result[0] == ("a.txt", hash_file(Path("a.txt")))
    assert result[1] == ("b.txt", hash_file(Path("b.txt")))
    p = Path("sub_dir", "c.txt")
    assert result[2] == (os.fspath(p), hash_file(Path("sub_dir/c.txt")))

def test_hashall_constants(our_fs):
    result = hash_all(".")
    assert len(result) == 3
    assert result[0] == ("a.txt", "9834876dcfb05cb1")
    assert result[1] == ("b.txt", "3e744b9dc39389ba")
    p = Path("sub_dir", "c.txt")
    assert result[2] == (os.fspath(p), "64daa44ad493ff28")
```
- Same fixture as `our_fixture.py`, defined again in this file (a fixture is only visible in its own module unless it is put in a `conftest.py`).
- `test_hashall`: the manifest has 3 entries and each hash equals what `hash_file` computes. This checks `hash_all`'s **structure** (names, pairing) but uses the same code to compute the expected value.
- `test_hashall_constants`: compares with **hard-coded** hashes. These are the first 16 hex digits of SHA-256 of `"aaa"`, `"bbb"`, `"ccc"` (checked: `9834876dcfb05cb1`, `3e744b9dc39389ba`, `64daa44ad493ff28`). This is an independent check of the hashing itself.
- `os.fspath(Path("sub_dir", "c.txt"))` turns the path into the platform's string form: `sub_dir/c.txt` on Linux/macOS, `sub_dir\c.txt` on Windows, matching what `glob` returns.

> [!warning] Fragile assumption: the order of `glob`'s results
> Both tests index `result[0]`, `result[1]`, `result[2]` and so assume that `glob` returns `a.txt`, `b.txt`, `sub_dir/c.txt` in exactly this order. `glob` does **not** guarantee any order (it follows the directory listing of the file system, as the unsorted real output above shows). The book's version avoids this by comparing a **set** of names: `assert {r[0] for r in result} == expected` *(Book, Sec. 10.2, p. 84)*. A robust version would sort first: `result = sorted(hash_all("."))`.

### Example 12 revisited: `test_discount.py` with `unittest.mock.patch`
`discount.py` is unchanged from Week 04 (its own `test_discount_christmas` still raises `TypeError`, see [[L04 - Functions, Closures and Protocols]]). The new test file fixes the mock:
```python
from unittest.mock import patch
import datetime
import discount

def test_discount_christmas():
    with patch('discount.datetime') as mock_date:
        mock_date.today.return_value = datetime.date(2026, 12, 25)
        assert discount.datetime.today().strftime("%Y-%m-%d") == discount.mock_christmas_day()
        actual_result = discount.give_discount(10)
        expected_result = 5
        assert actual_result == expected_result
```
Step by step:
1. `import discount` runs `discount.py` once, which prints `10` (top-level `print`, no guard).
2. `patch('discount.datetime')` replaces the **name `datetime` inside the module `discount`** with a `MagicMock` and binds it to `mock_date`. It does **not** touch the built-in `datetime` class (which cannot be modified, the reason the Week 04 attempt failed).
3. `mock_date.today.return_value = datetime.date(2026, 12, 25)`: calling `mock_date.today()` now returns a real `date` object. Here `datetime` is the **module** imported in the test file, so `datetime.date` is the date class.
4. The first `assert` checks the mock itself: `today().strftime("%Y-%m-%d")` → `"2026-12-25"`, the same string `mock_christmas_day()` returns.
5. `give_discount(10)` looks up `datetime` in its module, gets the mock, gets the Christmas date → returns `10/2 = 5.0`; `5.0 == 5` is `True` → **pass** (checked).
6. Leaving the `with` block restores `discount.datetime` to the real `datetime.datetime` class (checked).

| | Week 04 `discount.py` test | Week 07 `test_discount.py` |
|---|---|---|
| What is replaced | attribute `today` of the built-in class `datetime` | the **name** `datetime` in module `discount` |
| Works? | no, `TypeError` (immutable built-in type) | yes |
| Replacement | a string (`mock_christmas_day()` with parentheses) | `MagicMock` whose `today()` returns a real `date` with `strftime` |
| Restored afterwards? | (never installed) | yes, by `patch`'s `__exit__` |

> [!note] Additional explanation (not from slides or book)
> pytest only collects files named `test_*.py` or `*_test.py`, so the broken `test_discount_christmas` inside `discount.py` is **not** run by pytest; only the one in `test_discount.py` is.

---

## Book Only

> [!info] Not covered in the lecture, but part of an exam-relevant chapter
> Ch. 10 continues in Java in Weeks 08 and 09. Following the rule for split chapters, the book-only content of Ch. 10 is collected in the [[L09 - File Archiver in Java and Object Persistence#Book Only Ch. 10|L09 note]] (the last week in which Ch. 10 appears): the key points, the box "Time of Check/Time of Use" (race conditions, atomic operations, file locking), successive refinement/top-down design, the book's `test_hashing`, `test_change` and `patch("backup.current_time", return_value=1234)` tests, the real-files run, the `Archive`/`ArchiveLocal` refactoring with a base class, the concept map (Fig. 10.3) and the exercises.

---

## Python vs. Java

The next two weeks implement the same archiver in Java. A preview of how the Python pieces map:

| Concept | Python (this week) | Java (typical counterpart) |
|---|---|---|
| Path handling | `pathlib.Path(root, name)`, `.exists()`, `.is_dir()`, `.mkdir()` | `java.nio.file.Path`, `Paths.get(...)` / `Path.of(...)`, `Files.exists(p)`, `Files.isDirectory(p)`, `Files.createDirectory(p)` |
| Finding all files | `glob("**/*.*", root_dir=root, recursive=True)` | `Files.walk(root)` (a stream of paths), filtered with `Files::isRegularFile` |
| Reading bytes | `open(path, "rb").read()` | `Files.readAllBytes(path)` |
| SHA-256 | `hashlib.sha256(data).hexdigest()` | `MessageDigest.getInstance("SHA-256").digest(data)` + conversion to hex (e.g. `HexFormat.of().formatHex(...)`) |
| Copying a file | `shutil.copy(src, dst)` | `Files.copy(src, dst)` |
| Closing resources | `with open(...) as f:` | try-with-resources `try (var w = Files.newBufferedWriter(p)) { ... }` |
| Manifest entry | tuple `(name, hash)` | a small class or `record ManifestEntry(String filename, String hash)` |
| Failed checks | `assert`, exceptions | exceptions; checked `IOException` must be caught or declared with `throws` |
| Mocking the filesystem | `pyfakefs` (`fs` fixture) | e.g. an in-memory file system (Jimfs) or an interface that the archiver depends on |

> [!note] Additional explanation (not from slides or book)
> This table is my own preview; the actual Java code of Weeks 08–09 may use other classes. Compare it with the Week 08 note once it exists.

---

## Connections

- **Builds on [[L06 - Protocols]]:** files are context managers (`with open(...)`); `pyfakefs` and `unittest.mock.patch` are professional versions of `fake_it`/`ContextFake`; `@pytest.fixture` is a decorator.
- **Builds on [[L04 - Functions, Closures and Protocols]]:** `current_time` wraps `time.time` so tests can mock it (the `elapsed` lesson); the broken `discount.py` mock is finally fixed with `patch`.
- **Builds on [[L02 - Running Tests and an Interpreter]]:** fixtures (glossary definition), test independence (fresh fixture per test), `if __name__ == "__main__":` in `hash_one.py`, `hash_all.py`, `backup.py` so they can be both scripts and imported modules.
- **Prepares for:**
  - **Weeks 08–09:** the same archiver in Java; Ch. 10's book-only part (race conditions, base class `Archive`) in the [[L09 - File Archiver in Java and Object Persistence#Book Only Ch. 10|L09 note]].
  - **Weeks 09–10 (Ch. 16 Object Persistence):** writing structured data to files and reading it back, like manifests.
  - **Week 10 (Ch. 17 Binary Data):** bytes vs. text, the reason `hash_file` opens files in `"rb"` mode.

---

## Exam Practice

### Single-choice questions

**SC 1.** In our file archiver, under which name and where is the backup copy of `docs/chapter1.txt` stored?
- A) `backup_dir/<timestamp>/docs/chapter1.txt`
- B) `backup_dir/<hash of the file content>.bck`
- C) `backup_dir/docs/chapter1.txt.bck`
- D) `backup_dir/<hash of the file name>.bck`
- E) `backup_dir/<timestamp>.bck`

> [!success]- Answer SC 1
> **B.** `copy_files` uses `Path(backup_dir, f"{hashcode}.bck")`, where `hashcode` is the first 16 hex digits of SHA-256 of the **content**; no subfolders (slide 7).
> - A: the snapshot approach of slide 3, which our code does not use.
> - C: the name would not deduplicate identical content.
> - D: hashing the name would make renamed files new copies and changed files collide.
> - E: the timestamp names the **manifest** (`.csv`), not backup copies.

**SC 2.** What does a manifest written by `backup.py` look like?
- A) A file `manifest-<datetime>.txt` with lines `filename, /path/to/backup/copy`
- B) A file `<timestamp>.csv` with a header `filename,hashcode` and one row `relative name,16-hex-digit hash` per file
- C) A file `<timestamp>.csv` with a header `filename,hash` and full 64-digit SHA-256 hashes
- D) A JSON file `<timestamp>.json` with a dictionary from hash to file name
- E) A file `manifest.csv` that is extended with new rows at every backup

> [!success]- Answer SC 2
> **B.** `write_manifest`: `Path(backup_path, timestamp + ".csv")`, `writer.writerow(["filename", "hashcode"])`, `writer.writerows(manifest)`.
> - A: the intermediate design on slide 6, before hashes were introduced.
> - C: the header `filename,hash` is the **book's** *(p. 85)*, and hashes are truncated to `HASH_LEN = 16`.
> - D: JSON manifests are a book exercise *(Sec. 10.6, p. 88)*.
> - E: each backup gets its own manifest file.

**SC 3.** A first backup has been made. Then one of five files is changed, and a second backup is made one minute later. What is in the backup directory afterwards?
- A) 2 manifests and 10 `.bck` files
- B) 2 manifests and 6 `.bck` files; the old version of the changed file is still there
- C) 2 manifests and 5 `.bck` files; the old version was overwritten
- D) 1 manifest (overwritten) and 6 `.bck` files
- E) 2 subfolders with 5 files each

> [!success]- Answer SC 3
> **B.** `copy_files` copies only files whose `<hash>.bck` does not exist; the changed file has a new hash, the other four are skipped. Nothing is deleted, so the first manifest can still be restored (checked).
> - A: would be the snapshot approach (all files every time).
> - C: a new hash means a new file name; nothing is overwritten.
> - D: two different seconds → two manifest names.
> - E: there are no subfolders.

**SC 4.** Why does `hash_file` open files with mode `"rb"`?
- A) Because `"r"` would lock the file for other programs
- B) Because the hash must be computed over the exact bytes of any file, and `sha256` accepts bytes, not text
- C) Because `"rb"` reads the file in reverse order, which is faster for hashing
- D) Because pyfakefs only supports binary mode
- E) Because text mode cannot open files larger than 16 bytes

> [!success]- Answer SC 4
> **B.** Binary mode gives `bytes` without decoding or newline translation, so the same content always gives the same hash, also for non-text files.
> - A: modes do not lock files.
> - C: `b` means binary, not backwards.
> - D: pyfakefs supports both modes (`example_pyfakefs.py` uses `"w"`/`"r"`).
> - E: invented; `16` is the hash length.

**SC 5.** `hash_all` uses `glob("**/*.*", root_dir=root, recursive=True)`. Which file in the source directory is **not** included in the manifest?
- A) `docs/chapter1.txt`
- B) `important_notes.txt`
- C) `Makefile`
- D) `data/report.csv`
- E) All of these are included

> [!success]- Answer SC 5
> **C.** `*.*` requires a dot in the name; `Makefile` has none (checked). Hidden files like `.DS_Store` are not matched either.
> - A, D: `**` with `recursive=True` descends into subdirectories.
> - B: a top-level file matches with `**` meaning zero directories.

**SC 6.** How does a pytest test function get access to the `pyfakefs` fake filesystem?
- A) It calls `pyfakefs.start()` at the beginning and `pyfakefs.stop()` at the end
- B) It declares a parameter named `fs`; pytest provides the fixture and activates the fake filesystem for that test
- C) It decorates the test with `@pytest.fixture`
- D) It uses `with fs:` around the test body
- E) The fake filesystem is active for all tests automatically once `pyfakefs` is installed

> [!success]- Answer SC 6
> **B.** "We tell pytest we want to use this fixture by passing it as an argument to our testing function" *(Book, Sec. 10.2, p. 83)*.
> - A: not how the lecture/book code works.
> - C: `@pytest.fixture` **defines** a fixture (like `our_fs`); it does not request one.
> - D: `fs` is not used as a context manager in our code.
> - E: only tests that request `fs` (directly or through `our_fs`) get the fake filesystem.

**SC 7.** In `test_discount.py`, what is `discount.datetime` **after** the `with patch('discount.datetime') as mock_date:` block has ended?
- A) Still the `MagicMock` `mock_date`
- B) `None`, because `patch` deletes the name
- C) The `datetime.date` object for 2026-12-25
- D) The name no longer exists in the module, so `give_discount` raises `NameError`
- E) None of the others

> [!success]- Answer SC 7
> **E.** `patch` restores the original object on exit, so it is again the real class `datetime.datetime` (checked). Like `ContextFake.__exit__` *(Book, Sec. 9.2, p. 73)*.
> - A: only inside the block.
> - B, D: the name is restored, not deleted.
> - C: that is what `mock_date.today()` returned inside the block.

**SC 8.** Why does `backup.py` have a separate helper function `current_time()` instead of calling `time.time()` inside `backup`?
- A) Because `time.time()` can only be called from a function named `current_time`
- B) Because it makes the time easy to replace with a mock in tests, so the manifest name is predictable
- C) Because it converts the time to ISO format (`20241013_143000`) as shown on the slides
- D) Because `time.time()` returns the time in the local time zone, and `current_time` converts it to UTC
- E) Because it caches the time so that all backups of one day use the same manifest

> [!success]- Answer SC 8
> **B.** "We could call `time.time` directly, but wrapping it up like this makes it easier to replace with a mock for testing." *(Book, Sec. 10.3, p. 86)*
> - A: invented.
> - C: it returns whole **seconds since 1970** as a string (`"1795724968"`), not the slide's date format.
> - D: `time.time()` is already independent of the time zone.
> - E: there is no caching; every call returns the current second.

### Kprim questions

**Kprim 1.** About `backup.py`:
1. `backup` returns the manifest so that tests can inspect it.
2. `write_manifest` creates the backup directory if it does not exist yet.
3. `copy_files` copies a file only if no `.bck` file with the same hash exists in the backup directory.
4. Renaming a file without changing its content causes a new `.bck` copy at the next backup.

> [!success]- Solution Kprim 1
> 1. **False.** The lecture's `backup` has no `return`; the **book's** version returns `manifest` *(Book, Sec. 10.3, p. 85)*.
> 2. **True.** `if not backup_path.exists(): backup_path.mkdir()`.
> 3. **True.** `if not backup_file_path.exists(): shutil.copy(...)`.
> 4. **False.** Same content → same hash → same `.bck` name; only the manifest row changes ("file renaming is not going to add waste", slide 7; Fig. 10.1).

**Kprim 2.** About hashing in the archiver:
1. The hash of a file depends only on its content, not on its name or location.
2. Because SHA-256 is used, two different files can never get the same truncated 16-digit hash code.
3. A tiny change in a file results in a completely different hash.
4. `hash_file` opens the file in text mode `"r"` and hashes the resulting string.

> [!success]- Solution Kprim 2
> 1. **True.** Only `reader.read()` (the bytes) goes into `sha256`.
> 2. **False.** Truncation "greatly increases the odds of collision" *(Book, Sec. 10.1, p. 82)*; even full hashes are not unique in theory.
> 3. **True.** Slide 7.
> 4. **False.** It uses `"rb"` and hashes bytes.

**Kprim 3.** About testing with pyfakefs and fixtures:
1. `pyfakefs` replaces functions like `open` with versions that work on files stored in memory.
2. A user-defined fixture like `our_fs` is requested by naming it as a test parameter, and it can itself request the `fs` fixture.
3. Because `test_deletion_example` deletes `a.txt`, `test_nested_example` fails if it runs afterwards.
4. `test_hashall` would pass no matter in which order `glob` returns the three files.

> [!success]- Solution Kprim 3
> 1. **True.** *(Book, Sec. 10.2, p. 83)*
> 2. **True.** `def our_fs(fs):` and `def test_nested_example(our_fs):`.
> 3. **False.** Each test gets a fresh fixture and a fresh fake filesystem.
> 4. **False.** It checks `result[0]`, `result[1]`, `result[2]` by position; `glob` does not guarantee an order (the book compares sets, *p. 84*).

### Parsons problem (Python)

The program contains two functions from `backup.py`:
- `write_manifest` makes sure the backup directory exists (creates it if needed, then checks that it is a directory) and writes the manifest as `<timestamp>.csv` with the header row `filename, hashcode` and one row per manifest entry;
- `copy_files` goes through the manifest and copies each source file into the backup directory under the name `<hash>.bck`, but only if that file does not exist yet.

Put the lines in order **and give each line's indentation level**. `write_manifest` comes first. **3 lines are distractors.**

```
 1  writer.writerows(manifest)
 2  for filename, hashcode in manifest:
 3  backup_file_path = Path(backup_dir, f"{filename}.bck")
 4  def copy_files(source_path, backup_dir, manifest):
 5  backup_path.mkdir()
 6  with open(manifest_path, "r") as raw:
 7  manifest_path = Path(backup_path, timestamp + ".csv")
 8  shutil.copy(file_path, backup_file_path)
 9  def write_manifest(backup_dir, timestamp, manifest):
10  writer.writerow(["filename", "hashcode"])
11  if not backup_file_path.exists():
12  backup_path = Path(backup_dir)
13  writer.writerow(manifest)
14  assert backup_path.is_dir(), f"{backup_path} is not a directory"
15  file_path = Path(source_path, filename)
16  with open(manifest_path, "w") as raw:
17  if not backup_path.exists():
18  writer = csv.writer(raw)
19  backup_file_path = Path(backup_dir, f"{hashcode}.bck")
```

> [!success]- Solution Parsons
> Order (4 spaces = one indentation level):
> ```
> 9
>     12
>     17
>         5
>     14
>     7
>     16
>         18
>         10
>         1
> 4
>     2
>         15
>         19
>         11
>             8
> ```
> Resulting code:
> ```python
> def write_manifest(backup_dir, timestamp, manifest):
>     backup_path = Path(backup_dir)
>     if not backup_path.exists():
>         backup_path.mkdir()
>     assert backup_path.is_dir(), f"{backup_path} is not a directory"
>     manifest_path = Path(backup_path, timestamp + ".csv")
>     with open(manifest_path, "w") as raw:
>         writer = csv.writer(raw)
>         writer.writerow(["filename", "hashcode"])
>         writer.writerows(manifest)
>
> def copy_files(source_path, backup_dir, manifest):
>     for filename, hashcode in manifest:
>         file_path = Path(source_path, filename)
>         backup_file_path = Path(backup_dir, f"{hashcode}.bck")
>         if not backup_file_path.exists():
>             shutil.copy(file_path, backup_file_path)
> ```
> **Distractors:**
> - **3** `Path(backup_dir, f"{filename}.bck")`: names the copy after the **file name** instead of the hash. `filename` can contain subdirectories (`sub_dir/c.txt.bck` in a folder that does not exist), and there would be no deduplication.
> - **6** `with open(manifest_path, "r") as raw:`: read mode; the manifest does not exist yet (`FileNotFoundError`), and nothing could be written.
> - **13** `writer.writerow(manifest)`: writes the **whole list as one row** (each tuple as one cell) instead of one row per entry; `writerows` is needed.
>
> **Dependencies that fix the order:**
> - `backup_path` (12) before it is checked; `mkdir` (5) inside the `if` (17); the `is_dir` assertion (14) after creating, so it also covers the newly created directory.
> - `manifest_path` (7) before `open` (16); the writer (18) inside the `with`, before the header (10), which must come before the data rows (1).
> - In `copy_files`: both paths (15, 19) inside the loop and before the existence check (11); `shutil.copy` (8) inside the `if`.

### Why / when questions

> [!question]- Why does the archiver name backup copies after the hash of their content instead of storing them in a subfolder per backup?
> A subfolder per backup (snapshot approach) copies every file at every backup, although most files have not changed: "Wasteful to store the same file repeatedly!" (slide 4). With content-based names, identical content always maps to the same `<hash>.bck`, so a single `exists()` check prevents duplicates; renamed or moved files cost nothing, and the old versions stay available. The manifests (one per backup) record which name had which content at that time, so each snapshot can still be restored *(Book, Sec. 10.1, pp. 81–82)*. Cost: you need the manifest to know what a `.bck` file was called, and truncated hashes could collide.

> [!question]- Why test the archiver with a mock filesystem instead of real files and directories?
> The archiver creates, changes and deletes files, so tests on real files would affect each other ("To make sure early tests don't contaminate later ones, we would have to recreate those files and directories after each test", *Book, Sec. 10.2, p. 83*) and could even damage real data. `pyfakefs` keeps everything in memory, gives each test a fresh filesystem via the fixture, and is "thousands of times faster" *(p. 83)*. A real-files run is still useful once, as a smoke test of the whole program *(p. 86)*.

> [!question]- Why does `test_discount.py` patch `"discount.datetime"` and not `datetime.datetime.today`?
> `datetime.datetime` is a built-in type implemented in C; its attributes cannot be reassigned (that is the `TypeError` of the Week 04 test). And `give_discount` does not look up `datetime.datetime`; it looks up the **name `datetime` in its own module**, created by `from datetime import datetime`. Replacing that name affects exactly the code under test, and `patch` restores it automatically when the `with` block ends, so other tests are not affected (the problem of `fake_it`, [[L06 - Protocols]]).

> [!question]- When is it acceptable to truncate the hash to 16 hex digits, and when not?
> Truncating makes output short and readable (the book's stated reason, *Sec. 10.1, p. 82*) and is safe enough for a small number of files: 64 bits leave collisions very unlikely until billions of versions. It is not acceptable in a real version control or backup system: a collision would make `copy_files` skip a file whose content differs from the stored one, silently losing data. "Real version control systems don't do this" *(p. 82)*.

---

## Flashcards

#flashcards/soco

What is a backup (slide definition)?::Copying data (files, folders) to a separate location so it is preserved and can be restored after data loss, errors, failures or corruption.

What are the two requirements for the archive at the core of a version control tool?::Record which versions of which files existed at the same time (consistent snapshots), and store each particular version of a file only once.

What is the problem with the snapshot approach?::It copies every file at every backup, storing unchanged files again and again (wasteful).

What is a manifest in our archiver?::A per-backup CSV file `<timestamp>.csv` with header `filename,hashcode` and one row (relative file name, hash) per file.

What is a hash function?::A function that turns arbitrary data into a fixed-size value; a tiny change in the input gives a completely different hash.

Which hash function and length does our archiver use?::SHA-256, truncated to the first `HASH_LEN = 16` hex digits.

Under which name is a backup copy stored?::`<hash>.bck` directly in the backup directory (no subfolders).

When does `copy_files` copy a file?::Only if `backup_dir/<hash>.bck` does not exist yet.

What does `hash_all(root)` return?::A list of tuples `(relative file name, 16-digit hash)` for all files below `root` matching `**/*.*`.

Which files does `glob("**/*.*", recursive=True)` miss?::Files without a dot in the name (e.g. `Makefile`) and hidden files starting with a dot.

What does `current_time()` return?::The current time as whole seconds since 1970, as a string (e.g. `"1795724968"`).

Why is `current_time` a separate helper function?::So tests can replace it with a mock and know the manifest's name.

What is a helper function?::A function created to support another function that has no other use on its own.

What is pyfakefs?::A library that replaces file functions like `open` with versions working on an in-memory filesystem, for safe and fast tests.

How does a test request the pyfakefs fake filesystem?::By declaring a parameter named `fs`.

What is a pytest fixture?::A function decorated with `@pytest.fixture` that prepares the thing a test runs on; tests request it by parameter name, and it is created fresh for each test.

What does `patch("discount.datetime")` do?::Inside the `with` block, replaces the name `datetime` in module `discount` with a `MagicMock`, and restores the original afterwards.

What does `mock.today.return_value = x` mean?::Calling `mock.today()` will return `x`.
