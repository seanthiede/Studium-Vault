QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 16: SaveObject with dynamic dispatch (Python)",
  "chapter": "16",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "Reconstruct a shortened version of the class `SaveObject` from `persistence_ocp.py` (Week 10). Instead of a long `if`/`elif` chain, `save` finds the method for a value by its type name. Only `save_int` and `save_list` are kept; `save_bool`, `save_float` and `save_dict` are left out.",
      "description": [
        "the methods appear in this order: constructor (stores the writer), `save`, `_write`, `save_int`, `save_list`",
        "`save` builds the method name `save_<type name>` from the type of the value, asserts with `hasattr` that such a method exists, then fetches it with `getattr` and calls it with the value",
        "`_write` prints one line `type:value` to the writer; `save_list` writes `list:<length>` and then saves every element through the dispatching `save` method"
      ],
      "lines": [
        "self._write(\"list\", len(thing))",
        "print(f\"{typ}:{thing}\", file=self.writer)",
        "save_method = getattr(self, method_name)",
        "def __init__(self, writer):",
        "for element in thing:",
        "def save(self, thing):",
        "self.save(element)",
        "self.writer = writer",
        "save_method(thing)",
        "class SaveObject:",
        "save_method = getattr(self, \"method_name\")",
        "def save_list(self, thing):",
        "assert hasattr(self, method_name), f\"Unknown object type {typename}\"",
        "def _write(self, typ, thing):",
        "save(element)",
        "self._write(\"int\", thing)",
        "typename = type(thing)",
        "method_name = f\"save_{typename}\"",
        "def save_int(self, thing):",
        "typename = type(thing).__name__"
      ],
      "solution": [
        [10, 0],
        [4, 1],
        [8, 2],
        [6, 1],
        [20, 2],
        [18, 2],
        [13, 2],
        [3, 2],
        [9, 2],
        [14, 1],
        [2, 2],
        [19, 1],
        [16, 2],
        [12, 1],
        [1, 2],
        [5, 2],
        [7, 3]
      ],
      "explanation": "**Distractors:** `type(thing)` without `.__name__` is the class object; inside the f-string it becomes `save_<class 'int'>`, so the `hasattr` assertion fails with `Unknown object type <class 'int'>`. `getattr(self, \"method_name\")` looks for an attribute literally called `method_name` instead of the name stored in the variable: the assertion passes, then `AttributeError: 'SaveObject' object has no attribute 'method_name'`. `save(element)` without `self.` refers to a global function `save`, which does not exist in `persistence_ocp.py`: `NameError`; the recursion must go through the object so that it is dispatched again (`self.save`). **Order:** the method order is given by the description (in a class, methods could otherwise appear in any order). Inside `save`, each line needs the one before: `typename` → `method_name` → `hasattr` check → `getattr` → call. In `save_list`, the header line `list:<length>` comes **before** the elements, because the loader must know how many elements follow. **Design:** this is the **Open-Closed Principle**: \"software should be open for extension but closed for modification\" *(Book, Sec. 16.2, p. 148)*. Supporting a new type means adding a method `save_<type>`, not changing `save`. `hasattr(obj, \"name\")` tells whether an attribute exists, `getattr(obj, \"name\")` returns it, and a returned method can be called like a function *(p. 148)*; the methods \"must all have the same signature so that they can be called interchangeably\" *(p. 149)*. `_write` keeps the `type:value` format in one place. **Lecture vs. book:** the book calls the class `SaveObjects` and calls the method directly with `getattr(self, method)(thing)` *(p. 149)*. *(Lecture: Week10/coding/persistence_ocp.py, lines 1–28.)*"
    }
  ]
});
