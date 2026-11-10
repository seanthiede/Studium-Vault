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
- Active courses: **CNDS** (Computer Networks and Distributed Systems) and **FoC II** (Foundations of Computing II).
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

## Git
- Do not commit or push. I do that myself.
