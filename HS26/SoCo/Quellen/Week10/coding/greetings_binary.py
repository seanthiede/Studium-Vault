with open("greetings.txt", "w") as writer:
    writer.write("grüezi mitenand")

with open("greetings.txt", "rb") as reader:
    output = reader.read(3)
    print(output)