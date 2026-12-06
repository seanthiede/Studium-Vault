def save(writer, thing):
    if isinstance(thing, bool):
        print(f"bool:{thing}", file=writer)

    elif isinstance(thing, int):
        print(f"int:{thing}", file=writer)

    elif isinstance(thing, float):
        print(f"float:{thing}", file=writer)

    elif isinstance(thing, list):
        print(f"list:{len(thing)}", file=writer)
        for element in thing:
            save(writer, element)

def load(reader):
    line = reader.readline()[:-1]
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
            output.append(load(reader))
        return output

in_memory_data = [False, 3.14, 7]

with open("output.txt", "w") as file:
    save(file, in_memory_data)

with open("output.txt", "r") as file:
    result = load(file)
    print(f"We loaded a {type(result)} with value {result}")
