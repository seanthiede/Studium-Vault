import func

# Return the difference of the integer arguments
def subtract(x, y):
    return x - y

# Return the value obtained by incrementing the integer argument by one
def plus_one(x):
    return func.add(x, 1)

if __name__ == "__main__":
    print(subtract(10, 30))
    print(plus_one(7))