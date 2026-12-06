QUIZ.register({
  "kind": "week",
  "week": "demo",
  "title": "Demo (Objects and Classes)",
  "questions": [
    {
      "type": "single",
      "points": 2,
      "prompt": "In our dictionary-based object system, where are the methods of an object stored?",
      "options": [
        "In the object's own dictionary, one copy per object.",
        "In the class dictionary, which the object references via its `\"_class\"` key.",
        "In a global table that maps method names to functions.",
        "Only in the `\"_parent\"` dictionary of the object.",
        "None of the others."
      ],
      "answer": 1,
      "explanation": "Objects only store their data plus a reference to their class (`\"_class\"`). Methods live once in the class dictionary, so all objects of a class share them. A copy per object (a) would waste memory and make changing a method impossible; there is no global table (c); `\"_parent\"` belongs to classes, not objects (d)."
    },
    {
      "type": "kprim",
      "points": 2,
      "prompt": "Which of the following statements about the object system and Python arguments are true?",
      "statements": [
        { "text": "Polymorphism means that objects of different classes can be used through the same interface.", "answer": true,
          "explanation": "That is the core idea: the caller only relies on the method name, not on the concrete class." },
        { "text": "Inheritance is implemented by copying all methods of the parent class into the child class dictionary.", "answer": false,
          "explanation": "Nothing is copied. The child class stores a `\"_parent\"` reference, and method lookup walks up this chain." },
        { "text": "`*args` collects extra positional arguments into a tuple.", "answer": true,
          "explanation": "Correct: `def f(*args)` receives the extra positional arguments as a tuple." },
        { "text": "`**kwargs` collects extra keyword arguments into a list.", "answer": false,
          "explanation": "`**kwargs` collects them into a **dictionary** (name → value), not a list." }
      ]
    },
    {
      "type": "parsons",
      "language": "python",
      "prompt": "Reconstruct a program that computes the total area of several shapes in our dictionary-based object system.",
      "description": [
        "defines a function `total_area` that adds up the areas of all shapes in a list",
        "looks up the `area` method in each shape's class",
        "uses the `if __name__ == \"__main__\":` guard to create two shapes and print the result"
      ],
      "lines": [
        "result += method(thing)",
        "print(total_area(examples))",
        "method = thing[\"area\"]",
        "def total_area(shapes):",
        "return result",
        "examples = [square_new(\"sq\", 3), circle_new(\"ci\", 2)]",
        "for thing in shapes:",
        "if __name__ == \"__main__\":",
        "for thing in shapes.items():",
        "method = thing[\"_class\"][\"area\"]",
        "result = 0"
      ],
      "solution": [[4, 0], [11, 1], [7, 1], [10, 2], [1, 2], [5, 1], [8, 0], [6, 1], [2, 1]],
      "explanation": "Distractors: line 3 looks the method up in the object instead of its class (objects don't store methods); line 9 calls `.items()` on a list, which only exists for dictionaries. `result = 0` must come before the loop, and `return result` must be at indentation 1 (after the loop), otherwise the function returns after the first shape."
    }
  ]
});
