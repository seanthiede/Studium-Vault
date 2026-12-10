QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 16: LoadObject with dynamic dispatch (Python)",
  "chapter": "16",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "Reconstruct a shortened version of the class `LoadObject` from `persistence_ocp.py` (Week 10). The constructor (which stores the reader in `self.reader`), the two assertions about empty or badly formatted lines and all `load_*` methods except `load_dict` are left out. `SaveObject` writes a dictionary as `dict:<number of entries>`, followed by key and value of each entry.",
      "description": [
        "`load` comes first: it reads one line without the trailing newline, splits it into type name and value, builds the method name `load_<type name>`, asserts with `hasattr` that the method exists, fetches it with `getattr` and returns the result of calling it with the value",
        "`load_dict(value)` creates an empty dictionary and repeats as often as the value says: load a key, load a value (both through the dispatching `load`), store the pair",
        "after the loop it returns the dictionary"
      ],
      "lines": [
        "output[dict_key] = dict_value",
        "load_method = getattr(self, method_name)",
        "load_method(value)",
        "return load_method(value)",
        "dict_key = self.load()",
        "class LoadObject:",
        "typename = fields[0]",
        "return output",
        "method_name = \"load_\" + value",
        "output = {}",
        "for elements in range(value):",
        "def load(self):",
        "def load_dict(self, value):",
        "value = fields[1]",
        "assert hasattr(self, method_name), f\"Unknown object type {typename}\"",
        "for elements in range(int(value)):",
        "fields = line.split(\":\")",
        "line = self.reader.readline()[:-1]",
        "method_name = \"load_\" + typename",
        "dict_value = self.load()"
      ],
      "solutions": [
        [
          [6, 0],
          [12, 1],
          [18, 2],
          [17, 2],
          [7, 2],
          [14, 2],
          [19, 2],
          [15, 2],
          [2, 2],
          [4, 2],
          [13, 1],
          [10, 2],
          [16, 2],
          [5, 3],
          [20, 3],
          [1, 3],
          [8, 2]
        ],
        [
          [6, 0],
          [12, 1],
          [18, 2],
          [17, 2],
          [14, 2],
          [7, 2],
          [19, 2],
          [15, 2],
          [2, 2],
          [4, 2],
          [13, 1],
          [10, 2],
          [16, 2],
          [5, 3],
          [20, 3],
          [1, 3],
          [8, 2]
        ]
      ],
      "explanation": "**Distractors:** `\"load_\" + value` builds the name from the **value** (`load_3` for `int:3`), so the `hasattr` assertion fails. `load_method(value)` without `return` calls the method but throws its result away: `load` always returns `None`, so the caller gets `None` instead of the loaded data (and inside `load_dict` every key and value would be `None`). `range(value)` passes the text `\"2\"`: `TypeError: 'str' object cannot be interpreted as an integer`; the number of entries must be converted with `int(value)` first. **Order:** `line` → `fields` → `typename`/`value` (either order) → `method_name` → `hasattr` check → `getattr` → `return`. In `load_dict`, `dict_key` must be loaded **before** `dict_value`, because `save_dict` writes the key first and each `self.load()` consumes exactly the lines of one value; swapped, keys and values would be exchanged. `output[dict_key] = dict_value` needs both, and `return output` comes after the loop (level 2). **Design:** dynamic dispatch on the type name read from the file replaces the `if key == ...` chain of `load`, following the Open-Closed Principle *(Book, Sec. 16.2, pp. 148–150)*: a new type only needs a new `load_<type>` method with the same signature `(self, value)`. The book's `LoadObjects.load` uses `line.split(\":\", maxsplit=1)`, `key, value = fields` and `return getattr(self, method)(value)` *(pp. 149–150)*; for dictionaries the book only says \"the code to load a dictionary is analogous\" *(p. 147)*. *(Lecture: Week10/coding/persistence_ocp.py, lines 36–51 and 71–77.)*"
    }
  ]
});
