import func

def test_add():
    actual_result = func.add(1, 2)
    expected_result = 3
    assert actual_result == expected_result


def test_add_zero():
    actual_result = func.add(1, 0)
    expected_result = 1
    assert actual_result == expected_result


def test_absolute_value_zero():
    actual_result = func.absolute_value(0)
    expected_result = 0
    assert actual_result == expected_result


def test_absolute_value_positive():
    actual_result = func.absolute_value(3)
    expected_result = 3
    assert actual_result == expected_result


def test_absolute_value_negative():
    actual_result = func.absolute_value(-30)
    expected_result = 30
    assert actual_result == expected_result

def run_tests():
    results = {"pass": 0, "fail": 0, "error": 0}
    for (name, test) in globals().items():
        if not name.startswith("test_"):
            continue
        print(name)
        try:
            test()
            results["pass"] += 1
            print("pass")
        except AssertionError:
            results["fail"] += 1
            print("fail")
        except Exception:
            results["error"] += 1
            print("error")

    print("pass: " + str(results["pass"]))
    print("fail: " + str(results["fail"]))
    print("error: " + str(results["error"]))

def find_tests(prefix = "test_"):
    found_tests = []
    for (name, value) in globals().items():
        if name.startswith(prefix):
            found_tests.append(value)
    return found_tests

print(find_tests())
run_tests()