# Return the sum of the integer arguments
def add(x, y):
    return x + y


# Return the absolute value of the integer argument
def absolute_value(x):
    if x > 0:
        return x
    if x < 0:
        return -x

def main():
    print(add(1, 2))
    print(absolute_value(3))
    print(absolute_value(-3))
    print(absolute_value(0))
    actual_add_result = add(1, 2)
    expected_add_result = 3
    if actual_add_result != expected_add_result:
        print("Error in add")

    actual_abs_result_zero = absolute_value(0)
    expected_abs_result_zero = 0
    if actual_abs_result_zero != expected_abs_result_zero:
        print("Error in absolute value for zero")

if __name__ == "__main__":
    main()
