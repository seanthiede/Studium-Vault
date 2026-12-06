import json
import sys
#from io import UnsupportedOperation

import func

def do_add(args):
    assert len(args) == 2
    first = args[0]
    second = args[1]
    return func.add(first, second)


def do_abs(args):
    assert len(args) == 1
    value = args[0]
    return func.absolute_value(value)


def do_function(func_name, args):
    if func_name == "add":
        result = do_add(args)
        print(result)
    elif func_name == "abs":
        result = do_abs(args)
        print(result)
    else:
        #raise UnsupportedOperation("only add and abs are supported in our DSL")
        raise NotImplementedError("only add and abs are supported in our DSL")

def main():
    assert len(sys.argv) == 2, "Usage: interpreter.py <filename>"
    filename = sys.argv[1]
    with open(filename, "r") as f:
        program = json.load(f)
        func_name = program[0]
        do_function(func_name, program[1:])


if __name__ == "__main__":
    main()
