QUIZ.register({
  "kind": "parsons",
  "title": "Ch. 8: do_call (Python)",
  "chapter": "8",
  "questions": [
    {
      "type": "parsons",
      "points": 15,
      "language": "python",
      "prompt": "Reconstruct `do_call` of our interpreter with functions. The environment `envs` is a list of dictionaries (the call stack); `do(envs, expr)` and `env_get(envs, name)` are already defined, and a function value has the form `[\"func\", params, body]`.",
      "description": [
        "`do_call` checks that it got at least one argument, reads the function name and then evaluates all remaining arguments (eager evaluation)",
        "it looks the function up, checks that it is a `func` list of length 3, reads first the parameter list and then the body, and checks that the number of parameters matches the number of values",
        "only then it builds a new stack frame that maps each parameter name to its value, pushes it, runs the body, pops the frame again and returns the result"
      ],
      "lines": [
        "local_env = dict()",
        "result = do(envs, body)",
        "assert len(params) == len(values)",
        "return do(envs, body)",
        "local_env[param_name] = args[index]",
        "values = [do(envs, a) for a in args[1:]]",
        "values = [do(envs, a) for a in args]",
        "assert len(args) >= 1",
        "result = do(local_env, body)",
        "body = fun[2]",
        "def do_call(envs, args):",
        "assert isinstance(fun, list) and (len(fun) == 3) and (fun[0] == \"func\")",
        "func_name = args[0]",
        "for index, param_name in enumerate(params):",
        "envs.append(local_env)",
        "local_env[param_name] = values[index]",
        "envs.pop()",
        "return result",
        "params = fun[1]",
        "fun = env_get(envs, func_name)"
      ],
      "solution": [
        [
          11,
          0
        ],
        [
          8,
          1
        ],
        [
          13,
          1
        ],
        [
          6,
          1
        ],
        [
          20,
          1
        ],
        [
          12,
          1
        ],
        [
          19,
          1
        ],
        [
          10,
          1
        ],
        [
          3,
          1
        ],
        [
          1,
          1
        ],
        [
          14,
          1
        ],
        [
          16,
          2
        ],
        [
          15,
          1
        ],
        [
          2,
          1
        ],
        [
          17,
          1
        ],
        [
          18,
          1
        ]
      ],
      "explanation": "**Distractors:** Line 7 (`for a in args`) also evaluates `args[0]`, the function *name*: `do` would get a string and fail its `assert isinstance(expr, list)`; the arguments start at `args[1:]`. Line 5 (`args[index]`) is wrong twice: it stores the *unevaluated* expression instead of its value, and it is off by one because `args[0]` is the function name, while `values[0]` is the first argument. Line 9 (`do(local_env, body)`) passes a single dictionary instead of the whole stack; `env_get` would then iterate over the dictionary's *keys* instead of over frames, and global names (e.g. other functions) would be invisible. Line 4 (`return do(envs, body)`) returns before `envs.pop()` runs, so the frame of every call would stay on the stack and leak into later lookups. **Order and indentation:** the length check comes first because `args[0]` is read next; the function name is needed by `env_get`; `params` must exist before the length check against `values`. The frame is filled in the loop (level 2) and pushed *after* the loop (level 1), the body runs with the new frame on top, and the frame is popped before `return result`. *(Lecture: Week04/coding/interpreter.py, lines 71–96, without the debug `print`/`pprint` lines; the commented alternative there is `envs.append(dict(zip(params, values)))`. The book (Ch. 8, p. 61) writes `params, body = func[1], func[2]` and builds the frame with `dict(zip(params, values))`.)*"
    }
  ]
});
