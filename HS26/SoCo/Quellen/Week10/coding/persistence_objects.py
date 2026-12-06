class SaveObject:

    def __init__(self, writer):
        self.writer = writer

    def save(self, thing):
        if isinstance(thing, bool):
            print(f"bool:{thing}", file=self.writer)

        elif isinstance(thing, int):
            print(f"int:{thing}", file=self.writer)

        elif isinstance(thing, float):
            print(f"float:{thing}", file=self.writer)

        elif isinstance(thing, list):
            print(f"list:{len(thing)}", file=self.writer)
            for element in thing:
                self.save(element)

        elif isinstance(thing, dict):
            print(f"dict:{len(thing)}", file=self.writer)
            for (key, value) in thing.items():
                self.save(key)
                self.save(value)

class LoadObject:

    def __init__(self, reader):
        self.reader = reader

    def load(self):
        line = self.reader.readline()[:-1]
        assert line, "Nothing to read"
        fields = line.split(":")
        assert len(fields) == 2, f"Badly formatted line {line}"
        key = fields[0]
        value = fields[1]

        if key == "int":
            return int(value)
        if key == "float":
            return float(value)
        if key == "bool":
            names = {"True":True, "False":False}
            return names[value]
        if key == "list":
            length = int(value)
            output = []
            for element in range(length):
                output.append(self.load())
            return output
        if key == "dict":
            output = {}
            for elements in range(int(value)):
                dict_key = self.load()
                dict_value = self.load()
                output[dict_key] = dict_value
            return output

in_memory_data = [False, 3.14, 7, {1:20, 2: [4, 5]}]

with open("output.txt", "w") as file_writer:
    so = SaveObject(file_writer)
    so.save(in_memory_data)

with open("output.txt", "r") as file_reader:
    lo = LoadObject(file_reader)
    result = lo.load()
    print(f"We loaded a {type(result)} with value {result}")
