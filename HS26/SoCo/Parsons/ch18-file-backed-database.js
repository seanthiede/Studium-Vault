QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 18: FileBackedDatabase add, _save and _load (Python)",
  "chapter": "18",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "Reconstruct `add`, `_save` and `_load` of `FileBackedDatabase` (`file_backed_database.py`, Week 11), which extends `DictDatabase`. The constructor is given: it calls `super().__init__(key_func)`, stores `self._record_cls` and `self._filename` (a `Path`), creates an empty file if none exists and then calls `self._load()`. The record class provides the static methods `pack_to_file(record)` (length-prefixed bytes), `get_header_size()` (4), `get_record_length(header)` and `unpack_from_file(buffer)`. The assertion at the start of `_load` is left out; `import os.path` is given.",
      "description": [
        "the methods appear in the order `add`, `_save`, `_load`; `add` stores the record with the inherited in-memory logic and then writes the whole database to the file",
        "`_save` opens the file for writing binary data and writes every record in the dictionary, packed by the record class",
        "`_load` does nothing for an empty file; otherwise it first asks the record class for the header size, then opens the file and, as long as a header can be read, reads the record length, the body, rebuilds the record from header and body and stores it in memory only"
      ],
      "lines": [
        "super().add(record)",
        "header_size = self._record_cls.get_header_size()",
        "with open(self._filename, \"w\") as writer:",
        "packed = self._record_cls.pack_to_file(record)",
        "with open(self._filename, \"wb\") as writer:",
        "def _load(self):",
        "writer.write(packed)",
        "if os.path.getsize(self._filename) > 0:",
        "record = self._record_cls.unpack_from_file(header + body)",
        "with open(self._filename, \"rb\") as reader:",
        "def _save(self):",
        "for record in self._data.values():",
        "super().add(record)",
        "record_length = self._record_cls.get_record_length(header)",
        "self.add(record)",
        "class FileBackedDatabase(DictDatabase):",
        "self._save()",
        "body = reader.read(record_length)",
        "while header := reader.read(header_size):",
        "def add(self, record):"
      ],
      "solutions": [
        [
          [16, 0],
          [20, 1],
          [1, 2],
          [17, 2],
          [11, 1],
          [5, 2],
          [12, 3],
          [4, 4],
          [7, 4],
          [6, 1],
          [8, 2],
          [2, 3],
          [10, 3],
          [19, 4],
          [14, 5],
          [18, 5],
          [9, 5],
          [13, 5]
        ],
        [
          [16, 0],
          [20, 1],
          [13, 2],
          [17, 2],
          [11, 1],
          [5, 2],
          [12, 3],
          [4, 4],
          [7, 4],
          [6, 1],
          [8, 2],
          [2, 3],
          [10, 3],
          [19, 4],
          [14, 5],
          [18, 5],
          [9, 5],
          [1, 5]
        ]
      ],
      "explanation": "**Distractors:** `open(..., \"w\")` opens the file in **text** mode, but `pack_to_file` returns `bytes`: `TypeError: write() argument must be str, not bytes`. (The book's `FileBacked` does use `\"w\"`, because its records are null-padded **strings** *(Book, Sec. 18.3, p. 170)*.) `self.add(record)` in `_load` calls the overridden `add`, which calls `_save` for every loaded record: `_save` truncates and rewrites the file while `_load` is still reading it. For a small file this goes unnoticed, because the reader has already buffered the whole file (but the file is rewritten once per record); for a larger file the reader runs into the rewritten data and loading breaks (checked with 2000 records: `struct.error: unpack requires a buffer of 15 bytes`). `super().add(record)` stores the record in the dictionary only. **Order:** in `add`, the record must be in `self._data` **before** `_save` writes `self._data` to the file. In `_save`, each record is packed and then written. In `_load`, `header_size` is needed by the `while` condition, the record length by `reader.read(record_length)`, and `header + body` by `unpack_from_file` (the header is needed again, because `unpack_string` splits the buffer as `buffer[:4], buffer[4:]`). The two lines `super().add(record)` are interchangeable. **Design:** each record in the file is length-prefixed like `pack_string` in Ch. 17, so records may have different sizes; the loop reads a fixed-size header, learns how long the body is, and reads exactly that much. The walrus operator `header := reader.read(header_size)` assigns and tests in one step; at the end of the file `read` returns `b''`, which is falsy. The design is simple but not efficient: it loads the entire database at start and \"saving the entire database every time we add a record\" *(p. 170)*. **Lecture vs. book:** the book's `FileBacked(Database)` stores fixed-size text records (`pack_multi`/`unpack_multi`, `RECORD_LEN`) and rebuilds the dictionary with a comprehension *(pp. 169–170)*; the book discusses that variable-length records need \"saving each record's size\" *(p. 169)*, which is what the lecture does. The lecture class reuses `DictDatabase` through `super().add` instead of repeating the dictionary code. *(Lecture: Week11/coding/file_backed_database.py, lines 17–36.)*"
    }
  ]
});
