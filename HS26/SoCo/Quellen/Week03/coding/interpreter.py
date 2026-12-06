import json
import sys

import func
import other_func

def do_add(env, args):
    assert len(args) == 2
    first = do(env, args[0])
    second = do(env, args[1])
    return func.add(first, second)


def do_sub(env, args):
    assert len(args) == 2
    first = do(env, args[0])
    second = do(env, args[1])
    return other_func.subtract(first, second)


def do_abs(env, args):
    assert len(args) == 1
    value = do(env, args[0])
    return func.absolute_value(value)


def do_set(env, args):
    assert len(args) == 2
    assert isinstance(args[0], str)
    name = args[0]
    value = do(env, args[1])
    env[name] = value
    return value


def do_get(env, args):
    assert len(args) == 1
    assert isinstance(args[0], str)
    name = args[0]
    assert name in env, "Unknown variable: " + name
    return env[name]


def do_seq(env, args):
    assert len(args) > 0
    for item in args:
        result = do(env, item)
    return result

def do(env, expr):
    if isinstance(expr, int):
        return expr

    assert isinstance(expr, list)
    func_name = expr[0]
    args = expr[1:]
    assert func_name in OPS, "only add, abs, sub, set, get, seq are supported in our DSL"
    fun = OPS[func_name]
    return fun(env, args)

def get_ops():
    ops = dict()
    for (name, fun) in globals().items():
        if name.startswith("do_"):
            ops[name.replace("do_", "")] = fun
    return ops

OPS = get_ops()

def main():
    assert len(sys.argv) == 2, "Usage: interpreter.py <filename>"
    filename = sys.argv[1]
    with open(filename, "r") as f:
        program = json.load(f)
        env = dict()
        print("Environment before: ")
        print(env)
        result = do(env, program)
        print(result)
        print("Environment after: ")
        print(env)


if __name__ == "__main__":
    main()
