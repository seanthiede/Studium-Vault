l = [1, 2, 3]
d = {"k1": 1, "k2": 2, "k3": 3}

for e in l:
    print(e)

for e in d.values():
    print(e)


class Collection:

    def __init__(self):
        self.elements = []

    def add(self, element):
        self.elements.append(element)

    def __iter__(self):
        self._position = 0
        return self

    def __next__(self):
        if self._position < len(self.elements):
            obj = self.elements[self._position]
            self._position += 1
            return obj
        raise StopIteration


c = Collection()
c.add("alice")
c.add("bob")
c.add("john")

for e in c:
    print(e)