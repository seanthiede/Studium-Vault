def add(*numbers):
    result = 0
    for number in numbers:
        result += number
    return result

print(add(1, 2))
print(add(1, 2, 3))
print(add(1, 2, 3, 4, 5))


def add_from_dict(**vars_to_vals):
    result = 0
    for number in vars_to_vals.values():
        result += number
    return result

print(add_from_dict(a=1, b=2))
print(add_from_dict(x=1, y=2, z=3))
print(add_from_dict(y=2, z=3, x=1))
print(add_from_dict(n1=1, n2=2, n3=3, n4=4, n5=5))