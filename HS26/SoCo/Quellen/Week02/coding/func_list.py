def first():
    print("First")

def second():
    print("Second")

def third():
    print("Third")

all_funcs = [first, second, third]
for func in all_funcs:
    func()