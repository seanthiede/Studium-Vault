class Stack:

    def __init__(self):
        self.elements = []

    def push(self, element):
        self.elements.append(element)

    def pop(self):
        return self.elements.pop()

    def __iter__(self):
        return self

    def __next__(self):
        try:
            return self.pop()
        except IndexError:
            raise StopIteration


s = Stack()

s.push("first")
s.push("second")

for e in s:
    print(e)  # second, first

print("after the loop")
assert len(s.elements) == 0