class Adder:

    def __init__(self, value):
        self.value = value
        self.num_of_calls = 0


    def __call__(self, arg):
        self.num_of_calls += 1
        return arg + self.value


add_3 = Adder(3)
print(add_3(8))
print(add_3(10))
print(add_3(200))
print(add_3(1))
print("Number of calls: ")
print(add_3.num_of_calls)