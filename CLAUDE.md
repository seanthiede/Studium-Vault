# Study Vault – Instructions for Claude

## About me
- Software Systems student at UZH, semester HS26.
- These notes are for understanding the material and preparing for exams. I want to understand *why* things work, not just memorize them.

## Vault structure
```
HS26/<Course>/Quellen/WeekNN/   material for one week: slides + exercise sheet
HS26/<Course>/Quellen/Book/     the course textbook (required reading)
HS26/<Course>/Notizen/          notes written by Claude (flat, no subfolders)
```
- **`Quellen/` is read-only.** Never edit, rename, move or delete anything in it.
- Active courses: **CNDS** (Computer Networks and Distributed Systems), **FoC II** (Foundations of Computing II) and **SoCo** (Software Construction). SoCo works differently, see its section below.
- Other course folders exist, but do not create notes there unless I explicitly ask.

## Workflow: when I say "summarize WeekNN" for a course
1. Read **all** slides in `Quellen/WeekNN/` completely. Do not skip or skim sections.
2. Read the exercise sheet to see what the week focuses on. **Do not solve the exercises** and do not reveal solutions. Use the sheet only to decide which topics need extra depth and to shape the questions in "Check Your Understanding".
3. Consult the **textbook** (see below) for the topics of the week, especially where the slides are brief, skip steps or only list keywords.
4. Write **one note** `Notizen/LNN - <Topic>.md`, where NN is the week number (e.g. `L03 - Transport Layer.md`).
5. Update `Notizen/<Course> - Overview.md` (create it if missing): add a link to the new note plus a one-line summary.
6. At the end, tell me which files you created or changed and which book sections you used.

## The textbook
The book is required reading and therefore exam-relevant. It is large, so **never read the whole book at once**.
- Find the relevant sections like this:
  1. If the slides name reading assignments (e.g. "Reading: Ch. 3.1–3.4"), use exactly those.
  2. Otherwise use `Notizen/<Course> - Book Index.md` to find the matching chapters and pages.
  3. Read only those pages.
- If `<Course> - Book Index.md` does not exist yet, tell me and offer to create it first: read only the book's table of contents and write a list of all chapters and sections with their page numbers.
- Integrate book content into the note where it adds understanding (fuller explanations, examples, derivations, context). Do not just copy it.
- Mark every passage from the book with its location, e.g. *(Book, Sec. 3.4, p. 215)*.

## Note format
- **Language: English.**
- Start every note with this frontmatter:
  ```yaml
  ---
  course: CNDS
  week: 3
  sources:
    - "[[<exact file name of the slides>]]"
    - "Book, Sec. 3.1–3.4"
  tags: [cnds]
  ---
  ```
- Then these sections, in this order:

### 1. `## Overview`
3–5 sentences: what the week is about and why it matters.

### 2. `## Key Concepts`
The main part. Detailed, following the structure and logic of the lecture.
- Define every term the first time it appears.
- Explain the *why* and the *how*, not just the *what*.
- Include derivations, proofs and worked examples from the slides and the book, step by step.
- Math in LaTeX: `$...$` inline, `$$...$$` for blocks.
- Use Mermaid diagrams where they help (automata, state machines, protocol message flows, sequence diagrams).
- Use tables for comparisons (e.g. TCP vs. UDP).

### 3. `## Connections`
- Link related notes in the vault with `[[wikilinks]]` (only to notes that exist).
- Say what this week builds on and what it prepares for.

### 4. `## Check Your Understanding`
5–8 questions that test understanding, not recall: "why", "what would happen if", "compare", "explain in your own words", small tasks. Align them with what the exercise sheet focuses on, but do not copy its tasks.
Hide each answer in a collapsed callout so I can try first:
```markdown
> [!question]- Why does TCP need a three-way handshake instead of two?
> Answer here...
```

### 5. `## Flashcards`
For facts worth memorizing (definitions, field names, numbers, properties). Format for the Obsidian *Spaced Repetition* plugin:
```markdown
#flashcards/cnds

What is the size of a TCP header without options?::20 bytes

Explain the purpose of the TTL field in IPv4.
?
It limits how many hops a packet can travel, so packets in routing loops are eventually discarded.
```
Use the tag `#flashcards/cnds` or `#flashcards/foc2`.

## Accuracy and sources
There are three kinds of content. Keep them distinguishable:
1. **From the slides**: normal text.
2. **From the book**: normal text with the location, e.g. *(Book, Sec. 3.4, p. 215)*.
3. **Your own additions** (explanations or examples that are in neither): mark them with
   `> [!note] Additional explanation (not from slides or book)`
- If slides and book disagree (notation, definitions), follow the slides and point out the difference.
- If something is unclear, incomplete or seems contradictory, flag it with `> [!warning]` instead of guessing.

## Course specifics

### CNDS
- For each protocol or mechanism: purpose, layer, how it works step by step (message sequence), the relevant header fields, strengths and weaknesses, and a comparison with alternatives.
- Many flashcards: definitions, header fields, numbers, layer assignments.

### FoC II
- Give formal definitions exactly as in the source, then an intuitive explanation, then an example.
- For constructions and algorithms (e.g. NFA → DFA, regex → NFA, minimization): walk through the algorithm step by step on a concrete example, with Mermaid diagrams for the automata.
- For proofs: first the idea in one or two sentences, then the steps.
- Fewer flashcards, more practice questions: constructing automata, proving properties, finding counterexamples.

### SoCo (Software Construction)
SoCo is different from the other courses. **For SoCo, the rules in this section replace the general workflow and note format above.**

**Material**
- `HS26/SoCo/SoCo - Semester Plan.md`: which book chapters belong to which week, with page numbers, and the exam format. **Read it first, every time.** It replaces the book index for SoCo.
- `Quellen/WeekNN/`: mostly **code** (`.py`, `.java`), sometimes `.txt` files and short slides. The code is usually in a subfolder `coding/` (possibly with further subfolders). **Always include all subfolders.**
- `Quellen/Book/`: the textbook. **The book is the main source of theory.** Read only the pages listed in the semester plan.
- `Quellen/Exam/`: past exams. **Do not read them** unless I explicitly ask. I keep them for timed practice runs. Never copy their questions into notes.

**When I say "summarize WeekNN for SoCo":**
1. Read the semester plan to see which chapters belong to the week.
2. Read all code, text files and slides in `Quellen/WeekNN/`, including everything in `coding/` and other subfolders.
3. Read the matching book pages.
4. Compare: what from the chapter did the lecture/code cover, and what is **only in the book**?
5. Write `Notizen/LNN - <Topic>.md` with the sections below. If the week has no chapter (e.g. the guest lecture), summarize only the material in the folder.

**Note sections**
- `## Overview`: what the week is about, which chapters and pages it covers.
- `## Concepts`: for each concept: definition (from the book, with location), **which problem it solves**, **when to use it and when not**, and the design decision behind it.
- `## How Our Implementation Works`: the exam asks about concrete details of the implementations ("in our interpreter…", "in our object system…"). For every implementation in the week, explain precisely: which data structures are used and why, where things are stored, function and method names and what they do, formats (e.g. how something is written to a file), and how the parts work together. Walk through the important code step by step, quoting short excerpts.
- `## Book Only`: everything in the week's chapter sections that the lecture code/slides did not cover, explained just as thoroughly. Start with `> [!info] Not covered in the lecture, but part of an exam-relevant chapter`. If a chapter is spread over several weeks, put its book-only content in the note of the **last** week the chapter appears, and link to it from the earlier notes.
- `## Python vs. Java`: only in Java weeks (08, 09, 13) or when relevant: how the Python design maps to Java (classes, interfaces, access modifiers, annotations, exceptions, try-with-resources, types), side by side.
- `## Connections`
- `## Why and When`: 3–4 questions about design decisions ("why is it built this way?", "when would you use X instead of Y?"), with answers in collapsed callouts.
- `## Exam Practice`: only one line: `Interactive practice: open Practice/quiz.html, select WNN, click Load.`
- `## Flashcards` with tag `#flashcards/soco`: key terms and definitions only.

**Exam Practice → interactive quiz file**
The exam practice is **not** written into the note. Write it as a data file for the quiz player:
- File: `HS26/SoCo/Practice/data/weekNN.js` (e.g. `week03.js`).
- The format is documented in the comment at the top of `HS26/SoCo/Practice/quiz.html`. Read only that comment; `data/demo.js` is a complete example.
- **Never modify `quiz.html` or `data/demo.js`.**
- The file contains exactly one call `QUIZ.register({...});` whose argument is **valid JSON** (double quotes, escaped `\"` inside strings, no trailing commas, no comments).
- If I say "create the practice file for WeekNN from the existing note", convert the existing practice questions of that note (if it still has any) into this format instead of writing new ones, and then replace the note's old practice section with the one-line pointer.

Content (must match the real exam format described in the semester plan):
- **8 single-choice questions** (`"type": "single"`): 5 options, exactly one correct (`"answer"` is the 0-based index). Mix questions about concrete implementation details with concept questions. Use "None of the others" as the last option in some questions and make it the correct answer in about 1 of 8. Wrong options must be plausible (things that sound right or belong to another chapter). The explanation says why the answer is right and why each wrong option is wrong.
- **3 Kprim questions** (`"type": "kprim"`): 4 statements, each with `"answer": true/false` and an explanation with book location. Any number can be true, including 0 or 4. Make some statements *almost* correct: one wrong detail, an absolute word like "always"/"never", or a mix-up between two similar concepts or implementations.
- **1 Parsons problem** (`"type": "parsons"`; 2 in Java weeks: one `"python"`, one `"java"`), built from code of this week:
  - 12–20 lines in `"lines"`, already shuffled, **without leading indentation**. Line numbers are their positions (1-based).
  - 2–4 distractor lines that are near-duplicates of real lines (wrong signature, wrong modifier, wrong return value, off-by-one slicing, wrong method name, ...).
  - `"solution"`: list of `[line number, indentation level]`. Python: the indentation level matters. Java: braces are separate lines, indentation level is shown but not graded.
  - Design the code so the order is determined by dependencies. If several orders are genuinely valid (e.g. independent function definitions), give all of them in `"solutions"` instead of `"solution"`.
  - `"description"`: 2–3 bullet points of what the program does, like the exam.
  - `"explanation"`: why each distractor is wrong and which dependencies determine the order.

**Practice exams → `HS26/SoCo/PracticeExams/`**
When I say "create practice exam N":
1. Read the exam format in the semester plan and `PracticeExams/_log.md` (what earlier practice exams already asked; create it if missing).
2. Use the week notes `Notizen/L*.md` as the main source. Open book pages or code only where you need exact details, and for the Parsons code.
3. Write `PracticeExams/examNN.js` (`"kind": "exam"`, `"title": "Practice Exam N"`, `"durationMinutes": 90`) in the quiz format, with `"points"` on every question:
   - **16 single-choice** questions (2 points each) and **6 Kprim** questions (2 points each).
   - **3 Parsons problems** worth 46 points together (e.g. 16 + 15 + 15). Usually 2 Python + 1 Java, but in every third exam use 1 Python + 2 Java. Take the three from three different chapters.
   - Order: all single-choice and Kprim questions first, then the Parsons problems.
   - Cover all exam-relevant chapters (2, 6, 7, 8, 9, 10, 16, 17, 18, 25) and the Java weeks, roughly in proportion to the lecture time they got.
   - Exam difficulty: many questions about concrete details of our implementations ("in our interpreter…"), the rest about concepts. "None of the others" is correct in about 2 questions.
   - Every exam must be new: no questions from earlier practice exams (see the log), from `Quellen/Exam/`, or copied from the weekly practice files. Prefer Parsons code that earlier exams did not use.
4. Add the exam to `PracticeExams/index.js` (create it if missing): `QUIZ.index("exams", [ { "file": "exam01.js", "title": "Practice Exam 1" }, ... ]);`
5. Append to `_log.md`: the exam number and one short line per question with its chapter and topic.
6. Create only **one exam per request**.

**Parsons collection → `HS26/SoCo/Parsons/`**
Goal: one Parsons problem for every piece of code that could plausibly appear in the exam.
- When I say "create the Parsons candidate list": go through all code in `Quellen/Week*/` (including `coding/`) and the code listings in the exam-relevant book chapters. Write `Parsons/_candidates.md`, a table of every function, method or class that would make a good Parsons problem: core of a chapter's implementation, about 10–25 lines, clear structure with nested blocks. Columns: chapter, week, source (file or book page), language, likelihood (high / medium / low), one-line reason, status. Sort by likelihood. High likelihood: the central functions the lecture built step by step, and the Java versions from weeks 08, 09 and 13.
- When I say "create the next N Parsons" or "create the Parsons for Ch. X": for each candidate, create one file `Parsons/chNN-<short-name>.js` (e.g. `ch02-call-find.js`, `ch10-java-local-archiver.js`):
  - `"kind": "parsons"`, `"title": "Ch. N: <name> (Python|Java)"`, `"chapter": "N"`, and exactly one Parsons question with `"points": 15`.
  - Use the **real code** from the course or the book (shorten it to at most 20 lines only if necessary), with the same rules as the weekly Parsons problems (distractors, indentation, `solution`/`solutions`, description, explanation).
  - Add the file to `Parsons/index.js` (create it if missing): `QUIZ.index("parsons", [ { "file": "...", "title": "..." }, ... ]);`
  - Set the candidate's status in `_candidates.md` to "done".
- Work in batches of at most 5 files per request, because of my usage limit.

## Git
- Do not commit or push. I do that myself.
