class SaveObject:

    def __init__(self, writer):
        self.writer = writer

    def save(self, thing):
        typename = type(thing).__name__
        method_name = f"save_{typename}"
        assert hasattr(self, method_name), f"Unknown object type {typename}"
        save_method = getattr(self, method_name)
        save_method(thing)

    def _write(self, typ, thing):
        print(f"{typ}:{thing}", file=self.writer)

    def save_bool(self, thing):
        self._write("bool", thing)

    def save_int(self, thing):
        self._write("int", thing)

    def save_float(self, thing):
        self._write("float", thing)

    def save_list(self, thing):
        self._write("list", len(thing))
        for element in thing:
            self.save(element)

    def save_dict(self, thing):
        self._write("dict", len(thing))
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
        typename = fields[0]
        value = fields[1]
        method_name = "load_" + typename
        assert hasattr(self, method_name), f"Unknown object type {typename}"
        load_method = getattr(self, method_name)
        return load_method(value)


    def load_bool(self, value):
        names = {"True": True, "False": False}
        return names[value]

    def load_int(self, value):
        return int(value)

    def load_float(self, value):
        return float(value)

    def load_list(self, value):
        length = int(value)
        output = []
        for element in range(length):
            output.append(self.load())
        return output

    def load_dict(self, value):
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

