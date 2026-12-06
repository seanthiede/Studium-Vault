---
course: SoCo
week: 9
sources:
  - "[[HS26_SoCo-file_archiver_java_persistence.pdf]]"
  - "Quellen/Week09/coding/java/archiver/Archiver.java"
  - "Quellen/Week09/coding/java/archiver/LocalArchiver.java"
  - "Quellen/Week09/coding/java/archiver/FileEntry.java"
  - "Quellen/Week09/coding/java/archiver/FileHasher.java"
  - "Quellen/Week09/coding/java/archiver/Main.java"
  - "Quellen/Week09/coding/java/archiver/ZIPArchiver.java"
  - "Quellen/Week09/coding/java/archiver/ZIPArchive.java"
  - "Quellen/Week09/coding/java/lib/commons-codec-1.23.0.jar"
  - "Quellen/Week09/coding/python/local_backup.py"
  - "Quellen/Week09/coding/python/zip_backup.py"
  - "Quellen/Week09/coding/python/hash_all.py"
  - "Quellen/Week09/coding/python/hash_one.py"
  - "Quellen/Week09/coding/recipe.py"
  - "Quellen/Week09/coding/persistence.py"
  - "Book, Ch. 10 A File Archiver, pp. 81–90 (finished this week; book-only part here)"
  - "Book, Ch. 16 Object Persistence, pp. 145–154 (start; continues in Week 10)"
  - "Book, Glossary, pp. 303–324"
tags: [soco]
---

# L09 – File Archiver in Java and Object Persistence

## Overview

Week 09 (Nov 11) has two parts:
1. **A File Archiver in Java (finished)**, Book **Ch. 10** concepts (printed pp. 81–90, PDF pp. 94–103). The Java hashing that was a stub in [[L08 - A File Archiver in Java]] is now implemented (`FileHasher` with `Files.walk`, `MessageDigest` and the Apache Commons Codec library), and `currentTime()` now returns seconds. Then **Example 23: ZIP Archiver**: a subclass `ZIPArchiver` tries to override `backup()` with a **different return type** (`ZIPArchive` instead of the manifest). In **Java this does not compile**; in **Python** (`zip_backup.py`) it runs and then fails at the **caller**. This shows why a subclass must be usable wherever its parent is expected (**Liskov Substitution Principle**).
2. **Object Persistence (start)**, Book **Ch. 16** (printed pp. 145–154, PDF pp. 158–167). How to save data structures to a file and load them again: with Python's `pickle` and `json` (Example 24, `recipe.py`), and with our own small **persistence framework** that writes one `type:value` line per atomic value and handles nested lists recursively (Example 25, `persistence.py`).

Ch. 10 ends this week, so **all of Ch. 10's book-only content is collected in this note** ([[#Book Only Ch. 10]]), as announced in [[L07 - A File Archiver]] and [[L08 - A File Archiver in Java]]. Ch. 16 continues in Week 10, so its book-only parts (strings, sets and dicts, the tests with `StringIO`/`dedent`, the class-based `SaveObjects`/`LoadObjects`, aliasing with `SaveAlias`/`LoadAlias`, the exercises) go into the [[L10 - Object Persistence and Binary Data#Book Only Ch. 16|L10 note]].

| Slide | Content | Code |
|---|---|---|
| 1 | Title: A File Archiver in Java | – |
| 2 | Recap: Local File Archiver (in Python), with the type hints highlighted | `python/local_backup.py` |
| 3 | Recap: File Archiver (in Java) | `java/archiver/*.java` (now complete) |
| 4 | Example 23: ZIP Archiver (in Java) | `ZIPArchiver.java`, `ZIPArchive.java`, `python/zip_backup.py` |
| 5 | Title: Object Persistence (Chapter 16) | – |
| 6 | Example 24: Recipe | `recipe.py` |
| 7 | Example 25: Persistence Framework | `persistence.py` |

> [!warning] Example 23 does not compile as given
> Compiling all files in `java/archiver/` with `javac` (Java 21) fails with two errors in `ZIPArchiver.java`: "`backup()` in `ZIPArchiver` cannot override `backup()` in `Archiver` – return type `ZIPArchive` is not compatible with `List<FileEntry>`" and "method does not override or implement a method from a supertype" (checked). The slides are only titles, so the lecture's intended message is not written down. The most likely point, consistent with the Python counterpart that fails at runtime, is to **show** that Java's compiler rejects an override that breaks the parent's contract. Without the two ZIP files, the archiver compiles and runs correctly (checked).

---

## Concepts

### Polymorphism through a variable of the base type
- `Main` now declares `Archiver archiver = new LocalArchiver(sourceFolder, backupFolder);` (Week 08: `LocalArchiver archiver = ...`). The variable's **declared (static) type** is the abstract class `Archiver`; the object's **runtime type** is `LocalArchiver`.
- The compiler only allows calls that `Archiver` declares (`backup()`). At runtime, `backup()` calls `this.writeManifest(...)` and `this.copyFiles(...)`, and Java runs **`LocalArchiver`'s** implementations: **dynamic dispatch** of overridden methods.
- **Polymorphism:** "Having many different implementations of the same interface. If a set of functions or objects are polymorphic, they can be called interchangeably." *(Book, Glossary, p. 318)*
- **Why:** code that works with an `Archiver` does not need to change when a new back end is added. The book: "other code can use an archiver without knowing what it's doing … it allows old code to use new code without any changes." *(Book, Sec. 10.4, p. 87)*

### Liskov Substitution Principle and the ZIP archiver
- **Liskov Substitution Principle:** "A design rule stating that it should be possible to replace objects in a program with objects of derived classes without breaking the program." *(Book, Glossary, p. 315)*
- `Archiver.backup()` promises: "I return the manifest" (`List<FileEntry>` in Java, `List[Tuple[str, str]]` in Python's `zip_backup.py`). Callers rely on this, e.g. `print(len(manifest))`.
- `ZIPArchiver.backup()` returns a `ZIPArchive` instead, and its `writeManifest`/`copyFiles` do nothing useful (`throw new UnsupportedOperationException()` in Java, `pass` in Python). A `ZIPArchiver` **cannot be substituted** for an `Archiver`.
- **Java:** an overriding method may only return the **same type or a subtype** of the overridden method's return type (covariant return types). `ZIPArchive` is not a subtype of `List<FileEntry>` → **compile-time error** (checked). The violation is detected **before** the program runs.
- **Python:** nothing stops the override; the type hints `-> List[Tuple[str, str]]` vs. `-> ZIPArchive` are not checked. The program runs, `archiver.backup()` returns a `ZIPArchive`, and the **caller** fails: `TypeError: object of type 'ZIPArchive' has no len()` (checked). The error appears far from its cause, in code that was correct for every proper `Archiver`.
- This is the practical meaning of slide 4 in Week 08: static typing catches errors at compile time; dynamic typing finds them only when the faulty code path runs.

> [!note] Additional explanation (not from slides or book)
> A design that respects LSP would either make `ZIPArchiver` really fulfil the contract (write a manifest, store the files in a ZIP, and still return the manifest), or not make it a subclass of `Archiver` at all. A type checker like `mypy` would report the Python override as "Return type 'ZIPArchive' of 'backup' incompatible with return type 'List[Tuple[str, str]]' in supertype 'Archiver'": the same check that `javac` does, but optional.

### Using an external library in Java
- `FileHasher` converts the hash bytes to a hex string with `org.apache.commons.codec.binary.Hex.encodeHexString(...)` from **Apache Commons Codec** (`java/lib/commons-codec-1.23.0.jar`). The JDK's `MessageDigest` only returns raw bytes.
- The `.jar` must be on the **classpath** both when compiling and when running: `javac -cp java/lib/commons-codec-1.23.0.jar ...` and `java -cp "out;java/lib/commons-codec-1.23.0.jar" archiver.Main ...` (on Linux/macOS with `:` instead of `;`).
- Python's `hashlib` gives the hex string directly (`hexdigest()`); no extra library is needed.

> [!note] Additional explanation (not from slides or book)
> Since Java 17 the JDK has its own `java.util.HexFormat.of().formatHex(hashBytes)`, which would avoid the external dependency. In real projects, libraries are usually managed with a build tool (Maven or Gradle) instead of copying `.jar` files.

### Persistence and serialization formats
- **Persistence:** "The act of saving and restoring data, particularly heterogeneous data with irregular structure." *(Book, Glossary, p. 318)*. Key point: "A persistence framework saves and restores objects." *(Book, Ch. 16, p. 145)*
- **Problem it solves:** "Plain text works well for things like this chapter, but the data structures used to represent HTML … or the state of a game aren't easy to represent in prose." Instead we "store objects, i.e., … save a list of dictionaries as-is rather than flattening it into rows and columns" *(Book, Ch. 16 intro, p. 145)*. The archiver's CSV manifests only work because a manifest is a flat table.
- **`pickle`** saves Python objects "in a Python-specific way, while the `json` module saves some kinds of data as text formatted like JavaScript objects. As odd as it may seem, this has become a cross-language standard." *(Book, p. 145)*. **JSON:** "A way to represent data by combining basic values like numbers and character strings in lists and key-value structures." *(Book, Glossary, p. 315)*

| | `pickle` | `json` |
|---|---|---|
| File mode | binary: `"wb"`, `"rb"` | text: `"w"`, `"r"` |
| Readable by | Python only | almost every language; humans can read it |
| Types | (almost) any Python object, incl. tuples, sets, user classes | only `dict`, `list`, `str`, numbers, `bool`, `None` |
| Dict keys | any hashable type | only strings: `{1: "a"}` comes back as `{"1": "a"}` (checked) |
| Aliasing (two references to one object) | preserved (checked: `r[0] is r[1]`) | lost: two separate copies (checked) |
| Safety | loading can execute code: never unpickle untrusted data | only data, safe to parse |

- **The fundamental choice** for user-defined types (*Book, Ch. 16 intro, p. 145*). Since programs can define new classes, a persistence framework has to choose one of the following:
  1. "Only handle built-in types, or even more strictly, only handle types that are common across many languages, so that data saved by Python can be read by JavaScript and vice versa." (JSON's choice; our framework's choice too.)
  2. "Provide a way for programs to convert from user-defined types to built-in types and then save those. This option is less restrictive than the first but can lead to some information being lost", e.g. `User` objects come back as dictionaries.
  3. "Save class definitions as well as objects' values so that when a program reads saved data it can reconstruct the classes and then create fully functional instances of them. This choice is the most powerful, but it is also the hardest to implement, particularly across languages. It is also the riskiest: if a program is running third-party code in order to restore objects, it has to trust that code not to do anything malicious." (Close to what `pickle` does, which is why unpickling untrusted data is dangerous.)

### Our format: one `type:value` per line
- **Atomic value:** "A value that cannot be broken down into smaller parts, such as a Boolean or integer." *(Book, Glossary, p. 304)*
- "We will store each atomic value on a line of its own with a type name and a value separated by a colon" *(Book, Sec. 16.1, p. 146)*:
  ```
  bool:True
  int:123
  ```
- **Why the type name?** In a text file everything is a string. The prefix makes the format **self-describing**: `load` knows that `7` must become the integer `7` and `3.14` a float, and it knows how many following lines belong to a list.
- **Collections:** "we save the number of items in the list, with a recursive call" *(Book, p. 147)*: `list:N`, then the N elements, each saved with `save` again. Book Figure 16.1: `[55, True, 2.71]` becomes `list:3`, `int:55`, `bool:True`, `float:2.71`.
- **Why recursion works:** "`save` and `load` don't need to know what kinds of values are in the list. Each recursive call advances the input or output stream by precisely as many lines as it needs to. As a result, this approach should handle empty lists and nested lists without any extra work." *(Book, Sec. 16.1, p. 147)*. Checked: `[]` → `list:0`; `[1, [2, 3]]` round-trips.
- Design decision: "To keep parsing and testing simple, our framework will store everything as text with one value per line; we will look at non-text options in Chapter 17" (binary data, Week 10) *(Book, p. 145)*.

```mermaid
flowchart TD
    S["save(writer, [False, 3.14, 7])"] --> L["list:3"]
    S --> B["save(False) → bool:False"]
    S --> F["save(3.14) → float:3.14"]
    S --> I["save(7) → int:7"]
```

---

## How Our Implementation Works

### Java archiver: what changed since Week 08

| File | Change |
|---|---|
| `FileHasher.java` | real `hashAll` and new `hashFile` (was a stub returning `null`) |
| `Archiver.java` | `currentTime()` now returns **seconds** (`.substring(0, 10)`) |
| `Main.java` | variable declared as `Archiver`; usage message fixed to `java archiver.Main <source_dir> <backup_dir>` |
| `ZIPArchiver.java`, `ZIPArchive.java` | new (Example 23), do not compile |
| `LocalArchiver.java`, `FileEntry.java` | unchanged (see [[L08 - A File Archiver in Java#How Our Implementation Works]]) |

### `FileHasher.hashAll`
```java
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
```
- **`HASH_LEN`** is a `private static final` constant: one value for the class (`static`), not changeable (`final`), invisible outside (`private`). Python's `HASH_LEN = 16` is a module-level variable that is constant only by convention (upper case).
- **Finding files:** `Files.walk(root)` returns a **`Stream<Path>`** of the root and everything below it, recursively. `.filter(path -> Files.isRegularFile(path))` keeps only regular files (no directories); `path -> ...` is a **lambda expression**. `.toList()` (Java 16+) collects the stream into a `List<Path>`.
- **Relative names:** `root.relativize(file)` turns `example_dir/data/report.csv` into `data/report.csv`, like Python's `glob(..., root_dir=root)` returning relative names. `.toString()` gives the platform's separator (`data\report.csv` on Windows).
- **Manifest:** a `List<FileEntry>` (an `ArrayList`), one `FileEntry(relativePath, hashCode)` per file.
- **Errors:** `Files.walk` throws the checked `IOException` → `try`/`catch`, print and return the (possibly partial) list.
- **Stream closing:** `Files.walk` holds open directory handles and should be closed. `paths.close()` is called at the end of the `try`; if an exception occurs before, it is skipped. `try (Stream<Path> paths = Files.walk(root)) { ... }` would close it in any case.

> [!warning] Java and Python back up different sets of files
> `Files.walk` + `isRegularFile` includes **every** regular file, also hidden ones and files without a dot. Python's `glob("**/*.*")` skips both. Checked on Week 07's `example_dir`: the Java manifest contains `.DS_Store` (6 entries), the Python manifest does not (5 entries). The hashes of the common files are identical. For an exam question like "which files end up in the manifest", the answer depends on the language version.

### `FileHasher.hashFile`
```java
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
```
Step by step, mirroring Python's `hash_file`:

| Step | Java | Python |
|---|---|---|
| read all bytes | `Files.readAllBytes(file)` → `byte[]` | `open(path, "rb").read()` → `bytes` |
| create SHA-256 hasher | `MessageDigest.getInstance("SHA-256")` | `sha256(data)` |
| compute hash | `digest.digest(data)` → 32 raw bytes | (computed in the constructor) |
| to hex text | `Hex.encodeHexString(hashBytes)` (Commons Codec) | `.hexdigest()` |
| truncate | `.substring(0, HASH_LEN)` | `[:HASH_LEN]` |

- **Multi-catch** `catch (IOException | NoSuchAlgorithmException e)`: two checked exceptions handled by one block. `getInstance` throws `NoSuchAlgorithmException` (checked) if the JVM does not know the algorithm name.
- On an error it prints the stack trace and **returns `null`**: the `FileEntry` then contains `null` as its hash and the backup file would be called `null.bck`. Python's version would raise instead.
- The checked hashes are the same as in Python (e.g. `important_notes.txt` → `75d3693623eceaeb`).

### `Archiver.currentTime()` now returns seconds
```java
private static String currentTime() {
  return String.valueOf(System.currentTimeMillis() * 1000).substring(0, 10);
}
```
`currentTimeMillis() * 1000` has 16 digits; the **first 10 digits** are the seconds since 1970. So the manifest is now called e.g. `1795725541.csv` (checked), the same format as Python. (The multiplication by 1000 is now unnecessary; `currentTimeMillis() / 1000` would give the same result. Taking the first 10 characters only works while the seconds have 10 digits, i.e. until the year 2286.)

### Running the finished Java archiver
Compiled without the ZIP files and run with `java -ea` on Week 07's `example_dir` (checked):
```
jbk/
├── 1795725541.csv
├── 75d3693623eceaeb.bck   (important_notes.txt)
├── 88e95ca578326238.bck   (data/report.csv)
├── a2ed461474b724d1.bck   (data/summary.txt)
├── c823e69e72d76efe.bck   (.DS_Store)
├── e1a2762e0c225fcc.bck   (docs/chapter1.txt)
└── f5c930dec6c187be.bck   (docs/chapter2.txt)
```
The manifest `1795725541.csv` has the header `filename,hashcode` and one line per file, like the Python version.

### Example 23: `ZIPArchiver` in Java
```java
public class ZIPArchive {
	private Path sourcePath;
	public ZIPArchive(Path sourcePath) {
		this.sourcePath = sourcePath;
	}
}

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
```
- `ZIPArchive` is just a placeholder holding a path (no ZIP logic yet).
- `ZIPArchiver` has **no backup directory**; its constructor takes only the source.
- Overriding `backup()` with return type `ZIPArchive` is **rejected by the compiler**: an overriding method's return type must be the same as, or a subtype of, the parent's (`List<FileEntry>`). Because the method then overrides nothing, `@Override` produces a second error (both checked). Here `@Override` does its job: it turns a silent mistake into a compile error.
- `writeManifest` and `copyFiles` must exist (they are abstract in `Archiver`), so they are "implemented" by throwing `UnsupportedOperationException` (unchecked). Implementing an abstract method only to refuse it is another sign that `ZIPArchiver` does not really fit the `Archiver` contract.

### Example 23: `zip_backup.py` in Python
```python
class Archiver(ABC):
    ...
    def backup(self) -> List[Tuple[str, str]]:
        manifest: List[Tuple[str, str]] = hash_all(self._source_path)
        timestamp: str = Archiver.current_time()
        self._write_manifest(timestamp, manifest)
        self._copy_files(manifest)
        return manifest
    ...

class ZIPArchive:
    pass

class ZIPArchiver(Archiver):
    def _copy_files(self, manifest: List[Tuple[str, str]]) -> None:
        pass
    def _write_manifest(self, timestamp: str, manifest: List[Tuple[str, str]]) -> None:
        pass
    def __init__(self, source_dir: str):
        super().__init__(source_dir)
    def backup(self) -> ZIPArchive:
        return ZIPArchive()

if __name__ == "__main__":
    ...
    archiver: Archiver = ZIPArchiver(source_folder)
    manifest = archiver.backup()
    print(len(manifest))
```
- In this file, `Archiver.backup()` now **returns the manifest** (`-> List[Tuple[str, str]]`), like the Java version and the book; `local_backup.py` still returns `None`.
- `ZIPArchiver` implements the two abstract methods with `pass` (so it can be instantiated) and overrides `backup()` with a different return type. Python accepts all of this.
- The main block uses the variable annotated as `Archiver`, calls `backup()` and uses the result as a manifest: `len(manifest)` → `TypeError: object of type 'ZIPArchive' has no len()` (checked). `backup_folder` is read but never used.

### Type hints in the Python files (slide 2)
Slide 2 highlights the type hints of `local_backup.py` (`Path`, `str`, `None`, `_csv.writer`). Compared with Week 08, two hints were corrected:
- `time_str: float = time.time()` (was the wrong `str`).
- `writer: _csv._writer = csv.writer(raw)` (was `_csv.writer`, which is a function, not a type; `_csv._writer` is the actual writer type in recent Python versions). Both still use the private module `_csv`.
- `hash_all(root: str | Path)`: the `|` union syntax (Python 3.10+) states that both strings and `Path` objects are accepted; `Archiver.backup` passes a `Path`, the command line a `str`.

### Example 24: `recipe.py` (pickle and JSON)
```python
oil = "oil"
recipe_book = {
    'Pancakes': {
        'ingredients': ['flour', 'milk', 'egg', 'sugar', 'baking powder', oil],
        'steps': [...]
    },
    'Spaghetti': {
        'ingredients': ['spaghetti', 'tomato sauce', 'garlic', 'olive ' + oil],
        'steps': [...]
    }
}

with open("recipe_book.pkl", "wb") as file:
    pickle.dump(recipe_book, file)
with open("recipe_book.pkl", "rb") as file:
    loaded_recipe = pickle.load(file)

with open("recipe_book.json", "w") as file:
    json.dump(recipe_book, file)
with open("recipe_book.json", "r") as file:
    loaded_recipe = json.load(file)
```
- **Data:** a nested structure, dict → dict → lists of strings. Not a flat table, so CSV would not fit.
- `pickle.dump(obj, file)` / `pickle.load(file)`: **binary** files (`"wb"`, `"rb"`). `json.dump(obj, file)` / `json.load(file)`: **text** files (`"w"`, `"r"`). Both are used inside `with` (context managers).
- All three prints show the same dictionary (checked): for this data (only dicts, lists and strings) both formats round-trip perfectly. The JSON file is readable text (`{"Pancakes": {"ingredients": ["flour", ...`), the pickle file is not.
- The differences show up with other data (checked): integer dict keys become strings in JSON; tuple keys cannot be written to JSON at all (`TypeError: keys must be str, int, float, bool or None`); shared sub-objects (aliases) stay shared with pickle but are duplicated by JSON.

> [!note] Additional explanation (not from slides or book)
> `json.dump` escapes non-ASCII characters by default, so "sauté" appears as `sauté` in the file (use `ensure_ascii=False` to keep it). The variable `oil` is used in both recipes; for strings this sharing is invisible (strings cannot be changed), but with a shared **list** pickle and JSON would behave differently, the aliasing problem that Ch. 16 Sec. 16.3 solves (Week 10).

### Example 25: `persistence.py` (our own persistence framework)
**`save`**
```python
def save(writer, thing):
    if isinstance(thing, bool):
        print(f"bool:{thing}", file=writer)

    elif isinstance(thing, int):
        print(f"int:{thing}", file=writer)

    elif isinstance(thing, float):
        print(f"float:{thing}", file=writer)

    elif isinstance(thing, list):
        print(f"list:{len(thing)}", file=writer)
        for element in thing:
            save(writer, element)
```
- `writer` is any file-like object; `print(..., file=writer)` writes the line **plus a newline**.
- **Dispatch on the type** with an `if`/`elif` chain on `isinstance`.
- **`bool` must be checked before `int`:** in Python `bool` is a subclass of `int` (`isinstance(True, int)` is `True`). With `int` first, `True` would be saved as `int:True`, and loading would call `int("True")` → `ValueError`. The book checks `bool` first too *(Book, Sec. 16.1, p. 146)*.
- **Lists:** first the header `list:<length>`, then each element by a **recursive** call to `save`.
- **Unsupported types are silently skipped:** there is no `else`. The book's version raises `ValueError(f"unknown type of thing {type(thing)}")` *(p. 146)*. Consequences (checked): `save(w, "hi")` writes nothing; `save(w, [True, "x", 2])` writes `list:3`, `bool:True`, `int:2`. The header announces 3 elements but only 2 follow, so `load` later fails with `AssertionError: Nothing to read`.

**`load`**
```python
def load(reader):
    line = reader.readline()[:-1]
    assert line, "Nothing to read"
    fields = line.split(":")
    assert len(fields) == 2, f"Badly formatted line {line}"
    key = fields[0]
    value = fields[1]

    if key == "int":
        return int(value)
    if key == "float":
        return float(value)
    if key == "bool":
        names = {"True":True, "False":False}
        return names[value]
    if key == "list":
        length = int(value)
        output = []
        for element in range(length):
            output.append(load(reader))
        return output
```
Step by step:
1. `reader.readline()` reads **one** line including its `\n`; `[:-1]` cuts off the newline that `print` added.
2. An empty string means end of file → `AssertionError: Nothing to read`.
3. `split(":")` must give exactly two parts: type name (`key`) and value.
4. Convert according to the type name: `int(value)`, `float(value)`.
5. **Booleans via a lookup table** `{"True": True, "False": False}`, because `bool("False")` would be `True` (every non-empty string is truthy). An unknown value like `bool:yes` raises `KeyError`.
6. **Lists:** read the length, then call `load(reader)` that many times. Each recursive call consumes exactly the lines of one element, so nested lists work.
7. **Unknown type names** (e.g. `str:hello`) match no `if`, so `load` returns **`None`** without any error. The book raises `ValueError(f"unknown type of thing {line}")` *(p. 147)*.

**Main part**
```python
in_memory_data = [False, 3.14, 7]
with open("output.txt", "w") as file:
    save(file, in_memory_data)
with open("output.txt", "r") as file:
    result = load(file)
    print(f"We loaded a {type(result)} with value {result}")
```
`output.txt` (checked):
```
list:3
bool:False
float:3.14
int:7
```
Output: `We loaded a <class 'list'> with value [False, 3.14, 7]`.

**Lecture vs. book (Sec. 16.1):**

| Aspect | `persistence.py` | Book *(pp. 146–147)* |
|---|---|---|
| Types | `bool`, `int`, `float`, `list` | also `str` (as `str:<lines>` + the lines), `set`, `dict` |
| Order in `save` | bool, int, float, list | bool, float, int, list |
| Unknown type in `save` | silently ignored | `raise ValueError(...)` |
| Splitting a line | `line.split(":")` | `line.split(":", maxsplit=1)` |
| Unknown key in `load` | returns `None` | `raise ValueError(...)` |
| Unknown Boolean | `KeyError` | `assert value in names, f"Unknown Boolean {value}"` |
| Loading a list | explicit loop | list comprehension `[load(reader) for _ in range(int(value))]` |
| Error message | `"Badly formatted line"` | `"Badly-formed line"` |

`maxsplit=1` matters once values can contain a colon (e.g. strings): `"str:a:b".split(":")` gives three parts and fails the length check. **List comprehension:** "A single expression that constructs a list by looping over its items." *(Book, Glossary, p. 315)*

---

## Book Only Ch. 10

> [!info] Not covered in the lecture, but part of an exam-relevant chapter
> Ch. 10 (A File Archiver) was taught in Weeks 07–09; this is its book-only content, collected here because Week 09 is the last week of the chapter. Covered in the lectures and therefore not repeated: hashing and manifests, `hash_all`, `write_manifest`, `copy_files`, `current_time` ([[L07 - A File Archiver]]); the pyfakefs tests and fixtures ([[L07 - A File Archiver]]); the refactoring into a base class ([[L08 - A File Archiver in Java]]).

### Chapter 10 key points and terms
*(Book, Ch. 10, p. 81)*
- Version control tools use hashing to uniquely identify each saved file.
- Each snapshot of a set of files is recorded in a manifest.
- Using a mock filesystem for testing is safer and faster than using the real thing.
- Operations involving multiple files may suffer from race conditions.
- Use a base class to specify what a component must be able to do and derive child classes to implement those operations.

Terms defined: atomic operation, base class, compression (of file), Coordinated Universal Time, data migration, file locking, helper function, manifest, race condition, successive refinement, time of check - time of use, timestamp, top-down design, version control system.

Motivation: "We've written almost a thousand lines of Python so far. We could recreate it if we had to, but we'd rather not have to. We'd also like to be able to see what we've changed and to collaborate with other people." The tool "won't create and merge branches"; for that the book points to Mary Rose Cook's Gitlet and Thibault Polge's *Write yourself a Git* *(Book, p. 81)*.

### The book's `hash_all` and its output
*(Book, Sec. 10.1, p. 82)*
```python
HASH_LEN = 16

def hash_all(root):
    result = []
    for name in glob("**/*.*", root_dir=root, recursive=True):
        full_name = Path(root, name)
        with open(full_name, "rb") as reader:
            data = reader.read()
            hash_code = sha256(data).hexdigest()[:HASH_LEN]
            result.append((name, hash_code))
    return result
```
Hashing happens inline (the lecture moved it to `hash_one.py`). For a `sample_dir` with `a.txt`, `b.txt`, `sub_dir/c.txt`, `python hash_all.py sample_dir` prints a header `filename,hash` and three rows; the order (`b.txt`, `a.txt`, `sub_dir/c.txt`) shows that `glob` does not sort. The truncation to 16 digits "greatly increases the odds of collision, so real version control systems don't do this, but it makes our program's output easier to show on screen."

### The book's tests of `hash_all`
*(Book, Sec. 10.2, p. 84)*
```python
from hash_all import hash_all, HASH_LEN

def test_hashing(our_fs):
    result = hash_all(".")
    expected = {"a.txt", "b.txt", "sub_dir/c.txt"}
    assert {r[0] for r in result} == expected
    assert all(len(r[1]) == HASH_LEN for r in result)

def test_change(our_fs):
    original = hash_all(".")
    original = [entry for entry in original if entry[0] == "a.txt"][0]
    with open("a.txt", "w") as writer:
        writer.write("this is new content for a.txt")
    changed = hash_all(".")
    changed = [entry for entry in changed if entry[0] == "a.txt"][0]
    assert original != changed
```
- `test_hashing` compares a **set** of names (order-independent, unlike the lecture's `test_hashall`) and checks that every hash has exactly `HASH_LEN` characters (`all(...)` with a generator expression).
- `test_change` checks the key property of hashing: changing a file's content changes its hash.

### Storing manifests: UTC timestamps
"For now, we will store manifests in CSV files named `ssssssssss.csv`, where `ssssssssss` is the UTC timestamp of the backup's creation." *(Book, Sec. 10.3, p. 84)*. A real system "would support remote storage as well so that losing one hard drive wouldn't mean losing all our work, so we need to design our system with multiple back ends in mind" *(p. 84)*: the reason for the `Archiver` base class.

### Race conditions and time of check/time of use
*(Book, Sec. 10.3 box "Time of Check/Time of Use", p. 85)*
- "Our naming convention for manifests will fail if we try to create two or more backups in the same second. This might seem unlikely, but many faults and security holes are the result of programmers assuming things weren't going to happen."
- A two-part naming scheme (`ssssssss-a.csv`, `ssssssss-b.csv`, …) "leads to a race condition called time of check/time of use. If two users run the backup tool at the same time, they will both see that there isn't a file (yet) with the current timestamp, so they will both try to create the first one."
- "Ensuring that multi-file updates are atomic operations (i.e., that they always appear to be a single indivisible step) is a hard problem; file locking is a common approach, but complete solutions are out of the scope of this book."
- More race conditions in our code: "if two people are creating backups at the same time, they could both discover that the backup directory doesn't exist and then both try to create it. Whoever does so first will succeed, but whoever comes second will fail." *(p. 85)*
- Definitions *(Book, Glossary)*:
  - **Race condition:** "A situation in which a result depends on the order in which two or more concurrent operations are carried out." *(p. 319)*
  - **Time of check - time of use:** "A race condition in which a process checks the state of something and then operates on it, but some other process might alter that state between the check and the operation." *(p. 323)*
  - **Atomic operation:** "An operation that is guaranteed to complete, i.e., one that cannot be interrupted part-way through." *(p. 304)*
  - **File locking:** "The act of restricting updates to a file, or its deletion, so that operations on it appear atomic." *(p. 311)*

```mermaid
sequenceDiagram
    participant A as User A
    participant FS as Backup directory
    participant B as User B
    A->>FS: does 1700000000-a.csv exist? (check)
    FS-->>A: no
    B->>FS: does 1700000000-a.csv exist? (check)
    FS-->>B: no
    A->>FS: create 1700000000-a.csv (use)
    B->>FS: create 1700000000-a.csv (use) → overwrites / fails
```
The same pattern hides in `copy_files` (`if not backup_path.exists(): shutil.copy(...)`) and in `write_manifest` (`if not backup_dir.exists(): backup_dir.mkdir()`): between the check and the action, another process can change the state.

### Successive refinement in practice
*(Book, Sec. 10.3, p. 85)*. The book's `backup` function (which **returns** `manifest`) is written first, "or rather, it will once we fill in all the functions it depends on". "Writing a high-level function first and then filling in the things it needs is called successive refinement or top-down design. In practice, nobody designs code and then implements the design without changes unless they have solved closely-related problems before [Petre2016]. Instead, good programmers jump back and forth between higher and lower levels of design, adjusting their overall strategy as work on low-level details reveals problems or opportunities they hadn't foreseen."

### A real-files run and the mocked test of `backup`
*(Book, Sec. 10.3, p. 86)*
```
BACKUPS=/tmp/backups
rm -rf $BACKUPS
python backup.py sample_dir $BACKUPS
tree --charset ascii $BACKUPS
```
Result: `1695482691.csv` plus three `.bck` files. "The rest of our tests use a fake filesystem and a mock replacement for the `current_time` function (so that we know what the manifest file will be called)":
```python
FILES = {"a.txt": "aaa", "b.txt": "bbb", "sub_dir/c.txt": "ccc"}

@pytest.fixture
def our_fs(fs):
    for name, contents in FILES.items():
        fs.create_file(name, contents=contents)

def test_nested_example(our_fs):
    with patch("backup.current_time", return_value=1234):
        manifest = backup(".", "/backup")
    for filename, hash_code in manifest:
        assert Path("/backup", f"{hash_code}.bck").exists()
        assert Path("/backup", "1234.csv").exists()
```
- The fixture is built from a dictionary `FILES` (data-driven instead of three `create_file` lines).
- `patch("backup.current_time", return_value=1234)` replaces the helper inside the `with` block, so the manifest must be called `1234.csv`. This is the reason the book made `current_time` a separate function ([[L07 - A File Archiver]]).
- The test needs `backup` to **return the manifest**, which the book's version does and the lecture's Python `backup.py`/`local_backup.py` do not.

> [!warning] Small inconsistency in the book's test
> `current_time` normally returns a **string**, and `write_manifest` builds the name with `f"{timestamp}.csv"`. The mock returns the **int** `1234`; this still works because the f-string converts it. With the lecture's `timestamp + ".csv"`, an int would raise `TypeError`, so the lecture code would need `return_value="1234"`.

### `Archive`, `ArchiveLocal` and "old code can use new code"
*(Book, Sec. 10.4, pp. 86–87)*
```python
class Archive:
    def __init__(self, source_dir):
        self._source_dir = source_dir

    def backup(self):
        manifest = hash_all(self._source_dir)
        self._write_manifest(manifest)
        self._copy_files(manifest)
        return manifest
```
- The book's base class is called `Archive` (lecture: `Archiver`), is **not** declared abstract (no `ABC`), and its `_write_manifest` takes only the manifest (the timestamp would be computed inside the subclass). The child class is `ArchiveLocal` (lecture: `LocalArchiver`): `archiver = ArchiveLocal(source_dir, backup_dir)`.
- "we could create an archiver that compresses the files it archives by deriving a new class from `ArchiveLocal` and writing a new `_copy_files` method." **Compression (of file):** "Any of several techniques for reducing the size required to store a file. Compression works by finding patterns and replacing them with shorter sequences of bits or bytes." *(Book, Glossary, p. 307)*. (The lecture's ZIP archiver takes a different route: it replaces `backup()` itself and breaks the contract.)
- "More importantly, other code can use an archiver without knowing what it's doing":
  ```python
  def analyze_and_save(options, archiver):
      data = read_data(options)
      results = analyze_data(data)
      save_everything(results)
      archiver.backup()
  ```
  `analyze_and_save` "doesn't know whether the archive is compressing files or whether they're being saved locally or remotely. This example highlights one of the strengths of object-oriented programming: it allows old code to use new code without any changes." *(p. 87)*

### Summary and concept map (Sec. 10.5)
"Figure 10.3 summarizes the key ideas in this chapter, which are the foundation of most modern tools for doing backups and version control." *(Book, p. 87)*
```mermaid
graph LR
    VC[version control] -- creates --> M[manifest]
    VC -- uses --> HF[hash function]
    HF -- produces --> HC[hash code]
    HC -- uniquely identifies --> F[set of files]
    M -- records --> F
    M -- needs --> UN[unique name]
    UN -- must avoid --> RC[race conditions]
    VC -- tested with --> MO[mock object]
    MO -- saves instead of --> FS[files]
```
(Reconstructed from the extracted text of the figure; the layout and some labels may differ.)

### Exercises (Sec. 10.6, pp. 88–89)
Listed, not solved:
- **Sequencing Backups:** number manifests `00000001.csv`, `00000002.csv`, … instead of timestamps. Why doesn't this solve the time of check/time of use race condition?
- **JSON Manifests:** (1) save JSON manifests as well as CSV, based on a command-line flag; (2) a program `migrate.py` that converts CSV manifests to JSON ("The program's name comes from the term data migration"); (3) store the user name of the creator in each manifest and migrate old files. **Data migration:** "The act of moving data from one system or format to another." *(Book, Glossary, p. 308)*
- **Mock Hashes:** use a function `ourHash` to hash files; a replacement that returns a predictable value (e.g. the first few characters); rewrite the tests. How did you let the tests control which hash function is used?
- **Comparing Manifests:** `compare-manifests.py` reports files with the same name but different hashes (changed), same hash but different names (renamed), and files only in the first (deleted) or only in the second (added).
- **From One State to Another:** `from_to.py` takes a directory and a manifest and adds, removes and/or renames files to restore the manifest's state, with file operations only where needed; plus tests with pytest and a mock filesystem.
- **File History:** `file_history.py` traces a file back in time through the available manifests; plus tests.
- **Pre-commit Hooks:** before backing up, load and run `pre_commit` from `pre_commit.py` in the root of the files; back up only if it returns `True` (no backup on `False` or an exception).

---

## Book Only Ch. 16

> [!info] Not covered in the lecture, but part of an exam-relevant chapter
> Ch. 16 continues in Week 10, so its book-only content (the string format `str:<lines>`, sets and dicts, testing with `StringIO` and `dedent`, the Open-Closed Principle and the class-based `SaveObjects`/`LoadObjects` with `hasattr`/`getattr`, aliasing and circular structures with `SaveAlias`/`LoadAlias` and its bug, the concept map and the exercises) will be collected in the [[L10 - Object Persistence and Binary Data#Book Only Ch. 16|L10 note]].

---

## Python vs. Java

| Topic | Python | Java (Week 09) |
|---|---|---|
| Walk a directory tree | `glob("**/*.*", root_dir=root, recursive=True)` | `Files.walk(root)` → `Stream<Path>`, then `.filter(...)`, `.toList()` |
| Which files | names with a dot; hidden files skipped | every regular file, incl. hidden ones and names without a dot |
| Relative path | returned directly by `glob(root_dir=...)` | `root.relativize(file)` |
| Anonymous function | `lambda p: p.is_file()` | lambda `path -> Files.isRegularFile(path)` |
| Read a file's bytes | `open(path, "rb").read()` | `Files.readAllBytes(file)` |
| SHA-256 | `hashlib.sha256(data).hexdigest()` | `MessageDigest.getInstance("SHA-256").digest(data)` + `Hex.encodeHexString(...)` |
| External library | none needed | Apache Commons Codec `.jar` on the classpath (`-cp`) |
| Truncate | `[:HASH_LEN]` | `.substring(0, HASH_LEN)` |
| Constant | `HASH_LEN = 16` (convention) | `private static final int HASH_LEN = 16;` (enforced) |
| Several exceptions in one handler | `except (OSError, ValueError) as e:` | multi-catch `catch (IOException \| NoSuchAlgorithmException e)` |
| Closing the directory stream | (not needed for `glob`) | `paths.close()`; better try-with-resources |
| Variable typed as the base class | `archiver: Archiver = ZIPArchiver(...)` (hint only) | `Archiver archiver = new LocalArchiver(...)` (checked) |
| Override with an incompatible return type | allowed; caller fails at runtime (`TypeError ... has no len()`) | **compile error** (return type must be the same or a subtype) |
| "Not supported" step | `pass` (silently does nothing) | `throw new UnsupportedOperationException();` |
| Saving objects | `pickle` (Python-specific), `json` (cross-language) | `java.io.Serializable` + `ObjectOutputStream` (Java-specific), or a JSON library |

> [!note] Additional explanation (not from slides or book)
> The last row is my addition: Java's built-in serialization (`implements Serializable`, `ObjectOutputStream.writeObject`) is the counterpart of `pickle`: Java-specific, preserves object references (aliasing), and just as dangerous with untrusted input. JSON in Java needs a library (e.g. Jackson or Gson).

---

## Connections

- **Builds on [[L08 - A File Archiver in Java]]:** the stubbed `hashAll` is now implemented; the timestamp is fixed; the abstract `Archiver` is used through a base-type variable. The ZIP example tests the limits of that class hierarchy.
- **Builds on [[L07 - A File Archiver]]:** same manifest and storage format; the CSV manifest is a first, flat kind of persistence.
- **Builds on [[L01 - Objects and Classes]] and [[L06 - Protocols]]:** polymorphism and overriding; `with open(...)` for pickle/JSON files; `print(..., file=writer)` writes to any file-like object.
- **Builds on [[L03 - An Interpreter, Scope and the Call Stack]]:** `save`/`load` recurse over a nested data structure exactly like the interpreter's `do` recursed over nested expressions; the type name in each line plays the role of the operation name.
- **Prepares for:**
  - **Week 10 (Ch. 16 continued, Ch. 17 Binary Data):** strings, sets, dicts; class-based savers with dynamic dispatch (`getattr`) and the Open-Closed Principle; aliasing and circular structures; then binary formats instead of text.
  - **Week 11 (Ch. 18 A Database):** storing records persistently.

---

## Exam Practice

### Single-choice questions

**SC 1.** Why does the Week 09 Java code not compile when `ZIPArchiver.java` is included?
- A) Because `ZIPArchiver` does not implement the abstract methods `writeManifest` and `copyFiles`
- B) Because `ZIPArchiver.backup()` returns `ZIPArchive`, which is not compatible with the return type `List<FileEntry>` of `Archiver.backup()`
- C) Because `UnsupportedOperationException` is a checked exception that is not declared
- D) Because `ZIPArchiver` has no backup directory parameter in its constructor
- E) Because `@Override` is not allowed on `protected` methods

> [!success]- Answer SC 1
> **B.** An overriding method must return the same type or a subtype (checked: "return type ZIPArchive is not compatible with List<FileEntry>").
> - A: it does implement both (by throwing exceptions).
> - C: `UnsupportedOperationException` is unchecked (a `RuntimeException`).
> - D: a subclass constructor may have any parameters, as long as it calls a parent constructor.
> - E: `@Override` works for any overriding method.

**SC 2.** What happens when `python zip_backup.py <src> <dst>` is run?
- A) Python refuses to load the module, because `ZIPArchiver.backup` has a different return type hint than `Archiver.backup`
- B) `TypeError` when creating `ZIPArchiver`, because it is abstract
- C) The backup runs, then `print(len(manifest))` fails with `TypeError: object of type 'ZIPArchive' has no len()`
- D) It prints `0`, because the ZIP archive is empty
- E) It creates a ZIP file in `<dst>`

> [!success]- Answer SC 2
> **C.** Python does not check the override; `backup()` returns a `ZIPArchive`, and the caller fails (checked).
> - A: type hints are not checked at runtime.
> - B: `ZIPArchiver` implements both abstract methods (with `pass`), so it can be instantiated.
> - D: `ZIPArchive` has no `__len__`.
> - E: `ZIPArchive` is an empty placeholder class, and `<dst>` is never used.

**SC 3.** Run on the same directory, how do the manifests of the Java and the Python archiver differ?
- A) They are identical
- B) Java's manifest also contains hidden files (e.g. `.DS_Store`) and files without a dot in their name; Python's `glob("**/*.*")` skips them
- C) Java's manifest contains full 64-digit hashes, Python's 16-digit ones
- D) Java's manifest contains absolute paths, Python's relative ones
- E) Python's manifest also contains directories

> [!success]- Answer SC 3
> **B.** `Files.walk` + `isRegularFile` takes every regular file (checked: 6 vs. 5 entries on `example_dir`).
> - C: both truncate to `HASH_LEN = 16`.
> - D: Java uses `root.relativize(file)`, so paths are relative.
> - E: `glob` with `*.*` only matches names with a dot; the directories here have none, and `copy_files` would fail on a directory anyway.

**SC 4.** What does `Archiver.currentTime()` return in the Week 09 Java version?
- A) `String.valueOf(System.currentTimeMillis())`, the milliseconds as a string
- B) The first 10 digits of `currentTimeMillis() * 1000` as a string, i.e. the seconds since 1970
- C) A `long` with the seconds since 1970
- D) The milliseconds times 1000, as in Week 08
- E) The current date in ISO format

> [!success]- Answer SC 4
> **B.** `.substring(0, 10)` was added this week; the result has the same format as Python's `current_time` (e.g. `1795725541`, checked).
> - A: no `* 1000`/substring in that option, and milliseconds have 13 digits.
> - C: the method returns `String`.
> - D: that was Week 08.
> - E: no date formatting.

**SC 5.** In `persistence.py`, `save(writer, [True, "x", 2])` is called and the result is loaded again with `load`. What happens?
- A) `load` returns `[True, "x", 2]`
- B) `save` raises `ValueError` for the string
- C) `save` writes `list:3`, `bool:True`, `int:2` (the string is skipped), and `load` fails with `AssertionError: Nothing to read`
- D) `load` returns `[True, None, 2]`
- E) `save` writes `str:x` for the string, which `load` turns into `None`

> [!success]- Answer SC 5
> **C.** There is no `else` branch, so unsupported types are silently skipped; the header still says 3 elements (checked).
> - B: that is the book's `save` *(p. 146)*.
> - D: nothing is written for the string, so no line exists to be loaded as `None`.
> - E: the lecture's `save` has no `str` case.

**SC 6.** Why does `save` in `persistence.py` check `isinstance(thing, bool)` **before** `isinstance(thing, int)`?
- A) Because booleans are more common than integers
- B) Because `bool` is a subclass of `int`; with `int` first, `True` would be saved as `int:True`, and loading would fail on `int("True")`
- C) Because `isinstance` only works for `bool` when it is the first check
- D) Because the file format requires booleans to be written first
- E) The order does not matter

> [!success]- Answer SC 6
> **B.** `isinstance(True, int)` is `True` in Python. The book uses the same order *(Sec. 16.1, p. 146)*.
> - D: the format has no such rule; order in the file follows the data.
> - E: it matters for `bool`/`int` (it does not matter for `int`/`float`).

**SC 7.** Which statement about `pickle` and `json` (Example 24, Book Ch. 16 intro) is correct?
- A) Both write text files; `pickle` just uses a more compact text format
- B) `json` preserves shared references (aliases) and can save any Python object
- C) `pickle` is Python-specific and writes binary files; `json` writes text that has become a cross-language standard but supports only some kinds of data
- D) `json.load` returns dictionary keys with their original types, e.g. `1` stays an `int`
- E) Unpickling data from an untrusted source is safe, because `pickle` only stores values

> [!success]- Answer SC 7
> **C.** *(Book, Ch. 16 intro, p. 145)*; `recipe.py` uses `"wb"`/`"rb"` for pickle and `"w"`/`"r"` for JSON.
> - A: pickle is binary.
> - B: JSON duplicates shared objects (checked) and handles only built-in types.
> - D: JSON object keys are always strings: `{1: "a"}` → `{"1": "a"}` (checked).
> - E: loading objects can run code, the "riskiest" option *(p. 145)*.

**SC 8.** What does `load` in `persistence.py` return when it reads the line `str:hello`?
- A) The string `"hello"`
- B) It raises `ValueError("unknown type of thing str:hello")`
- C) It raises `AssertionError: Badly formatted line str:hello`
- D) The string `"str:hello"`
- E) None of the others

> [!success]- Answer SC 8
> **E.** The line has two fields, so both assertions pass; but no `if` matches `"str"`, so the function ends without `return` and returns `None`.
> - A: the lecture version has no `str` case.
> - B: that is the book's `load` *(p. 147)*.
> - C: `"str:hello".split(":")` gives exactly 2 fields.
> - D: the value is never returned as-is.

### Kprim questions

**Kprim 1.** About the finished Java archiver of Week 09:
1. In `Main`, the variable is declared as `Archiver` but refers to a `LocalArchiver`; `backup()` then calls `LocalArchiver`'s `writeManifest` and `copyFiles`.
2. `hashFile` returns `null` if the file cannot be read or SHA-256 is not available.
3. The stream returned by `Files.walk` is closed even if an exception is thrown while the files are hashed.
4. `ZIPArchiver` may override `backup()` with return type `ZIPArchive`, because `ZIPArchive` is a class.

> [!success]- Solution Kprim 1
> 1. **True.** Dynamic dispatch of overridden methods (polymorphism, *Book, Glossary, p. 318*).
> 2. **True.** The multi-catch block prints the stack trace and `return null;`.
> 3. **False.** `paths.close()` is the last statement in the `try`; an exception skips it. Try-with-resources would close it in any case.
> 4. **False.** The return type must be the same as or a subtype of `List<FileEntry>`; being a class is not enough (compile error, checked).

**Kprim 2.** About the file format of our persistence framework (`persistence.py`):
1. Every atomic value is stored on its own line as `type:value`.
2. A list is stored as `list:N` followed by its N elements, each saved recursively, so nested lists need no extra code.
3. `load` uses `readline()[:-1]` to remove the newline that `print` added.
4. `load` converts the value of a `bool` line with `bool(value)`.

> [!success]- Solution Kprim 2
> 1. **True.** *(Book, Sec. 16.1, p. 146)*
> 2. **True.** "Each recursive call advances the input or output stream by precisely as many lines as it needs to." *(Book, p. 147)*
> 3. **True.**
> 4. **False.** It uses the lookup table `{"True": True, "False": False}`; `bool("False")` would be `True`.

**Kprim 3.** About persistence in general (Book Ch. 16 intro, `recipe.py`):
1. `pickle` saves data in a Python-specific way; `json` saves some kinds of data as text that has become a cross-language standard.
2. After `json.dump({1: "a"}, f)` and `json.load(f)`, the key is the integer `1` again.
3. Saving class definitions together with the objects' values is the most powerful option, but also the hardest and the riskiest.
4. `recipe.py` opens the pickle file in text mode (`"w"` and `"r"`).

> [!success]- Solution Kprim 3
> 1. **True.** *(Book, p. 145)*
> 2. **False.** JSON keys are strings; it comes back as `"1"` (checked).
> 3. **True.** *(Book, p. 145, option 3)*
> 4. **False.** It uses `"wb"` and `"rb"`; pickle data is binary.

### Parsons problem 1 (Python)

`load` from `persistence.py` **without the `float` case**. It:
- reads one line, removes the newline and checks that the line is not empty;
- splits the line at the colon, checks that there are exactly two fields and stores them as key and value;
- returns an `int` for `int` lines, a Boolean (via a lookup table) for `bool` lines, and for `list` lines reads the given number of elements recursively and returns them as a list. Keep the order int, bool, list.

Put the lines in order **and give each line's indentation level**. **2 lines are distractors.**

```
 1  output = []
 2  if key == "bool":
 3  return bool(value)
 4  line = reader.readline()[:-1]
 5  return output
 6  key = fields[0]
 7  def load(reader):
 8  output.append(load(reader))
 9  return int(value)
10  assert len(fields) == 2, f"Badly formatted line {line}"
11  if key == "list":
12  output.append(load(line))
13  value = fields[1]
14  names = {"True":True, "False":False}
15  for element in range(length):
16  fields = line.split(":")
17  if key == "int":
18  length = int(value)
19  assert line, "Nothing to read"
20  return names[value]
```

> [!success]- Solution Parsons 1
> Order (4 spaces = one indentation level):
> ```
> 7
>     4
>     19
>     16
>     10
>     6
>     13
>     17
>         9
>     2
>         14
>         20
>     11
>         18
>         1
>         15
>             8
>         5
> ```
> Resulting code:
> ```python
> def load(reader):
>     line = reader.readline()[:-1]
>     assert line, "Nothing to read"
>     fields = line.split(":")
>     assert len(fields) == 2, f"Badly formatted line {line}"
>     key = fields[0]
>     value = fields[1]
>     if key == "int":
>         return int(value)
>     if key == "bool":
>         names = {"True":True, "False":False}
>         return names[value]
>     if key == "list":
>         length = int(value)
>         output = []
>         for element in range(length):
>             output.append(load(reader))
>         return output
> ```
> **Distractors:**
> - **3** `return bool(value)`: `bool("False")` is `True`, because every non-empty string is truthy.
> - **12** `output.append(load(line))`: the recursive call must get the **reader** (the stream) to read the next lines; `line` is a string without `readline`.
>
> **Dependencies:** `line` (4) before its checks (19, 16); `fields` (16) before the length check (10) and before `key`/`value` (6, 13); in the list case, `length` (18) and `output` (1) before the loop (15); the recursive append (8) inside the loop; `return output` (5) after the loop at level 2 (at level 3 the function would return after the first element).

### Parsons problem 2 (Java)

`FileHasher.hashAll` from Week 09. It:
- creates an empty result list;
- in a `try` block, walks the directory tree, keeps only regular files, and for each file computes the path relative to the root and the hash, and adds a `FileEntry`; then closes the stream;
- catches an `IOException` by printing the stack trace, and finally returns the result list.

Put the lines in order. Braces are separate lines; `}` lines that close a block and open the next one (like `} catch (...) {`) are single lines. **3 lines are distractors.**

```
 1  }
 2  String hashCode = FileHasher.hashFile(file);
 3  List<Path> files = paths.filter(path -> Files.isDirectory(path)).toList();
 4  return result;
 5  try {
 6  public static List<FileEntry> hashAll(Path root){
 7  } catch (NoSuchAlgorithmException e) {
 8  paths.close();
 9  List<FileEntry> result = new ArrayList<FileEntry>();
10  String relativePath = root.relativize(file).toString();
11  e.printStackTrace();
12  for (Path file: files) {
13  }
14  Stream<Path> paths = Files.walk(root);
15  String relativePath = file.relativize(root).toString();
16  } catch (IOException e) {
17  result.add(new FileEntry(relativePath, hashCode));
18  List<Path> files = paths.filter(path -> Files.isRegularFile(path)).toList();
19  }
```

> [!success]- Solution Parsons 2
> Order: `6, 9, 5, 14, 18, 12, 10, 2, 17, 1, 8, 16, 11, 13, 4, 19`
> (The plain `}` lines 1, 13, 19 are interchangeable; 10 and 2 may be swapped.)
>
> Resulting code:
> ```java
> public static List<FileEntry> hashAll(Path root){
> List<FileEntry> result = new ArrayList<FileEntry>();
> try {
> Stream<Path> paths = Files.walk(root);
> List<Path> files = paths.filter(path -> Files.isRegularFile(path)).toList();
> for (Path file: files) {
> String relativePath = root.relativize(file).toString();
> String hashCode = FileHasher.hashFile(file);
> result.add(new FileEntry(relativePath, hashCode));
> }
> paths.close();
> } catch (IOException e) {
> e.printStackTrace();
> }
> return result;
> }
> ```
> **Distractors:**
> - **3** `filter(path -> Files.isDirectory(path))`: keeps only directories; `hashFile` would then fail to read them.
> - **7** `} catch (NoSuchAlgorithmException e) {`: that exception is caught inside `hashFile`; nothing in this `try` can throw it, and catching a checked exception that the `try` block never throws is a **compile error**.
> - **15** `file.relativize(root)`: the wrong direction; it gives a path from the file back up to the root (e.g. `..\..`), not the file's path relative to the root.
>
> **Dependencies:** `result` (9) must be declared **before** the `try` so it is still visible at `return result;` (4) after the `try`/`catch`; `paths` (14) before `files` (18); the loop body needs `relativePath` and `hashCode` before `result.add` (17); `paths.close()` (8) after the loop, inside the `try`; the method ends with `return result;` and the closing brace.

### Why / when questions

> [!question]- Why does Java reject `ZIPArchiver.backup()` while Python accepts it, and which principle is at stake?
> `Archiver.backup()` promises to return the manifest; callers like `print(len(manifest))` rely on that. The Liskov Substitution Principle says that objects of a derived class must be usable wherever the base class is expected without breaking the program *(Book, Glossary, p. 315)*. Java's compiler enforces part of this contract: an overriding method must return the same type or a subtype, so `ZIPArchive` instead of `List<FileEntry>` is a compile error. Python does not check overrides or type hints, so the program starts and fails only when a caller uses the result (`TypeError ... has no len()`), far from the faulty override.

> [!question]- Why does our persistence format write a type name in front of every value?
> In a text file, `7`, `7.0` and `True` are all just characters. Without the type, `load` could not know whether to call `int`, `float` or the Boolean lookup. For collections, the "type" line also carries the **length** (`list:3`), so `load` knows how many following lines belong to the list; nested lists then work by recursion, because each call consumes exactly its own lines *(Book, Sec. 16.1, pp. 146–147)*. The format is self-describing: the reader needs no outside schema.

> [!question]- When should you use `pickle`, and when JSON?
> `pickle`: when only Python programs you trust will read the data and you need Python-specific types (tuples, sets, user classes) or preserved aliasing, e.g. caching intermediate results. JSON: when other languages or people must read the data, or the data comes from outside; it is text, cross-language and safe to parse, but supports only dicts, lists, strings, numbers, Booleans and `None`, turns keys into strings and loses aliasing *(Book, Ch. 16 intro, p. 145)*. Never unpickle untrusted data: restoring objects can run code (the "riskiest" option, p. 145).

> [!question]- Why doesn't adding a suffix (`-a.csv`, `-b.csv`) solve the problem of two backups in the same second?
> Choosing the next free name means "check whether `…-a.csv` exists, then create it". Between the check and the creation, a second process can perform the same check, also see no file, and also create `…-a.csv`: a **time of check/time of use** race condition *(Book, Sec. 10.3 box, p. 85)*. Only making "check and create" one **atomic** operation (e.g. with file locking, or an operating-system call that fails if the file already exists) removes the race. The same pattern hides in `copy_files` and in creating the backup directory.

---

## Flashcards

#flashcards/soco

What is the Liskov Substitution Principle?::Objects of a derived class must be usable wherever the base class is expected without breaking the program.

Why does Java's `ZIPArchiver` not compile?::It overrides `List<FileEntry> backup()` with return type `ZIPArchive`; an override must return the same type or a subtype.

What happens with the same override in Python (`zip_backup.py`)?::It is accepted; the caller fails at runtime with `TypeError: object of type 'ZIPArchive' has no len()`.

How does `FileHasher.hashAll` find the files?::`Files.walk(root)` gives a `Stream<Path>`, filtered with `Files.isRegularFile`, collected with `.toList()`.

How does the Java archiver get a path relative to the source directory?::`root.relativize(file)`.

How does `FileHasher.hashFile` compute the hash?::`Files.readAllBytes`, `MessageDigest.getInstance("SHA-256").digest(data)`, `Hex.encodeHexString(...)` (Apache Commons Codec), `.substring(0, HASH_LEN)`.

What does `hashFile` return on an `IOException` or `NoSuchAlgorithmException`?::It prints the stack trace and returns `null`.

What does Java's `currentTime()` return in Week 09?::The first 10 digits of `currentTimeMillis() * 1000` as a String, i.e. seconds since 1970.

What is persistence?::Saving and restoring data, particularly heterogeneous data with irregular structure.

What is an atomic value?::A value that cannot be broken down into smaller parts, such as a Boolean or an integer.

How is `pickle` different from `json`?::`pickle`: Python-specific, binary, (almost) any object, keeps aliases, unsafe for untrusted data. `json`: text, cross-language, only basic types, string keys, loses aliases.

What are the three options for handling user-defined types in a persistence framework?::(1) Only built-in types; (2) convert user types to built-in types (may lose information); (3) save class definitions too (most powerful, hardest, riskiest).

How does our framework store the list `[False, 3.14, 7]`?::`list:3`, `bool:False`, `float:3.14`, `int:7`, one per line.

Why must `save` check `bool` before `int`?::`bool` is a subclass of `int`; otherwise `True` would be saved as `int:True` and fail to load.

Why does `load` use a lookup table for Booleans?::`bool("False")` is `True`; the table `{"True": True, "False": False}` maps the text correctly.

What does the lecture's `load` return for an unknown type name like `str:hello`?::`None` (no branch matches; the book raises `ValueError`).

What is a race condition?::A situation in which the result depends on the order in which two or more concurrent operations are carried out.

What is time of check/time of use?::A race condition where a process checks a state and then acts on it, but another process changes the state in between.

What is an atomic operation?::An operation that cannot be interrupted part-way through; it appears as one indivisible step.

What is file locking?::Restricting updates to a file (or its deletion) so that operations on it appear atomic.

How does the book's test make the manifest name predictable?::`with patch("backup.current_time", return_value=1234):`, so the manifest is `1234.csv`.

What does `analyze_and_save` illustrate?::Old code can use new code without changes: it calls `archiver.backup()` without knowing which archiver subclass it has.
