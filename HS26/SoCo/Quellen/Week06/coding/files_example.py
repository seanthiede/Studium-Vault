f = open("dinosaur.txt", "w")
f.write("I am at the Dinosaurs Museum")
f.close()

with open("dinosaur.txt", "w") as f:                   # f.__enter__()
    f.write("Another attempt to visit the museum")
    print("finished writing to the file")              # f.__exit__()

print("end of program")