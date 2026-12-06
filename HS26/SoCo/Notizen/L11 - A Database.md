---
course: SoCo
week: 11
sources:
  - "[[HS26_SoCo-database.pdf]]"
  - "Quellen/Week11/coding/database.py"
  - "Quellen/Week11/coding/dict_database.py"
  - "Quellen/Week11/coding/record.py"
  - "Quellen/Week11/coding/file_backed_database.py"
  - "Quellen/Week11/coding/test_dict_database.py"
  - "Book, Ch. 18 A Database, pp. 165–176"
  - "Book, Glossary, pp. 303–324"
tags: [soco]
---

# L11 – A Database

## Overview

Week 11 (Nov 25/26) covers **Ch. 18 A Database** (printed pp. 165–176, PDF pp. 178–189). The lecture builds a small **key-value store** in two steps:
1. **Example 30: Dictionary-based Database.** An abstract interface `Database` with `add(record)` and `get(key)`, configured with a **key function** that extracts a record's key; `DictDatabase` implements it with a Python dictionary in memory. A record class `BasicRec` (name + list of measurements) and pytest **fixtures** for testing.
2. **Example 31: File-Backed Dictionary-based Database** ("Save the records into a file"). `FileBackedDatabase` extends `DictDatabase`: it loads all records from a binary file when it is created and rewrites the whole file after every `add`. Each record knows how to **pack itself into bytes**: a 4-byte length header followed by the UTF-8 text of the record, reusing `pack_string`/`unpack_string` from [[L10 - Object Persistence and Binary Data]].

The book goes further: fixed-size records padded with null bytes, storage in **blocks** the size of a disk **page**, a **log-structured** design that appends new versions of records instead of overwriting them, and **garbage collection** of blocks that only contain outdated records. None of this was in the lecture code; it is all in [[#Book Only]]. Ch. 18 is taught only this week, so its book-only content belongs here.

The semester plan also lists a **mock exam** for this week. The exam files in `Quellen/Exam/` were not read (as instructed).

| Slide | Content | Code |
|---|---|---|
| 1 | Title: A Database (Chapter 18) | – |
| 2 | Example 30: Dictionary-based Database (code of `Database`) | `database.py`, `dict_database.py`, `record.py`, `test_dict_database.py` |
| 3 | Example 31: File-Backed Dictionary-based Database: "Save the records into a file" | `file_backed_database.py`, `record.py` |
| 4 | Course evaluation links | – |

---

## Concepts

### Database, record, key-value store
- Key point: "Database stores records so that they can be accessed by key." *(Book, Ch. 18, p. 165)*
- **Key-value store:** "A simple form of database in which each record can only be accessed by a single key." *(Book, Glossary, p. 315)*. Our database supports exactly two operations: `add(record)` and `get(key)`.
- **Why a database instead of persistence (Ch. 16)?** "Persisting objects (Chapter 16) lets us save and restore program state, but we often want to be able to look things up quickly without reloading all of our data. We would also like applications written in different languages to be able to get at our data, which might be easier if we choose a different storage format." *(Book, Ch. 18 intro, p. 165)*
- **Index:** "An auxiliary data structure in a database used to speed up search for some entries. An index increases memory and disk requirements but reduces search time." *(Book, Glossary, p. 313)*. In `DictDatabase`, the dictionary itself is the index (Book Fig. 18.1: "index" → "records", all in memory).

### Separating the database from the record type
- **Problem:** the database should work for any kind of record, so it cannot know where a record keeps its key or how to turn it into bytes.
- **Step 1 (lecture and book Sec. 18.1): a key function.** "To use it, we have to provide a function that takes a record and returns its key. We store that function in the `Database` object for later use" *(Book, p. 165)*. Our code passes `BasicRec.key`, a static method of the record class.
- **Step 2 (lecture `FileBackedDatabase`, book later in Sec. 18.1): pass the record class.** To *save* records, the database also needs to pack and unpack them. "The cleanest way to solve this problem is to require records to know how to convert themselves into something storable. Rather than passing a second function to the database's constructor, we will refactor the database so that we pass in the object that represents the record class" *(Book, p. 167)*. Since "classes are data structures that can be saved like any other data" (key point, *p. 165*), a class can be passed as an argument like any value, and the database calls its static methods (`record_cls.pack_to_file`, `record_cls.unpack_from_file`, …).
- **Design decision:** the database is responsible for **where and when** records are stored; the record class is responsible for **how** a record becomes bytes and back. "Since we don't want the database tied to any particular kind of record, records must know how to pack and unpack themselves." *(Book, Sec. 18.2, p. 168)*
- This is the same polymorphism idea as with the archiver ([[L08 - A File Archiver in Java]]): code written against an interface works with any class that provides the expected methods.

### Abstract interface without enforcement
- `Database(ABC)` inherits from `ABC` but declares **no** `@abstractmethod`. Its `add` and `get` raise `NotImplementedError`. Consequence (checked): `Database(BasicRec.key)` **can** be instantiated; the error only appears when `add` or `get` is called (`NotImplementedError: add`).
- Compare `Archiver(ABC)` with `@abstractmethod` in [[L08 - A File Archiver in Java]], where instantiation itself fails with `TypeError`. Raising `NotImplementedError` is the conventional way to say "subclasses must override this"; `@abstractmethod` enforces it earlier.
- The **docstrings** in `Database` document the interface: "Store the given record.", "Return the record associated with the key or None." **Docstring:** "A string at the start of a module, class, or function in Python that is not assigned to a variable, which is used to hold the documentation for that part of code." *(Book, Glossary, p. 309)*
- The book's `Database` is a plain class without `ABC` *(p. 165)*.

### Static methods
- **Static method:** "A function that is defined within a class but does not require either the class itself or an instance of the class as a parameter." *(Book, Glossary, p. 322)*
- `BasicRec` has only one instance method that uses `self` (`__str__`); everything about keys and storage is `@staticmethod`. "Notice that our packing and unpacking methods are static, i.e., they're part of the class but don't require an object to work." *(Book, p. 168)*
- **Why static?** `unpack_from_file` must **create** a record from bytes, so there is no object yet to call it on. `key(record)` and `pack_to_file(record)` receive the record as an ordinary parameter, so they can be passed around as plain functions (`BasicRec.key` is passed to the database as the key function) and called through the class (`self._record_cls.pack_to_file(record)`).

### Variable-length binary records
- Each record is stored as **header + body**: a 4-byte integer with the length of the body in bytes, then the body. The reader first reads the fixed-size header, learns the length, then reads exactly that many bytes: the `pack_string` technique from Ch. 17 ([[L10 - Object Persistence and Binary Data]]).
- **Trade-off (book box "Tradeoffs", Sec. 18.2, p. 169):** "If we want to save records with variable-length fields such as strings, we can either set a maximum size and always save that much data or make our implementation more complicated (and probably slower) by saving each record's size and then scanning records in the same way that we scanned the bytes making up Unicode characters in Chapter 17. The first choice spends space (i.e., memory and disk) to save time; the second spends time to save space. As [Bentley1982] pointed out over 40 years ago, a lot of performance optimizations in programming come down to trading space for time or vice versa."
  - The **lecture** chose the second option: records of **variable** length with a size header. No space is wasted, but to find the n-th record you must read through all records before it.
  - The **book** chose the first option: **fixed-size** records padded with null bytes, so record n starts at byte `n × RECORD_LEN` and records can be split by slicing (see [[#Saving fixed-size records (Sec. 18.2)]]).

### Saving the whole database to one file
- **How (lecture and book Sec. 18.3):** keep all records in a dictionary in memory; when the database is created, load the whole file into the dictionary; after every `add`, write the whole dictionary back to the file. Book Fig. 18.2: index and records in memory, everything saved in a single file `file.db`.
- **Cost:** "It isn't very efficient—we are loading the entire database the first time we want a single record, and saving the entire database every time we add a record—but we are getting closer to something we might actually use." *(Book, Sec. 18.3, p. 170)*. With $n$ records, adding $n$ records one by one writes $1 + 2 + \dots + n = \frac{n(n+1)}{2}$ records in total, i.e. $O(n^2)$.
- **When acceptable:** small databases that fit easily into memory and change rarely. The book's improvements (blocks, log structure) address exactly the two costs above.

---

## How Our Implementation Works

### Class structure

```mermaid
classDiagram
    class Database {
        <<ABC>>
        -_key_func
        +__init__(key_func)
        +add(record)  raises NotImplementedError
        +get(key)  raises NotImplementedError
    }
    class DictDatabase {
        -_data : dict
        +add(record)
        +get(key)
    }
    class FileBackedDatabase {
        -_record_cls
        -_filename : Path
        +__init__(key_func, record_cls, filename)
        +add(record)
        -_save()
        -_load()
    }
    class BasicRec {
        -_name : str
        -_measurements : list
        +key(record)$
        +__str__()
        +get_record_length(header)$
        +get_header_size()$
        +pack_to_file(record)$
        +unpack_from_file(buffer)$
        +pack_string(as_string)$
        +unpack_string(buffer)$
    }
    Database <|-- DictDatabase
    DictDatabase <|-- FileBackedDatabase
    FileBackedDatabase ..> BasicRec : record_cls
```

### `database.py`: the interface
```python
from abc import ABC

class Database(ABC):

    def __init__(self, key_func):
        """Initialize with the function to get the key."""
        self._key_func = key_func

    def add(self, record):
        """Store the given record."""
        raise NotImplementedError("add")

    def get(self, key):
        """Return the record associated with the key or None."""
        raise NotImplementedError("get")
```
- **Stored:** only the key function, in `self._key_func`.
- **Contract:** `add` stores a record; `get` returns the record for a key **or `None`** if there is none (not an exception).
- Identical to the book's first `Database` *(Book, Sec. 18.1, p. 165)*, except for `ABC` and slightly longer docstrings.

### `dict_database.py`: in memory
```python
class DictDatabase(Database):

    def __init__(self, key_func):
        super().__init__(key_func)
        self._data = {}

    def add(self, record):
        key = self._key_func(record)
        self._data[key] = record

    def get(self, key):
        return self._data.get(key, None)
```
- **Data structure:** the dictionary `self._data` maps **key → record object**. It stores a **reference** to the caller's object, not a copy: changing the record object afterwards also changes what `get` returns.
- `add` computes the key with the stored key function and stores the record under it. Adding a record whose key already exists **overwrites** the old one (checked: `k:[1]` then `k:[2]` → `get("k")` returns `k:[2]`).
- `get` uses `dict.get(key, None)`: no `KeyError` for missing keys, but `None` as the interface promises.
- Same as the book's `JustDict` *(p. 166)*.
- `python dict_database.py` prints `exp1:[1, 2]` (via `BasicRec.__str__`) and `None` for `exp2` (checked).

### `record.py`: `BasicRec` and its storage format
```python
class BasicRec:

    def __init__(self, name, measurements):
        self._name = name
        self._measurements = measurements

    @staticmethod
    def key(record):
        assert isinstance(record, BasicRec)
        return record._name

    def __str__(self):
        joined = ", ".join(str(m) for m in self._measurements)
        return f"{self._name}:[{joined}]"
```
- **Data:** a name (the key) and a list of measurements, e.g. `BasicRec("exp1", [1, 2])`. No validation (the book's `BasicRec` checks name length and value ranges, see [[#The book's record classes]]).
- **`key`**: static; checks the type and returns `_name`. It accesses the "private" attribute `_name` from outside the instance, which is acceptable because `key` belongs to the class.
- **`__str__`** gives the text form `name:[m1, m2, ...]`, e.g. `exp1:[1, 2]`. It is used for printing **and** as the serialization format.

```python
    @staticmethod
    def get_record_length(header):
        return unpack("i", header)[0]

    @staticmethod
    def get_header_size():
        return 4

    @staticmethod
    def pack_to_file(record):
        as_string = str(record)
        return BasicRec.pack_string(as_string)

    @staticmethod
    def unpack_from_file(buffer):
        as_string = BasicRec.unpack_string(buffer)
        name, measurements_string = as_string.split(":")
        values = measurements_string.strip("[]")
        measurements = [int(v) for v in values.split(",")]
        return BasicRec(name, measurements)
```
plus `pack_string`/`unpack_string`, identical to `binary.py` of Week 10 but as static methods.

| Method | Job | Used by |
|---|---|---|
| `get_header_size()` | size of the length header: 4 bytes (the size of `"i"`) | `FileBackedDatabase._load` |
| `get_record_length(header)` | unpack the header → number of body bytes | `_load` |
| `pack_to_file(record)` | `str(record)` → `pack_string` → `bytes` (header + body) | `_save` |
| `unpack_from_file(buffer)` | bytes → `unpack_string` → parse `name:[...]` → new `BasicRec` | `_load` |

**File format of one record**, e.g. `exp1:[1, 2]` (checked):
```
0b 00 00 00   65 78 70 31 3a 5b 31 2c 20 32 5d
└─ header ─┘  └──── body: "exp1:[1, 2]" (11 bytes, UTF-8) ────┘
```
The whole file is just these records one after another, with no separator and no file header. After running `file_backed_database.py`: `b'\x0b\x00\x00\x00exp1:[1, 2]\x0e\x00\x00\x00exp3:[7, 8, 9]'` (checked).

**Parsing in `unpack_from_file`:** split at `":"` into name and `"[1, 2]"`; `strip("[]")` removes the brackets → `"1, 2"`; split at `","` → `["1", " 2"]`; `int(" 2")` tolerates the leading space.

> [!warning] Records that cannot be stored correctly
> The text format has no escaping, so several records break the round trip (all checked):
> - **Empty measurements:** `BasicRec("e", [])` → `"e:[]"` → `int("")` → `ValueError`.
> - **A colon in the name:** `"a:b"` → `"a:b:[1]"` → `split(":")` gives 3 parts → `ValueError: too many values to unpack`.
> - **Non-integer measurements:** `[1.5]` → `int("1.5")` → `ValueError`.
>
> Non-ASCII names work, because the header stores the length in **bytes** (`len(as_bytes)`). The book's format has a similar problem with null bytes: its pack methods "don't handle strings that contain null bytes. This limitation wasn't part of our original design, but is instead an accident of implementation." *(Book, p. 168)*

### `file_backed_database.py`: saving to a file
```python
class FileBackedDatabase(DictDatabase):

    def __init__(self, key_func, record_cls, filename):
        super().__init__(key_func)
        self._record_cls = record_cls
        self._filename = Path(filename)
        if not self._filename.exists():
            self._filename.touch()
        self._load()

    def add(self, record):
        super().add(record)
        self._save()
```
- **Inherits from `DictDatabase`**, so the in-memory dictionary `_data` and `get` are reused unchanged. (The book's `FileBacked` derives from `Database` and repeats the dictionary code, *p. 169–170*.)
- **Stored:** the key function (via `super().__init__`), the **record class** `_record_cls` (e.g. the class `BasicRec` itself, not an instance), and the file name as a `Path`.
- **Constructor:** create an empty file with `Path.touch()` if it does not exist, then **load everything** into memory. `_load()` comes last because it needs `_data`, `_record_cls` and `_filename`.
- **`add`:** store in the dictionary via `DictDatabase.add`, then rewrite the file.
- **`get`:** not overridden; it reads from the in-memory dictionary only, never from the file.

```python
    def _save(self):
        with open(self._filename, "wb") as writer:
            for record in self._data.values():
                packed = self._record_cls.pack_to_file(record)
                writer.write(packed)
```
- Opens the file in **binary write mode** `"wb"`: the file is truncated and **all** records are written again, each as header + body. `pack_to_file` is called **through the record class**, so the database never needs to know the format.

```python
    def _load(self):
        assert self._filename.exists()
        if os.path.getsize(self._filename) > 0:
            header_size = self._record_cls.get_header_size()
            with open(self._filename, "rb") as reader:
                while header := reader.read(header_size):
                    record_length = self._record_cls.get_record_length(header)
                    body = reader.read(record_length)
                    record = self._record_cls.unpack_from_file(header + body)
                    super().add(record)
```
Step by step:
1. Skip loading for an empty file. (Not strictly necessary: `read` on an empty file returns `b''` and the loop would not run.)
2. Ask the record class how big a header is (4).
3. **`while header := reader.read(header_size):`** uses the **assignment expression** (walrus operator `:=`, Python 3.8+): it reads up to 4 bytes, assigns them to `header`, and tests the result in one step. At the end of the file `read` returns `b''`, which is falsy, so the loop stops.
4. Unpack the header → length of the body; read exactly that many bytes.
5. `unpack_from_file(header + body)`: the header is passed **again**, because `unpack_string` expects the whole buffer (it splits off the first 4 bytes itself).
6. Add the record with **`super().add(record)`**, i.e. `DictDatabase.add`: it only puts the record into the dictionary.

> [!important] Why `_load` calls `super().add` and not `self.add`
> `self.add` is `FileBackedDatabase.add`, which also calls `_save()`. During loading this would rewrite the file once per loaded record (wasted work), and, worse, it would open the file with `"wb"` (**truncating** it) while it is still being read. Checked with a modified copy: with 3 small records it happens to work (the reader had already buffered the whole file), but with 2000 records (40,673 bytes) loading crashed with `struct.error: unpack requires a buffer of 15 bytes`, and the file had shrunk to 8,184 bytes: the other records were **lost**. `super().add` adds to the dictionary only.

**The demo at the bottom** (runs on import, no `if __name__ == "__main__":` guard):
```python
db = FileBackedDatabase(BasicRec.key, BasicRec, "db_backup.bin")
db.add(BasicRec("exp1", [1, 2]))
db.add(BasicRec("exp3", [7, 8, 9]))
print(db.get("exp1"))   # exp1:[1, 2]
print(db.get("exp2"))   # None
print(db.get("exp3"))   # exp3:[7, 8, 9]
```
- `BasicRec.key` (the key function) and `BasicRec` (the record class) are both passed: the database could compute keys through `record_cls.key` as well, but this version keeps the key-function interface of Example 30 for `DictDatabase`.
- A **second run** finds `db_backup.bin`, loads `exp1` and `exp3`, adds them again (overwriting by key), and the file stays the same (checked: identical bytes after run 1 and run 2). The data **persists** between program runs.

```mermaid
sequenceDiagram
    participant U as caller
    participant F as FileBackedDatabase
    participant D as DictDatabase (super)
    participant R as BasicRec (record_cls)
    participant File as db_backup.bin
    U->>F: FileBackedDatabase(BasicRec.key, BasicRec, "db_backup.bin")
    F->>File: touch() if missing
    loop while header := read(4)
        F->>File: read(4), read(length)
        F->>R: unpack_from_file(header + body)
        R-->>F: BasicRec
        F->>D: super().add(record) (dict only)
    end
    U->>F: add(BasicRec("exp3", [7, 8, 9]))
    F->>D: super().add(record)
    F->>File: open "wb", write pack_to_file(r) for every record
    U->>F: get("exp3")
    F->>D: inherited get: _data.get(key, None)
```

### `test_dict_database.py`: fixtures
```python
@pytest.fixture
def db():
    return DictDatabase(BasicRec.key)

@pytest.fixture
def exp1():
    return BasicRec("exp1", [1, 2])

@pytest.fixture
def exp2():
    return BasicRec("exp2", [3, 4, 5])

def test_construction(db):
    assert db is not None

def test_empty_db(db):
    assert db.get("something") is None

def test_add_get(db, exp1):
    db.add(exp1)
    assert db.get("exp1") == exp1

def test_wrong_key(db, exp1, exp2):
    db.add(exp1)
    assert db.get(exp2._name) is None
```
- These fixtures **return** objects (the pyfakefs fixtures of [[L07 - A File Archiver]] only had side effects); a test receives the returned value through its parameter. A test can use several fixtures (`db, exp1, exp2`), and each test gets **fresh** objects.
- All four tests pass (checked with a stand-in for the `pytest.fixture` decorator, since pytest is not installed here).
- `test_add_get` compares with `==`, but `BasicRec` defines no `__eq__`, so `==` falls back to **identity** (checked: two equal-looking records are not `==`). The test passes because `DictDatabase` returns the **same object** that was added. A test of `FileBackedDatabase` that reloads from disk would get a new object and fail this comparison.
- `test_wrong_key` adds `exp1` and asks for `exp2`'s key: the result must be `None`.
- Compared with the book's tests *(p. 167)*: the book also has `test_add_two_then_get_both` and `test_add_then_overwrite`.

### Lecture vs. book

| Aspect | Lecture | Book |
|---|---|---|
| Interface | `Database(ABC)` with `key_func` | `Database` with `key_func`, then refactored to `record_cls` |
| In-memory DB | `DictDatabase` | `JustDict`, `JustDictRefactored` |
| Record | `BasicRec(name, measurements)`, no checks | `BasicRec(name, timestamp, readings)` with size/value assertions; `Experiment(BasicRec)` |
| Record format | variable length: 4-byte length + UTF-8 of `str(record)` | fixed length `RECORD_LEN` = 21 characters, fields separated and padded with null bytes `\0` |
| File mode | binary (`"wb"`, `"rb"`) | text (`"w"`, `"r"`) |
| File-backed DB | `FileBackedDatabase(DictDatabase)`, takes `key_func`, `record_cls`, `filename` | `FileBacked(Database)`, takes `record_cls`, `filename` |
| Loading | read header, then body, record by record | read everything, `unpack_multi` slices fixed-size records |
| Blocks, log structure, cleanup | – | Sec. 18.4–18.6 |

---

## Book Only

> [!info] Not covered in the lecture, but part of an exam-relevant chapter
> Ch. 18 is taught only in Week 11, so all its book-only content is here: the record classes with constraints, fixed-size records with null bytes, the book's file-backed version, pages and blocks, the log-structured block database, persisting blocks, cleanup (garbage collection), the concept map and the exercises.

### Chapter 18 key points and terms
*(Book, Ch. 18, p. 165)*
- Database stores records so that they can be accessed by key.
- Log-structured database appends new records to database and invalidates older versions of records.
- Classes are data structures that can be saved like any other data.
- The filesystem saves data in fixed-size pages.
- We can improve the efficiency of a database by saving records in blocks.

Terms defined: block (of memory), compact (data or files), garbage collection, key-value store, log-structured database, null byte, page.

"This chapter therefore builds a very simple log-structured database. The phrase 'log-structured' means that records a log of operations, i.e., every new record is appended to the end of the database. Programmers have invented many other ways to store large amounts of data, but this is one of the easiest to understand." *(p. 165)*. **Log-structured database:** "A database to which data can only be appended, i.e., existing records cannot be overwritten." *(Glossary, p. 316)*

> [!note] Additional explanation (not from slides or book)
> By this definition, the lecture's `FileBackedDatabase` is **not** log-structured: it overwrites the whole file on every `add`. Only the book's `Blocked`/`BlockedFile` (below) append new versions.

### The book's record classes
*(Book, Sec. 18.1, p. 166)*
```python
class BasicRec:
    MAX_NAME_LEN = 6      # length of name in chars
    TIMESTAMP_LEN = 8     # length of timestamp in chars
    MAX_READING = 10      # maximum reading value
    MAX_READING_LEN = 2   # length of reading in chars
    MAX_READINGS_NUM = 2  # maximum number of readings

    @staticmethod
    def key(record):
        assert isinstance(record, BasicRec)
        return record._name

    def __init__(self, name, timestamp, readings):
        assert 0 < len(name) <= self.MAX_NAME_LEN
        assert 0 <= len(readings) <= self.MAX_READINGS_NUM
        assert all((0 <= r <= self.MAX_READING) for r in readings)
        self._name = name
        self._timestamp = timestamp
        self._readings = readings
```
The **class constants** bound the size of every field; the constructor enforces them with assertions. These limits are what make fixed-size records possible later.

The book's tests *(p. 167)* use fixtures `db`, `ex01 = BasicExperiment("ex01", 12345, [1, 2])`, `ex02 = BasicExperiment("ex02", 67890, [3, 4])` and test construction, getting from an empty database, add-then-get, adding two and getting both, and overwriting:
```python
def test_add_then_overwrite(db, ex01):
    db.add(ex01)
    ex01._timestamp = 67890
    db.add(ex01)
    assert db.get("ex01") == ex01
```

> [!warning] Inconsistent class names in the book
> Sec. 18.1 defines `BasicRec`, but its fixtures construct `BasicExperiment` objects and pass `BasicExperiment.key`; Sec. 18.2 then uses `Experiment(BasicRec)`. Presumably these are versions of the same record class from the book's code files; the names in the printed text do not match.

**Refactoring to a record class** *(p. 167–168)*:
```python
class Database:
    def __init__(self, record_cls):
        """Initialize with data manipulation functions."""
        self._record_cls = record_cls
    ...

class JustDictRefactored(Database):
    def __init__(self, record_cls):
        super().__init__(record_cls)
        self._data = {}

    def add(self, record):
        key = self._record_cls.key(record)
        self._data[key] = record

    def get(self, key):
        return self._data.get(key, None)
```
The key now comes from a **static method of the record class**, `self._record_cls.key(record)`, instead of a separately passed function.

### Saving fixed-size records (Sec. 18.2)
*(Book, pp. 168–169)*. "We could have used the techniques of Chapter 17, but to make our test and sample output a little more readable, we will pack numbers as strings with a null byte `\0` between each string". **Null byte:** "A byte with the value zero. Null bytes are used to mark the ends of strings in C and C++, and are sometimes used to fill unused space in fixed-size binary records." *(Glossary, p. 317)*
```python
@staticmethod
def pack(record):
    assert isinstance(record, Experiment)
    readings = "\0".join(str(r) for r in record._readings)
    result = f"{record._name}\0{record._timestamp}\0{readings}"
    if len(result) < Experiment.RECORD_LEN:
        result += "\0" * (Experiment.RECORD_LEN - len(result))
    return result

@staticmethod
def unpack(raw):
    assert isinstance(raw, str)
    parts = raw.split("\0")
    name = parts[0]
    timestamp = int(parts[1])
    readings = [int(r) for r in parts[2:] if len(r)]
    return Experiment(name, timestamp, readings)
```
- `pack`: name, timestamp and readings separated by `\0`, then **padded with `\0`** up to `RECORD_LEN`.
- `unpack`: split at `\0`; the padding produces empty strings, which `if len(r)` filters out.
- Example: `Experiment("abcdef", 12345, [6, 7])` packs to `abcdef.12345.6.7.....` (with `.` standing for null bytes): 16 characters of data + 5 padding = 21.

```python
class Experiment(BasicRec):
    RECORD_LEN = BasicRec.MAX_NAME_LEN + 1 \
        + BasicRec.TIMESTAMP_LEN + 1 \
        + (BasicRec.MAX_READING_LEN * BasicRec.MAX_READINGS_NUM) \
        + (BasicRec.MAX_READINGS_NUM - 1)

    @staticmethod
    def size():
        return Experiment.RECORD_LEN

@staticmethod
def pack_multi(records):
    return ''.join([Experiment.pack(r) for r in records])

@staticmethod
def unpack_multi(raw):
    size = Experiment.size()
    split = [raw[i:i + size] for i in range(0, len(raw), size)]
    return [Experiment.unpack(s) for s in split]
```
- $\text{RECORD\_LEN} = 6 + 1 + 8 + 1 + (2 \cdot 2) + (2 - 1) = 21$: maximum name, separator, timestamp, separator, readings, separators between readings.
- `unpack_multi` can cut the data into records by **slicing** every `size` characters, with no headers, because all records have the same length. This is the "spend space to save time" side of the trade-off.

### The book's file-backed database (Sec. 18.3)
*(Book, pp. 169–170)*
```python
class FileBacked(Database):
    def __init__(self, record_cls, filename):
        super().__init__(record_cls)
        self._filename = Path(filename)
        if not self._filename.exists():
            self._filename.touch()
        self._load()

    def add(self, record):
        key = self._record_cls.key(record)
        self._data[key] = record
        self._save()

    def get(self, key):
        return self._data.get(key, None)

    def _save(self):
        packed = self._record_cls.pack_multi(self._data.values())
        with open(self._filename, "w") as writer:
            writer.write(packed)

    def _load(self):
        assert self._filename.exists()
        with open(self._filename, "r") as reader:
            raw = reader.read()
        records = self._record_cls.unpack_multi(raw)
        self._data = {self._record_cls.key(r): r for r in records}
```
"If that file doesn't exist when the database object is created, we use `Path.touch` to create an empty file; either way, we then load the entire database into memory. When we add a record, we save it in the dictionary and call a helper method `_save` to write the entire database back to the file. When we get a record, we simply get it from the in-memory dictionary." *(p. 170)*. `_load` rebuilds the dictionary with a **dictionary comprehension** and so avoids calling `add` during loading.

### Pages and blocks (Sec. 18.4)
- Saving each record in its own file (like the archiver's `.bck` files) "won't give us as much of a performance boost as we'd like. The reason is that computers do file I/O in pages that are typically 2 or 4 kilobytes in size. Even when we want to read a single byte, the operating system always reads a full page and then gives us just the byte we asked for." *(Book, p. 171)*
- **Page:** "A fixed-size block of storage space. Most modern filesystems manage disks using 4K pages, and many other applications such as databases use the same page size to maximize efficiency." *(Glossary, p. 317)*. **Block (of memory):** "A region of memory of a fixed, constant size. Data is often divided into blocks to optimize input and output at the hardware level" *(Glossary, p. 305)*.
- "A more efficient strategy is to group records together in blocks of memory, each of which is the same size as a page, and to create an index in memory to tell us which records are in which blocks. When we add a record, we only write its block to disk; similarly, when we need a record whose block isn't already in memory, we only read that block." *(p. 171)*

**Updates and the log-structured design.** "How do we handle updates to records? … If we are storing the entire database in a single dictionary, the dictionary takes care of that for us, but if we are storing things in blocks, we will have multiple dictionaries." The solution: "Whenever we add a record to the database, we append it to the current block or start another block if the current one is full (Figure 18.3). We give each record a sequence number as we add it, and our overall index keeps track of the mapping from record IDs to sequence IDs. Since we know how many records there are in a block, we can quickly calculate which block contains the record with a particular sequence ID." *(p. 171)*

```mermaid
flowchart LR
    I["index: key → sequence ID<br/>a → 3, b → 1, c → 2"] --> B0["block 0<br/>{0: a (old), 1: b}"]
    I --> B1["block 1<br/>{2: c, 3: a (new)}"]
```
(My example with `RECORDS_PER_BLOCK = 2`: `a`, `b`, `c` are added, then `a` is updated. The new version of `a` gets sequence ID 3 in block 1; the old version with ID 0 stays in block 0 but is no longer referenced by the index.)

**`Blocked`** *(pp. 171–172)*:
```python
class Blocked(Database):
    RECORDS_PER_BLOCK = 2

    @staticmethod
    def size():
        return Blocked.RECORDS_PER_BLOCK

    def __init__(self, record_cls):
        super().__init__(record_cls)
        self._next = 0
        self._index = {}
        self._blocks = []

    def num_blocks(self):
        return len(self._blocks)

    def num_records(self):
        return len(self._index)

    def add(self, record):
        key = self._record_cls.key(record)
        seq_id = self._next_seq_id()
        self._index[key] = seq_id
        block_id = self._get_block_id(seq_id)
        block = self._get_block(block_id)
        block[seq_id] = record

    def get(self, key):
        if key not in self._index:
            return None
        seq_id = self._index[key]
        block_id = self._get_block_id(seq_id)
        block = self._get_block(block_id)
        return block[seq_id]

    def _next_seq_id(self):
        seq_id = self._next
        self._next += 1
        return seq_id

    def _get_block_id(self, seq_id):
        return seq_id // Blocked.RECORDS_PER_BLOCK

    def _get_block(self, block_id):
        while block_id >= len(self._blocks):
            self._blocks.append({})
        return self._blocks[block_id]
```
- **Data structures:** `_next` (next sequence ID), `_index` (dict: record key → sequence ID), `_blocks` (list of dicts; each block maps sequence ID → record).
- `add`: (1) get a new sequence ID, (2) store key → sequence ID in the index (overwriting the old mapping on updates), (3) find or create the block, (4) store the record. `get`: check the index, then sequence ID → block → record.
- **Block number** = `seq_id // RECORDS_PER_BLOCK` (integer division): IDs 0–1 → block 0, 2–3 → block 1, …
- `_get_block` creates empty blocks as needed (`while`, so it can add several).
- `num_records` counts the **index**, i.e. live records, not stored versions.

### Persisting blocks (Sec. 18.5)
*(Book, pp. 173–174)*
```python
class BlockedFile(Blocked):
    def __init__(self, record_cls, db_dir):
        super().__init__(record_cls)
        self._db_dir = Path(db_dir)
        self._build_index()

    def add(self, record):
        super().add(record)
        self._save(record)

    def get(self, key):
        if key not in self._index:
            return None
        self._load(key)
        return super().get(key)

    def _save(self, record):
        key = self._record_cls.key(record)
        seq_id = self._index[key]
        block_id = self._get_block_id(seq_id)
        block = self._get_block(block_id)
        packed = self._record_cls.pack_multi(block.values())
        filename = self._get_filename(block_id)
        with open(filename, "w") as writer:
            writer.write(''.join(packed))

    def _load(self, key):
        seq_id = self._index[key]
        block_id = self._get_block_id(seq_id)
        filename = self._get_filename(block_id)
        self._load_block(block_id, filename)

    def _load_block(self, block_id, filename):
        with open(filename, "r") as reader:
            raw = reader.read()
        records = self._record_cls.unpack_multi(raw)
        base = self.size() * block_id
        block = self._get_block(block_id)
        for i, r in enumerate(records):
            block[base + i] = r

    def _build_index(self):
        seq_id = 0
        for (block_id, filename) in enumerate(
            sorted(self._db_dir.iterdir())
        ):
            self._load_block(block_id, filename)
            for record in self._get_block(block_id).values():
                key = self._record_cls.key(record)
                self._index[key] = seq_id
                seq_id += 1
```
- **One file per block** in the directory `db_dir`. `add` writes **only the record's block**; `get` loads **only the needed block**. This fixes both costs of the single-file version.
- `_load_block` puts the records back under their sequence IDs: the first ID in block `b` is `size() * b`.
- `_build_index` reconstructs the index when the database restarts: it reads the block files **in sorted order** and assigns sequence IDs in order. Records that appear later (newer versions) overwrite earlier index entries with the same key, so the index ends up pointing to the newest version. (`_get_filename` is not shown in the book.)
- **Box "One at a Time":** "Exploring ideas one at a time and then combining them is a common tactic among experienced designers [Petre2016]. Creating classes like the all-in-one-file database that we don't put into production may feel like a waste of time, but it usually saves us effort in the long run by reducing cognitive load." *(p. 173)*
- **Saving the index too?** "An obvious extension … is to save the index in a separate file each time we add or modify a record. However, we should profile this change before putting it into production to see if it actually improves performance (Chapter 15), since many small writes might cost more than one large multi-file read. We would also have to do something to avoid creating a race condition; as in Chapter 10, operating on two files (one for the index and one for the block) could lead to harmful inconsistencies." *(p. 174)*. See race conditions in [[L09 - File Archiver in Java and Object Persistence]].

### Cleaning up: garbage collection (Sec. 18.6)
- Blocks whose records all have newer versions are no longer needed. "Reclaiming unused space this way is another form of **garbage collection**. Python and most other modern languages do it automatically to recycle unused memory, but it's our responsibility to do it for the files our database creates." *(Book, p. 174)*. **Garbage collection:** "An automatic process in a program that finds and recycles memory that is no longer being used." *(Glossary, p. 312)*
- Steps *(p. 174)*:
  1. Calculate a new sequence ID for each record.
  2. Figure out which blocks contain records that we need to retain.
  3. Generate new block IDs for those blocks while also creating a set of IDs of blocks we can delete because all of their records are out of date.
  4. Delete and rename blocks.
  5. Generate a new in-memory index.
```python
def _cleanup(self):
    new_seq = {
        o: i for i, o in enumerate(self._index.values())
    }
    keep = {self._get_block_id(o) for o in new_seq}
    renaming = {o: i for i, o in enumerate(list(sorted(keep)))}
    garbage_ids = {
        i for i in range(len(self._blocks))
        if i not in renaming
    }
    self._delete_blocks(garbage_ids)
    self._rename_blocks(renaming)
    new_index = {
        k: new_seq[self._index[k]] for k in self._index
    }
    self._index = new_index
    self._next = len(self._index)
```
**Worked example** (my own, with `RECORDS_PER_BLOCK = 2`; values computed by running the comprehensions): add `a`, `b` (IDs 0, 1 → block 0), then update `a`, `b` (IDs 2, 3 → block 1). Index `{a: 2, b: 3}`.
- `new_seq` = `{2: 0, 3: 1}` (old sequence ID → new sequence ID)
- `keep` = `{1}` (blocks containing live records)
- `renaming` = `{1: 0}` (block 1 becomes block 0)
- `garbage_ids` = `{0}` (block 0 only has outdated versions)
- `new_index` = `{a: 0, b: 1}`, `_next` = 2

`_delete_blocks` and `_rename_blocks` are not shown in the book.

- **Compaction:** "This method doesn't compact storage, i.e., it doesn't move records around to get rid of stale blocks within records. Production-quality databases do this periodically in order to use the disk more efficiently" *(p. 175)*. A block with one live and one outdated record is kept as it is. **Compact (data or files):** "To pack data so as to remove wasted or unused space." *(Glossary, p. 307)*

### Summary and concept map (Sec. 18.7)
"Most real databases use different data structures than ours, but must deal with the same challenges: making data access fast without ever losing data or allowing it to become inconsistent." *(Book, p. 175)*. Figure 18.4, reconstructed from the extracted text:
```mermaid
graph LR
    R[records] -- have --> K[keys]
    R -- have --> FS[fixed size]
    B[blocks] -- contain a fixed number of --> R
    DB[database] -- has --> B
    DB -- has --> IX[index]
    IX -- references --> K
    B -- all stored in --> FSYS[filesystem]
    B -- some stored in --> MEM[memory]
    IX -- all stored in --> MEM
```

### Exercises (Sec. 18.8, pp. 175–176)
Listed, not solved:
- **Packing Null Bytes:** records packed as strings that can safely contain null bytes.
- **Packing in Binary:** (1) pack records into fixed-size binary records; (2) how does this change the file I/O in the database class? (3) should those operations move into the record class?
- **Implement Compaction:** a static method that rewrites all blocks so that only live records are stored.
- **Save the Index Separately:** (1) save the whole index in one file; (2) design and run an experiment to find out whether this improves performance.

---

## Python vs. Java

Not a Java week; a short mapping for orientation.

| Python (this week) | Java |
|---|---|
| `Database(ABC)` with methods raising `NotImplementedError` | `interface Database<R> { void add(R record); R get(String key); }`: unimplemented methods are a compile error |
| key function passed as a value (`BasicRec.key`) | `Function<R, String> keyFunc`, passed as a method reference `BasicRec::key` |
| record class passed as a value (`record_cls`) | not directly possible with static methods; pass an object that implements a `RecordCodec<R>` interface (pack/unpack), or use `Class<R>` with reflection |
| `dict` | `HashMap<String, R>`; `map.get(key)` also returns `null` for missing keys |
| `while header := reader.read(4):` | `while ((n = in.read(header)) > 0) { ... }` (assignment in a condition is normal in Java) |
| `pack("i", n)` | `ByteBuffer.allocate(4).putInt(n)` (big-endian by default!) or `DataOutputStream.writeInt` (big-endian) |

> [!note] Additional explanation (not from slides or book)
> This table is my own. Note the byte-order trap: Python's `struct.pack("i", ...)` uses the machine's (usually little-endian) order, Java's `DataOutputStream`/`ByteBuffer` default to big-endian, so the two would not read each other's files without an explicit byte order.

---

## Connections

- **Builds on [[L10 - Object Persistence and Binary Data]]:** `pack_string`/`unpack_string` (length header + bytes) become the record format; binary file modes `"wb"`/`"rb"`; persistence of objects, now with fast lookup by key. The book's null-padded records are another answer to the question "how does the reader know where a value ends?"
- **Builds on [[L09 - File Archiver in Java and Object Persistence]]:** OCP and polymorphism (the database works with any record class that offers the expected static methods); the race condition warning for index + block files.
- **Builds on [[L07 - A File Archiver]] and [[L08 - A File Archiver in Java]]:** `Path.touch`/`exists`, a base class with interchangeable implementations (`Database` → `DictDatabase` → `FileBackedDatabase`, like `Archiver` → `LocalArchiver`); pytest fixtures; content stored in files named after an ID.
- **Builds on [[L01 - Objects and Classes]] and [[L06 - Protocols]]:** `__str__` (a protocol: called by `print` and `str()`), inheritance with `super().add` to reach the parent's method.
- **Prepares for:** **Weeks 12–13 (Ch. 25 A Virtual Machine):** memory as fixed-size arrays, instructions packed into numbers; the Java version in Week 13.

---

## Exam Practice

### Single-choice questions

**SC 1.** In our `DictDatabase`, where and how are records stored?
- A) In a list, in the order in which they were added
- B) In the dictionary `self._data`, which maps the key computed by `self._key_func(record)` to the record object itself
- C) In the dictionary `self._data`, which maps each record to its key
- D) In the dictionary `self._data`, which maps the key to a **copy** of the record
- E) In a file, one line per record

> [!success]- Answer SC 1
> **B.** `key = self._key_func(record)`, `self._data[key] = record`.
> - A: no list is used; lookup is by key.
> - C: the mapping goes the other way.
> - D: a reference to the same object is stored (that is why `test_add_get`'s `==` works).
> - E: only `FileBackedDatabase` uses a file, and it is binary.

**SC 2.** How is the record `BasicRec("exp1", [1, 2])` stored in `db_backup.bin`?
- A) As the text line `exp1:[1, 2]` followed by a newline
- B) As a 4-byte integer with the length 11, followed by the 11 UTF-8 bytes of `exp1:[1, 2]`
- C) As `exp1\01\02` padded with null bytes to a fixed length of 21
- D) With `pickle.dump(record, file)`
- E) As the 4-byte integer 2 (number of measurements), followed by the name and two 4-byte integers

> [!success]- Answer SC 2
> **B.** `pack_to_file` → `pack_string(str(record))`; checked: `b'\x0b\x00\x00\x00exp1:[1, 2]'`.
> - A: there is no newline and no line structure; the file is binary.
> - C: the book's fixed-size format *(Book, Sec. 18.2, p. 168)*.
> - D: no `pickle`.
> - E: the header stores the **byte length of the string**, not the number of measurements.

**SC 3.** What happens when `add` is called on a `FileBackedDatabase`?
- A) Only the new record is appended to the end of the file
- B) The record is stored in the dictionary, then the **whole** file is rewritten with all records
- C) The record is written to the file; the dictionary is updated the next time `get` is called
- D) The record is stored in a new block file
- E) Nothing is written until the program ends

> [!success]- Answer SC 3
> **B.** `super().add(record)`, then `self._save()`, which opens the file with `"wb"` and writes every record in `self._data.values()`.
> - A: that would be a log-structured append; `_save` truncates and rewrites.
> - C: the dictionary is updated first; `get` never reads the file.
> - D: blocks are the book's `BlockedFile` *(Sec. 18.5)*.
> - E: the file is written after every `add`.

**SC 4.** Why does `FileBackedDatabase._load` call `super().add(record)` instead of `self.add(record)`?
- A) Because `self.add` does not exist during the constructor
- B) Because `self.add` would also call `_save`, rewriting (and truncating) the file once per record while it is still being read
- C) Because `super().add` checks the record type, `self.add` does not
- D) Because `super().add` adds the record to the file, `self.add` only to memory
- E) There is no difference; both do the same

> [!success]- Answer SC 4
> **B.** Checked with a modified copy: with 2000 records, loading crashed (`struct.error`) and the file shrank from 40,673 to 8,184 bytes.
> - A: methods exist as soon as the object exists.
> - C: neither checks types.
> - D: the other way round: `super().add` = `DictDatabase.add` (memory only).
> - E: see B.

**SC 5.** Which of these records **cannot** be saved and loaded again correctly by `BasicRec.pack_to_file`/`unpack_from_file`?
- A) `BasicRec("exp1", [1, 2])`
- B) `BasicRec("grüezi", [3])`
- C) `BasicRec("e", [])`
- D) `BasicRec("x", [10, 20, 30])`
- E) All of them round-trip correctly

> [!success]- Answer SC 5
> **C.** `"e:[]"` → after stripping the brackets, `"".split(",")` gives `[""]`, and `int("")` raises `ValueError` (checked).
> - B: works, because the header stores the length in **bytes** (checked).
> - A, D: normal records.

**SC 6.** What happens when you run `d = Database(BasicRec.key)` and then `d.add(BasicRec("a", [1]))` with `database.py`?
- A) `TypeError` already at `Database(...)`, because `Database` inherits from `ABC`
- B) The object is created; `add` raises `NotImplementedError: add`
- C) Both lines work; `add` silently does nothing
- D) `add` stores the record in `d._data`
- E) `AttributeError`, because `_key_func` is not set

> [!success]- Answer SC 6
> **B.** `ABC` alone does not prevent instantiation; only `@abstractmethod` would (checked).
> - A: that would need `@abstractmethod` (as in `Archiver`, [[L08 - A File Archiver in Java]]).
> - C, D: the base method raises.
> - E: `_key_func` is set in `__init__`.

**SC 7.** What does `while header := reader.read(header_size):` in `_load` do?
- A) It compares `header` with `reader.read(header_size)` and loops while they are equal
- B) It reads up to `header_size` bytes, assigns them to `header`, and continues the loop as long as the result is not empty; at end of file `read` returns `b''`, which is falsy
- C) It reads the whole file into `header` at once
- D) It raises `StopIteration` at the end of the file
- E) It is a syntax error in Python 3

> [!success]- Answer SC 7
> **B.** The assignment expression ("walrus operator", Python 3.8+) assigns and tests in one step.
> - A: `:=` assigns; comparison would be `==`.
> - C: it reads `header_size` (4) bytes.
> - D: `read` does not raise at the end of the file.
> - E: valid since Python 3.8.

**SC 8.** In `test_add_get`, why is `db.get("exp1") == exp1` true?
- A) Because `BasicRec` defines `__eq__`, which compares the names
- B) Because `==` compares the `__str__` representations of both objects
- C) Because `DictDatabase` stores a copy, and copies are equal
- D) Because `get` creates a new `BasicRec` with the same values
- E) None of the others

> [!success]- Answer SC 8
> **E.** `BasicRec` has no `__eq__`, so `==` falls back to identity; it is true because `get` returns the **same object** that was added (checked: two separately created `BasicRec("a", [1])` are not `==`).
> - A: there is no `__eq__`.
> - B: Python does not compare string forms.
> - C, D: no copy and no new object in `DictDatabase`.

### Kprim questions

**Kprim 1.** About our database implementation:
1. `DictDatabase.get` returns `None` for a key that was never added.
2. `BasicRec.key` is a static method that returns the record's `_name`.
3. Adding a second record with an existing key keeps both records.
4. `FileBackedDatabase` is a log-structured database in the book's sense.

> [!success]- Solution Kprim 1
> 1. **True.** `self._data.get(key, None)`.
> 2. **True.**
> 3. **False.** The dictionary entry is overwritten (checked).
> 4. **False.** It rewrites the whole file on every `add`; a log-structured database only appends ("existing records cannot be overwritten", *Book, Glossary, p. 316*).

**Kprim 2.** About the book's block-based design (Sec. 18.4–18.6):
1. The operating system reads and writes files in pages (typically 2 or 4 KB), even when only one byte is needed.
2. In a log-structured database, a new version of a record is appended and the older version becomes invalid.
3. `Blocked._get_block_id(seq_id)` returns `seq_id % RECORDS_PER_BLOCK`.
4. The book's `_cleanup` also compacts storage, i.e. moves live records out of partly stale blocks.

> [!success]- Solution Kprim 2
> 1. **True.** *(Book, p. 171)*
> 2. **True.** *(Book, Ch. 18 key points, p. 165)*
> 3. **False.** It uses integer division, `seq_id // RECORDS_PER_BLOCK`; `%` would give the position inside the block.
> 4. **False.** "This method doesn't compact storage" *(p. 175)*; compaction is an exercise.

**Kprim 3.** About the record format of `BasicRec`:
1. `pack_to_file` uses the text produced by `__str__` as the content of the record.
2. The 4-byte header stores the number of measurements.
3. `get_header_size()` must return the size of the `"i"` format used in `pack_string`, i.e. 4.
4. A record whose name contains a colon is saved and loaded correctly.

> [!success]- Solution Kprim 3
> 1. **True.** `as_string = str(record)`.
> 2. **False.** It stores the **length in bytes** of the UTF-8 text.
> 3. **True.** Otherwise `_load` would read the wrong number of bytes as the header.
> 4. **False.** `"a:b:[1]".split(":")` gives three parts → `ValueError` (checked).

### Parsons problem (Python)

`FileBackedDatabase` from `file_backed_database.py` **without `_load`**. The class:
- extends `DictDatabase`; its constructor calls the parent constructor with the key function, stores the record class and the file name as a `Path`, creates the file if it does not exist, and then loads the existing records;
- overrides `add`: store the record with the parent's method, then save;
- has `_save`, which opens the file in binary write mode and writes every record in the dictionary, packed by the record class.

Put the lines in order **and give each line's indentation level**. **3 lines are distractors.**

```
 1  self._save()
 2  if not self._filename.exists():
 3  with open(self._filename, "w") as writer:
 4  def add(self, record):
 5  self._record_cls = record_cls
 6  packed = self._record_cls.pack_to_file(record)
 7  class FileBackedDatabase(DictDatabase):
 8  self.add(record)
 9  self._load()
10  def _save(self):
11  super().__init__(key_func)
12  for record in self._data:
13  self._filename.touch()
14  writer.write(packed)
15  def __init__(self, key_func, record_cls, filename):
16  with open(self._filename, "wb") as writer:
17  self._filename = Path(filename)
18  super().add(record)
19  for record in self._data.values():
```

> [!success]- Solution Parsons
> Order (4 spaces = one indentation level):
> ```
> 7
>     15
>         11
>         5
>         17
>         2
>             13
>         9
>     4
>         18
>         1
>     10
>         16
>             19
>                 6
>                 14
> ```
> Resulting code:
> ```python
> class FileBackedDatabase(DictDatabase):
>     def __init__(self, key_func, record_cls, filename):
>         super().__init__(key_func)
>         self._record_cls = record_cls
>         self._filename = Path(filename)
>         if not self._filename.exists():
>             self._filename.touch()
>         self._load()
>     def add(self, record):
>         super().add(record)
>         self._save()
>     def _save(self):
>         with open(self._filename, "wb") as writer:
>             for record in self._data.values():
>                 packed = self._record_cls.pack_to_file(record)
>                 writer.write(packed)
> ```
> **Distractors:**
> - **3** `open(self._filename, "w")`: text mode; `writer.write(packed)` with `bytes` raises `TypeError: write() argument must be str, not bytes`.
> - **8** `self.add(record)` inside `add`: calls itself forever → `RecursionError`. The parent's method is reached with `super().add(record)`.
> - **12** `for record in self._data:`: iterating a dict yields its **keys** (the names), so `pack_to_file` would get strings instead of records (and fail its purpose: the measurements would be lost).
>
> **Dependencies:** `super().__init__` (11) first, because it creates `_key_func` and `_data`; `_record_cls` (5) and `_filename` (17) before the file check (2, 13) and before `_load()` (9), which needs all of them, so `_load()` is the last line of the constructor (5 and 17 may be swapped). In `add`, the dictionary is updated (18) **before** saving (1), otherwise the new record would be missing in the file. In `_save`, the loop (19) is inside the `with`, and packing (6) comes before writing (14).

### Why / when questions

> [!question]- Why does the database receive a key function (or the record class) instead of reading a fixed attribute like `record.name`?
> So the database is not tied to one kind of record. It only needs "some way to get a key" and, for saving, "some way to turn a record into bytes and back". Passing `BasicRec.key` (and the class `BasicRec` with its static pack/unpack methods) lets the same `DictDatabase`/`FileBackedDatabase` store any record type that offers these functions *(Book, Sec. 18.1, pp. 165, 167; Sec. 18.2, p. 168: "records must know how to pack and unpack themselves")*. The database decides where and when to store; the record class decides how. This is the Open-Closed Principle again: new record types need no change to the database.

> [!question]- Fixed-size or variable-size records: what is the trade-off, and which did the lecture choose?
> Fixed size (book): every record is padded to `RECORD_LEN`, so record n starts at byte `n × RECORD_LEN`; records can be split by slicing and located directly, but space is wasted and fields need maximum sizes. Variable size with a length header (lecture): no wasted space and no maximum lengths, but records must be read one after another to find where each one ends. "The first choice spends space … to save time; the second spends time to save space." *(Book, Sec. 18.2 box "Tradeoffs", p. 169)*

> [!question]- Why does the book store records in page-sized blocks with a log-structured index instead of rewriting one file?
> Rewriting the whole file on every `add` and loading the whole file to read one record is $O(n)$ work per operation *(Book, p. 170)*. Files are read and written in pages anyway (2–4 KB), so one file per record would not help much *(p. 171)*. With page-sized blocks, `add` writes only the current block and `get` reads only the needed block. Appending new versions (log structure) means a block that is already on disk never needs to be changed in place; the index simply points to the newest version. The cost: outdated versions accumulate and need **garbage collection** *(Sec. 18.6)*, and keeping index and blocks consistent on disk risks race conditions *(p. 174)*.

> [!question]- When would the lecture's simple `FileBackedDatabase` be good enough?
> When the data is small enough to fit into memory, is read much more often than written, and only one program uses the file at a time: then loading once at startup and rewriting the file on the (rare) writes is simple and correct, and every `get` is a fast dictionary lookup. It becomes a problem for large data (memory, slow startup), frequent writes (each `add` rewrites everything) and concurrent access (no locking, race conditions). "Creating classes like the all-in-one-file database that we don't put into production may feel like a waste of time, but it usually saves us effort in the long run" *(Book, p. 173)*.

---

## Flashcards

#flashcards/soco

What is a key-value store?::A simple database in which each record can only be accessed by a single key.

What are the two operations of our `Database` interface?::`add(record)` stores a record; `get(key)` returns the record for the key or `None`.

What is passed to `DictDatabase`'s constructor, and what is it used for?::A key function (e.g. `BasicRec.key`) that computes a record's key in `add`.

Where does `DictDatabase` store records?::In the dict `self._data`, key → the record object itself (a reference, not a copy).

What happens when a record with an existing key is added?::The dictionary entry is overwritten; only the new record remains.

Why is `Database(ABC)` instantiable?::It has no `@abstractmethod`; its methods only raise `NotImplementedError` when called.

What does `BasicRec.__str__` return?::`name:[m1, m2, ...]`, e.g. `exp1:[1, 2]`.

How is a `BasicRec` stored in the file?::A 4-byte integer with the byte length, followed by the UTF-8 bytes of `str(record)`.

What do `get_header_size` and `get_record_length` return?::4 (size of the `"i"` header); the body length unpacked from a header.

What does `FileBackedDatabase` do in its constructor?::Stores the record class and file name, creates the file with `touch()` if missing, then loads all records into memory.

What does `FileBackedDatabase.add` do?::`super().add(record)` (dictionary), then `_save()` rewrites the whole file in `"wb"` mode.

How does `FileBackedDatabase._load` read records?::`while header := reader.read(4)`: read the header, unpack the length, read the body, `unpack_from_file(header + body)`, `super().add(record)`.

Why does `_load` use `super().add` instead of `self.add`?::`self.add` would call `_save` and rewrite/truncate the file while it is being read.

What is a static method?::A function defined in a class that needs neither the class nor an instance as a parameter.

What is a log-structured database?::A database to which data is only appended; new versions of records are added and older versions become invalid.

What is a page (file system)?::A fixed-size block of storage (typically 2–4 KB) that the OS always reads/writes as a whole.

What is a null byte?::A byte with value zero; used to end C strings and to pad fixed-size records.

How does the book's `Blocked` find a record's block?::index: key → sequence ID; block ID = `seq_id // RECORDS_PER_BLOCK`.

What is garbage collection in the book's database?::Deleting blocks whose records all have newer versions, renumbering the rest and rebuilding the index.

What does it mean to compact storage?::To pack data so as to remove wasted or unused space (e.g. move live records out of partly stale blocks).

What is the space/time trade-off between fixed-size and variable-size records?::Fixed size spends space (padding) to save time (direct access by position); variable size spends time (scanning headers) to save space.
