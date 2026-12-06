---
course: SoCo
week: 8
sources:
  - "[[HS26_SoCo-file_archiver_java (1).pdf]]"
  - "Quellen/Week08/coding/python/backup.py"
  - "Quellen/Week08/coding/python/hash_all.py"
  - "Quellen/Week08/coding/python/hash_one.py"
  - "Quellen/Week08/coding/python/local_backup.py"
  - "Quellen/Week08/coding/java/archiver/Archiver.java"
  - "Quellen/Week08/coding/java/archiver/LocalArchiver.java"
  - "Quellen/Week08/coding/java/archiver/FileEntry.java"
  - "Quellen/Week08/coding/java/archiver/FileHasher.java"
  - "Quellen/Week08/coding/java/archiver/Main.java"
  - "Book, Ch. 10 A File Archiver, Sec. 10.3–10.4, pp. 84–87 (concepts carried over to Java)"
  - "Book, Glossary, pp. 303–324"
tags: [soco]
---

# L08 – A File Archiver in Java

## Overview

Week 08 (Nov 04) is the first **Java** lecture. It takes the file archiver of [[L07 - A File Archiver]] (Book **Ch. 10**) and:
1. compares **Python and Java** as languages: static vs. dynamic typing, declarations and type safety, braces vs. indentation, how strictly OOP is enforced, compilation and interpretation (Python bytecode + PVM; Java bytecode + JVM with **JIT compilation**), and error handling (**checked** vs. unchecked exceptions) (slides 4–8);
2. **refactors** the Python archiver into an **abstract base class `Archiver`** that fixes the steps of a backup, and a child class **`LocalArchiver`** that implements them for the local disk, with **type hints** everywhere (`local_backup.py`, Example 21). This is the book's Sec. 10.4 "Refactoring" *(Book, pp. 86–87)*;
3. **ports** that design to Java: `abstract class Archiver`, `class LocalArchiver extends Archiver`, a `FileEntry` class instead of tuples, `java.nio.file` instead of `pathlib`, `try`/`catch` for `IOException` (Example 22).

The semester plan lists no new book pages for this week: it is "Ch. 10 concepts in Java". The relevant book material is Ch. 10 Sec. 10.3–10.4 *(pp. 84–87)* and the glossary definitions of the OOP terms. Ch. 10's book-only content is collected in the [[L09 - File Archiver in Java and Object Persistence#Book Only Ch. 10|L09 note]] (Week 09 is the last week of Ch. 10).

> [!warning] The Java code of this week is unfinished
> `FileHasher.hashAll` is only a **stub** that returns `null`. Running `Main` therefore crashes with a `NullPointerException` in `writeManifest` and leaves an **empty** manifest file behind (checked by compiling and running a copy with Java 21, see [[#Running the Java version]]). Presumably the hashing is completed in Week 09 ("A File Archiver (Java)" continues there). Exam questions about "our Java archiver" can still ask about everything that **is** there: the class structure, the abstract methods, `FileEntry`, `writeManifest`, `copyFiles`, `currentTime`.

| Slide | Content | Code |
|---|---|---|
| 2 | Recap: archiver overview (Book Fig. 10.1) | – |
| 3 | Example 20: File Archiver (in Python), `backup` annotated "Top-down design (successive refinement)" | `python/backup.py` (= Week 07) |
| 4–5 | From Python to Java: six core differences | – |
| 6–7 | How Python compilation works; how Java compilation works (JIT) | – |
| 8 | Recap: Python vs. Java characteristics and uses | – |
| 9 | Example 21: Local File Archiver (in Python) | `python/local_backup.py` (+ type-hinted `hash_all.py`, `hash_one.py`) |
| 10 | Example 22: File Archiver (in Java) | `java/archiver/*.java` |

---

## Concepts

### Top-down design (successive refinement)
- Slide 3 labels the Python `backup` function "Top-down design (successive refinement)": `backup` is written first as a sequence of calls (`hash_all`, `current_time`, `write_manifest`, `copy_files`), and the called functions are filled in afterwards.
- **Top-down design:** "In software design, the practice of writing the more abstract or higher-level parts of the program first, then filling in the details layer by layer. In practice, programmers almost always modify the upper levels as they work on the lower levels." *(Book, Glossary, p. 323)*. **Successive refinement:** "See top-down design." *(Book, Glossary, p. 322)*
- **Why:** the high-level function documents the algorithm in a few lines; each helper can then be written and tested separately. The same structure becomes the template method `backup()` below.
- The book's discussion of how this works in practice is in Sec. 10.3, p. 85 (collected in the [[L09 - File Archiver in Java and Object Persistence#Book Only Ch. 10|L09 note]]).

### From Python to Java: the six differences (slides 4–5)

| # | Aspect | Python | Java |
|---|---|---|---|
| 1 | **Typing** | **dynamically** typed: types are determined at runtime | **statically** typed: types are set at compile time and cannot change |
| 2 | **Declarations, type safety** | types inferred; no declarations; **type annotations are optional and unchecked** | all variables need an explicit type declaration, "ensuring type safety" |
| 3 | **Syntax** | indentation defines blocks | braces `{}` define blocks; indentation optional but recommended |
| 4 | **OOP** | fully object-oriented but flexible, "no need for strict OOP adherence" | "strongly enforces OOP principles; (almost) everything is an object", inheritance and polymorphism heavily used |
| 5 | **Compilation vs. interpretation** | "Interpreted (kind of)", runs line by line, flexible but generally slower | compiled to bytecode and run (possibly via interpretation) on the JVM, more performant and platform-independent |
| 6 | **Error handling** | all errors and exceptions surface at runtime | compile-time checking plus **checked** exceptions (must be handled or declared) and **unchecked** exceptions |

Example from slide 4:
```python
x = 10        # x can later be reassigned
x = "hello"   # as a string, list, etc.
```
```java
int x = 10;   // x is an integer
x = "hello";  // compile-time error
```
- **Static typing:** "A system in which the types of values are checked as code is being compiled." **Dynamic typing:** "A system in which types are checked as the program is running." *(Book, Glossary, pp. 322, 310)*
- **Type hint:** "Extra information added to a program to indicate what data type or types a variable is supposed to have. Type hints are a compromise between static typing and dynamic typing." *(Book, Glossary, p. 324)*. In Python they are **not checked** when the program runs (slide 4: "optional and unchecked"); external tools (type checkers, IDEs) can check them. `local_backup.py` even contains a wrong hint that runs without complaint (see below).
- **Trade-offs (slide 8):** Python is "optimized for ease of use, fast development cycles, and flexibility in smaller to medium-sized applications"; Java is "designed for robustness, speed, and maintainability in large-scale, cross-platform applications". Common uses: Python for education, data analysis, machine learning, web development, scripting, automation, prototyping; Java for education, enterprise applications, Android, web applications, financial software, large systems.

> [!warning] "Python: All errors and exceptions are caught at runtime" (slide 5)
> Read this as "**detected** at runtime": Python finds type errors, missing names etc. only when the code runs (not "caught" in the sense of `try`/`except`). Exception: syntax errors are detected when Python compiles the file to bytecode, before it runs. Java detects type errors and unhandled checked exceptions already at compile time.

### Compilation: Python vs. Java (slides 6–7)
**Python** (slide 6):
1. **Source code to bytecode:** running a script compiles the `.py` file to **bytecode**, "a low-level, platform-independent representation, which is not directly machine code but an intermediate form that the Python Virtual Machine (PVM) can execute". The bytecode is saved as **`.pyc`** files in the **`__pycache__`** directory for future runs.
2. **Interpreting bytecode:** the PVM interprets the bytecode at runtime. "This is why we refer to Python as 'interpreted' in practice, even though a compilation step occurs."

**Java** (slide 7, "Implementations May Vary"):
1. **Source code to bytecode:** `javac` generates an intermediate binary form, saved as **`.class`** files, which can be run by "the Java Virtual Machine (JVM) of our choice". It is also technically possible to compile Java ahead-of-time to native code.
2. **Initial interpretation:** when the code first runs, the JVM **interprets** the bytecode, which "enables quick startup".
3. **Just-In-Time (JIT) compilation:** the JVM monitors the running code and identifies frequently used code paths, "**hot spots**". It compiles these into **machine-specific (native) code** and **caches** it; the CPU then executes this native code directly, without further interpretation.

- **Bytecode:** "A set of instructions designed to be executed efficiently by an interpreter." *(Book, Glossary, p. 306)*. **Compiled language:** "Languages such as Java are also compiled before execution, but into bytecode instead of machine instructions" *(Book, Glossary, p. 307)*. This is the "blurry" compiler/interpreter boundary from [[L02 - Running Tests and an Interpreter]].
- **Why JIT:** interpretation starts fast but runs slowly; compiling everything to native code first would delay startup. Compiling only the hot spots gives most of the speed where it matters.

```mermaid
flowchart LR
    subgraph Python
        P1[".py"] -->|compile on run| P2["bytecode (.pyc in __pycache__)"] --> P3["PVM interprets"]
    end
    subgraph Java
        J1[".java"] -->|javac, before running| J2["bytecode (.class)"] --> J3["JVM interprets"]
        J3 -->|hot spots| J4["JIT → native code (cached)"] --> J5["CPU runs directly"]
    end
```

### Checked and unchecked exceptions
- Java distinguishes **checked** exceptions, which a method must either **catch** (`try`/`catch`) or **declare** (`throws`), from **unchecked** exceptions (subclasses of `RuntimeException`, and `Error`s like `AssertionError`), which need neither (slide 5).
- In our code: `Files.createDirectories`, `new FileWriter(...)`, `writer.write(...)` and `Files.copy` all throw `IOException` (checked). That is why `LocalArchiver` wraps them in `try { ... } catch (IOException e) { e.printStackTrace(); }`. Without this the code does not compile. `NullPointerException` and `ArrayIndexOutOfBoundsException` (both seen when running the code) are unchecked.
- **Problem it solves:** the compiler forces the programmer to think about failures that are expected in normal operation (a file cannot be written). **Cost:** boilerplate; and "catch and print" (as here) hides the error and continues as if nothing happened.

### Refactoring into a base class
- **Refactor:** "To rewrite existing code in order to make it simpler or more efficient without changing its functionality." *(Book, Glossary, p. 319)*
- The book: "Now that we have a better idea of what we're doing, we can refactor to create a base class that prescribes the general steps in creating a backup" *(Book, Sec. 10.4, p. 86)*. Key point: "Use a base class to specify what a component must be able to do and derive child classes to implement those operations." *(Book, Ch. 10, p. 81)*
- **Base class:** "a class from which other classes are derived." **Child class:** "a class derived from another class (called the parent class)." *(Book, Glossary, pp. 304, 306)*
- **Abstract class:** "A class that defines or requires methods it does not implement. An abstract class typically specifies the methods that child classes must have without providing default implementations." **Abstract method:** "a method that is defined but not implemented. Programmers will define an abstract method in a parent class to specify operations that child classes must provide." *(Book, Glossary, p. 303)*
- **Template Method pattern:** "A design pattern in which a parent class defines an overall sequence of operations by calling abstract methods that child classes must then implement. Each child class then behaves in the same general way, but implements the steps differently." *(Book, Glossary, p. 322)*. `Archiver.backup()` is exactly this: hash → timestamp → `writeManifest` → `copyFiles`, where the last two are abstract.
- **Polymorphism:** "Having many different implementations of the same interface. If a set of functions or objects are polymorphic, they can be called interchangeably." *(Book, Glossary, p. 318)*. Code that holds an `Archiver` can call `backup()` without knowing whether it is a `LocalArchiver` or some other subclass.
- **Problem it solves:** "A real system would support remote storage as well … so we need to design our system with multiple back ends in mind." *(Book, Sec. 10.3, p. 84)*. Doing this "makes life easier when we want to write archivers that behave the same way but work differently", e.g. a compressing archiver that overrides only `_copy_files` *(Book, Sec. 10.4, p. 87)*.
- **When not:** with only one back end, the extra class layer adds indirection without benefit; the function-based `backup.py` is simpler. The refactoring pays off when a second implementation is likely.

```mermaid
classDiagram
    class Archiver {
        <<abstract>>
        #sourcePath : Path
        +Archiver(sourceDir : String)
        +backup() List~FileEntry~
        -currentTime()$ String
        #writeManifest(timestamp : String, manifest : List~FileEntry~)* void
        #copyFiles(manifest : List~FileEntry~)* void
    }
    class LocalArchiver {
        -backupPath : Path
        +LocalArchiver(sourceDir : String, backupDir : String)
        #writeManifest(timestamp, manifest) void
        #copyFiles(manifest) void
    }
    class FileEntry {
        -filename : String
        -hashCode : String
        +getFilename() String
        +getHashCode() String
    }
    class FileHasher {
        +hashAll(root : Path)$ List~FileEntry~
    }
    Archiver <|-- LocalArchiver
    Archiver ..> FileHasher : uses
    Archiver ..> FileEntry : manifest of
```
(Java version; `#` protected, `-` private, `+` public, `$` static, `*` abstract.)

### Access modifiers and encapsulation
- Java enforces visibility with **access modifiers**: `public` (everyone), `protected` (subclasses and the same package), package-private (no modifier: same package), `private` (only the class itself). Python has **no** enforced visibility; a leading underscore (`_source_path`, `_write_manifest`) is a **convention** meaning "internal, don't use from outside".
- In our Java code: `sourcePath` is `protected` (so `LocalArchiver.copyFiles` can use it), `backupPath` is `private` (only `LocalArchiver` needs it), the abstract steps are `protected` (called by `backup()`, implemented by subclasses, not meant for outside callers), `backup()` and the constructors are `public`, `currentTime()` is `private static`.
- `FileEntry` makes its fields `private` and offers only **getters** (`getFilename()`, `getHashCode()`), no setters: once created, an entry cannot be changed from outside (encapsulation).

> [!note] Additional explanation (not from slides or book)
> `protected` in Java also grants access to all classes in the **same package** (`archiver`), not only to subclasses. And note the naming: `FileEntry.getHashCode()` returns the file's SHA-256 hash string; it has nothing to do with `Object.hashCode()`, the `int` that Java uses for hash tables. Easy to confuse in an exam question.

---

## How Our Implementation Works

### Python: `local_backup.py` (Example 21)
```python
from abc import abstractmethod, ABC

class Archiver(ABC):

    def __init__(self, source_dir: str):
        self._source_path: Path = Path(source_dir)
        assert self._source_path.exists(), f"source directory {source_dir} does not exist"

    def backup(self) -> None:
        manifest: List[Tuple[str, str]] = hash_all(self._source_path)
        timestamp: str = Archiver.current_time()
        self._write_manifest(timestamp, manifest)
        self._copy_files(manifest)

    @staticmethod
    def current_time() -> str:
        time_str: str = time.time()
        return f"{time_str}".split(".")[0]

    @abstractmethod
    def _write_manifest(self, timestamp: str, manifest: List[Tuple[str, str]]) -> None:
        pass

    @abstractmethod
    def _copy_files(self, manifest: List[Tuple[str, str]]) -> None:
        pass
```
- **`Archiver(ABC)`**: inherits from `abc.ABC` ("abstract base class"). Together with **`@abstractmethod`** this makes the class abstract: `Archiver("example_dir")` raises `TypeError: Can't instantiate abstract class Archiver without an implementation for abstract methods '_copy_files', '_write_manifest'` (checked). The check happens **at runtime, when an object is created**, not when the class is defined.
- **Where state is stored:** the source directory as a `Path` in the instance attribute `_source_path` (set in the base constructor). The backup directory is **not** in the base class; it belongs to the local back end.
- **`backup()`** is the **template method**: the same four steps as the function `backup` in `backup.py`, but the last two are calls to methods that subclasses must provide. It returns `None` (`-> None`), like the Week 07 function; the book's version returns `manifest` *(Book, Sec. 10.4, p. 87)*.
- **`current_time()`** is a **`@staticmethod`**: it needs neither `self` nor the class, so it is called as `Archiver.current_time()`. Same logic as Week 07 (seconds since 1970 as a string).
- The abstract methods' bodies are just `pass`; they define the **signature** subclasses must implement.
- The **underscore** in `_write_manifest`, `_copy_files`, `_source_path` marks them as internal (convention, as in the book: `self._source_dir`, `self._write_manifest`, *p. 86–87*).

```python
class LocalArchiver(Archiver):

    def __init__(self, source_dir: str, backup_dir: str):
        super().__init__(source_dir)
        self._backup_path: Path = Path(backup_dir)
        if not self._backup_path.exists():
            self._backup_path.mkdir()
        assert self._backup_path.is_dir(), f"{self._backup_path} is not a directory"

    def _write_manifest(self, timestamp: str, manifest: List[Tuple[str, str]]) -> None:
        manifest_path: Path = Path(self._backup_path, timestamp + ".csv")
        with open(manifest_path, "w") as raw:
            writer: _csv.writer = csv.writer(raw)
            writer.writerow(["filename", "hashcode"])
            writer.writerows(manifest)

    def _copy_files(self, manifest: List[Tuple[str, str]]) -> None:
        for filename, hashcode in manifest:
            file_path: Path = Path(self._source_path, filename)
            backup_file_path: Path = Path(self._backup_path, f"{hashcode}.bck")
            if not backup_file_path.exists():
                shutil.copy(file_path, backup_file_path)
```
- **Constructor:** `super().__init__(source_dir)` (upcall, sets and checks `_source_path`), then stores `_backup_path` and **creates the backup directory already in the constructor** (Week 07 did this in `write_manifest`, at every backup). The `is_dir()` assertion runs in every case.
- `_write_manifest` and `_copy_files` contain exactly the Week 07 code, now reading the paths from `self` instead of parameters: the manifest format (`<timestamp>.csv`, header `filename,hashcode`) and the storage format (`<hash>.bck`) are unchanged.
- **Command line:** `python local_backup.py <source_dir> <backup_dir>` creates `archiver = LocalArchiver(...)` and calls `archiver.backup()`. Running it on `example_dir` produced one manifest and five `.bck` files, the same as Week 07 (checked). The book: "we can create the specific archiver we want with a single line: `archiver = ArchiveLocal(source_dir, backup_dir)`" *(Book, Sec. 10.4, p. 87)*.

**Type hints** (also added to `hash_all.py` and `hash_one.py`): `List[Tuple[str, str]]` for the manifest (from `typing`), `Path`, `str`, `bytes`, return types with `->`. Two things to notice:
- `time_str: str = time.time()` is **wrong**: `time.time()` returns a `float`. The program runs anyway, because annotations are not checked at runtime: a live example of slide 4 "type annotations are optional and unchecked".
- The hints `_csv.writer` and `_hashlib.HASH` come from **private** C modules (leading underscore); `_csv.writer` is actually a function, not a type. They document the intent but are not clean typing practice.

| | Week 07 `backup.py` | Week 08 `local_backup.py` | Book Sec. 10.4 |
|---|---|---|---|
| Structure | 4 functions | `Archiver(ABC)` + `LocalArchiver` | `Archive` + `ArchiveLocal` |
| Paths | parameters | attributes `_source_path`, `_backup_path` | `self._source_dir` |
| Backup dir created | in `write_manifest` | in `LocalArchiver.__init__` | (not shown) |
| `backup()` returns | `None` | `None` | `manifest` |
| `current_time` | module function | `@staticmethod` in `Archiver` | helper function `current_time()` |
| Type hints | none | everywhere | none |

### Java: `FileEntry`
```java
public class FileEntry {
	private String filename;
	private String hashCode;

	public FileEntry(String filename, String hashCode) {
		this.filename = filename;
		this.hashCode = hashCode;
	}
	public String getFilename() { return this.filename; }
	public String getHashCode() { return this.hashCode; }
}
```
- **Replaces the Python tuple** `(filename, hashcode)`: Java has no tuples, and a statically typed manifest needs a named type. The manifest is a **`List<FileEntry>`**.
- Two `private` fields, a constructor, two getters, **no setters** (read-only after construction).

### Java: `FileHasher` (stub)
```java
public class FileHasher {
	public static List<FileEntry> hashAll(Path root){
		return null;
	}
}
```
- Corresponds to Python's `hash_all`: a **static** method (no object needed; Java has no free functions, so it must live in a class) that should return the manifest. Not implemented yet: returns `null`.

### Java: `Archiver` (abstract base class)
```java
public abstract class Archiver {

	protected Path sourcePath;

	public Archiver(String sourceDir) {
		this.sourcePath = Paths.get(sourceDir);
		assert Files.exists(this.sourcePath): "source directory " + sourceDir + " does not exist";
	}

	public List<FileEntry> backup() {
		List<FileEntry> manifest = FileHasher.hashAll(this.sourcePath);
		String timestamp = Archiver.currentTime();
		this.writeManifest(timestamp, manifest);
		this.copyFiles(manifest);
		return manifest;
	}

    private static String currentTime() {
      return String.valueOf(System.currentTimeMillis() * 1000);
    }

    protected abstract void writeManifest(String timestamp, List<FileEntry> manifest);
    protected abstract void copyFiles(List<FileEntry> manifest);
}
```
- **`abstract class`**: cannot be instantiated (`new Archiver(...)` is a **compile-time** error). Abstract methods have **no body** (`;` instead of `{}`), and any non-abstract subclass must implement them, otherwise it does not compile.
- **Field:** `protected Path sourcePath`, set from the `String` with `Paths.get(sourceDir)`.
- **`assert condition : message;`** is Java's assertion syntax (colon, not comma).
- **`backup()`** is the template method, and in Java it **returns the manifest** (`List<FileEntry>`), unlike the Python version.
- **`currentTime()`** is `private static`: only `Archiver` itself can call it (as `Archiver.currentTime()`), subclasses cannot override or mock it.
- `@Override`-able steps: `writeManifest`, `copyFiles` are `protected abstract void`.

> [!warning] `currentTime()` does not return seconds
> `System.currentTimeMillis()` returns **milliseconds** since 1970; multiplying by 1000 gives a number in **microsecond** units whose last three digits are always `000`, e.g. `1795725266352000` (16 digits, checked). The Python version returns **seconds** (`1795725267`, 10 digits). So Java and Python manifests from the same moment get different names. Seconds would be `System.currentTimeMillis() / 1000`. Whether this is intended is not said; for "what does our Java `currentTime` return", the answer is: the milliseconds times 1000, as a `String`.

### Java: `LocalArchiver`
**Constructor**
```java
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
			assert Files.isDirectory(this.backupPath) : this.backupPath + " is not a directory";
		}
	}
```
- `extends Archiver`: inheritance. `super(sourceDir)` must be the **first statement** of the constructor (Python's `super().__init__` can be anywhere).
- `Files.createDirectories` creates **all missing parent directories** too (Python's `mkdir()` creates only one level).
- The `is_dir` assertion is only in the `else` branch: it is checked only for a **pre-existing** path (the Python version checks always).
- An `IOException` while creating the directory is only printed; the object is still created.

**`writeManifest`**
```java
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
```
- **`@Override`** asks the compiler to check that this method really overrides a method of the superclass (a typo in the name or parameters becomes a compile error). It does not change behaviour.
- `backupPath.resolve(name)` = Python's `Path(backup_path, name)`.
- **Format:** the same as Python: header `filename,hashcode`, one line `filename,hash` per entry. But written **by hand** with string concatenation and `"\n"`, not with a CSV library: a file name containing a comma or a quote would break the format (Python's `csv.writer` would quote it).
- `FileWriter` needs a `java.io.File`, hence `manifestFile.toFile()`.
- The writer is **closed manually** at the end of the `try`. If anything throws before `close()`, the writer is never closed (see the run below).

**`copyFiles`**
```java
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
```
- Same logic as Python's `_copy_files`: copy only if `<hash>.bck` does not exist (deduplication).
- Uses the inherited `protected` field `sourcePath`.
- `Files.copy` would throw `FileAlreadyExistsException` if the target existed; the `exists` check avoids that. An error on one file is printed and the loop continues with the next file.

### Java: `Main`
```java
public class Main {
	public static void main(String[] args) {
		assert args.length == 2 : "Usage: backup.py <source_dir> <backup_dir>";
		String sourceFolder = args[0];
		String backupFolder = args[1];
		LocalArchiver archiver = new LocalArchiver(sourceFolder, backupFolder);
		archiver.backup();
	}
}
```
- Java's entry point: `public static void main(String[] args)` in a class. `args` contains **only the arguments** (no program name), so the two folders are `args[0]` and `args[1]` (Python: `sys.argv[1]`, `sys.argv[2]`).
- The usage message still says `backup.py` (copied from Python).

### Running the Java version
Compiled with `javac -d out archiver/*.java` and run with Java 21 on a copy of Week 07's `example_dir` (all checked):

| Command | Result |
|---|---|
| `java archiver.Main example_dir jbk` | creates `jbk/`, creates `jbk/1795725266352000.csv`, then `NullPointerException: Cannot invoke "java.util.List.iterator()" because "<parameter2>" is null` at `LocalArchiver.writeManifest`; the `.csv` file is **empty** (0 bytes) |
| `java archiver.Main` (no arguments) | `ArrayIndexOutOfBoundsException: Index 0 out of bounds for length 0` at `args[0]`: the usage `assert` did **not** fire |
| `java -ea archiver.Main` | `AssertionError: Usage: backup.py <source_dir> <backup_dir>` |
| `java -ea archiver.Main nosuch jbk2` | `AssertionError: source directory nosuch does not exist` |

What this shows:
1. **The stub:** `hashAll` returns `null`; the enhanced `for` loop over `null` throws an (unchecked) `NullPointerException`.
2. **Why the manifest is empty:** the header was written into the `FileWriter`'s **buffer**, but the exception skipped `writer.close()`, so the buffer was never flushed. The exception is not an `IOException`, so the `catch` does not catch it either. With **try-with-resources** (`try (FileWriter writer = new FileWriter(...)) { ... }`) the writer would be closed in any case, just like Python's `with open(...)`.
3. **Java assertions are disabled by default.** They only run with `java -ea` ("enable assertions"). Without it, all `assert` statements in `Main`, `Archiver` and `LocalArchiver` are skipped. Python's `assert` is on by default (only `python -O` removes it).

---

## Book Only

> [!info] Not covered in the lecture, but part of an exam-relevant chapter
> Week 08 has no new book pages ("Ch. 10 concepts in Java"). Ch. 10 is finished in Week 09, so its book-only content (race conditions and time of check/time of use, the book's tests with `patch("backup.current_time", ...)`, `analyze_and_save` and "old code can use new code", the concept map, the exercises) is collected in the [[L09 - File Archiver in Java and Object Persistence#Book Only Ch. 10|L09 note]]. The refactoring into a base class (Sec. 10.4) was covered in this lecture, see [[#Refactoring into a base class]].

---

## Python vs. Java

Side by side for the archiver (Python = `local_backup.py`, Java = `archiver/*.java`):

| Topic | Python | Java |
|---|---|---|
| Abstract class | `class Archiver(ABC):` | `public abstract class Archiver {` |
| Abstract method | `@abstractmethod` + `def _write_manifest(self, ...): pass` | `protected abstract void writeManifest(...);` (no body) |
| When "can't instantiate" is detected | at **runtime**, `TypeError` when creating the object | at **compile time** |
| Inheritance | `class LocalArchiver(Archiver):` | `public class LocalArchiver extends Archiver {` |
| Calling the parent constructor | `super().__init__(source_dir)` (anywhere in `__init__`) | `super(sourceDir);` (must be the first statement) |
| Overriding | just define the method again | define it again; `@Override` lets the compiler check it |
| Visibility | convention: `_name` = internal; nothing enforced | `public`, `protected`, (package-private), `private`, enforced by the compiler |
| Static method | `@staticmethod def current_time() -> str:` | `private static String currentTime()` |
| Attributes | created by assignment in `__init__` (`self._source_path = ...`) | declared as fields with a type (`protected Path sourcePath;`) |
| Manifest entry | tuple `(name, hash)` | class `FileEntry` with private fields and getters |
| Manifest | `List[Tuple[str, str]]` (hint, unchecked) | `List<FileEntry>` (generic type, checked) |
| Free function `hash_all` | module-level function | `public static` method in class `FileHasher` |
| Paths | `Path(a, b)`, `.exists()`, `.is_dir()`, `.mkdir()` | `Paths.get(a)`, `a.resolve(b)`, `Files.exists`, `Files.isDirectory`, `Files.createDirectories` |
| Copy | `shutil.copy(src, dst)` | `Files.copy(src, dst)` |
| Writing the manifest | `with open(...) as raw:` + `csv.writer` | `new FileWriter(...)`, `write(...)`, manual `close()`; better: try-with-resources |
| Resource cleanup | `with` (context manager, [[L06 - Protocols]]) | try-with-resources for `AutoCloseable` (not used in our code) |
| I/O errors | exceptions propagate unless caught | `IOException` is **checked**: must be caught (our code: `catch` + `printStackTrace()`) or declared with `throws` |
| Assertions | `assert cond, "msg"`, on by default | `assert cond : "msg";`, **off by default**, enable with `java -ea` |
| Entry point | `if __name__ == "__main__":` | `public static void main(String[] args)` |
| Command-line args | `sys.argv[1]`, `sys.argv[2]` (`[0]` is the script) | `args[0]`, `args[1]` |
| Type of timestamp | `str` of seconds | `String` of milliseconds × 1000 |
| `backup()` returns | `None` | `List<FileEntry>` |

---

## Connections

- **Builds on [[L07 - A File Archiver]]:** same algorithm, manifest format and `<hash>.bck` storage; the functions become methods of a class hierarchy.
- **Builds on [[L01 - Objects and Classes]]:** inheritance, polymorphism and upcalls to the parent constructor, now with real `abstract` classes. The dict-based object system hand-built what `extends`/`super` give for free.
- **Builds on [[L02 - Running Tests and an Interpreter]]:** compiler vs. interpreter and Python's `.pyc` files, now in more detail with the JVM and JIT compilation.
- **Builds on [[L06 - Protocols]]:** Python's `with` vs. Java's (here missing) try-with-resources; decorators (`@abstractmethod`, `@staticmethod`) vs. Java annotations (`@Override`).
- **Prepares for:**
  - **Week 09:** the Java archiver continued (presumably with a real `hashAll`), then Ch. 16 Object Persistence; Ch. 10's book-only content in the [[L09 - File Archiver in Java and Object Persistence#Book Only Ch. 10|L09 note]].
  - **Week 13 (Ch. 25 in Java):** the next Python → Java port, using the same language differences.

---

## Exam Practice

### Single-choice questions

**SC 1.** What does `backup()` return in our two class-based archivers?
- A) Both return the manifest
- B) Both return nothing
- C) Python's `Archiver.backup()` returns `None`; Java's `Archiver.backup()` returns the manifest as `List<FileEntry>`
- D) Python's returns the manifest; Java's is `void`
- E) Both return the timestamp of the backup

> [!success]- Answer SC 1
> **C.** `def backup(self) -> None:` vs. `public List<FileEntry> backup() { ... return manifest; }`.
> - A: true for the **book's** `Archive.backup()` *(Sec. 10.4, p. 87)* and the Java one, not for `local_backup.py`.
> - B, D: Java's `backup` returns `manifest`.
> - E: the timestamp is only used to name the manifest.

**SC 2.** What happens when the Java archiver of this week is run as `java archiver.Main example_dir jbk`?
- A) It creates a complete backup like the Python version
- B) It does not compile, because `FileHasher.hashAll` has no implementation
- C) It creates `jbk` and an empty manifest file, then fails with a `NullPointerException` in `writeManifest`
- D) It fails with an `IOException` that is caught and printed, and then finishes normally
- E) It fails with `AssertionError: source directory example_dir does not exist`

> [!success]- Answer SC 2
> **C.** The stub returns `null`; the `for` loop in `writeManifest` throws an unchecked `NullPointerException`, which the `catch (IOException e)` does not catch, so `writer.close()` is skipped and the file stays empty (checked).
> - A: there is no hashing yet.
> - B: `return null;` compiles; the method has a body.
> - D: an NPE is not an `IOException`.
> - E: the directory exists, and assertions are off without `-ea` anyway.

**SC 3.** `java archiver.Main` is started **without arguments** and without special JVM options. What happens?
- A) `AssertionError: Usage: backup.py <source_dir> <backup_dir>`
- B) `ArrayIndexOutOfBoundsException`, because assertions are disabled by default and `args[0]` is accessed
- C) The program prints the usage message and exits normally
- D) A compile-time error, because `args.length` is not checked with `if`
- E) `NullPointerException`, because `args` is `null`

> [!success]- Answer SC 3
> **B.** Java skips `assert` statements unless the JVM is started with `-ea` (checked). A would happen with `java -ea`.
> - C: `assert` does not print and continue; and here it does not run at all.
> - D: an `assert` statement is valid code.
> - E: with no arguments, `args` is an empty array, not `null`.

**SC 4.** How does `local_backup.py` make `Archiver` abstract, and when is a violation detected?
- A) By naming the methods with a leading underscore; detected never
- B) By inheriting from `ABC` and marking methods with `@abstractmethod`; creating an `Archiver` object raises a `TypeError` at runtime
- C) By the keyword `abstract` in front of `class`; detected by the Python compiler
- D) By raising `NotImplementedError` in the method bodies; detected when the method is called
- E) By `@staticmethod`; detected when the module is imported

> [!success]- Answer SC 4
> **B.** Checked: `Can't instantiate abstract class Archiver without an implementation for abstract methods '_copy_files', '_write_manifest'`.
> - A: the underscore is only a naming convention for "internal".
> - C: Python has no `abstract` keyword; that is Java.
> - D: a common alternative, but not what our code does (the bodies are `pass`).
> - E: `@staticmethod` marks `current_time` as not needing `self`.

**SC 5.** In `local_backup.py`, `time_str: str = time.time()` assigns a `float` to a variable annotated as `str`. What happens when `current_time()` runs?
- A) `TypeError: expected str, got float`
- B) Python converts the float to a string automatically because of the annotation
- C) Nothing special: annotations are not checked at runtime, the code runs and returns the seconds as a string
- D) A `SyntaxError` when the module is loaded
- E) A warning is printed, then the code continues

> [!success]- Answer SC 5
> **C.** Slide 4: Python type annotations are "optional and unchecked". The f-string turns the float into a string afterwards (checked: returns a `str`).
> - A, D, E: Python itself never checks annotations; only external tools would complain.
> - B: annotations do not convert values.

**SC 6.** What does `Archiver.currentTime()` in the Java version return?
- A) The seconds since 1970 as a `String`, like the Python version
- B) The milliseconds since 1970 as a `long`
- C) The current date and time in ISO format, e.g. `2026-11-04T10:15:00`
- D) The microseconds since 1970, measured with microsecond precision, as a `String`
- E) None of the others

> [!success]- Answer SC 6
> **E.** It returns `String.valueOf(System.currentTimeMillis() * 1000)`: the **milliseconds times 1000** as a `String`, e.g. `"1795725266352000"`. The unit is microseconds, but the precision is only milliseconds (the last three digits are always `000`).
> - A: that is Python's `current_time`.
> - B: wrong type (it is converted to `String`) and wrong factor.
> - C: no date formatting.
> - D: almost: the precision is milliseconds, not microseconds.

**SC 7.** What does the JVM do with "hot spots" (slide 7)?
- A) It skips them to save time
- B) It interprets them line by line, like all other code
- C) It compiles them from bytecode into native machine code, caches it, and executes that code directly on the CPU
- D) It saves them as `.pyc` files in `__pycache__`
- E) It sends them back to `javac` to be recompiled from source

> [!success]- Answer SC 7
> **C.** Just-In-Time compilation (slide 7).
> - B: only at the start ("initial interpretation"); hot spots are compiled.
> - D: `.pyc`/`__pycache__` belong to Python (slide 6).
> - E: the JVM works on bytecode; the source is not needed at runtime.

**SC 8.** Why does `LocalArchiver.copyFiles` in Java put `Files.copy(...)` inside `try { ... } catch (IOException e)`, while Python's `_copy_files` calls `shutil.copy(...)` without `try`?
- A) Because Java's `Files.copy` always fails the first time
- B) Because `IOException` is a checked exception: Java requires it to be caught or declared, otherwise the code does not compile
- C) Because Python's `shutil.copy` never raises exceptions
- D) Because `@Override` methods are not allowed to throw exceptions
- E) Because Java's `assert` is disabled, so a `try` is needed instead

> [!success]- Answer SC 8
> **B.** Slide 5: Java has checked exceptions that "must be handled or declared".
> - A: invented.
> - C: `shutil.copy` raises e.g. `FileNotFoundError`; Python just does not force you to handle it.
> - D: overriding methods may throw unchecked exceptions, and checked ones that the overridden method declares; the real reason is B.
> - E: unrelated.

### Kprim questions

**Kprim 1.** About Python and Java as languages (slides 4–8):
1. In Java, `int x = 10; x = "hello";` is a compile-time error.
2. Python type annotations are checked when the program runs and raise a `TypeError` on a mismatch.
3. A Java method that calls code throwing a checked exception must catch it or declare it with `throws`.
4. Python compiles source code to bytecode and stores it in `.pyc` files in `__pycache__`.

> [!success]- Solution Kprim 1
> 1. **True.** Slide 4 (static typing).
> 2. **False.** "optional and unchecked" (slide 4); `local_backup.py` runs with a wrong hint.
> 3. **True.** Slide 5.
> 4. **True.** Slide 6; also *Book, Ch. 7 box "Two Ways to Run Code", p. 51*.

**Kprim 2.** About the Java `LocalArchiver`:
1. Its constructor creates the backup directory including any missing parent directories.
2. It checks `Files.isDirectory(backupPath)` also right after creating the directory.
3. `writeManifest` closes the `FileWriter` even if an exception is thrown while writing.
4. `copyFiles` copies a file only if no `<hash>.bck` file exists yet.

> [!success]- Solution Kprim 2
> 1. **True.** `Files.createDirectories(...)`.
> 2. **False.** The assertion is only in the `else` branch (path already existed), and only runs with `-ea`.
> 3. **False.** `close()` is the last statement in the `try`; an exception skips it (we observed an empty manifest). Try-with-resources would close it.
> 4. **True.** `if (!Files.exists(backupFilePath)) { ... Files.copy ... }`.

**Kprim 3.** About abstract classes and the Template Method pattern:
1. `Archiver.backup()` fixes the sequence of steps and calls abstract methods that subclasses implement; this is the Template Method pattern.
2. A Java abstract class can be instantiated with `new` if its constructor is `public`.
3. In Python, a subclass of an `ABC` that does not implement all `@abstractmethod` methods cannot be instantiated either.
4. `@Override` changes how the annotated method behaves at runtime.

> [!success]- Solution Kprim 3
> 1. **True.** *(Book, Glossary, p. 322)*
> 2. **False.** `abstract` classes can never be instantiated directly; the `public` constructor is called via `super(...)` from subclasses.
> 3. **True.** The `TypeError` is raised for any class that still has unimplemented abstract methods.
> 4. **False.** It only asks the compiler to verify that the method overrides a superclass method.

### Parsons problem 1 (Python)

The class `Archiver` from `local_backup.py` (without `current_time`, which is defined elsewhere in the class). It:
- is an abstract base class;
- stores the source directory as a `Path` in its constructor and asserts that it exists;
- defines `backup()`, which hashes all files, gets a timestamp from the static method `current_time`, writes the manifest and copies the files;
- declares the two abstract steps `_write_manifest` (first) and `_copy_files` (second).

Put the lines in order **and give each line's indentation level**. **3 lines are distractors.**

```
 1  self._copy_files(manifest)
 2  @abstractmethod
 3  class Archiver:
 4  def backup(self) -> None:
 5  pass
 6  timestamp: str = Archiver.current_time()
 7  self._source_path: Path = Path(source_dir)
 8  def _copy_files(self, manifest: List[Tuple[str, str]]) -> None:
 9  self.write_manifest(timestamp, manifest)
10  class Archiver(ABC):
11  manifest: List[Tuple[str, str]] = hash_all(self._source_path)
12  @abstractmethod
13  def __init__(self, source_dir: str):
14  timestamp: str = self.current_time
15  assert self._source_path.exists(), f"source directory {source_dir} does not exist"
16  self._write_manifest(timestamp, manifest)
17  def _write_manifest(self, timestamp: str, manifest: List[Tuple[str, str]]) -> None:
18  pass
```

> [!success]- Solution Parsons 1
> Order (4 spaces = one indentation level):
> ```
> 10
>     13
>         7
>         15
>     4
>         11
>         6
>         16
>         1
>     2
>     17
>         5
>     12
>     8
>         18
> ```
> (Lines 2/12 and 5/18 are identical and interchangeable.)
>
> Resulting code:
> ```python
> class Archiver(ABC):
>     def __init__(self, source_dir: str):
>         self._source_path: Path = Path(source_dir)
>         assert self._source_path.exists(), f"source directory {source_dir} does not exist"
>     def backup(self) -> None:
>         manifest: List[Tuple[str, str]] = hash_all(self._source_path)
>         timestamp: str = Archiver.current_time()
>         self._write_manifest(timestamp, manifest)
>         self._copy_files(manifest)
>     @abstractmethod
>     def _write_manifest(self, timestamp: str, manifest: List[Tuple[str, str]]) -> None:
>         pass
>     @abstractmethod
>     def _copy_files(self, manifest: List[Tuple[str, str]]) -> None:
>         pass
> ```
> **Distractors:**
> - **3** `class Archiver:`: without `ABC`, `@abstractmethod` is not enforced and `Archiver` could be instantiated.
> - **9** `self.write_manifest(...)`: missing underscore; there is no method `write_manifest` → `AttributeError`.
> - **14** `timestamp: str = self.current_time`: no parentheses, so `timestamp` would be the **function object**, and `timestamp + ".csv"` would fail.
>
> **Dependencies:** `_source_path` (7) is set before the assertion uses it (15); in `backup`, `manifest` (11) and `timestamp` (6) are needed by `_write_manifest` (16); writing the manifest comes before copying (1), as in the template; each `@abstractmethod` sits directly above its `def` at level 1.

### Parsons problem 2 (Java)

The abstract class `Archiver` from `Archiver.java` (without the assertion and without `currentTime`). It:
- is an abstract class with a protected `Path` field for the source directory, set in a public constructor from a `String`;
- has a public method `backup()` that computes the manifest with `FileHasher.hashAll`, gets a timestamp, writes the manifest, copies the files and returns the manifest;
- declares the abstract steps `writeManifest` (first) and `copyFiles` (second).

Put the lines in order. Braces are separate lines. **3 lines are distractors.**

```
 1  }
 2  this.copyFiles(manifest);
 3  public class Archiver {
 4  protected abstract void copyFiles(List<FileEntry> manifest);
 5  String timestamp = Archiver.currentTime();
 6  public Archiver(String sourceDir) {
 7  }
 8  private abstract void writeManifest(String timestamp, List<FileEntry> manifest);
 9  public abstract class Archiver {
10  return manifest;
11  protected Path sourcePath;
12  public void backup() {
13  List<FileEntry> manifest = FileHasher.hashAll(this.sourcePath);
14  this.sourcePath = Paths.get(sourceDir);
15  protected abstract void writeManifest(String timestamp, List<FileEntry> manifest);
16  public List<FileEntry> backup() {
17  this.writeManifest(timestamp, manifest);
18  }
```

> [!success]- Solution Parsons 2
> Order: `9, 11, 6, 14, 1, 16, 13, 5, 17, 2, 10, 7, 15, 4, 18`
> (The three `}` lines 1, 7, 18 are interchangeable.)
>
> Resulting code:
> ```java
> public abstract class Archiver {
> protected Path sourcePath;
> public Archiver(String sourceDir) {
> this.sourcePath = Paths.get(sourceDir);
> }
> public List<FileEntry> backup() {
> List<FileEntry> manifest = FileHasher.hashAll(this.sourcePath);
> String timestamp = Archiver.currentTime();
> this.writeManifest(timestamp, manifest);
> this.copyFiles(manifest);
> return manifest;
> }
> protected abstract void writeManifest(String timestamp, List<FileEntry> manifest);
> protected abstract void copyFiles(List<FileEntry> manifest);
> }
> ```
> **Distractors:**
> - **3** `public class Archiver {`: a class that declares abstract methods must itself be declared `abstract`, otherwise compile error.
> - **8** `private abstract void writeManifest(...)`: `private` and `abstract` cannot be combined (a private method cannot be seen, so it can never be overridden) → compile error. The step must be `protected` (or `public`).
> - **12** `public void backup() {`: then `return manifest;` would be a compile error ("unexpected return value"); our `backup` returns `List<FileEntry>`.
>
> **Dependencies:** the field (11) is declared in the class body, the constructor assigns it (14); in `backup`, `manifest` (13) and `timestamp` (5) are declared before they are used (17, 2); `return manifest;` (10) is the last statement of `backup`; the abstract methods have no body, so no braces; the final `}` closes the class.

### Why / when questions

> [!question]- Why refactor the function-based archiver into an abstract class `Archiver` and a subclass `LocalArchiver`?
> The steps of a backup (hash, timestamp, write manifest, copy files) are the same for every storage back end; only **where** the manifest and the files go differs. The base class fixes the steps once in `backup()` (Template Method), and each back end (local, remote, compressing) implements only `writeManifest`/`copyFiles` *(Book, Sec. 10.3, p. 84; Sec. 10.4, p. 87)*. Code that uses an `Archiver` works with any subclass (polymorphism), so new back ends need no changes in the calling code. With only one back end, the plain functions would be simpler.

> [!question]- When is static typing (Java) preferable, and when is dynamic typing (Python) preferable?
> Static typing catches type errors and missing exception handling **at compile time**, documents interfaces precisely (`List<FileEntry>` instead of an anonymous tuple) and helps tools and teams in large, long-lived systems (slide 8: "robustness, speed, and maintainability in large-scale … applications"). Dynamic typing needs less code and allows quick experiments and prototypes (slide 8: "ease of use, fast development cycles"), at the cost of finding type errors only when the code runs. Type hints are a compromise: they document types in Python, but are not checked at runtime *(Book, Glossary, p. 324)*.

> [!question]- Why should `writeManifest` use try-with-resources, and what is the Python equivalent?
> In our code `writer.close()` is the last statement of the `try`. If anything throws earlier (we saw a `NullPointerException`), `close()` is skipped: the file handle leaks and buffered data is lost, which is why the manifest was empty. With `try (FileWriter writer = new FileWriter(...)) { ... }` Java closes the writer automatically at the end of the block, also after an exception. Python's `with open(...) as raw:` in `_write_manifest` does exactly this via `__exit__` ([[L06 - Protocols]]).

> [!question]- Why does Java need a `FileEntry` class where Python uses tuples, and what do we gain?
> Java is statically typed and has no built-in tuples: the manifest's element type must be a named type so that `List<FileEntry>` can be checked by the compiler. A class also gives the parts **names** (`getFilename()`, `getHashCode()` instead of `[0]`, `[1]`) and protects them (`private` fields, no setters, so an entry cannot be changed after creation). The cost is more code (fields, constructor, getters) for a simple pair.

---

## Flashcards

#flashcards/soco

What is the difference between static and dynamic typing?::Static: types are checked when the code is compiled (Java). Dynamic: types are checked while the program runs (Python).

Are Python type annotations checked at runtime?::No. They are optional and unchecked; only external tools check them.

What is a type hint?::Extra information that indicates what type a variable should have; a compromise between static and dynamic typing.

What is bytecode?::A set of instructions designed to be executed efficiently by an interpreter (PVM or JVM), not machine code.

Where does Python store compiled bytecode?::In `.pyc` files in the `__pycache__` directory.

What does `javac` produce?::Java bytecode in `.class` files, run by a JVM.

What is JIT compilation?::The JVM compiles frequently used code paths ("hot spots") from bytecode to native machine code at runtime, caches it and runs it directly on the CPU.

What is a checked exception in Java?::An exception (e.g. `IOException`) that must be caught or declared with `throws`, otherwise the code does not compile.

Are Java `assert` statements executed by default?::No. Only when the JVM is started with `-ea`.

What is Java's assert syntax?::`assert condition : message;`

What is top-down design (successive refinement)?::Writing the high-level parts first (e.g. `backup` calling helpers) and filling in the details layer by layer.

What is refactoring?::Rewriting code to make it simpler or better structured without changing its functionality.

What is an abstract class?::A class that declares methods it does not implement; it cannot be instantiated, and child classes must implement those methods.

What is an abstract method?::A method that is declared but not implemented, to specify an operation that child classes must provide.

What is the Template Method pattern?::A parent class defines the sequence of steps (e.g. `backup()`) by calling abstract methods that child classes implement.

How is a class made abstract in Python?::Inherit from `abc.ABC` and mark methods with `@abstractmethod`; instantiating it raises `TypeError` at runtime.

What does `@Override` do in Java?::Asks the compiler to check that the method really overrides a superclass method; it does not change behaviour.

What does a leading underscore mean in Python (`_copy_files`)?::Convention for "internal"; not enforced by Python.

What are the abstract steps of our `Archiver`?::`writeManifest(timestamp, manifest)` and `copyFiles(manifest)` (Python: `_write_manifest`, `_copy_files`).

What replaces the `(filename, hash)` tuple in the Java archiver?::The class `FileEntry` with private fields `filename`, `hashCode` and getters `getFilename()`, `getHashCode()`.

What does the Java `Archiver.currentTime()` return?::`String.valueOf(System.currentTimeMillis() * 1000)`: milliseconds times 1000 as a String (Python returns seconds).

What does `Files.createDirectories` do differently from Python's `Path.mkdir()`?::It also creates all missing parent directories; `mkdir()` creates only one level.

What is the Java entry point and how are arguments indexed?::`public static void main(String[] args)`; `args[0]` is the first argument (no program name).
