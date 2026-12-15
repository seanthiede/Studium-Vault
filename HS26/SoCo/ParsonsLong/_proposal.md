---
course: SoCo
tags: [soco, parsons]
---
# ParsonsLong – Proposal

**Goal:** one Parsons problem per **whole source file** from `Quellen/WeekNN/coding/`. Every line of real code is used, with no 20-line limit, so that solving it means you have rebuilt the whole file once.

> [!success] Decided on 2026-12-14
> 1. ~~Option A (copy `quiz-long.html`)~~ → changed on 2026-12-14: `Practice/quiz.html` has its own tab **ParsonsLong**, which loads `ParsonsLong/index.js` (`QUIZ.index("parsonslong", [...])`). Identical lines are graded as interchangeable in all Parsons tabs.
> 2. **No** docstrings and **no** comments as lines.
> 3. **Parts** for files over 60 code lines.
> 4. The list in section 6 is used as it is (tracked in `_candidates.md`).

---

## 1. Folder and file structure (same as `Parsons/`)

```
HS26/SoCo/ParsonsLong/
  _proposal.md          this file (delete or keep after approval)
  _candidates.md        list of all source files + status (open/done), created after approval
  index.js              QUIZ.index("parsons", [ { "file": "...", "title": "..." }, ... ]);
  w07-backup.js         one file per source file
  w13-java-virtual-machine.js
  ...
```

- **File name:** `wNN-<source-file-name>.js`, plus `java-` for Java (e.g. `w12-vm.js`, `w09-java-zip-archiver.js`). I use the **week** instead of the chapter because each problem is tied to one concrete file of one week.
- **Format:** exactly like `Parsons/*.js`: `QUIZ.register({...})` with valid JSON, `"kind": "parsons"`, `"title"`, `"chapter"` and `"questions"`.
- **Title:** `"W07: backup.py (Python, 37 lines)"`. Then you can see the size in the list.

## 2. How to open them in the HTML player

`quiz.html` has the folder hard-coded (`const PARSONS_DIR = "../Parsons/";`), and CLAUDE.md says I must never change `quiz.html`. Options:

| Option | How | Pros / cons |
|---|---|---|
| **A (recommended)** | Make a **copy** `Practice/quiz-long.html` where only `PARSONS_DIR = "../ParsonsLong/"` changes, and I also make the small grading fix from section 4 | The original stays untouched. Open `quiz-long.html` → tab "Parsons" → you see only the long problems. |
| B | Add the long files to `Parsons/index.js` (path `../ParsonsLong/...`) | No new HTML file, but it mixes the exam-sized and the long problems in one list, and the grading problem in section 4 stays. |

**❓ Decision 1:** A or B?

## 3. Content of each problem

- **All code lines of the file, in the original order.** Left out: blank lines and pure comment lines (`# ...`, `// ...`). Docstrings are left out as well (Decision 2). Imports, `if __name__ == "__main__":`, debug `print`s, Java `package`/`import` and every `}` are **included**: they are part of the file.
- **No shortening.** Long functions stay complete.
- **Distractors:** about 1 per 10 code lines (at least 3, at most 8). Same types as before: wrong signature, `self` missing, `@staticmethod` vs. `@classmethod`, `private` vs. `protected`, `envs[0]` vs. `envs[-1]`, off-by-one slicing, wrong method name, `throws` vs. `try/catch`. Each one is a near-duplicate of a real line from this file.
- **`"points"`:** the number of needed lines (e.g. 37 lines → 37 points). Then the "≈ x/y points" estimate in the player directly means "x of y lines correct".
- **`"prompt"`:** which file, which week/chapter, and what it is used for.
- **`"description"`:** 3–6 bullet points, as in the exam: what the program does, **plus a skeleton**: the top-level definitions in the order they appear in the file (see section 4).
- **`"explanation"`:** why each distractor is wrong, which dependencies determine the order, and the design idea of the file, with book locations *(Book, Sec. X, p. Y)*.
- **Python:** indentation is graded (as in `Parsons/`). **Java:** braces are separate lines, indentation is not graded.

## 4. Two technical problems with whole files (and my solutions)

**a) Many valid orders.** A whole file has many independent parts (imports, several functions, several methods). Their order can't be found from dependencies alone, and listing every permutation in `"solutions"` is impossible (6 functions = 720 orders).
→ **Solution:** the description contains a **skeleton** with the order of the top-level blocks, e.g. *"Order in the file: imports → `HASH_LEN` → `hash_file` → `hash_all` → `main` block"*. Inside each block, the order comes from the code itself. Then there is exactly **one** `"solution"`, the original file.

**b) Identical lines.** Whole files contain many lines with identical text (`}` in Java: `VirtualMachine.java` has 22; also `else:`, `return result`, `pass`). The player grades by **line number**: if you swap two identical `}`, it marks both as "wrong position", even though the code is the same.
→ **Solution in option A:** in the copy `quiz-long.html`, the grader compares the **line text** instead of the line number, so identical lines count as interchangeable. That is a one-line change in the copy, not in the original.
→ In option B, the only way around it is to change the code (e.g. `} // end for`), which I'd rather not do.

## 5. Size: one big problem or several parts?

The player makes both areas `number of lines × 38 px` high. For `VirtualMachine.java` (135 lines + distractors), that is about 5,500 px of dragging.

| Variant | Description |
|---|---|
| **Whole (as you asked)** | Each file is **one** Parsons question, no matter how long. |
| **Parts** | Files over ~60 lines become **one** `.js` file with several Parsons questions (`Part 1/3: class Archiver`, `Part 2/3: ...`). The parts are cut at class or function boundaries and **together cover the whole file**. |

**❓ Decision 3:** "Whole" for everything, or "Parts" from 60 lines (or another threshold)? I'd recommend **Parts from 60 lines**, because the drag areas get very long otherwise. This only affects 8 files (marked † in the table).

## 6. Which files (proposal for `_candidates.md`)

Code lines = without blank lines and comments. Files that are **identical** in a later week appear only once. Tiny demo files (< 10 lines, e.g. `introspection.py`, `same.py`, `greetings_binary.py`) are not included; I can add them if you want.

| # | File name | Source | Ch. | Lang. | Code lines | Note |
|---|---|---|---|---|---|---|
| 1 | `w01-shapes` | `Week01/coding/shapes.py` | 2 | Py | 30 | |
| 2 | `w01-shapes-dict` | `Week01/coding/shapes_dict.py` | 2 | Py | 66 | † |
| 3 | `w01-shapes-liskov` | `Week01/coding/shapes_liskov.py` | 2 | Py | 50 | |
| 4 | `w02-shapes-dict-constructor` | `Week02/coding/shapes_dict_constructor.py` | 2 | Py | 74 | † |
| 5 | `w02-func` | `Week02/coding/func.py` (same in W03/W04) | 6 | Py | 22 | |
| 6 | `w02-test-func` | `Week02/coding/test_func.py` | 6 | Py | 21 | |
| 7 | `w02-test-func-manual` | `Week02/coding/test_func_manual.py` | 6 | Py | 48 | |
| 8 | `w02-interpreter` | `Week02/coding/interpreter.py` | 7 | Py | 30 | first version |
| 9 | `w03-interpreter` | `Week03/coding/interpreter.py` | 7 | Py | 66 | † |
| 10 | `w04-interpreter` | `Week04/coding/interpreter.py` | 8 | Py | 102 | † |
| 11 | `w04-adder` | `Week04/coding/adder.py` | 8 | Py | 14 | closures |
| 12 | `w04-discount` | `Week04/coding/discount.py` (same in W07) | 9 | Py | 14 | |
| 13 | `w04-test-time` | `Week04/coding/test_time.py` | 9 | Py | 14 | |
| 14 | `w04-logging` | `Week04/coding/logging.py` (same in W06) | 9 | Py | 25 | |
| 15 | `w06-args-kwargs` | `Week06/coding/args_kwargs.py` | 9 | Py | 17 | |
| 16 | `w06-context-manager` | `Week06/coding/context_manager.py` | 9 | Py | 10 | |
| 17 | `w06-cursor` | `Week06/coding/cursor.py` | 9 | Py | 36 | |
| 18 | `w06-iterator` | `Week06/coding/iterator.py` | 9 | Py | 26 | |
| 19 | `w06-stack` | `Week06/coding/stack.py` | 9 | Py | 21 | |
| 20 | `w06-log-warning` | `Week06/coding/log_warning.py` | 9 | Py | 87 | † |
| 21 | `w07-backup` | `Week07/coding/backup.py` (same in W08) | 10 | Py | 37 | |
| 22 | `w07-hash-one` | `Week07/coding/hash_one.py` | 10 | Py | 17 | |
| 23 | `w07-hash-all` | `Week07/coding/hash_all.py` | 10 | Py | 19 | |
| 24 | `w07-our-fixture` | `Week07/coding/our_fixture.py` | 10 | Py | 15 | |
| 25 | `w07-test-backup` | `Week07/coding/test_backup.py` | 10 | Py | 24 | |
| 26 | `w09-local-backup` | `Week09/coding/python/local_backup.py` (W08 differs by 2 lines) | 10 | Py | 53 | |
| 27 | `w09-zip-backup` | `Week09/coding/python/zip_backup.py` | 10 | Py | 66 | † |
| 28 | `w09-java-archiver` | `Week09/.../Archiver.java` (W08 differs by 1 line) | 10 | Java | 24 | |
| 29 | `w09-java-local-archiver` | `Week09/.../LocalArchiver.java` (same in W08) | 10 | Java | 52 | |
| 30 | `w09-java-file-entry` | `Week09/.../FileEntry.java` | 10 | Java | 15 | |
| 31 | `w09-java-file-hasher` | `Week09/.../FileHasher.java` | 10 | Java | 41 | |
| 32 | `w09-java-zip-archiver` | `Week09/.../ZIPArchiver.java` + `ZIPArchive.java` + `Main.java` | 10 | Java | 37 | three short files together |
| 33 | `w09-persistence` | `Week09/coding/persistence.py` | 16 | Py | 37 | |
| 34 | `w09-recipe` | `Week09/coding/recipe.py` | 16 | Py | 34 | |
| 35 | `w10-binary` | `Week10/coding/binary.py` | 17 | Py | 24 | |
| 36 | `w10-persistence-objects` | `Week10/coding/persistence_objects.py` | 16 | Py | 57 | |
| 37 | `w10-persistence-ocp` | `Week10/coding/persistence_ocp.py` | 16 | Py | 68 | † |
| 38 | `w10-product` | `Week10/coding/product.py` | 16 | Py | 13 | |
| 39 | `w11-database` | `Week11/coding/database.py` + `dict_database.py` | 18 | Py | 27 | together (ABC + subclass) |
| 40 | `w11-file-backed-database` | `Week11/coding/file_backed_database.py` | 18 | Py | 36 | |
| 41 | `w11-record` | `Week11/coding/record.py` | 18 | Py | 43 | |
| 42 | `w11-test-dict-database` | `Week11/coding/test_dict_database.py` | 18 | Py | 22 | |
| 43 | `w12-architecture` | `Week12/coding/architecture.py` | 25 | Py | 18 | |
| 44 | `w12-assembler` | `Week12/coding/assembler.py` | 25 | Py | 73 | † |
| 45 | `w12-vm` | `Week12/coding/vm.py` (same in W13) | 25 | Py | 75 | † |
| 46 | `w13-java-architecture` | `Week13/.../Architecture.java` + `Operation.java` | 25 | Java | 39 | together |
| 47 | `w13-java-virtual-machine` | `Week13/coding/java/vm/VirtualMachine.java` | 25 | Java | 135 | † (largest) |

> [!note] `Week13/coding/java/ScrambledVirtualMachine.java` is already a scrambled version of `VirtualMachine.java` (an in-class exercise). I'd use it **only to check** #47 and not create a separate problem from it.

**❓ Decision 4:** is this list OK? Should I add, remove or combine any files?

## 7. Workflow after approval

1. Create `_candidates.md` from the table above, with status `open`. The problems appear in the **ParsonsLong** tab of `Practice/quiz.html`.
2. You say e.g. "create ParsonsLong #21, #29, #45". I'll read the original file **completely** and the matching book pages, then write the `.js` file, add it to `index.js` and set its status to `done`.
3. As in `Parsons/`, I'll do **at most 5 files per request**. Long files (†) count double, because of your usage limit.
