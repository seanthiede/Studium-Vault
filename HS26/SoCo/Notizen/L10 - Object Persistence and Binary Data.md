---
course: SoCo
week: 10
sources:
  - "[[HS26_SoCo-persistence_binary_data.pdf]]"
  - "Quellen/Week10/coding/persistence_objects.py"
  - "Quellen/Week10/coding/product.py"
  - "Quellen/Week10/coding/persistence_ocp.py"
  - "Quellen/Week10/coding/greetings_binary.py"
  - "Quellen/Week10/coding/binary.py"
  - "Book, Ch. 16 Object Persistence, pp. 145–154 (finished this week)"
  - "Book, Ch. 17 Binary Data, pp. 155–164"
  - "Book, Glossary, pp. 303–324"
tags: [soco]
---

# L10 – Object Persistence and Binary Data

## Overview

Week 10 (Nov 18) finishes **Ch. 16 Object Persistence** (printed pp. 145–154, PDF pp. 158–167) and covers **Ch. 17 Binary Data** (printed pp. 155–164, PDF pp. 168–177).
1. **Persistence, continued:** the text-based framework from [[L09 - File Archiver in Java and Object Persistence]] gets **dictionaries** and is turned into two classes, `SaveObject` and `LoadObject` (Example 25 continued). With **`hasattr`/`getattr`** (Example 26) the long `if`/`elif` chains are replaced by **dynamic dispatch on method names** (`save_int`, `load_list`, …), so that new types can be added by adding methods: the **Open-Closed Principle** (Example 27).
2. **Binary data:** character encodings (**ASCII, ANSI, UTF-32, UTF-8**), what a UTF-8 file looks like byte by byte (Example 28), and packing values into raw bytes with **`struct.pack`/`unpack`**, including a self-describing format for variable-length strings (`pack_string`/`unpack_string`, Example 29).

Both chapters end this week, so **all book-only content of Ch. 16 and Ch. 17 is in this note**: for Ch. 16 above all **aliasing and circular data structures** (Sec. 16.3), for Ch. 17 **integers, two's complement and bitwise operations** (Sec. 17.1–17.2) and the background on boxed values and binary persistence (Sec. 17.4).

| Slide | Content | Code |
|---|---|---|
| 1 | (Survey announcement of a bachelor's thesis, not course content) | – |
| 2 | Title: Object Persistence (Chapter 16) | – |
| 3 | Recap: Persistence Framework, `[False, 3.14, 7]` and `[False, 3.14, 7, {1:20, 2: [4, 5]}]` with their files | `persistence_objects.py` |
| 4 | Example 26: `hasattr` | `product.py` |
| 5 | Example 27: Persistence Framework – OCP: "Software should be open for extension but closed for modification" | `persistence_ocp.py` |
| 6 | Title: Binary Data (Chapter 17) | – |
| 7 | Character Encodings: ASCII, ANSI, UTF-32, UTF-8 | – |
| 8 | Example 28: UTF-8 | `greetings_binary.py` |
| 9 | Example 29: `pack` and `unpack` | `binary.py` |
| 10 | Additional administrative information (lab grading, interviews) | – |

> [!info] Administrative (slide 10)
> Lab work: three assignments in groups of three, with an optional final interview (Dec 18, Dec 21, Jan 11–15; students of one group register for the same slot). **Interview registration: Nov 18, 14:00 – Dec 14, 18:00**, binding afterwards.
>
> | Passed assignments | Grade | Maximum after the interview |
> |---|---|---|
> | 3 | 4.0 | 6.0 |
> | 2 (but 3 submitted) | 3.0 | 5.0 |
> | 1 or 0 | failed | – |
>
> "The grades can also decrease after the interview!"

---

## Concepts

### Dictionaries in the text format (slide 3)
- A dict is stored like a list: a header `dict:N` with the **number of entries**, then for each entry its **key** and its **value**, each saved recursively *(Book, Sec. 16.1, p. 147)*:
  ```python
  elif isinstance(thing, dict):
      print(f"dict:{len(thing)}", file=writer)
      for (key, value) in thing.items():
          save(writer, key)
          save(writer, value)
  ```
- Slide 3 shows `[False, 3.14, 7, {1:20, 2: [4, 5]}]` saved as:
  ```
  list:4
  bool:False
  float:3.14
  int:7
  dict:2
  int:1      ← key 1
  int:20     ← value 20
  int:2      ← key 2
  list:2     ← value [4, 5]
  int:4
  int:5
  ```
- Keys and values alternate. Because each `save` call writes exactly the lines of one value, and each `load` call reads exactly those lines, `load` can read `N` (key, value) pairs without knowing their types in advance.

### Dynamic dispatch with `hasattr` and `getattr` (Example 26)
- `hasattr(obj, "name")` tells "whether that object has an attribute called `"name"`. If it does, `getattr(obj, "name")` returns that attribute's value; if that attribute happens to be a method, we can then call it like a function" *(Book, Sec. 16.2, p. 148)*.
- Methods are attributes too: `getattr(product, "get_size")` returns a **bound method** (the method already tied to `product`), which is called with `()`.
- **Dynamic dispatch:** "To find a function or a property of an object by name while a program is running." *(Book, Glossary, p. 310)*. This is "yet another form of dynamic dispatch" *(Book, Sec. 16.2, p. 148)*, after the interpreter's `OPS` table ([[L03 - An Interpreter, Scope and the Call Stack]]) and the test runner's `globals()` lookup ([[L02 - Running Tests and an Interpreter]]).
- **Uniform signatures:** "the methods that handle specific items must all have the same signature so that they can be called interchangeably" *(Book, p. 149)*: every `save_<type>(self, thing)`, every `load_<type>(self, value)`.

### The Open-Closed Principle (Example 27)
- **Open-Closed Principle (OCP):** "A design rule stating that software should be open for extension but closed for modification, i.e., it should be possible to extend functionality without having to rewrite existing code." *(Book, Glossary, p. 317)*. Slide 5: "Software should be open for extension but closed for modification". Key point: "Software designs should be open for extension but closed for modification." *(Book, Ch. 16, p. 145)*
- **Problem:** "The `save` and `load` functions we built in the previous section work, but as we were extending them we had to modify their internals every time we wanted to do something new." *(Book, Sec. 16.2, p. 148)*. Adding `dict` meant editing the `if`/`elif` chains in both functions (`persistence_objects.py`).
- **Solution:** "rewriting our functions as classes and by using yet another form of dynamic dispatch to handle each item so that we don't have to modify a multi-way `if` statement each time we add a new capability" *(p. 148)*. `save` builds the method name `"save_" + type name`, checks it with `hasattr`, gets it with `getattr`, and calls it. Supporting a new type means **adding** a `save_<type>`/`load_<type>` method, for example in a **subclass**, without touching `save` or `load`.
- Key point: "Users should be able to extend persistence to handle objects of their own types." *(Book, Ch. 16, p. 145)*
- **Limits (when not):** "This allows old code to use new code, but only if our design permits the kinds of extensions people are going to want to make. (Even then, it often leads to deep class hierarchies that can be hard for the next programmer to understand.) Since we can't anticipate everything, it is normal to have to revise a design the first two or three times we try to extend it. As [Brand1995] said of buildings, the things we make learn how to do things better as we use them." *(Book, Sec. 16.2, p. 148)*

```mermaid
flowchart LR
    S["save(thing)"] --> T["typename = type(thing).__name__<br/>e.g. 'int', 'list', 'dict'"]
    T --> M["method_name = 'save_' + typename"]
    M --> H{"hasattr(self, method_name)?"}
    H -- no --> E["AssertionError: Unknown object type ..."]
    H -- yes --> G["getattr(self, method_name)(thing)"]
```

### Character encodings (slide 7)
- **Character encoding:** "A way to represent characters as bytes. Common examples include ASCII and UTF-8." *(Book, Glossary, p. 306)*. Key point: "Characters are usually encoded as bytes using either ASCII, UTF-8, or UTF-32." *(Book, Ch. 17, p. 155)*
- **ASCII:** "represented unaccented Latin characters using the numbers from 32 to 127. (The numbers 0 to 31 were used for control codes such as newline, carriage return, and bell.)" 7 bits suffice; "programmers were free to use the numbers 128-255 for other characters. Unfortunately, different programmers used them to represent different symbols" *(Book, Sec. 17.3, p. 157)*. Glossary: "A standard way to represent the characters commonly used in the Western European languages as 7-bit integers, now largely superceded by Unicode." *(p. 304)*. **Control code:** "Originally a 'character' that made a teletype perform some operation, such as moving to the next line or ringing the bell." *(p. 308)*
- **ANSI:** "The chaos was eventually tamed by the ANSI standard which (for example) defined the value 231 to mean the character 'ç'." Glossary: "An extension of ASCII that standardized the characters represented by the codes 128 to 255." *(Book, p. 157; Glossary, p. 303)*. But ANSI "only solved a small part of a large problem": no Turkish, Devanagari, East Asian scripts, … *(p. 157)*.
- **Why not simply 16 or 32 bits per character?** "existing text files using ANSI would have to be transcribed, and documents would be two or four times larger." *(Book, pp. 157–158)*
- **Unicode** is "a new two-part standard": first, a **code point** for every character ("A number that uniquely identifies a character in the Unicode standard", *Glossary, p. 307*), written `U+XXXX`; second, ways to store these numbers in memory *(Book, p. 158)*. Glossary: "Unicode does not define how those numbers are stored; that is done by standards like UTF-8." *(p. 324)*
- **UTF-32** "stores every character as a 32-bit number. This scheme wastes a lot of memory if the text is written in a Western European language, since it uses four times as much storage as is absolutely necessary, but it's easy to process." *(Book, p. 158)*
- **UTF-8** "is variable length" and the most popular encoding *(p. 158)*. **Variable-length encoding:** "Any technique for representing data in which a single logical unit of data may be represented by a variable number of bits or bytes." *(Glossary, p. 324)*. UTF-8 is "backward-compatible with the older ASCII standard" *(Glossary, p. 324)*.

| Encoding | Bytes per character | Characters | Strength | Weakness |
|---|---|---|---|---|
| ASCII | 1 (7 bits used) | 128, unaccented Latin + control codes | simple, universal base | no accents, no other scripts |
| ANSI | 1 | 256: ASCII + 128 more (e.g. 231 = `ç`) | Western European accents | still only 256 characters |
| UTF-32 | always 4 | all Unicode | fixed size: direct indexing, easy | 4× the size of ASCII text |
| UTF-8 | 1–4 | all Unicode | ASCII text unchanged, compact for Western text | variable length: indexing requires scanning |

**How UTF-8 encodes a character** *(Book, Sec. 17.3, p. 158)*:
- Code points 0–127: **one byte** with the high bit `0` (identical to ASCII).
- Otherwise the **first byte** starts with as many `1`s as the character has bytes, then a `0`, then payload bits. Example first byte `11101101`: the first `1` signals a multi-byte character, the next two `1`s say that two more bytes follow, the `0` separates, `1101` are the first four bits of the character.
- Every **continuation byte** starts with `10` followed by 6 payload bits. **Continuation byte:** "The second or subsequent byte in a multi-byte character encoding." *(Glossary, p. 308)*. "This rule means that if we look at any byte in a string we can immediately tell if it starts a character or continues a character."

| Byte pattern | Meaning |
|---|---|
| `0xxxxxxx` | complete 1-byte character (ASCII) |
| `110xxxxx` | start of a 2-byte character (5 payload bits) |
| `1110xxxx` | start of a 3-byte character (4 payload bits) |
| `11110xxx` | start of a 4-byte character (3 payload bits) |
| `10xxxxxx` | continuation byte (6 payload bits) |

**Worked example:** `ü` (code point 252 = `0xFC` = `11111100`, checked). It needs 8 bits, more than the 7 of a 1-byte character, so it uses 2 bytes (5 + 6 = 11 payload bits):
1. Pad to 11 bits: `00011 111100`.
2. First byte: `110` + high 5 bits `00011` → `11000011` = `0xC3`.
3. Continuation byte: `10` + low 6 bits `111100` → `10111100` = `0xBC`.
4. So `"ü".encode("utf-8") == b'\xc3\xbc'` (checked). In ANSI/Latin-1/cp1252, `ü` is the single byte `0xFC`.

Consequences for `"grüezi"` (all checked): **7 bytes** in UTF-8 (`b'gr\xc3\xbcezi'`; 6 characters, one of them 2 bytes), 6 bytes in cp1252, and 28 bytes from `"grüezi".encode("utf-32")` (4 bytes per character + a 4-byte byte-order mark that Python adds).

> [!note] Additional explanation (not from slides or book)
> The `.encode("utf-32")` result starts with `b'\xff\xfe\x00\x00'`, a **byte-order mark (BOM)**: it tells the reader in which byte order the 4-byte numbers are stored. `.encode("utf-32-le")` omits it (24 bytes for "grüezi"). The book's "four times as much storage" refers to the characters alone.

### Text vs. binary files
- `open(name, "r")` makes Python read **strings**. It "asks the operating system for the default character encoding (which is almost always UTF-8); uses this to convert bytes to characters; and converts Windows end-of-line markers to the Unix standard if necessary" (Windows ends lines with `\r\n`, Unix with `\n`; Python converts on the way in and back on the way out) *(Book, Sec. 17.4, p. 159)*.
- "These translations are handy when we're working with text, but they mess up binary data". With `open(filename, "rb")`, "Python gives us back the file's contents as a `bytes` object instead of as character strings. In this case we will almost always get data using `reader.read(N)` to read N bytes at a time rather than `for line in reader` because there aren't actually lines of text in the file." *(p. 159)*
- **Why** store data in binary at all? Three reasons *(Book, Sec. 17.4, p. 159)*:
  1. **Size:** "The string `"10239472"` is 8 bytes long, but the 32-bit integer it represents only needs 4 bytes in memory."
  2. **Speed:** "Adding the integers 34 and 56 is a single machine operation. Adding the values represented by the strings `"34"` and `"56"` is dozens"; converting with `int`/`float` every time the data is processed costs time again and again.
  3. **Lack of anything better:** images could be ASCII art, "but sound? Or video?"

> [!warning] "almost always UTF-8" is not true on this Windows machine
> The book says the default encoding "is almost always UTF-8" *(p. 159)*. On Windows with Python 3.13 (as installed here) the default for `open(..., "w")` is the ANSI code page **cp1252** (checked: `locale.getpreferredencoding()` = `cp1252`). `greetings_binary.py` therefore writes `ü` as **one** byte `0xFC` here, but as **two** bytes `0xC3 0xBC` on macOS/Linux or with `python -X utf8`. Always pass `encoding="utf-8"` explicitly when the bytes matter. (Python 3.15 is planned to make UTF-8 the default everywhere.)

### Packing values with `struct` (Example 29)
- **Problem:** Python values are **boxed** (see [[#Boxed values and arrays (Sec. 17.4)]]), and a list stores references, not values. "To put the values in a file, we can either write them one at a time or pack them into a contiguous block and write that." *(Book, Sec. 17.4, p. 160)*. Key point: "Sets of values can be packed into contiguous byte arrays for efficient transmission and storage." *(Book, Ch. 17, p. 155)*
- `struct.pack(format, v1, v2, ...)` "takes a format string and a bunch of values as arguments and packs them into a `bytes` object. The inverse function, `unpack(format, string)`, takes some bytes and a format and returns a **tuple** containing the unpacked values." *(p. 160)*
- **Format string:** "A string that contains special markers showing how to format values." *(Glossary, p. 312)*. For `struct`, it "specifies what types of data are being packed, how big they are …, and how many values there are, which in turn exactly determines how much memory is required by the packed representation" *(p. 160)*. "Any format can be preceded by a count, so the format `"3i"` means 'three integers'" *(p. 161)*.

| Format | Meaning *(Book, Table 17.4, p. 161)* | Size |
|---|---|---|
| `c` | single character (bytes of length 1) | 1 |
| `B` | unsigned 8-bit integer | 1 |
| `h` | 16-bit integer | 2 |
| `i` | 32-bit integer | 4 |
| `d` | 64-bit float | 8 |
| `Ns` | string of N bytes (e.g. `5s`) | N |

- **The bits are just bits:** "we can unpack data any way we want. We might pack an integer and then unpack it as four characters, since both are 32 bits long … it's our responsibility to make sure we keep track of their meaning when they're down there on disk." *(p. 160, Fig. 17.3)*. Checked: `unpack("4s", pack("i", 1684234849))` → `(b'abcd',)`.
- **Fixed sizes:** `pack("5s", b"a longer string")` gives `b'a lon'`: only 5 bytes are packed. "We must specify how much we want packed." *(p. 162)*
- **Variable-length data needs a header:** "The trick is to save the size along with the data. If we always use exactly the same number of bytes to store the size, we can read it back safely, then use it to figure out how big our string is." *(p. 162)*. That is `pack_string`/`unpack_string` (below). The same idea as `list:3` in the text format: the reader learns the length **before** the data.

---

## How Our Implementation Works

### `persistence_objects.py`: classes with `if`/`elif` chains
```python
class SaveObject:
    def __init__(self, writer):
        self.writer = writer

    def save(self, thing):
        if isinstance(thing, bool):
            print(f"bool:{thing}", file=self.writer)
        elif isinstance(thing, int):
            print(f"int:{thing}", file=self.writer)
        elif isinstance(thing, float):
            print(f"float:{thing}", file=self.writer)
        elif isinstance(thing, list):
            print(f"list:{len(thing)}", file=self.writer)
            for element in thing:
                self.save(element)
        elif isinstance(thing, dict):
            print(f"dict:{len(thing)}", file=self.writer)
            for (key, value) in thing.items():
                self.save(key)
                self.save(value)
```
- The Week 09 function `save(writer, thing)` becomes a **class**: the writer is stored **once** in the constructor (`self.writer`), instead of being passed to every recursive call. Recursion goes through `self.save(...)`.
- New: the **`dict`** branch (header `dict:N`, then key, value, key, value, …).
- Still an `if`/`elif` chain on `isinstance` (so `bool` must still come before `int`), still no `else`: an unsupported type is silently skipped. Checked: `save({"k": 1})` writes `dict:1`, `int:1`; the string key is lost and the file can no longer be loaded correctly.

```python
class LoadObject:
    def __init__(self, reader):
        self.reader = reader

    def load(self):
        line = self.reader.readline()[:-1]
        assert line, "Nothing to read"
        fields = line.split(":")
        assert len(fields) == 2, f"Badly formatted line {line}"
        key = fields[0]
        value = fields[1]
        if key == "int": ...
        if key == "float": ...
        if key == "bool": ...
        if key == "list": ...
        if key == "dict":
            output = {}
            for elements in range(int(value)):
                dict_key = self.load()
                dict_value = self.load()
                output[dict_key] = dict_value
            return output
```
- `load` mirrors `save`: for `dict:N` it calls `self.load()` twice per entry, **key first, then value**, the order in which `save` wrote them.
- **Variable names:** inside `load`, `key` is the **type name** of the line (`"dict"`), while `dict_key` is the key of the dictionary being rebuilt. Easy to mix up.
- Running the file round-trips `[False, 3.14, 7, {1: 20, 2: [4, 5]}]` (checked): integer dict keys stay integers, unlike with JSON ([[L09 - File Archiver in Java and Object Persistence]]).

### `product.py`: `hasattr` and `getattr` (Example 26)
```python
class Product:
    def __init__(self, label, size):
        self.label = label
        self.size = size
    def get_size(self):
        return self.size

product = Product("winter jacket", "M")
print("Product has color: ", hasattr(product, "color"))       # False
print("Product has label: ", hasattr(product, "label"))       # True
print("Product's label:", getattr(product, "label"))          # winter jacket
print("Product has get_size:", hasattr(product, "get_size"))  # True
method = getattr(product, "get_size")
print("Product's size: ", method())                           # M
```
(Output checked.) The lecture's version of the book's `Example` class with `label` and `get_size` *(Book, Sec. 16.2, p. 149)*.
- `hasattr` works for **data attributes** (`label`) and **methods** (`get_size`) alike, because both are found by attribute lookup on the object (methods through its class).
- `getattr(product, "get_size")` does **not** call the method; it returns it, already bound to `product`. `method()` then calls it without passing `self`.
- `getattr(product, "color")` would raise `AttributeError`; that is why `hasattr` is checked first.

### `persistence_ocp.py`: dispatch by method name (Example 27)
**Saving**
```python
class SaveObject:
    def __init__(self, writer):
        self.writer = writer

    def save(self, thing):
        typename = type(thing).__name__
        method_name = f"save_{typename}"
        assert hasattr(self, method_name), f"Unknown object type {typename}"
        save_method = getattr(self, method_name)
        save_method(thing)

    def _write(self, typ, thing):
        print(f"{typ}:{thing}", file=self.writer)

    def save_bool(self, thing):
        self._write("bool", thing)
    def save_int(self, thing):
        self._write("int", thing)
    def save_float(self, thing):
        self._write("float", thing)
    def save_list(self, thing):
        self._write("list", len(thing))
        for element in thing:
            self.save(element)
    def save_dict(self, thing):
        self._write("dict", len(thing))
        for (key, value) in thing.items():
            self.save(key)
            self.save(value)
```
- **`save`** is the only dispatcher:
  1. `type(thing).__name__` gives the type's name as a string: `"bool"`, `"int"`, `"float"`, `"list"`, `"dict"`, `"str"`, …
  2. Build the method name, e.g. `"save_list"`.
  3. `assert hasattr(...)`: unknown types now fail **loudly** with `AssertionError: Unknown object type str` (checked), instead of being skipped silently.
  4. `getattr` fetches the bound method; it is called with `thing`.
- **`_write(typ, thing)`** is a helper that writes one line `typ:thing`. The leading underscore marks it as internal. All `save_*` methods use it, so the line format is defined in **one** place.
- **No ordering problem with `bool` any more:** `type(True).__name__` is exactly `"bool"`, not `"int"`, so `True` goes to `save_bool` (checked: `bool:True`). `type(x)` gives the **exact** class, while `isinstance(x, int)` also accepts subclasses.
- `save_list` and `save_dict` recurse through **`self.save`**, so nested values are dispatched again.
- **Extending it** (OCP): a subclass adds a method, nothing else changes (checked):
  ```python
  class Sub(SaveObject):
      def save_str(self, thing):
          self._write("str", thing)

  Sub(writer).save(["a", 2])   # list:2 / str:a / int:2
  ```
  Because `save` looks the method up on `self`, it finds `save_str` in the subclass.

**Loading**
```python
class LoadObject:
    def __init__(self, reader):
        self.reader = reader

    def load(self):
        line = self.reader.readline()[:-1]
        assert line, "Nothing to read"
        fields = line.split(":")
        assert len(fields) == 2, f"Badly formatted line {line}"
        typename = fields[0]
        value = fields[1]
        method_name = "load_" + typename
        assert hasattr(self, method_name), f"Unknown object type {typename}"
        load_method = getattr(self, method_name)
        return load_method(value)

    def load_bool(self, value):
        names = {"True": True, "False": False}
        return names[value]
    def load_int(self, value):
        return int(value)
    def load_float(self, value):
        return float(value)
    def load_list(self, value):
        length = int(value)
        output = []
        for element in range(length):
            output.append(self.load())
        return output
    def load_dict(self, value):
        output = {}
        for elements in range(int(value)):
            dict_key = self.load()
            dict_value = self.load()
            output[dict_key] = dict_value
        return output
```
- `load` reads and splits **one** line, then dispatches on the type name **from the file** (`"load_" + typename`). Every `load_*` method receives the **value part** of the line as a string (`"3.14"`, `"2"` for a list of length 2) and **returns** the Python value.
- Unknown type names in the file now raise `AssertionError: Unknown object type …` (Week 09's `load` returned `None`).
- The main part of the file saves `[False, 3.14, 7, {1: 20, 2: [4, 5]}]` to `output.txt` (exactly slide 3's right-hand file) and loads it back (checked).

**Lecture vs. book (Sec. 16.2, pp. 148–150):**

| | `persistence_ocp.py` | Book |
|---|---|---|
| Class names | `SaveObject`, `LoadObject` | `SaveObjects`, `LoadObjects` ("instead of just `Save` because we are going to create other variations on it") |
| Dispatch in `save` | `type(thing).__name__`, `hasattr`, `getattr` | same |
| Line splitting | `split(":")` | `split(":", maxsplit=1)` |
| Types | bool, int, float, list, dict | also `str` (multi-line), set (in Sec. 16.1) |
| Helper | `_write(typ, thing)` | `self._write("int", thing)` (used, helper itself not shown) |

> [!note] Additional explanation (not from slides or book)
> The dispatch also works the other way round from what one might first expect: **any** method named `save_<something>` becomes reachable. A subclass of `int` (e.g. `class MyInt(int)`) has the type name `"MyInt"` and would be rejected, although `save_int` could handle it; the `isinstance` chain would have accepted it. Exact-type dispatch is simpler and avoids the `bool`/`int` trap, but it is stricter.

### `greetings_binary.py`: what a text file contains (Example 28)
```python
with open("greetings.txt", "w") as writer:
    writer.write("grüezi mitenand")

with open("greetings.txt", "rb") as reader:
    output = reader.read(3)
    print(output)
```
- Written in **text mode** (`"w"`): Python **encodes** the string with the default encoding. Read in **binary mode** (`"rb"`): `read(3)` returns the first **3 bytes** as a `bytes` object, not 3 characters.
- With UTF-8: `b'gr\xc3'`, i.e. `g`, `r` and only the **first byte** of `ü` (`0xC3`, the start byte `11000011` of a 2-byte character); its continuation byte `0xBC` is not included. Decoding these 3 bytes as UTF-8 would fail (an incomplete character). This is the point of the example: in UTF-8, **bytes ≠ characters**.
- Checked on this Windows machine (default cp1252): `b'gr\xfc'`, because cp1252 stores `ü` in the single byte `0xFC`. With `python -X utf8 greetings_binary.py`: `b'gr\xc3'` (checked). See the warning above.
- `print(output)` shows the bytes object: printable ASCII bytes as characters, others as `\x..` escape sequences. **Escape sequence:** "A series of two or more characters used to represent a character that otherwise couldn't be represented." *(Glossary, p. 311)*

### `binary.py`: `pack`, `unpack` and length-prefixed strings (Example 29)
```python
from struct import pack, unpack

a = pack("3i", 31, 2, 3)
b = pack("5s", bytes("hello", "utf-8"))

with open("binary_output.bin", "wb") as writer:
    writer.write(b)

with open("binary_output.bin", "rb") as reader:
    output = reader.read()
    unpacked_output = unpack("5s", output)
    print( unpacked_output)          # (b'hello',)
```
- `pack("3i", 31, 2, 3)` → 12 bytes `b'\x1f\x00\x00\x00\x02\x00\x00\x00\x03\x00\x00\x00'` (checked): three 4-byte integers; `31` = `0x1f`. The **least significant byte comes first** (little-endian on x86/ARM machines). `a` is created but not used further.
- `bytes("hello", "utf-8")` encodes the string; `pack("5s", ...)` packs exactly 5 bytes. The file `binary_output.bin` then contains exactly the 5 bytes `hello`, no newline, no type information.
- `unpack("5s", output)` returns a **tuple** with one element, `(b'hello',)`: unpack always returns a tuple, even for one value. The format must be known to the reader; the file itself does not say what it contains.

```python
def pack_string(as_string):
    as_bytes = bytes(as_string, "utf-8")
    header = pack("i", len(as_bytes))
    format = f"{len(as_bytes)}s"
    body = pack(format, as_bytes)
    return header + body

def unpack_string(buffer):
    header, body = buffer[:4], buffer[4:]
    length = unpack("i", header)[0]
    format = f"{length}s"
    result = unpack(format, body)[0]
    return str(result, "utf-8")

buffer = pack_string("hello")
result = unpack_string(buffer)
print(result)                        # hello
```
**Data format:** a **4-byte integer header** with the length **in bytes**, then the UTF-8 bytes of the string. For `"hello"`: `b'\x05\x00\x00\x00hello'` (9 bytes).
- `pack_string`:
  1. encode the string to bytes;
  2. pack the **byte** length (not the character count) as a 32-bit integer;
  3. build the format on the fly, e.g. `"5s"`;
  4. pack the body; concatenate header and body.
- `unpack_string`:
  1. split the buffer: the first **4** bytes are the header (size of `"i"`), the rest is the body;
  2. `unpack("i", header)[0]` gives the length (`[0]` takes it out of the tuple);
  3. build the format, unpack, and decode the bytes back to a `str` with `str(result, "utf-8")`.
- Using `len(as_bytes)` rather than `len(as_string)` is essential for non-ASCII text: `"grüezi"` has 6 characters but 7 UTF-8 bytes. The book: the format `f"{len(str)}s"` is "exactly the right format to use … provided all the characters can be represented in a single byte each" *(Book, p. 162)*.
- Identical to the book's functions *(Book, Sec. 17.4, p. 162)*, which use `"hello!"` (`b'\x06\x00\x00\x00hello!'`).

```mermaid
flowchart LR
    subgraph "pack_string('hello') = 9 bytes"
        H["05 00 00 00<br/>header: 'i' = length 5"] --- B["68 65 6c 6c 6f<br/>body: '5s' = b'hello'"]
    end
```

---

## Book Only Ch. 16

> [!info] Not covered in the lecture, but part of an exam-relevant chapter
> Ch. 16 was taught in Weeks 09–10 and ends here. Already covered: the intro (pickle, JSON, three options), the `type:value` format for bool/int/float/list/dict ([[L09 - File Archiver in Java and Object Persistence]]), the class-based version with `hasattr`/`getattr` and the OCP (above). The rest is below; the largest part is **aliasing** (Sec. 16.3).

### Chapter 16 key points and terms
*(Book, Ch. 16, p. 145)*
- A persistence framework saves and restores objects.
- Persistence must handle aliasing and circularity.
- Users should be able to extend persistence to handle objects of their own types.
- Software designs should be open for extension but closed for modification.

Terms defined: atomic value, list comprehension, Open-Closed Principle, persistence. Plan of the chapter: "This chapter starts by implementing the first option (built-in types only), then extends it to handle objects that the data structure refers to in several places (which JSON does not)." User-defined types are handled in Appendix B *(p. 145)*.

### Strings and sets in the format
*(Book, Sec. 16.1, pp. 146–147)*
- **Problem with strings:** "Since we are storing things as text, we have to handle strings carefully: for example, we might need to save the string `"str:something"` and later be able to tell that it isn't the string `"something"`." A string can also contain newlines, which would break "one value per line".
- **Solution:** "splitting strings on newline characters and saving the number of lines, followed by the actual data":
  ```
  # input           # output
  this is           str:2
  two lines         this is
                    two lines
  ```
  The book's `save_str`:
  ```python
  def save_str(self, thing):
      lines = thing.split("\n")
      self._write("str", len(lines))
      for line in lines:
          print(line, file=self.writer)
  ```
  The header counts **lines**, like `list:N` counts elements; the content lines are written without a type prefix, so a line `str:something` inside a string is never interpreted as a header.
- **Sets** are handled "in exactly the same way as lists; the only difference is using the keyword `set` instead of the keyword `list` in the opening line." *(p. 147)*
- The book's first `save` ends with `else: raise ValueError(f"unknown type of thing {type(thing)}")` and its `load` with `raise ValueError(f"unknown type of thing {line}")`; its Boolean loading checks `assert value in names, f"Unknown Boolean {value}"` *(p. 146)*. Loading a list: `return [load(reader) for _ in range(int(value))]` (a list comprehension).
- Full example *(p. 147)*: `save(sys.stdout, [False, 3.14, "hello", {"left": 1, "right": [2, 3]}])` prints:
  ```
  list:4
  bool:False
  float:3.14
  str:1
  hello
  dict:2
  str:1
  left
  int:1
  str:1
  right
  list:2
  int:2
  int:3
  ```

### Testing with `StringIO` and `dedent`
*(Book, Sec. 16.1, p. 148)*. "We will use two tricks":
1. "The `StringIO` class from Python's `io` module allows us to read from strings and write to them using the functions we normally use to read and write files. Using this lets us run our tests without creating lots of little files as a side effect." (The idea of pyfakefs, [[L07 - A File Archiver]], for a single stream.)
2. "The `dedent` function from Python's `textwrap` module removes leading indentation from the body of a string. … `dedent` allows us to indent a fixture the same way we indent our Python code, which makes the test easier to read."
```python
def test_save_list_flat():
    fixture = [0, False]
    expected = dedent("""\
    list:2
    int:0
    bool:False
    """)
    output = StringIO()
    save(output, fixture)
    assert output.getvalue() == expected
```
The backslash after `"""` prevents a leading empty line; `output.getvalue()` returns everything written so far.

### The book's class-based `load`
*(Book, Sec. 16.2, pp. 149–150)*
```python
class LoadObjects:
    def __init__(self, reader):
        self.reader = reader

    def load(self):
        line = self.reader.readline()[:-1]
        assert line, "Nothing to read"
        fields = line.split(":", maxsplit=1)
        assert len(fields) == 2, f"Badly-formed line {line}"
        key, value = fields
        method = f"load_{key}"
        assert hasattr(self, method), f"Unknown object type {key}"
        return getattr(self, method)(value)

    def load_float(self, value):
        return float(value)
```
`LoadObjects.load` "combines dynamic dispatch with the string handling of our original `load` function". `maxsplit=1` matters for strings and later for aliases (three fields).

### Aliasing (Sec. 16.3)
**The problem** *(Book, p. 150)*:
```python
shared = ["content"]
fixture = [shared, shared]
```
If we save and reload this with what we have built so far, "we will wind up with two copies of the list containing the string `"content"` instead of one. This won't be a problem if we only ever read the reloaded data, but if we modify the new copy of `fixture[0]`, we won't see that change reflected in `fixture[1]`". The lecture's `persistence_ocp.py` has exactly this behaviour (checked: after a round-trip, `r[0] is r[1]` is `False`).
- **Alias:** "A second or subsequent reference to the same object. Aliases are useful, but increase the cognitive load on readers who have to remember that all these names refer to the same thing." *(Book, Glossary, p. 303)*

**The plan** *(p. 150)*. To reconstruct the original data correctly:
1. keep track of everything we have saved;
2. save a marker instead of the object itself when we try to save it a second time; and
3. reverse this process when loading data.
- Python's built-in **`id`** "returns a unique ID for every object in the program. For example, even if two lists contain exactly the same values, `id` will report different IDs for those lists because they're stored in different locations in memory." We store the IDs of all saved objects in a **set** and "write a special entry with the keyword `alias` and its unique ID when we see an object for the second time."

**`SaveAlias`** *(pp. 150–151)*:
```python
class SaveAlias(SaveObjects):
    def __init__(self, writer):
        super().__init__(writer)
        self.seen = set()

    def save(self, thing):
        thing_id = id(thing)
        if thing_id in self.seen:
            self._write("alias", thing_id, "")
            return

        self.seen.add(id(thing))
        typename = type(thing).__name__
        method = f"save_{typename}"
        assert hasattr(self, method), f"Unknown object type {typename}"
        getattr(self, method)(thing)

    def save_list(self, thing):
        self._write("list", id(thing), len(thing))
        for item in thing:
            self.save(item)
```
- **New line format with three fields:** `type:id:value`, e.g. `list:4484025600:1`. An alias line is `alias:12345678:` with an empty value (why the trailing colon is needed is an exercise).
- `seen` is a **set of IDs** (fast membership test).

**`LoadAlias`, first version (with a bug)** *(p. 151)*:
```python
class LoadAlias(LoadObjects):
    def __init__(self, reader):
        super().__init__(reader)
        self.seen = {}

    def load(self):
        line = self.reader.readline()[:-1]
        assert line, "Nothing to read"
        fields = line.split(":", maxsplit=2)
        assert len(fields) == 3, f"Badly-formed line {line}"
        key, ident, value = fields

        # the lines below contain a bug
        if key == "alias":
            assert ident in self.seen
            return self.seen[ident]

        method = f"load_{key}"
        assert hasattr(self, method), f"Unknown object type {key}"
        result = getattr(self, method)(value)
        self.seen[ident] = result
        return result
```
- On loading, `seen` is a **dict** from the **saved** ID (a string from the file) to the newly created object. An alias line returns the object already registered under that ID, so both references point to the **same** new object.

**Tests** *(p. 152)*, with a helper:
```python
def roundtrip(fixture):
    writer = StringIO()
    SaveAlias(writer).save(fixture)
    reader = StringIO(writer.getvalue())
    return LoadAlias(reader).load()

def test_aliasing_no_aliasing():
    fixture = ["a", {"b": True, 7: {"c": "d"}}]
    assert roundtrip(fixture) == fixture

def test_aliasing_shared_child():
    shared = ["content"]
    fixture = [shared, shared]
    result = roundtrip(fixture)
    assert result == fixture
    assert id(result[0]) == id(result[1])
    result[0][0] = "changed"
    assert result[1][0] == "changed"
```
The first test deliberately contains no aliasing: "we want to make sure we haven't broken code that was working before we move on." The second checks that the restored sub-list is really shared ("The second check ought to be redundant, but it's still comforting").

**The bug: circular structures** *(pp. 152–153)*:
```python
fixture = []
fixture.append(fixture)     # a list that contains itself (Fig. 16.3)
```
Saved as:
```
list:4484025600:1
alias:4484025600:
```
Trace of the failing load:
1. The first line says there is a list with ID 4484025600 and one element, so `load_list` is called.
2. `load_list` calls `LoadAlias.load` recursively to load that element.
3. That reads the alias line and looks for ID 4484025600 in `seen`. But the list is **still being built**: `self.seen[ident] = result` only runs after `load_list` returns. The lookup fails.

**The fix:** register the object **before** loading its contents. "The solution is to reorder the operations, which unfortunately means writing new versions of all the methods defined in `LoadObjects`" *(p. 153)*:
```python
def load_list(self, ident, length):
    result = []
    self.seen[ident] = result
    for _ in range(int(length)):
        result.append(self.load())
    return result
```
"We have to pass it the ID of the list to use as the key in `seen`, and we have to use a loop rather than a list comprehension" (the comprehension would only create the list after loading all elements). Sets and dicts follow the same pattern.

Example with both a cycle and a shared string *(p. 153)*:
```python
word = "word"
child = [word, word]
parent = []
parent.append(parent)
parent.append(child)
SaveAlias(sys.stdout).save(parent)
```
```
list:4539747200:2
alias:4539747200:
list:4539552960:2
str:4539552048:1
word
alias:4539552048:
```

### Summary and concept map (Sec. 16.4)
Figure 16.4 *(p. 153)*, reconstructed from the extracted text:
```mermaid
graph LR
    P[persistence] -- for --> AV[atomic values]
    P -- for --> C[collections]
    P -- for --> UC[user classes]
    C -- can have --> AL[aliasing]
    P -- must be --> EX[extensible]
    EX -- via --> DD[dynamic dispatch]
    DD -- needs --> US[uniform signature]
    P -- should respect --> OCP[Open-Closed Principle]
```
User-defined classes are handled in Appendix B.

### Exercises (Sec. 16.5, p. 154)
Listed, not solved:
- **Dangling Colon:** why is there a colon at the end of `alias:12345678:`?
- **Versioning:** early versions of the code cannot read archives created by later ones and vice versa (two vs. three fields per line); "the usual solution is to include some sort of version marker at the start of each archive". Add one.
- **Strings:** store strings with escape characters like `\n` instead of splitting them across several lines.
- **Who Calculates?:** why doesn't `LoadAlias.load` calculate object IDs, and why does it use the IDs saved in the archive?
- **Using Globals:** look for `save_`/`load_` functions using `globals()` (from the unit-testing chapter). Why is this a bad idea?

---

## Book Only Ch. 17

> [!info] Not covered in the lecture, but part of an exam-relevant chapter
> Ch. 17 was taught in this week only. Covered in the lecture: character encodings and UTF-8, `pack`/`unpack`, `pack_string`/`unpack_string` (above). Below: integers, two's complement, bitwise operations, the details of Sec. 17.4 (boxed values, `calcsize`), the concept map and the exercises.

### Chapter 17 key points and terms
*(Book, Ch. 17, p. 155)*
- Programs usually store integers using two's complement rather than sign and magnitude.
- Characters are usually encoded as bytes using either ASCII, UTF-8, or UTF-32.
- Programs can use bitwise operators to manipulate the bits representing data directly.
- Low-level compiled languages usually store raw values, while high-level interpreted languages use boxed values.
- Sets of values can be packed into contiguous byte arrays for efficient transmission and storage.

Terms defined: ANSI character encoding, ASCII character encoding, bit mask, bit shifting, bitwise operation, boxed value, buffer (in memory), character encoding, code point, continuation byte, control code, escape sequence, exclusive or, format string, sign and magnitude, two's complement, Unicode, UTF-32, UTF-8, variable-length encoding.

"Python and other high-level languages shield programmers from the low-level details of how computers actually store and manipulate data, but sooner or later someone has to worry about bits and bytes." *(p. 155)*

### Integers: sign and magnitude vs. two's complement (Sec. 17.1)
- Base 2: `1001` = $1 \cdot 8 + 0 \cdot 4 + 0 \cdot 2 + 1 \cdot 1 = 9$ *(p. 155)*.
- **Sign and magnitude:** "one bit indicates whether the value is positive or negative and the remaining bits indicate its magnitude" *(Glossary, p. 321)*: `01001` = +9, `11001` = −9. Two drawbacks: "it gives us two zeroes, one positive and one negative", and (more important) "the hardware needed to do arithmetic on this sign and magnitude representation is more complicated than the hardware needed for another scheme called two's complement" *(p. 155)*.
- **Two's complement:** "Instead of mirroring positive values, two's complement rolls over when going below zero like an odometer" *(p. 155)*. Glossary: "A binary representation of integers that 'rolls over' like an odometer to represent negative values." *(p. 324)*

| Base 10 | 3-bit two's complement *(Table 17.1, p. 156)* |
|---|---|
| 3 | `011` |
| 2 | `010` |
| 1 | `001` |
| 0 | `000` |
| −1 | `111` |
| −2 | `110` |
| −3 | `101` |
| −4 | `100` |

- The first bit still tells the sign (1 = negative). "However, two's complement is asymmetric: since 0 counts as a positive number, numbers go from −4 to 3, or −16 to 15, and so on. As a result, even if x is a valid number, −x may not be." *(p. 155)*. For $n$ bits the range is $-2^{n-1}$ to $2^{n-1}-1$.
- Checked with `struct`: `pack("i", -1)` → `b'\xff\xff\xff\xff'` (all 32 bits are 1).

> [!note] Additional explanation (not from slides or book)
> Rule to negate in two's complement: invert all bits and add 1. Example with 3 bits: $2 = 010 \to 101 \to 110 = -2$. This is why adding works with the same circuit for positive and negative numbers: $3 + (-1) = 011 + 111 = 1010$, and dropping the overflow bit gives $010 = 2$.

### Binary and hexadecimal literals
- Binary in Python: `print(0b101101)` → 45 ($32 + 8 + 4 + 1$) *(p. 156)*.
- **Hexadecimal:** "A base-16 numerical representation that uses the letters A-F (or a-f) to represent the values from 10 to 15." *(Glossary, p. 313)*. Prefix `0x`: `0xF7` = $15 \cdot 16 + 7 = 247$. "Each hexadecimal digit corresponds to four bits …, so two hexadecimal digits are exactly one byte": `0xF7` is `0b11110111` *(p. 156, Table 17.2)*.

> [!warning] Typo in the book: hex digits A–F
> Sec. 17.1 says the letters A–F "are used to represent the digits 11-15" *(p. 156)*. Correct is **10–15** (A = 10, …, F = 15), as in the book's own Table 17.2 and the glossary *(p. 313)*.

### Bitwise operations (Sec. 17.2)
- **Bitwise operation:** "An operation that manipulates individual bits in memory. Common bitwise operations include and, or, not, and xor." *(Glossary, p. 305)*
- `&` (and) yields 1 only if both bits are 1; `|` (or) if either or both are 1; `^` (**exclusive or**, "xor") if the bits are **different**; `~` (not) flips every bit. On multi-bit values they "work on corresponding bits independently" *(p. 156)*. **Exclusive or:** "true (or 1) if its arguments have different values and false (or 0) if they are the same" *(Glossary, p. 311)*.

| Expression | Bitwise | Result bits | Decimal *(Table 17.3, p. 157)* |
|---|---|---|---|
| `12 & 6` | `1100 & 0110` | `0100` | 4 |
| `12 \| 6` | `1100 \| 0110` | `1110` | 14 |
| `12 ^ 6` | `1100 ^ 0110` | `1010` | 10 |
| `~6` | `~0110` | `1001` | 9 (as 4-bit unsigned) |
| `12 << 2` | `1100 << 2` | `110000` | 48 |
| `12 >> 2` | `1100 >> 2` | `0011` | 3 |

> [!warning] `~6` in Python is −7, not 9
> The table's `9` treats the result as a 4-bit **unsigned** number. Python integers have no fixed width and use two's complement semantics, so `~6` evaluates to **−7** (in general `~x == -x - 1`). To get 9 you must mask: `~6 & 0b1111` → 9.

- **Setting and clearing bits with masks.** **Bit mask:** "A pattern of bits used to set or clear bits in a byte or word in memory." *(Glossary, p. 305)*. To **set** a bit to 1: `or` with a value in which only that bit is 1. To **clear** a bit: `and` with a mask in which only that bit is 0 *(p. 156–157)*:
  ```python
  mask = ~0x0100     # binary 1111 1110 1111 1111
  val = val & mask   # clears this ^ bit
  ```
- **Bit shifting:** "To move the bits in a byte or word left or right." *(Glossary, p. 305)*. `0110 << 1` → `1100`, `0110 >> 1` → `0011`. Shifting left by one multiplies by 2, shifting right divides by 2 and discards the remainder: `17 >> 3` → 2 *(p. 157)*.
- **Shifting and the sign bit:** in two's complement, `1111` is −1; shifted right with zero-fill it becomes `0111` = 7; `0111` shifted left becomes `1110` = −6. "Different languages deal with this problem in different ways." C/C++ let the hardware decide *(p. 157)*.

> [!warning] The book swaps Java's `>>` and `>>>`
> The book says: "Python always fills with zeroes, while Java provides two versions of right shift: `>>` fills in the high end with zeroes, while `>>>` copies in the topmost (sign) bit of the original value." *(p. 157)*. In Java it is the other way round: **`>>` is the arithmetic shift** (copies the sign bit: `-8 >> 1` is `-4`), and **`>>>` is the logical shift** (fills with zeros: `-8 >>> 1` is `2147483644`). Python's `>>` on negative numbers also keeps the sign (`-8 >> 1` is `-4`), because Python integers behave as if they had infinitely many sign bits. For the exam, if a question quotes the book's wording, recognise it, but know the correct Java behaviour.

### More on text (Sec. 17.3)
- Unicode code points are written `U+XXXX`; the book's examples: "U+0065 for an upper-case Latin 'A', U+2605 for a black star" *(p. 158)*.
- **Worked UTF-8 example from the book** *(p. 158)*, code point **1789**:
  1. 1789 in binary is `11011111101` (11 bits).
  2. Two bytes are needed: the first stores the high 5 bits, the second the low 6 bits.
  3. First byte `11011011`: "start of a character with one continuation byte and 5 payload bits 11011".
  4. Second byte `10111101`: "a continuation byte with 6 payload bits 111101".

  (Check: `chr(1789).encode("utf-8")` is `b'\xdb\xbd'` = `11011011 10111101`.)
- **Box "Internal vs. External"** *(p. 158)*: "Since UTF-8 uses a varying number of bytes per character, the only way to get to a particular character in a string is to scan the string from the beginning, which means that indexing a string is O(N). However, when Python loads text into memory, it converts the variable-length encoding to a fixed-length encoding, with the same number of bytes per character. This allows it to jump directly to any character in the string in constant time, which a computer scientist would say is O(1)."

> [!warning] Typo in the book: U+0065 is not "A"
> The upper-case Latin "A" is **U+0041** (decimal 65, the ASCII code the book itself uses on p. 161). U+0065 (decimal 101) is the lower-case **"e"**. U+2605 (★, black star) is correct.

### Boxed values and arrays (Sec. 17.4)
- "C and Fortran manipulate 'naked' values: programs use what the hardware provides directly. Python and other dynamic languages, on the other hand, put each value in a data structure that keeps track of its type along with a bit of extra administrative information (Figure 17.1). Something stored this way is called a **boxed value**, and this extra information is what allows the interpreter to do introspection at runtime." *(p. 159)*. Glossary: "A value (such as an integer) that is embedded in a larger structure in memory that carries metadata about its type, how many structures are referring to it, and so on." *(p. 305)*
- Figure 17.1: in C, the integer 65 is just `65`; in Python it is a box with a **count** (here 2: how many references point to it), a **type** (7) and the **value** 65.
- Figure 17.2, collections: "Fortran stores all the values in an array side by side in memory. Writing this to disk is easy: if the array starts at location L in memory and has N values, each of which is B bytes long, we just copy the bytes from L to L + NB − 1 to the file." "A Python list, on the other hand, stores references to values rather than the values themselves." *(p. 160)*. Hence packing.
- **Buffer (in memory):** "A temporary storage area in memory." *(Glossary, p. 305)*. `unpack_string` splits such a buffer into header and body.
- "Packing data is a lot like formatting strings using Python's `str.format` method." Unpacking reverses it, and "we can unpack data any way we want" (Fig. 17.3: the 32-bit integer 1684234849 has the same bits as the 4-character string `abcd`) *(p. 160)*.

### The book's `struct` examples
*(Book, Sec. 17.4, pp. 161–163)*
```python
import struct
fmt = "ii"  # two 32-bit integers
binary = struct.pack(fmt, 31, 65)
print("binary representation:", repr(binary))   # b'\x1f\x00\x00\x00A\x00\x00\x00'
print("back to normal:", struct.unpack(fmt, binary))   # (31, 65)
```
- "If Python finds a byte in a string that doesn't correspond to a printable character, it prints a 2-digit escape sequence in hexadecimal." `\x1f` is $1 \cdot 16 + 15 = 31$; `'A'` is 65, "because the ASCII code for an upper-case letter A is the decimal value 65. All the other bytes are zeroes … because each of our integers is 32 bits long and the significant digits only fill one byte's worth of each." *(p. 161)*
- `"B"` "packs or unpacks the least significant 8 bits of an integer; the `"h"` format takes the least significant 16 bits … They are needed because binary data formats often store only as much data as they need to … (Many audio formats, for example, only store 16 bits per sample.)" *(p. 161)*
- `print(pack("5s", bytes("a longer string", "utf-8")))` → `b'a lon'`: "We get the wrong answer in the last call because we only told Python to pack five characters." *(p. 162)*
- **`calcsize`** "to figure out how large (in bytes) the data represented by a format is" *(p. 163)*:
  ```python
  from struct import calcsize
  for format in ["4s", "3i4s5d"]:
      print(f"format '{format}' needs {calcsize(format)} bytes")
  # format '4s' needs 4 bytes
  # format '3i4s5d' needs 56 bytes
  ```
  ($3 \cdot 4 + 4 + 5 \cdot 8 = 56$; checked.)
- "Binary data is to programming what chemistry is to biology: you don't want to spend any more time thinking at its level than you have to, but there's no substitute when you do have to. Please remember that libraries already exist to handle almost every binary format ever created … You shouldn't worry about 1's and 0's unless you really have to." *(p. 163)*. Even when values end up stored as text, "someone, somewhere, has to convert the signals from a digital thermometer to numbers", almost certainly with bitwise operations *(p. 159)*.

> [!note] Additional explanation (not from slides or book)
> Without a prefix, `struct` uses the machine's **native** byte order, sizes and **alignment**: for example `calcsize("id")` is 16, not 12, because the 8-byte double is aligned to an 8-byte boundary. Prefixes fix this: `"<"` little-endian without padding, `">"` or `"!"` big-endian ("network order"), `"="` native byte order without padding. Files meant for other machines should always use an explicit prefix.

### Summary and concept map (Sec. 17.5)
Figure 17.4 *(p. 163)*, reconstructed from the extracted text:
```mermaid
graph LR
    BO[bitwise operations] -- include --> OPS["and / or / xor / not, left/right shift"]
    BO -- manipulated with --> BITS[bits]
    BITS -- written as --> HEX[hexadecimal]
    INT[integer] -- stored as --> TC["sign and magnitude / two's complement"]
    BITS -- interpreted as --> INT
    BITS -- interpreted as --> CH[character]
    CH -- encoded as --> ENC["ASCII / UTF-8 / UTF-32"]
    ENC -- UTF-8, UTF-32 are --> U[Unicode]
    V[values] -- can be --> BARE[bare value: contiguous]
    V -- can be --> BOX[boxed value: usually scattered]
    BARE -- pack / unpack --> BOX
```
Appendix B has extra material on floating-point numbers.

### Exercises (Sec. 17.6, p. 164)
Listed, not solved:
- **Adding Strings:** add two strings of digits as if they were numbers without converting them (`add_str("12", "5")` → `"17"`).
- **File Types:** the first eight bytes of a PNG file are always `137 80 78 71 13 10 26 10`; decide whether a file is a PNG.
- **Converting Integers to Bits:** with bitwise operators, convert a non-negative integer to its binary representation and a string of 1s and 0s back to an (unsigned) integer.
- **Encoding and Decoding:** turn a list of Unicode code points into UTF-8 bytes, and back, reporting badly formatted input.
- **Storing Arrays:** check that a list has values of one basic type, pack them into an `array` (module `array`) and then with `struct`.
- **Performance:** measure how much slower working with values in an `array` is compared to a list (values must be boxed before use).

---

## Python vs. Java

Not a Java week, but two topics have Java counterparts worth knowing:

| Topic | Python | Java |
|---|---|---|
| Find a method by name at runtime | `hasattr(obj, "save_int")`, `getattr(obj, "save_int")(thing)` | reflection: `obj.getClass().getMethod("saveInt", Integer.class).invoke(obj, thing)`; throws checked exceptions (`NoSuchMethodException`, …) |
| Name of a value's type | `type(thing).__name__` → `"int"` | `thing.getClass().getSimpleName()` → `"Integer"` |
| Typical OCP solution | dispatch by method name (`save_<type>`) | interfaces and polymorphism (each type implements a `save` method), or overloading `save(int)`, `save(List)` resolved at **compile time** |
| Integer sizes | arbitrary size, boxed objects | fixed: `byte` 8, `short` 16, `int` 32, `long` 64 bits, two's complement; primitives are unboxed (`int`), wrappers are boxed (`Integer`) |
| Right shift | `>>` keeps the sign | `>>` arithmetic (keeps the sign), `>>>` logical (fills zeros) |
| Text in memory | `str` of Unicode code points | `String`/`char` in UTF-16 (2 bytes per `char`, some characters need 2 `char`s) |
| Encoding text | `"grüezi".encode("utf-8")` | `"grüezi".getBytes(StandardCharsets.UTF_8)` |
| Packing binary data | `struct.pack("3i", ...)` | `ByteBuffer.allocate(12).putInt(...)` (big-endian by default) or `DataOutputStream.writeInt` |

> [!note] Additional explanation (not from slides or book)
> This table is my own addition. The distinction between Java primitives (`int`, raw values) and wrapper objects (`Integer`, boxed values) is the Java version of the book's raw vs. boxed values (Fig. 17.1).

---

## Connections

- **Builds on [[L09 - File Archiver in Java and Object Persistence]]:** the `type:value` format, `save`/`load` recursion and the pickle/JSON comparison. This week adds dicts, classes, OCP-style dispatch, and (book) aliasing.
- **Builds on [[L03 - An Interpreter, Scope and the Call Stack]] and [[L02 - Running Tests and an Interpreter]]:** dynamic dispatch by name, as with `OPS` and `globals()`; uniform signatures so handlers can be called interchangeably. The book's exercise "Using Globals" asks why looking up `save_` functions in `globals()` would be a bad idea.
- **Builds on [[L06 - Protocols]] and [[L08 - A File Archiver in Java]]:** extending `SaveObject` by subclassing (like `ContextFake(Fake)`); OCP is the design rule behind the `Archiver` base class ("old code can use new code").
- **Builds on [[L07 - A File Archiver]]:** `hash_file` opened files in `"rb"` mode, now explained: binary mode gives the raw bytes without decoding or newline translation. `StringIO` (book) is a small in-memory stand-in for a file, like pyfakefs.
- **Prepares for:**
  - **Week 11 (Ch. 18 A Database):** storing records persistently and efficiently, using packed fixed-size binary records.
  - **Weeks 12–13 (Ch. 25 A Virtual Machine):** instructions encoded as numbers and manipulated with bitwise operations.

---

## Exam Practice

### Single-choice questions

**SC 1.** How does `SaveObject.save` in `persistence_ocp.py` decide which method handles `thing`?
- A) With an `if`/`elif` chain of `isinstance` checks
- B) It builds the name `"save_" + type(thing).__name__`, checks it with `hasattr`, gets it with `getattr` and calls it
- C) It looks the type up in a global dictionary `OPS` built by introspection
- D) It calls `thing.save(writer)`, a method that every built-in type provides
- E) It uses `globals()["save_" + type(thing).__name__]`

> [!success]- Answer SC 1
> **B.** Dynamic dispatch on method names *(Book, Sec. 16.2, p. 149)*.
> - A: that is `persistence_objects.py`.
> - C: `OPS` is the interpreter's table ([[L03 - An Interpreter, Scope and the Call Stack]]).
> - D: built-in types have no `save` method.
> - E: the methods are looked up on `self`, not in `globals()` (the book's exercise "Using Globals" asks why that would be a bad idea).

**SC 2.** In `product.py`, what does `getattr(product, "get_size")` return?
- A) The string `"M"`
- B) The method `get_size`, bound to `product`, without calling it
- C) `True`, because the attribute exists
- D) `None`, because `get_size` is a method, not an attribute
- E) An `AttributeError`, because `getattr` only works for data attributes

> [!success]- Answer SC 2
> **B.** Calling it with `method()` then returns `"M"` *(Book, Sec. 16.2, pp. 148–149)*.
> - A: that is the result of calling it.
> - C: that is `hasattr`.
> - D, E: methods are attributes; `hasattr(product, "get_size")` is `True` (checked).

**SC 3.** Someone wants `persistence_ocp.py` to support strings. According to the Open-Closed Principle, what is the right change?
- A) Add an `elif isinstance(thing, str):` branch to `SaveObject.save`
- B) Add `save_str` (and `load_str`) methods, e.g. in subclasses of `SaveObject`/`LoadObject`, without changing `save` and `load`
- C) Rewrite `save` to convert every value to `str` first
- D) Change `_write` so that it also handles strings
- E) Nothing: `save` already handles all types through `getattr`

> [!success]- Answer SC 3
> **B.** "open for extension but closed for modification" *(Book, Glossary, p. 317)*: adding a method extends the behaviour; `save` finds it by name (checked with a subclass).
> - A: modifies existing code, the problem OCP avoids.
> - C, D: modifications of existing code, and C would lose all type information.
> - E: `save("x")` raises `AssertionError: Unknown object type str` (checked).

**SC 4.** Why can `persistence_ocp.py` handle `True` correctly without checking `bool` before `int`?
- A) Because `save_bool` is defined before `save_int` in the class
- B) Because `type(True).__name__` is exactly `"bool"`, so `save_bool` is chosen; `type` does not consider superclasses the way `isinstance` does
- C) Because `getattr` tries the methods in alphabetical order
- D) Because Python converts `True` to `1` before `save` is called
- E) It cannot: `True` is saved as `int:True`

> [!success]- Answer SC 4
> **B.** `isinstance(True, int)` is `True` (bool is a subclass of int), but `type(True)` is `bool` (checked: `bool:True`).
> - A, C: the order of definitions is irrelevant for name lookup.
> - D: no such conversion.
> - E: that was the danger of the `isinstance` chain with `int` first.

**SC 5.** `greetings.txt` contains `grüezi mitenand` encoded in **UTF-8**. What does `open("greetings.txt", "rb").read(3)` return?
- A) `'grü'`
- B) `b'grü'`
- C) `b'gr\xc3'`
- D) `b'gr\xc3\xbc'`
- E) `b'gr\xfc'`

> [!success]- Answer SC 5
> **C.** Binary mode returns bytes; `ü` takes two bytes in UTF-8 (`C3 BC`), and only the first fits into 3 bytes (checked with `-X utf8`).
> - A: binary mode returns `bytes`, not `str`.
> - B: `ü` is not a single byte in UTF-8 (and a bytes literal cannot even contain `ü`).
> - D: 4 bytes.
> - E: the result for **cp1252/ANSI** (what the lecture code produces on a default Windows setup), not UTF-8.

**SC 6.** What does `pack_string("hello")` from `binary.py` return?
- A) `b'hello'`
- B) `b'\x05\x00\x00\x00hello'`: a 4-byte integer length followed by the 5 bytes
- C) `b'5shello'`: the format string followed by the data
- D) `b'hello\x05\x00\x00\x00'`: the data followed by the length
- E) `(5, b'hello')`

> [!success]- Answer SC 6
> **B.** `header = pack("i", len(as_bytes))`, `body = pack("5s", as_bytes)`, `return header + body` *(Book, p. 162)*.
> - A: no header.
> - C: the format is used to pack, it is not stored.
> - D: wrong order; `unpack_string` reads the header from the first 4 bytes.
> - E: `pack` returns bytes, not a tuple (`unpack` returns tuples).

**SC 7.** Why does `pack_string` use a header of a **fixed** size (`"i"`, 4 bytes) for the length?
- A) Because `struct` cannot pack integers of any other size
- B) Because the reader must know how many bytes to read **before** it knows the string's length; with a fixed-size header it can always read exactly 4 bytes first
- C) Because strings longer than 4 bytes are not allowed
- D) To align the string on a 4-byte boundary for faster access
- E) Because UTF-8 needs at most 4 bytes per character

> [!success]- Answer SC 7
> **B.** "If we always use exactly the same number of bytes to store the size, we can read it back safely, then use it to figure out how big our string is." *(Book, p. 162)*
> - A: `"h"`, `"B"`, `"q"` exist too.
> - C: the length is stored in the header, so any length works.
> - D: not the reason given.
> - E: a coincidence of the number 4.

**SC 8.** How many bytes does `"grüezi"` take when encoded as UTF-8?
- A) 6
- B) 12
- C) 24
- D) 8
- E) None of the others

> [!success]- Answer SC 8
> **E.** **7** bytes: five ASCII characters at 1 byte each plus `ü` with 2 bytes (checked: `b'gr\xc3\xbcezi'`).
> - A: the number of **characters** (and of bytes in cp1252/ANSI).
> - C: UTF-32 without the byte-order mark (6 × 4).

### Kprim questions

**Kprim 1.** About `hasattr`/`getattr` and `persistence_ocp.py`:
1. `hasattr(obj, "name")` is also `True` when `name` is a method of `obj`'s class.
2. `getattr(obj, "get_size")` calls the method immediately and returns its result.
3. `SaveObject(writer).save("text")` raises `AssertionError: Unknown object type str`.
4. To add support for a new type, `SaveObject.save` must be modified.

> [!success]- Solution Kprim 1
> 1. **True.** `hasattr(product, "get_size")` → `True` (checked).
> 2. **False.** It returns the bound method; `()` calls it *(Book, p. 148)*.
> 3. **True.** Checked.
> 4. **False.** Adding a `save_<type>` method suffices; that is the OCP point *(Book, Sec. 16.2, p. 148)*.

**Kprim 2.** About character encodings:
1. ASCII uses the numbers 0–127; 0–31 are control codes such as newline and bell.
2. UTF-32 stores every character in 4 bytes; it is easy to process but wastes memory for Western European text.
3. In UTF-8, every byte of a multi-byte character starts with the bits `11`.
4. UTF-8 is backward-compatible with ASCII.

> [!success]- Solution Kprim 2
> 1. **True.** *(Book, Sec. 17.3, p. 157)*
> 2. **True.** *(p. 158)*
> 3. **False.** Only the **first** byte starts with `11…`; continuation bytes start with `10` *(p. 158)*.
> 4. **True.** *(Glossary, p. 324)*: code points 0–127 are stored as the same single bytes.

**Kprim 3.** About binary data and `struct`:
1. `pack("5s", bytes("a longer string", "utf-8"))` packs the whole string.
2. `unpack` always returns a tuple, even when the format contains only one value.
3. A file opened with `"rb"` is read as `bytes`, without decoding and without converting Windows line endings.
4. Python stores an integer in memory as a bare 4-byte value, like C.

> [!success]- Solution Kprim 3
> 1. **False.** Only 5 bytes: `b'a lon'` *(Book, p. 162)*.
> 2. **True.** `unpack("5s", ...)` → `(b'hello',)`; hence `[0]` in `unpack_string`.
> 3. **True.** *(Book, Sec. 17.4, p. 159)*
> 4. **False.** Python uses **boxed** values with type and reference count *(Book, p. 159, Fig. 17.1)*.

### Parsons problem (Python)

Part of `SaveObject` from `persistence_ocp.py`. The class:
- stores the writer in its constructor;
- has a method `save` that determines the name of the value's type, builds the method name `save_<type>`, asserts that such a method exists, fetches it and calls it with the value;
- has a helper `_write(typ, thing)` that prints one line `typ:thing` to the writer;
- has `save_list`, which writes the header with the list's length and then saves every element.

Keep the method order: `__init__`, `save`, `_write`, `save_list`. Put the lines in order **and give each line's indentation level**. **3 lines are distractors.**

```
 1  for element in thing:
 2  save_method(thing)
 3  typename = type(thing)
 4  def _write(self, typ, thing):
 5  self.writer = writer
 6  class SaveObject:
 7  method_name = f"save_{typename}"
 8  self._write("list", thing)
 9  def save_list(self, thing):
10  print(f"{typ}:{thing}", file=self.writer)
11  assert hasattr(self, method_name), f"Unknown object type {typename}"
12  def __init__(self, writer):
13  save_method = getattr(self, typename)
14  self.save(element)
15  typename = type(thing).__name__
16  def save(self, thing):
17  save_method = getattr(self, method_name)
18  self._write("list", len(thing))
```

> [!success]- Solution Parsons
> Order (4 spaces = one indentation level):
> ```
> 6
>     12
>         5
>     16
>         15
>         7
>         11
>         17
>         2
>     4
>         10
>     9
>         18
>         1
>             14
> ```
> Resulting code:
> ```python
> class SaveObject:
>     def __init__(self, writer):
>         self.writer = writer
>     def save(self, thing):
>         typename = type(thing).__name__
>         method_name = f"save_{typename}"
>         assert hasattr(self, method_name), f"Unknown object type {typename}"
>         save_method = getattr(self, method_name)
>         save_method(thing)
>     def _write(self, typ, thing):
>         print(f"{typ}:{thing}", file=self.writer)
>     def save_list(self, thing):
>         self._write("list", len(thing))
>         for element in thing:
>             self.save(element)
> ```
> **Distractors:**
> - **3** `typename = type(thing)`: gives the class object; the f-string would produce `"save_<class 'int'>"`, so `hasattr` always fails. `.__name__` is needed for `"int"`.
> - **8** `self._write("list", thing)`: writes the whole list into the header line (`list:[1, 2]`) instead of its length; `load` could not parse it.
> - **13** `getattr(self, typename)`: looks up `"int"` instead of `"save_int"` → `AttributeError`.
>
> **Dependencies:** `typename` (15) → `method_name` (7) → the assertion (11) → `getattr` (17) → the call (2); the assertion must come before `getattr`, otherwise an unknown type raises `AttributeError` instead of the clear message. In `save_list`, the header (18) comes before the elements (1, 14), because `load_list` reads the length first. The recursive call goes through `self.save` (14), so each element is dispatched again.

### Why / when questions

> [!question]- Why replace the `if`/`elif` chain with dispatch by method name, and what does it cost?
> With the chain, every new type means editing `save` and `load` (they are not "closed for modification", *Book, Sec. 16.2, p. 148*). With `"save_" + type name` + `getattr`, the dispatcher never changes; new types are added as methods, also by **subclasses** in other people's code ("Users should be able to extend persistence to handle objects of their own types", *p. 145*). Unknown types now fail with a clear assertion instead of being skipped. Costs: all handlers need the same signature; it only works if the extensions people need fit this scheme; deep class hierarchies can become hard to understand; and the dispatch is "invisible", so a reader has to know the naming convention (like the `test_`/`do_` conventions).

> [!question]- Why does a binary string format need a length header, while the text format `str:2` also stores a length?
> In both cases the reader must know where a value **ends** before reading it. In binary there are no line breaks or separators that could not also appear inside the data, so `unpack_string` first reads a **fixed-size** 4-byte header that says how many bytes follow *(Book, p. 162)*. The text format solves the same problem for strings containing newlines (or text like `str:something`) by storing the number of lines first *(p. 146)*, and for collections with `list:N`/`dict:N`.

> [!question]- When should data be stored in a binary format rather than as text?
> When **size** matters (a 32-bit integer is 4 bytes, `"10239472"` is 8), when **speed** matters (no repeated conversion from text with `int`/`float`), or when there is no sensible text form (images, sound, video) *(Book, Sec. 17.4, p. 159)*. Text is better when humans must read or edit the data, when it must survive differences between machines easily, or for small data sets. And: "libraries already exist to handle almost every binary format ever created … You shouldn't worry about 1's and 0's unless you really have to." *(p. 163)*

> [!question]- Why did UTF-8 win over UTF-32, and why do continuation bytes start with `10`?
> UTF-8 stores ASCII text unchanged (1 byte per character), so existing ASCII files stay valid and Western text stays small; UTF-32 needs 4 bytes for every character *(Book, pp. 157–158)*. The `10` prefix makes every byte self-describing: "if we look at any byte in a string we can immediately tell if it starts a character or continues a character" *(p. 158)*, so a reader can find the next character boundary from any position. The price is variable length: finding the n-th character requires scanning (O(N)), which Python avoids by converting text to a fixed-width form internally ("Internal vs. External", *p. 158*).

---

## Flashcards

#flashcards/soco

How is a dict stored in our text format?::`dict:N`, then for each entry the key and the value, each saved recursively (key, value, key, value, …).

What does `hasattr(obj, "name")` return?::`True` if the object has an attribute (data or method) called `name`, otherwise `False`.

What does `getattr(obj, "name")` return for a method?::The bound method itself (not called); call it with `()`.

How does `persistence_ocp.SaveObject.save` dispatch?::`typename = type(thing).__name__`, `method_name = f"save_{typename}"`, `assert hasattr(...)`, `getattr(self, method_name)(thing)`.

What is the Open-Closed Principle?::Software should be open for extension but closed for modification: extend functionality without rewriting existing code.

How do you add a new type to the OCP persistence framework?::Add `save_<type>` / `load_<type>` methods (e.g. in a subclass); `save`/`load` stay unchanged.

Why does exact-type dispatch avoid the `bool`/`int` ordering problem?::`type(True).__name__` is `"bool"`, while `isinstance(True, int)` is also `True`.

What is a character encoding?::A way to represent characters as bytes, e.g. ASCII, UTF-8.

What range of codes does ASCII use, and what are 0–31?::0–127 (7 bits); 0–31 are control codes (newline, carriage return, bell, …).

What did ANSI add to ASCII?::Standardized characters for the codes 128–255 (e.g. 231 = `ç`).

What is a Unicode code point?::A number that uniquely identifies a character, written `U+XXXX`; Unicode does not define how it is stored.

What is UTF-32?::Every character stored as a 32-bit (4-byte) number: easy to process, but 4× the size of ASCII for Western text.

What is UTF-8?::A variable-length (1–4 bytes) Unicode encoding, backward-compatible with ASCII.

How do you recognise a UTF-8 continuation byte?::It starts with the bits `10`.

How is `ü` (U+00FC) encoded in UTF-8?::Two bytes: `C3 BC` (`11000011 10111100`).

What does `open(f, "rb")` give you compared to `"r"`?::`bytes` instead of `str`, without decoding and without line-ending translation.

What do `struct.pack` and `struct.unpack` do?::`pack(format, values...)` → `bytes`; `unpack(format, bytes)` → a tuple of values.

What do the struct formats `i`, `h`, `B`, `d`, `5s` mean?::32-bit int, 16-bit int, unsigned 8-bit int, 64-bit float, 5-byte string.

What is the format of `pack_string`'s output?::A 4-byte integer header with the byte length, followed by the UTF-8 bytes of the string.

What is a boxed value?::A value embedded in a structure with metadata (type, reference count, …), as Python stores all values.

What is two's complement?::An integer representation that rolls over like an odometer for negative values; −1 is all ones; range for n bits is −2^(n−1) to 2^(n−1)−1.

What are the two drawbacks of sign and magnitude?::Two zeros (+0 and −0), and more complicated arithmetic hardware.

What does `x ^ y` (xor) produce?::1 where the bits differ, 0 where they are the same.

What does shifting left/right by one bit do arithmetically?::Left: multiply by 2. Right: divide by 2, discarding the remainder.

What is aliasing in persistence, and how does `SaveAlias` handle it?::Several references to the same object; `SaveAlias` remembers `id()`s in a set and writes `alias:<id>:` for an object seen before.

Why did the first `LoadAlias` fail on a list that contains itself?::The list was registered in `seen` only after its elements were loaded; the fix registers it before loading the elements.
