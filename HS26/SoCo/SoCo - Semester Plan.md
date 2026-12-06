---
course: SoCo
tags: [soco]
---
# SoCo – Semester Plan, Book Map and Exam Format

Book: *Software Design by Example: A Tool-Based Introduction with Python* (Greg Wilson), in `Quellen/Book/`.
**PDF page = printed page + 13** (e.g. printed p. 7 = PDF p. 20).

Only the chapters listed below are exam-relevant. Within those chapters, the **whole chapter** counts, including parts we had no time for in the lecture.

## Week → Book Chapters

| Week | Date | Lecture topic | Book chapter | Printed pages | PDF pages | Language |
|---|---|---|---|---|---|---|
| 01 | Sep 16 | Prologue, Objects & Classes | Ch. 2 Objects and Classes | 7–16 | 20–29 | Python |
| 02 | Sep 23 | Running Tests; An Interpreter (start) | Ch. 6 Running Tests; Ch. 7 An Interpreter | 43–50; 51–58 | 56–63; 64–71 | Python |
| 03 | Sep 30 | An Interpreter; Call Stack; Functions | Ch. 7; Ch. 8 Functions and Closures | 51–58; 59–68 | 64–71; 72–81 | Python |
| 04 | Oct 07 | Functions and Closures; Protocols (start) | Ch. 8; Ch. 9 Protocols | 59–68; 69–80 | 72–81; 82–93 | Python |
| 05 | Oct 14 | Guest lecture (Dr. Wilson), lab 1 office hours | – | – | – | – |
| 06 | Oct 21 | Protocols | Ch. 9 | 69–80 | 82–93 | Python |
| 07 | Oct 28 | A File Archiver | Ch. 10 A File Archiver | 81–90 | 94–103 | Python |
| 08 | Nov 04 | A File Archiver (Java) | Ch. 10 concepts in Java | – | – | Java |
| 09 | Nov 11 | A File Archiver (Java); Object Persistence | Ch. 16 Object Persistence | 145–154 | 158–167 | Java, Python |
| 10 | Nov 18 | Persistence; Binary Data | Ch. 16; Ch. 17 Binary Data | 145–154; 155–164 | 158–167; 168–177 | Python |
| 11 | Nov 25 | A Database; Mock Exam | Ch. 18 A Database | 165–176 | 178–189 | Python |
| 12 | Dec 02 | A Virtual Machine | Ch. 25 A Virtual Machine | 243–254 | 256–267 | Python |
| 13 | Dec 09 | A Virtual Machine (Java); Final Q&A | Ch. 25 concepts in Java | – | – | Java |
| 14 | Dec 16 | **Exam 12:30–14:00** | | | | |

Chapters split over several weeks: Ch. 7 (W02–03), Ch. 8 (W03–04), Ch. 9 (W04, W06), Ch. 10 (W07 Python, W08–09 Java), Ch. 16 (W09–10), Ch. 25 (W12 Python, W13 Java).

## Exam Format

Written, paper and pencil, **closed book**, 90 minutes.

### Part 1: Single-choice questions
- 2 points each, **5 options, exactly one correct**.
- "None of the others" appears as an option and **is sometimes the correct answer**.
- Many questions ask about **concrete details of the implementations built in the book and the lecture** ("in our interpreter…", "in our persistence framework…", "in our virtual machine…"): which data structure is used, where something is stored, what a format looks like, why a design decision was made, what a term means.
- Some questions are about general concepts (e.g. scoping, evaluation strategies, polymorphism, protocols, character encodings, testing outcomes, debugging and profiling).

### New this year: Kprim questions
- One question stem with **4 statements**; each statement must be marked **true or false**.
- Any number of the 4 statements can be true (0–4).
- Usual Kprim scoring: all 4 correct = full points, 3 correct = half points, otherwise 0 (check the exact rule in the exam instructions).
- Typical traps: statements that are almost right (one wrong word, "always" / "never", mixing up two similar concepts or two implementations).

### Part 2: Parsons problems
- A program or method is given as **numbered, scrambled lines**. The answer is the line numbers in the correct order.
- **Python: reorder and indent.** Indentation is part of the answer (the answer grid has indentation columns).
- **Java: reorder** (braces are separate lines).
- Each task contains **2–4 distractor lines** that must be left out. Distractors are near-duplicates of real lines, e.g. a function signature with and without `*args`, `private` vs. `protected`, `@Override` vs. a made-up annotation, `return manifest;` vs. `return e;`, a wrong unpacking line.
- The code comes from the course: functions and classes from the book chapters and the Java code from the lectures.
- Worth roughly **half of the points** (last year: 3 Parsons problems, two in Python and one in Java).

### Mock exam (Nov 2025, 35 points)
10 single-choice questions + 1 Python Parsons problem (dictionary-based object system from Ch. 2).
